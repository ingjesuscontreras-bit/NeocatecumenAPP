/**
 * utils/lecturas.js
 * Citas bíblicas de la Misa de un día cualquiera (Evangelizo.org, en español):
 * Primera lectura, Salmo (con su respuesta), Segunda lectura (si hay) y Evangelio.
 * El servicio solo da lecturas de unos 30 días antes y después de hoy.
 * Se guarda en el teléfono por día.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

const BASE = 'https://feed.evangelizo.org/v2/reader.php';
export const DIAS_RANGO = 30; // días hacia atrás y hacia adelante que se pueden consultar

const dos = (n) => String(n).padStart(2, '0');
const clave = (f) => `${f.getFullYear()}${dos(f.getMonth() + 1)}${dos(f.getDate())}`;
export const fechaISO = (f) => `${f.getFullYear()}-${dos(f.getMonth() + 1)}-${dos(f.getDate())}`;
export const urlLecturasEWTN = (f) => `https://www.ewtn.com/es/catolicismo/lecturas/${fechaISO(f)}`;

function limpiar(texto) {
  return String(texto || '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&laquo;/g, '«')
    .replace(/&raquo;/g, '»')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&amp;/g, '&')
    .replace(/[ \t]+\n/g, '\n')
    .trim();
}

async function pedir(parametros) {
  const consulta = Object.entries(parametros)
    .map(([k, v]) => `${k}=${encodeURIComponent(v)}`)
    .join('&');
  const controlador = new AbortController();
  const temporizador = setTimeout(() => controlador.abort(), 12000);
  try {
    const r = await fetch(`${BASE}?${consulta}`, { signal: controlador.signal });
    if (!r.ok) throw new Error(`Error ${r.status}`);
    return limpiar(await r.text());
  } finally {
    clearTimeout(temporizador);
  }
}

// Una cita es corta y lleva números (ej. "Isaías 40, 25-31")
const pareceCita = (t) => !!t && t.length <= 140 && /\d/.test(t) && !/error|not found/i.test(t);

async function citaDe(fechaClave, content) {
  for (const tipo of ['reading_lt', 'title', 'reading_st']) {
    try {
      const linea = (await pedir({ date: fechaClave, type: tipo, lang: 'SP', content })).split('\n')[0].trim();
      if (pareceCita(linea)) return linea;
    } catch (e) {
      // probar el siguiente tipo
    }
  }
  return '';
}

// Busca la respuesta del salmo ("R/. ..." o "R. ...") dentro del texto
function respuestaSalmo(texto) {
  const m = String(texto || '').match(/(?:^|\n)\s*R\s*[\/.]{1,2}\s*([^\n]{3,160})/);
  return m ? m[1].trim() : '';
}

/**
 * Devuelve { primera, salmo, respuestaSalmo, segunda, evangelio } (textos de cita;
 * vacío si no aplica) o lanza un error si no hay conexión o la fecha está fuera de rango.
 */
export async function obtenerLecturas(fecha) {
  const k = clave(fecha);
  const claveCache = `lecturas1:${k}`;
  try {
    const guardado = await AsyncStorage.getItem(claveCache);
    if (guardado) return JSON.parse(guardado);
  } catch (e) {
    // seguimos sin caché
  }

  const [primera, salmo, segunda, evangelio, textoSalmo] = await Promise.all([
    citaDe(k, 'FR'),
    citaDe(k, 'PS'),
    citaDe(k, 'SR'),
    citaDe(k, 'GSP'),
    pedir({ date: k, type: 'reading', lang: 'SP', content: 'PS' }).catch(() => ''),
  ]);

  if (!primera && !evangelio) {
    throw new Error('No hay lecturas para esa fecha');
  }

  const resultado = { primera, salmo, respuestaSalmo: respuestaSalmo(textoSalmo), segunda, evangelio };
  try {
    await AsyncStorage.setItem(claveCache, JSON.stringify(resultado));
  } catch (e) {
    // sin importancia
  }
  return resultado;
}

/** ¿Se pueden pedir lecturas de esta fecha? */
export function dentroDeRango(fecha, hoy = new Date()) {
  const a = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
  const b = new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate());
  const dias = Math.round((b - a) / 86400000);
  return Math.abs(dias) <= DIAS_RANGO;
}
