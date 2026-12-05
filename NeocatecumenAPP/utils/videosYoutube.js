/**
 * utils/videosYoutube.js
 * Lee la lista pública de videos recientes de un canal de YouTube (feed RSS)
 * y encuentra el último video cuyo título contenga una palabra (por ejemplo "LAUDES").
 *
 * En la web el navegador no deja leer el feed de YouTube (igual que pasa con Noticias),
 * así que ahí devolvemos una lista vacía y la pantalla muestra el enlace al canal.
 */
import { Platform } from 'react-native';

// Canal de los Laudes (hermanos del Camino)
export const CANAL_LAUDES = {
  id: 'UCA1cBOnc9EB11vcLCRkHW-g',
  nombre: 'Rezar en todo tiempo',
};

// Canal del Evangelio del día
export const CANAL_EVANGELIO = {
  id: 'UCkKfvTRsCPJRpkA9XtHEMvw',
  nombre: 'Evangelio del día',
};

export const urlCanal = (canalId) => `https://www.youtube.com/channel/${canalId}/videos`;
// Búsqueda dentro del canal (se usa cuando no se pudo leer la lista de videos)
export const urlBusquedaEnCanal = (canalId, texto) =>
  `https://www.youtube.com/channel/${canalId}/search?query=${encodeURIComponent(texto)}`;
export const urlVideo = (videoId) => `https://www.youtube.com/watch?v=${videoId}`;
export const miniatura = (videoId) => `https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`;

const decodificar = (t) =>
  (t || '')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');

// Convierte el XML del feed en [{ id, titulo, publicado }]
export function leerFeed(xml) {
  const videos = [];
  const entradas = (xml || '').match(/<entry>[\s\S]*?<\/entry>/g) || [];
  for (const e of entradas) {
    const id = (e.match(/<yt:videoId>([^<]+)<\/yt:videoId>/) || [])[1];
    const titulo = (e.match(/<title>([\s\S]*?)<\/title>/) || [])[1];
    const publicado = (e.match(/<published>([^<]+)<\/published>/) || [])[1];
    if (id && titulo) videos.push({ id: id.trim(), titulo: decodificar(titulo.trim()), publicado: publicado || null });
  }
  return videos;
}

const cache = {}; // en memoria, por canal y por día

export async function videosRecientes(canalId) {
  if (Platform.OS === 'web') return [];
  const hoy = new Date().toDateString();
  if (cache[canalId] && cache[canalId].dia === hoy) return cache[canalId].videos;
  try {
    const respuesta = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${canalId}`);
    if (!respuesta.ok) return [];
    const videos = leerFeed(await respuesta.text());
    cache[canalId] = { dia: hoy, videos };
    return videos;
  } catch (error) {
    console.log('videosRecientes:', error?.message || error);
    return [];
  }
}

// El primer video (el más reciente) cuyo título coincide con la palabra.
// Con "oSiNoElUltimo", si ninguno coincide devuelve el video más reciente del canal.
export function ultimoCon(videos, palabra, oSiNoElUltimo = false) {
  const re = new RegExp(palabra, 'i');
  return videos.find((v) => re.test(v.titulo)) || (oSiNoElUltimo ? videos[0] || null : null);
}

export function textoPublicado(fechaIso) {
  if (!fechaIso) return '';
  const f = new Date(fechaIso);
  if (isNaN(f.getTime())) return '';
  const hoy = new Date();
  const ayer = new Date();
  ayer.setDate(hoy.getDate() - 1);
  if (f.toDateString() === hoy.toDateString()) return 'Publicado hoy';
  if (f.toDateString() === ayer.toDateString()) return 'Publicado ayer';
  const meses = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  return `Publicado el ${f.getDate()} ${meses[f.getMonth()]}`;
}
