// Lógica del Asistente Católico, sin claves ni conexiones.
// Arma la conversación, elige el modelo y traduce los errores a mensajes amables.
// La conexión real con Gemini la pone quien llama (parámetro `llamar`):
//   - En la app: utils/asistente/gemini.js, a través de Firebase AI Logic.
//     La clave de Gemini queda en los servidores de Google y nunca viaja dentro de la app.
//   - En la terminal: scripts/probar-asistente.mjs, con una clave local del archivo .env.
//
// Contrato de `llamar(modelo, { systemInstruction, contents, generationConfig }, limiteMs)`:
//   devuelve { estado, texto, mensaje }
//     estado: 200 si respondió, el código HTTP del error (404, 429, 400, 403, 500...) o 'timeout'
//     texto: la respuesta (sin "pensamientos"), o null si vino vacía o bloqueada
//     mensaje: detalle técnico del error, si lo hay
//   y lanza un error con { sinConexion: true } si no hay internet.

import { INSTRUCCIONES_ASISTENTE } from './instrucciones.js';
import { informacionLiturgica } from '../liturgia';

// Le dice al asistente qué día es y en qué tiempo litúrgico estamos (el modelo no lo sabe solo).
function contextoDeHoy() {
  try {
    const i = informacionLiturgica(new Date());
    return (
      '\n\nCONTEXTO DE HOY (dato de la aplicación; úsalo cuando la pregunta dependa de la fecha): ' +
      `Hoy es ${i.fechaTexto}. ${i.titulo}${i.anioFerial ? ` (${i.anioFerial})` : ''}. ` +
      `Tiempo litúrgico: ${i.tiempo}${i.salterio ? `. Salterio: ${i.salterio}ª semana` : ''}. ` +
      'Si te preguntan por el Evangelio o las lecturas de hoy y no estás seguro del pasaje exacto, no lo inventes: ' +
      'indica que en la aplicación están en Inicio (Evangelio del día) y en Liturgia (Lecturas de la Misa y Escuchar).'
    );
  } catch (e) {
    return '';
  }
}

export const MODELOS = [
  'gemini-3.8-flash',
  'gemini-3.5-flash',
  'gemini-3.5-flash-lite',
  'gemini-2.5-flash',
];

const MAX_TURNOS_HISTORIAL = 10; // mensajes previos que se envían como contexto
const TIEMPO_LIMITE_MS = 35000; // por modelo; si se pasa, se intenta el siguiente (más rápido)
const TIEMPO_TOTAL_MS = 80000; // tope total de espera para el usuario

// Los modelos Gemini 3 "piensan" antes de responder; en nivel bajo responden mucho más rápido.
function configuracionPara(modelo, conPensamiento) {
  if (conPensamiento && modelo.startsWith('gemini-3')) {
    return { thinkingConfig: { thinkingLevel: 'low' } };
  }
  return undefined;
}

let modeloPreferido = null; // recuerda el último modelo que funcionó

export class ErrorAsistente extends Error {
  constructor(mensajeParaUsuario, detalle) {
    super(detalle || mensajeParaUsuario);
    this.mensajeParaUsuario = mensajeParaUsuario;
  }
}

// historial: [{ rol: 'usuario' | 'asistente', texto: '...' }, ...]
// El último elemento debe ser la pregunta del usuario.
function construirCuerpo(historial) {
  const recientes = historial.slice(-MAX_TURNOS_HISTORIAL);
  // La API exige que la conversación empiece con un mensaje del usuario.
  while (recientes.length && recientes[0].rol !== 'usuario') recientes.shift();

  return {
    systemInstruction: INSTRUCCIONES_ASISTENTE + contextoDeHoy(),
    contents: recientes.map((m) => ({
      role: m.rol === 'usuario' ? 'user' : 'model',
      parts: [{ text: m.texto }],
    })),
  };
}

/**
 * Envía la conversación al asistente y devuelve el texto de la respuesta.
 * Lanza ErrorAsistente con un mensaje amable si algo falla.
 */
export async function preguntarAlAsistente(historial, { llamar } = {}) {
  if (typeof llamar !== 'function') {
    throw new ErrorAsistente(
      'El asistente aún no está configurado. Avisa al Responsable de la comunidad.',
      'Falta la conexión con Gemini (parámetro llamar)'
    );
  }
  const cuerpo = construirCuerpo(historial);
  if (!cuerpo.contents.length) {
    throw new ErrorAsistente('Escribe una pregunta para comenzar.');
  }

  const orden = modeloPreferido
    ? [modeloPreferido, ...MODELOS.filter((m) => m !== modeloPreferido)]
    : MODELOS;

  let huboLimite = false;
  let huboDemora = false;
  let huboFalloRed = false;
  let ultimoDetalle = '';
  const inicio = Date.now();

  for (const modelo of orden) {
    const restante = TIEMPO_TOTAL_MS - (Date.now() - inicio);
    if (restante < 5000) break;
    const limite = Math.min(TIEMPO_LIMITE_MS, restante);

    let resultado;
    try {
      const config = configuracionPara(modelo, true);
      resultado = await llamar(modelo, config ? { ...cuerpo, generationConfig: config } : cuerpo, limite);
      // Si el modelo no acepta la opción de pensamiento, repetir sin ella.
      if (config && resultado.estado === 400 && /thinking/i.test(resultado.mensaje || '')) {
        resultado = await llamar(modelo, cuerpo, limite);
      }
    } catch (e) {
      if (e?.sinConexion) {
        // Señal débil o cambio de Wi-Fi a datos: esperar un momento y reintentar
        // una vez con el mismo modelo; si vuelve a fallar, probar el siguiente.
        huboFalloRed = true;
        ultimoDetalle = `${modelo}: ${String(e?.message || e)}`;
        await new Promise((r) => setTimeout(r, 1500));
        const restante2 = TIEMPO_TOTAL_MS - (Date.now() - inicio);
        if (restante2 < 5000) break;
        try {
          resultado = await llamar(modelo, cuerpo, Math.min(TIEMPO_LIMITE_MS, restante2));
        } catch (e2) {
          ultimoDetalle = `${modelo}: ${String(e2?.message || e2)}`;
          continue;
        }
      } else {
        // Error inesperado de la conexión: anotarlo y probar el siguiente modelo.
        ultimoDetalle = `${modelo}: ${String(e?.message || e)}`;
        continue;
      }
    }

    const { estado, texto, mensaje } = resultado;
    ultimoDetalle = `${modelo}: ${estado} ${mensaje || ''}`;

    if (estado === 'timeout') {
      huboDemora = true; // tardó mucho: probar el siguiente modelo, que es más ligero
      continue;
    }

    if (estado === 200) {
      if (!texto) {
        return 'No puedo responder a esa consulta. Solo trabajo con temas de fe, Biblia e Iglesia a partir de fuentes oficiales.';
      }
      modeloPreferido = modelo;
      return texto;
    }

    if (estado === 404) continue; // el modelo no existe o fue retirado: probar el siguiente
    if (estado === 429) {
      huboLimite = true; // cupo gratis agotado para este modelo: probar el siguiente
      continue;
    }
    if (estado === 400 && /not found|not supported|unsupported/i.test(mensaje || '')) {
      continue;
    }
    if (estado === 400 || estado === 401 || estado === 403) {
      throw new ErrorAsistente(
        'El asistente no está bien configurado. Avisa al Responsable de la comunidad.',
        ultimoDetalle
      );
    }
    if (typeof estado === 'number' && estado >= 500) continue; // error temporal de Google
  }

  if (huboFalloRed && !huboLimite && !huboDemora) {
    throw new ErrorAsistente(
      'No hay conexión a internet o el servicio no responde. Revisa tu señal e inténtalo de nuevo.',
      ultimoDetalle
    );
  }
  if (huboDemora && !huboLimite) {
    throw new ErrorAsistente('La respuesta tardó demasiado. Inténtalo de nuevo.', ultimoDetalle);
  }
  if (huboLimite) {
    throw new ErrorAsistente(
      'El asistente alcanzó el límite gratuito por ahora. Inténtalo en unos minutos o mañana.',
      ultimoDetalle
    );
  }
  throw new ErrorAsistente('El asistente no está disponible en este momento. Inténtalo más tarde.', ultimoDetalle);
}
