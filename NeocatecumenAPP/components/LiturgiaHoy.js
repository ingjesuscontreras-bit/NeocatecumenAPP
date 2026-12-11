import React, { useCallback, useState } from 'react';
import { View, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import Text from './TextoEscalable';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { informacionLiturgica } from '../utils/liturgia';
import EvangelioDia from './EvangelioDia';
import { COLORS } from '../theme/colors';
import { SPACING, RADIUS, FONT } from '../theme/layout';

export default function LiturgiaHoy() {
  const navigation = useNavigation();
  const [hoy, setHoy] = useState(new Date());

  // Actualiza la fecha cada vez que entras a la pestaña
  useFocusEffect(
    useCallback(() => {
      setHoy(new Date());
    }, [])
  );

  const info = informacionLiturgica(hoy);

  return (
    <ScrollView contentContainerStyle={styles.contenido}>
      {/* ---------- Liturgia de las Horas (solo información general) ---------- */}
      <View style={styles.card}>
        <View style={styles.encabezado}>
          <Ionicons name="book" size={22} color={COLORS.primary} />
          <Text style={styles.cardTitulo}>Liturgia de las Horas</Text>
        </View>

        <Text style={styles.fecha}>{info.fechaTexto}</Text>
        <Text style={styles.linea}>
          {info.titulo}
          {info.anioFerial ? ` (${info.anioFerial})` : ''}
        </Text>
        <Text style={styles.lineaSuave}>
          Tiempo: {info.tiempo}
          {info.salterio ? `  ·  Salterio: ${info.salterio}ª semana` : ''}
        </Text>

        <TouchableOpacity
          style={styles.fila}
          onPress={() => navigation.navigate('Liturgia')}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-forward-circle-outline" size={22} color={COLORS.primary} />
          <Text style={styles.filaTexto}>Rezar las horas y leer la Misa del día</Text>
          <Ionicons name="chevron-forward" size={20} color={COLORS.textMuted} />
        </TouchableOpacity>
      </View>

      {/* ---------- Evangelio del día ---------- */}
      <EvangelioDia fecha={hoy} />

      {/* El Santo del día y el de tu país ahora están en Liturgia */}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenido: { padding: SPACING.md, paddingBottom: SPACING.xl + 20 },
  card: {
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  encabezado: { flexDirection: 'row', alignItems: 'center', marginBottom: SPACING.sm },
  cardTitulo: { fontSize: FONT.subtitulo + 1, fontWeight: '800', color: COLORS.text, marginLeft: SPACING.sm },
  fecha: { fontSize: FONT.subtitulo, fontWeight: '700', color: COLORS.text, marginBottom: SPACING.xs },
  linea: { fontSize: FONT.texto, color: COLORS.text, marginBottom: SPACING.xs },
  lineaSuave: { fontSize: FONT.pequeno, color: COLORS.textMuted, marginBottom: SPACING.sm },
  santoDia: { fontSize: FONT.subtitulo, fontWeight: '700', color: COLORS.text, lineHeight: 24, marginBottom: SPACING.sm },
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 48,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.sm + 2,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: SPACING.md - 2,
    marginTop: SPACING.xs,
  },
  filaTexto: { flex: 1, fontSize: FONT.texto - 1, fontWeight: '600', color: COLORS.text, marginLeft: SPACING.sm + 2 },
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