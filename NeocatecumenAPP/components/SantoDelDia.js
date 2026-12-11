/**
 * components/SantoDelDia.js
 * Santo del día y santos patronos del país del teléfono.
 * (Antes estaba en Inicio; ahora se muestra en Liturgia.)
 */
import React, { useEffect, useState } from 'react';
import { View, TouchableOpacity, StyleSheet, Linking, Alert, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getLocales } from 'expo-localization';
import Text from './TextoEscalable';
import { informacionLiturgica, urlSantoDelDia } from '../utils/liturgia';
import { obtenerSanto, claveFecha } from '../utils/evangelio';
import { SANTOS_POR_PAIS } from '../utils/santosPais';
import { COLORS } from '../theme/colors';
import { SPACING, RADIUS, FONT, SOMBRA_TARJETA } from '../theme/layout';

// El país sale de la región configurada en el teléfono (Ajustes → Idioma y región).
// No pide permisos ni usa la ubicación.
const regionValida = (r) => (typeof r === 'string' && /^[A-Za-z]{2}$/.test(r) ? r.toUpperCase() : null);

function detectarPais() {
  try {
    for (const l of getLocales()) {
      const region = regionValida(l.regionCode);
      if (region) return region;
    }
  } catch (error) {
    // seguimos con el respaldo
  }
  try {
    const locale = Intl.DateTimeFormat().resolvedOptions().locale;
    const region = regionValida(locale.split('-').pop());
    if (region) return region;
  } catch (error) {
    // sin respaldo disponible
  }
  return null;
}

export default function SantoDelDia({ fecha }) {
  const hoy = fecha || new Date();
  const [codigoPais] = useState(() => detectarPais());
  const [santo, setSanto] = useState(null);
  const [cargando, setCargando] = useState(true);
  const claveHoy = claveFecha(hoy);

  useEffect(() => {
    let activo = true;
    setCargando(true);
    obtenerSanto(hoy)
      .then((nombre) => activo && setSanto(nombre))
      .catch(() => activo && setSanto(null))
      .finally(() => activo && setCargando(false));
    return () => {
      activo = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [claveHoy]);

  const info = informacionLiturgica(hoy);
  const datosPais = codigoPais ? SANTOS_POR_PAIS[codigoPais] : null;

  const abrir = async (url) => {
    try {
      await Linking.openURL(url);
    } catch (error) {
      Alert.alert('No se pudo abrir el enlace', 'Revisa tu conexión e inténtalo de nuevo.');
    }
  };

  return (
    <>
      <View style={styles.card}>
        <View style={styles.encabezado}>
          <Ionicons name="sparkles" size={22} color={COLORS.accent} />
          <Text style={styles.cardTitulo}>Santo del día</Text>
        </View>
        <Text style={styles.lineaSuave}>Hoy, {info.fechaCorta}</Text>

        {cargando && <ActivityIndicator color={COLORS.accent} style={{ marginBottom: SPACING.sm }} />}
        {!cargando && santo ? (
          <Text style={styles.santoDia} numberOfLines={4}>
            {santo}
          </Text>
        ) : null}

        <TouchableOpacity
          style={styles.botonSecundario}
          onPress={() => abrir(urlSantoDelDia(info.fechaCorta, santo))}
          activeOpacity={0.8}
        >
          <Ionicons name="open-outline" size={20} color={COLORS.primary} />
          <Text style={styles.botonSecundarioTexto}>{santo ? 'Ver más sobre este santo' : 'Ver el santo de hoy'}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <View style={styles.encabezado}>
          <Ionicons name="flag" size={22} color={COLORS.primary} />
          <Text style={styles.cardTitulo}>Santo de tu país</Text>
        </View>
        {datosPais ? (
          <>
            <Text style={styles.lineaSuave}>{datosPais.pais}</Text>
            {datosPais.santos.map((s) => (
              <View key={s.nombre} style={styles.santoPais}>
                <Text style={styles.santoNombre}>{s.nombre}</Text>
                <Text style={styles.lineaSuave}>Su fiesta: {s.fiesta}</Text>
              </View>
            ))}
          </>
        ) : (
          <Text style={styles.lineaSuave}>
            {codigoPais
              ? `Todavía no tenemos los patronos de tu país (${codigoPais}) en la lista.`
              : 'No pudimos saber tu país. Revisa la región en los ajustes de tu teléfono.'}
          </Text>
        )}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.sm + 2,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SOMBRA_TARJETA,
  },
  encabezado: { flexDirection: 'row', alignItems: 'center', marginBottom: SPACING.sm },
  cardTitulo: { fontSize: FONT.subtitulo + 1, fontWeight: '800', color: COLORS.text, marginLeft: SPACING.sm },
  lineaSuave: { fontSize: FONT.pequeno, color: COLORS.textMuted, marginBottom: SPACING.sm },
  santoDia: { fontSize: FONT.subtitulo, fontWeight: '700', color: COLORS.text, marginBottom: SPACING.sm },
  botonSecundario: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    borderRadius: RADIUS.sm + 4,
    marginTop: SPACING.xs,
  },
  botonSecundarioTexto: { color: COLORS.primary, fontSize: FONT.texto, fontWeight: '700', marginLeft: SPACING.sm },
  santoPais: { marginTop: SPACING.xs },
  santoNombre: { fontSize: FONT.subtitulo, fontWeight: '700', color: COLORS.text },
});
