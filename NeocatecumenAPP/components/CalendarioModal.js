/**
 * components/CalendarioModal.js
 * Ventana flotante con un calendario de un mes. Tocas un día y se cierra
 * devolviendo esa fecha. Los días fuera de "dentroDeRango" se ven apagados.
 * Funciona igual en Android, iPhone y la web.
 */
import React, { useEffect, useState } from 'react';
import { Modal, View, TouchableOpacity, StyleSheet, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Text from './TextoEscalable';
import { COLORS } from '../theme/colors';
import { SPACING, RADIUS, FONT } from '../theme/layout';

const MESES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];
const CABECERA = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

const mismoDia = (a, b) =>
  a && b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

export default function CalendarioModal({ visible, seleccion, onElegir, onCerrar, permitido = () => true, titulo }) {
  const base = seleccion || new Date();
  const [mes, setMes] = useState(new Date(base.getFullYear(), base.getMonth(), 1));
  const hoy = new Date();

  // Al abrir, mostrar el mes del día elegido
  useEffect(() => {
    if (visible) {
      const b = seleccion || new Date();
      setMes(new Date(b.getFullYear(), b.getMonth(), 1));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  const primerDia = (mes.getDay() + 6) % 7; // lunes = 0
  const diasMes = new Date(mes.getFullYear(), mes.getMonth() + 1, 0).getDate();
  const celdas = [
    ...Array.from({ length: primerDia }, () => null),
    ...Array.from({ length: diasMes }, (_, i) => new Date(mes.getFullYear(), mes.getMonth(), i + 1)),
  ];
  while (celdas.length % 7) celdas.push(null);
  const semanas = [];
  for (let i = 0; i < celdas.length; i += 7) semanas.push(celdas.slice(i, i + 7));

  const cambiarMes = (n) => setMes(new Date(mes.getFullYear(), mes.getMonth() + n, 1));

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCerrar}>
      <Pressable style={styles.fondo} onPress={onCerrar} accessibilityLabel="Cerrar calendario">
        <Pressable style={styles.caja} onPress={() => {}}>
          {titulo ? <Text style={styles.titulo}>{titulo}</Text> : null}

          <View style={styles.cabeceraMes}>
            <TouchableOpacity onPress={() => cambiarMes(-1)} style={styles.flecha} accessibilityLabel="Mes anterior">
              <Ionicons name="chevron-back" size={26} color={COLORS.primary} />
            </TouchableOpacity>
            <Text style={styles.nombreMes}>
              {MESES[mes.getMonth()]} {mes.getFullYear()}
            </Text>
            <TouchableOpacity onPress={() => cambiarMes(1)} style={styles.flecha} accessibilityLabel="Mes siguiente">
              <Ionicons name="chevron-forward" size={26} color={COLORS.primary} />
            </TouchableOpacity>
          </View>

          <View style={styles.fila}>
            {CABECERA.map((d) => (
              <Text key={d} style={styles.diaSemana}>
                {d}
              </Text>
            ))}
          </View>

          {semanas.map((semana, i) => (
            <View key={i} style={styles.fila}>
              {semana.map((dia, j) => {
                if (!dia) return <View key={j} style={styles.celda} />;
                const activo = permitido(dia);
                const elegido = mismoDia(dia, seleccion);
                const esHoy = mismoDia(dia, hoy);
                return (
                  <TouchableOpacity
                    key={j}
                    style={styles.celda}
                    disabled={!activo}
                    onPress={() => onElegir(dia)}
                    accessibilityRole="button"
                    accessibilityLabel={`${dia.getDate()} de ${MESES[dia.getMonth()]}`}
                  >
                    <View style={[styles.circulo, esHoy && styles.circuloHoy, elegido && styles.circuloElegido]}>
                      <Text
                        style={[
                          styles.numero,
                          !activo && styles.numeroApagado,
                          esHoy && styles.numeroHoy,
                          elegido && styles.numeroElegido,
                        ]}
                      >
                        {dia.getDate()}
                      </Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          ))}

          <View style={styles.pie}>
            <TouchableOpacity style={styles.botonHoy} onPress={() => onElegir(new Date())}>
              <Text style={styles.botonHoyTexto}>Hoy</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.botonCerrar} onPress={onCerrar}>
              <Text style={styles.botonCerrarTexto}>Cerrar</Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fondo: {
    flex: 1,
    backgroundColor: 'rgba(20, 16, 40, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.md,
  },
  caja: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
  },
  titulo: { fontSize: FONT.subtitulo, fontWeight: '800', color: COLORS.text, textAlign: 'center', marginBottom: SPACING.sm },
  cabeceraMes: { flexDirection: 'row', alignItems: 'center', marginBottom: SPACING.sm },
  flecha: { padding: SPACING.sm },
  nombreMes: { flex: 1, textAlign: 'center', fontSize: FONT.subtitulo + 1, fontWeight: '800', color: COLORS.text },
  fila: { flexDirection: 'row' },
  diaSemana: {
    flex: 1,
    textAlign: 'center',
    fontSize: FONT.pequeno,
    fontWeight: '700',
    color: COLORS.textMuted,
    marginBottom: SPACING.xs,
  },
  celda: { flex: 1, aspectRatio: 1, alignItems: 'center', justifyContent: 'center' },
  circulo: { width: '86%', height: '86%', borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  circuloHoy: { borderWidth: 2, borderColor: COLORS.primary },
  circuloElegido: { backgroundColor: COLORS.primary },
  numero: { fontSize: FONT.texto, fontWeight: '600', color: COLORS.text },
  numeroApagado: { color: COLORS.border },
  numeroHoy: { color: COLORS.primary, fontWeight: '800' },
  numeroElegido: { color: '#FFFFFF', fontWeight: '800' },
  pie: { flexDirection: 'row', justifyContent: 'space-between', marginTop: SPACING.md },
  botonHoy: {
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    borderRadius: RADIUS.sm + 4,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.lg,
  },
  botonHoyTexto: { color: COLORS.primary, fontWeight: '700', fontSize: FONT.texto - 1 },
  botonCerrar: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.sm + 4,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.lg,
  },
  botonCerrarTexto: { color: '#FFFFFF', fontWeight: '700', fontSize: FONT.texto - 1 },
});
