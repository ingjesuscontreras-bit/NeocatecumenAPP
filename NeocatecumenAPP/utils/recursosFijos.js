/**
 * utils/recursosFijos.js
 * Documentos que aparecen en Liturgia → Recursos para TODAS las comunidades
 * (las que ya existen y las nuevas), sin que el responsable tenga que agregarlos.
 *
 * Dos fuentes:
 *  1. RECURSOS_FIJOS (aquí abajo): siempre se ven, aunque no haya internet en Firebase.
 *  2. La colección "recursosGlobales" de Firestore: para agregar documentos sin tocar
 *     el código. Cada documento lleva los campos "titulo", "url" y, opcional, "orden".
 *     Necesita la regla de lectura en Firebase (ver el doc del proyecto).
 *
 * Solo enlaces públicos y oficiales: no subir copias de libros con derechos de autor.
 */
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase/config';

export const RECURSOS_FIJOS = [
  {
    titulo: 'Cantoral Resucitó (online)',
    url: 'https://neocatechumenaleiter.org/evangelizacion/cantoral-resucito/#sec-resucito-online',
  },
  {
    titulo: 'Catecismo de la Iglesia Católica',
    url: 'https://www.vatican.va/archive/catechism_sp/index_sp.html',
  },
  {
    titulo: 'Vocabulario de Teología Bíblica (Léon-Dufour)',
    url: 'https://leondufour.com/',
  },
];

/** Une los fijos con los de Firestore (sin repetir enlaces). Nunca lanza error. */
export async function obtenerRecursosGlobales() {
  let extra = [];
  try {
    const snap = await getDocs(collection(db, 'recursosGlobales'));
    extra = snap.docs
      .map((d) => d.data())
      .filter((r) => r && typeof r.titulo === 'string' && /^https?:\/\//i.test(r.url || ''))
      .sort((a, b) => (a.orden ?? 999) - (b.orden ?? 999));
  } catch (e) {
    // Sin permiso o sin conexión: se muestran solo los fijos
  }
  const vistos = new Set();
  return [...RECURSOS_FIJOS, ...extra].filter((r) => {
    if (vistos.has(r.url)) return false;
    vistos.add(r.url);
    return true;
  });
}
