/**
 * components/BotonComoLlegar.js
 * Botón "Cómo llegar" para el lugar de un encuentro.
 *  - Si el lugar es un enlace (Google Maps, Waze...), lo abre directo.
 *  - En Android abre el selector del teléfono con las apps de mapas instaladas.
 *  - En iPhone y en la web muestra una ventanita para elegir Google Maps, Apple Maps o Waze.
 */
import React, { useState } from 'react';
import { Modal, Pressable, TouchableOpacity, View, StyleSheet, Linking, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Text from './TextoEscalable';
import { avisar } from '../utils/dialogos';
import { COLORS } from '../theme/colors';
import { SPACING, RADIUS, FONT } from '../theme/layout';

const esEnlace = (t) => /^https?:\/\//i.test((t || '').trim());

const OPCIONES = [
  { nombre: 'Google Maps', icono: 'logo-google', url: (q) => `https://www.google.com/maps/search/?api=1&query=${q}` },
  { nombre: 'Apple Maps', icono: 'logo-apple', url: (q) => `https://maps.apple.com/?q=${q}` },
  { nombre: 'Waze', icono: 'car-outline', url: (q) => `https://waze.com/ul?q=${q}&navigate=yes` },
];

async function abrir(url) {
  try {
    await Linking.openURL(url);
  } catch (e) {
    avisar('No se pudo abrir el mapa', 'Inténtalo con otra aplicación.');
  }
}

export default function BotonComoLlegar({ lugar }) {
  const [menu, setMenu] = useState(false);
  if (!lugar || !lugar.trim()) return null;
  const texto = lugar.trim();

  const alTocar = async () => {
    if (esEnlace(texto)) return abrir(texto);
    if (Platform.OS === 'android') {
      // El teléfono pregunta con qué app abrirlo (Google Maps, Waze, etc.)
      try {
        await Linking.openURL(`geo:0,0?q=${encodeURIComponent(texto)}`);
        return;
      } catch (e) {
        return abrir(OPCIONES[0].url(encodeURIComponent(texto)));
      }
    }
    setMenu(true);
  };

  return (
    <>
      <TouchableOpacity style={styles.boton} onPress={alTocar} accessibilityRole="button" accessibilityLabel="Cómo llegar">
        <Ionicons name="navigate" size={18} color="#FFFFFF" />
        <Text style={styles.botonTexto}>Cómo llegar</Text>
      </TouchableOpacity>

      <Modal visible={menu} transparent animationType="fade" onRequestClose={() => setMenu(false)}>
        <Pressable style={styles.fondo} onPress={() => setMenu(false)}>
          <Pressable style={styles.caja} onPress={() => {}}>
            <Text style={styles.titulo}>Abrir con…</Text>
            <Text style={styles.lugar} numberOfLines={2}>
              📍 {texto}
            </Text>
            {OPCIONES.map((o) => (
              <TouchableOpacity
                key={o.nombre}
                style={styles.opcion}
                onPress={() => {
                  setMenu(false);
                  abrir(o.url(encodeURIComponent(texto)));
                }}
              >
                <Ionicons name={o.icono} size={22} color={COLORS.primary} />
                <Text style={styles.opcionTexto}>{o.nombre}</Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity style={styles.cancelar} onPress={() => setMenu(false)}>
              <Text style={styles.cancelarTexto}>Cancelar</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  boton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: COLORS.primary,
    borderRadius: 20,
    paddingVertical: SPACING.xs + 2,
    paddingHorizontal: SPACING.md,
    marginTop: SPACING.sm,
    minHeight: 40,
  },
  botonTexto: { color: '#FFFFFF', fontWeight: '700', fontSize: FONT.texto - 2, marginLeft: SPACING.xs + 2 },
  fondo: { flex: 1, backgroundColor: 'rgba(20,16,40,0.55)', justifyContent: 'center', alignItems: 'center', padding: SPACING.md },
  caja: { width: '100%', maxWidth: 380, backgroundColor: COLORS.card, borderRadius: RADIUS.lg, padding: SPACING.md },
  titulo: { fontSize: FONT.subtitulo + 1, fontWeight: '800', color: COLORS.text, textAlign: 'center' },
  lugar: { fontSize: FONT.texto - 2, color: COLORS.textMuted, textAlign: 'center', marginVertical: SPACING.sm },
  opcion: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 52,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm + 4,
    paddingHorizontal: SPACING.md,
    marginTop: SPACING.sm,
  },
  opcionTexto: { fontSize: FONT.texto, fontWeight: '600', color: COLORS.text, marginLeft: SPACING.sm + 4 },
  cancelar: { alignItems: 'center', paddingVertical: SPACING.sm + 2, marginTop: SPACING.sm },
  cancelarTexto: { color: COLORS.primary, fontWeight: '700', fontSize: FONT.texto - 1 },
});
