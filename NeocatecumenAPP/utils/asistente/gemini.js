// Conexión del Asistente con Gemini a través de Firebase AI Logic.
//
// Antes la app llamaba a Gemini directamente con una clave (EXPO_PUBLIC_GEMINI_API_KEY)
// que quedaba copiada dentro de la app y de la versión web, donde cualquiera podía sacarla.
// Ahora la app habla con Firebase, y Firebase habla con Gemini desde los servidores de Google:
// no hay ninguna clave de Gemini en el código ni en el .env de la app.
//
// Requisito (una sola vez, en la consola de Firebase): AI Services > AI Logic > Get started,
// y elegir "Gemini Developer API" (funciona en el plan gratuito Spark, sin tarjeta).
// Documentación: https://firebase.google.com/docs/ai-logic/get-started

import { getAI, getGenerativeModel, GoogleAIBackend } from 'firebase/ai';
import { app } from '../../firebase/config';
import { ErrorAsistente, MODELOS, preguntarAlAsistente as preguntarConConexion } from './nucleo';

const ai = getAI(app, { backend: new GoogleAIBackend() });

function estadoDelError(e) {
  const estado = e?.customErrorData?.status;
  if (typeof estado === 'number') return estado;
  const texto = `${e?.code || ''} ${e?.message || ''}`;
  if (/abort|timeout|timed out/i.test(texto)) return 'timeout';
  if (/api-not-enabled|not been used|disabled/i.test(texto)) return 403;
  if (/quota|resource.?exhausted|429/i.test(texto)) return 429;
  if (/not found|404/i.test(texto)) return 404;
  return null;
}

async function llamarConFirebase(modelo, { systemInstruction, contents, generationConfig }, limiteMs) {
  const modeloIA = getGenerativeModel(
    ai,
    { model: modelo, systemInstruction, ...(generationConfig ? { generationConfig } : {}) },
    { timeout: limiteMs }
  );
  try {
    const resultado = await modeloIA.generateContent({ contents });
    let texto = null;
    try {
      // text() ya deja fuera los "pensamientos"; lanza error si la respuesta fue bloqueada.
      texto = resultado.response.text()?.trim() || null;
    } catch (e) {
      texto = null;
    }
    return { estado: 200, texto, mensaje: '' };
  } catch (e) {
    const estado = estadoDelError(e);
    if (estado === null) {
      if (/fetch|network|failed to fetch/i.test(`${e?.code || ''} ${e?.message || ''}`)) {
        const sinRed = new Error(String(e?.message || e));
        sinRed.sinConexion = true;
        throw sinRed;
      }
      return { estado: 500, texto: null, mensaje: String(e?.message || e) };
    }
    return { estado, texto: null, mensaje: String(e?.message || e) };
  }
}

export { ErrorAsistente, MODELOS };

export function preguntarAlAsistente(historial) {
  return preguntarConConexion(historial, { llamar: llamarConFirebase });
}
