/**
 * utils/compartirWhatsApp.js
 * Abre WhatsApp con un mensaje ya escrito. El responsable solo elige el grupo
 * y toca enviar. (WhatsApp no permite que una app publique sola en un grupo.)
 */
import { Linking, Platform } from 'react-native';
import { avisar } from './dialogos';

const PIE = '\n\n_Más detalles en NeocatecumenAPP._';

export function textoAviso(aviso, nombreComunidad) {
  const partes = [`📢 *Aviso${nombreComunidad ? ` – ${nombreComunidad}` : ''}*`, `*${aviso.titulo}*`];
  if (aviso.mensaje) partes.push(aviso.mensaje);
  if (aviso.lugar) partes.push(`📍 ${aviso.lugar}`);
  if (aviso.enlace) partes.push(`🔗 ${aviso.enlace}`);
  return partes.join('\n') + PIE;
}

export function textoEncuentro(c, nombreComunidad) {
  const partes = [`📅 *Encuentro${nombreComunidad ? ` – ${nombreComunidad}` : ''}*`, `*${c.titulo}*`];
  partes.push(`🗓️ ${c.fecha}${c.hora ? `  ·  🕗 ${c.hora}` : ''}`);
  if (c.lugar) partes.push(`📍 ${c.lugar}`);
  return partes.join('\n') + PIE;
}

export async function compartirEnWhatsApp(texto) {
  const codificado = encodeURIComponent(texto);
  const web = `https://wa.me/?text=${codificado}`;

  if (Platform.OS === 'web') {
    window.open(web, '_blank');
    return;
  }
  try {
    // Primero la app de WhatsApp; si no abre, la versión por enlace
    await Linking.openURL(`whatsapp://send?text=${codificado}`);
  } catch (e) {
    try {
      await Linking.openURL(web);
    } catch (e2) {
      avisar('No se pudo abrir WhatsApp', 'Revisa que WhatsApp esté instalado en este teléfono.');
    }
  }
}
