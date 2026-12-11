/**
 * screens/LecturasDiaScreen.js
 * Citas de las lecturas de la Misa de un día: Primera lectura, Salmo,
 * Segunda lectura (si hay) y Aleluya / Evangelio. Se abre desde Liturgia.
 * Props: fecha (Date), onVolver(), onCambiarFecha(Date)
 */
import React, { useEffect, useState } from 'react';
import { View, TouchableOpacity, ScrollView, StyleSheet, BackHandler, ActivityIndicator, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Text from '../components/TextoEscalable';
import CalendarioModal from '../components/CalendarioModal';
import { usePantallaAncha } from '../utils/pantallaAncha';
import { informacionLiturgica } from '../utils/liturgia';
import { obtenerLecturas, dentroDeRango, urlLecturasEWTN } from '../utils/lecturas';
import { COLORS } from '../theme/colors';
import { SPACING, RADIUS, FONT, SOMBRA_TARJETA } from '../theme/layout';

const DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
export const textoDia = (f) => `${DIAS[f.getDay()]} ${f.getDate()} de ${MESES[f.getMonth()]}`;

const sumarDias = (f, n) => new Date(f.getFullYear(), f.getMonth(), f.getDate() + n);

function Lectura({ numero, etiqueta, cita, extra, color = COLORS.primary }) {
  return (
    <View style={styles.lectura}>
      <View style={[styles.numero, { backgroundColor: color }]}>
        <Text style={styles.numeroTexto}>{numero}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.etiqueta}>{etiqueta}</Text>
        <Text style={styles.cita}>{cita}</Text>
        {extra ? <Text style={styles.extra}>{extra}</Text> : null}
      </View>
    </View>
  );
}

export default function LecturasDiaScreen({ fecha, onVolver, onCambiarFecha }) {
  const ancha = usePantallaAncha();
  const [estado, setEstado] = useState({ cargando: true, datos: null, error: false });
  const [calendario, setCalendario] = useState(false);

  // Botón físico "atrás" de Android
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      onVolver?.();
      return true;
    });
    return () => sub.remove();
  }, [onVolver]);

  useEffect(() => {
    let activo = true;
    setEstado({ cargando: true, datos: null, error: false });
    obtenerLecturas(fecha)
      .then((datos) => activo && setEstado({ cargando: false, datos, error: false }))
      .catch(() => activo && setEstado({ cargando: false, datos: null, error: true }));
    return () => {
      activo = false;
    };
  }, [fecha]);

  const info = informacionLiturgica(fecha);
  const anterior = sumarDias(fecha, -1);
  const siguiente = sumarDias(fecha, 1);
  const { cargando, datos, error } = estado;

  let n = 0;
  return (
    <View style={styles.container}>
      <View style={[styles.marco, ancha && styles.marcoAncho]}>
        {/* Cabecera */}
        <View style={styles.cabecera}>
          <TouchableOpacity onPress={onVolver} style={styles.botonAtras} accessibilityLabel="Volver">
            <Ionicons name="arrow-back" size={26} color={COLORS.primary} />
          </TouchableOpacity>
          <Text style={styles.cabeceraTitulo}>Lecturas de la Misa</Text>
          <TouchableOpacity onPress={() => setCalendario(true)} style={styles.botonAtras} accessibilityLabel="Elegir otro día">
            <Ionicons name="calendar" size={26} color={COLORS.primary} />
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent}>
          {/* Fecha y cambio de día */}
          <View style={styles.cardFecha}>
            <View style={styles.filaFecha}>
              <TouchableOpacity
                disabled={!dentroDeRango(anterior)}
                onPress={() => onCambiarFecha(anterior)}
                style={[styles.flecha, !dentroDeRango(anterior) && { opacity: 0.3 }]}
                accessibilityLabel="Día anterior"
              >
                <Ionicons name="chevron-back" size={28} color="#FFFFFF" />
              </TouchableOpacity>
              <TouchableOpacity style={{ flex: 1 }} onPress={() => setCalendario(true)}>
                <Text style={styles.fecha}>{textoDia(fecha)}</Text>
                <Text style={styles.fechaLinea}>
                  {info.titulo}
                  {info.anioFerial ? ` (${info.anioFerial})` : ''}
                </Text>
                <Text style={styles.fechaSuave}>Tiempo: {info.tiempo}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                disabled={!dentroDeRango(siguiente)}
                onPress={() => onCambiarFecha(siguiente)}
                style={[styles.flecha, !dentroDeRango(siguiente) && { opacity: 0.3 }]}
                accessibilityLabel="Día siguiente"
              >
                <Ionicons name="chevron-forward" size={28} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Lecturas */}
          <View style={styles.cardLecturas}>
            {cargando && (
              <View style={styles.centro}>
                <ActivityIndicator color={COLORS.primary} size="large" />
                <Text style={styles.suave}>Buscando las lecturas…</Text>
              </View>
            )}

            {!cargando && error && (
              <View style={styles.centro}>
                <Ionicons name="cloud-offline-outline" size={32} color={COLORS.textMuted} />
                <Text style={styles.suave}>
                  No se pudieron cargar las citas de este día. Revisa tu conexión, o ábrelas en la página completa.
                </Text>
              </View>
            )}

            {!cargando && datos && (
              <>
                {datos.primera ? <Lectura numero={++n} etiqueta="Primera lectura" cita={datos.primera} /> : null}
                {datos.salmo ? (
                  <Lectura
                    numero={++n}
                    etiqueta="Salmo responsorial"
                    cita={datos.salmo}
                    extra={datos.respuestaSalmo ? `R. ${datos.respuestaSalmo}` : ''}
                    color={COLORS.accent}
                  />
                ) : null}
                {datos.segunda ? <Lectura numero={++n} etiqueta="Segunda lectura" cita={datos.segunda} /> : null}
                {datos.evangelio ? (
                  <Lectura numero={++n} etiqueta="Aleluya y Evangelio" cita={datos.evangelio} color="#B3261E" />
                ) : null}
              </>
            )}
          </View>

          <TouchableOpacity
            style={styles.botonPrincipal}
            onPress={() => Linking.openURL(urlLecturasEWTN(fecha)).catch(() => {})}
            activeOpacity={0.85}
          >
            <Ionicons name="reader-outline" size={22} color="#FFFFFF" />
            <Text style={styles.botonPrincipalTexto}>Leer los textos completos</Text>
          </TouchableOpacity>

          <Text style={styles.credito}>
            Citas: Evangelizo.org. Textos completos: EWTN. Se pueden consultar 30 días antes y después de hoy.
          </Text>
        </ScrollView>
      </View>

      <CalendarioModal
        visible={calendario}
        seleccion={fecha}
        titulo="Elige el día"
        permitido={(d) => dentroDeRango(d)}
        onCerrar={() => setCalendario(false)}
        onElegir={(d) => {
          setCalendario(false);
          onCambiarFecha(d);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  marco: { flex: 1 },
  marcoAncho: { width: '100%', maxWidth: 820, alignSelf: 'center' },
  scrollContent: { padding: SPACING.lg - 4, paddingBottom: SPACING.xl + 28 },
  cabecera: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.sm,
    backgroundColor: COLORS.card,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  botonAtras: { padding: SPACING.sm },
  cabeceraTitulo: { flex: 1, fontSize: FONT.subtitulo + 2, fontWeight: '800', color: COLORS.text, marginLeft: SPACING.xs },

  cardFecha: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xs,
    ...SOMBRA_TARJETA,
  },
  filaFecha: { flexDirection: 'row', alignItems: 'center' },
  flecha: { padding: SPACING.sm },
  fecha: { fontSize: FONT.subtitulo + 2, fontWeight: '800', color: '#FFFFFF', textAlign: 'center' },
  fechaLinea: { fontSize: FONT.texto - 1, color: '#FFFFFF', textAlign: 'center', marginTop: 2 },
  fechaSuave: { fontSize: FONT.pequeno, color: '#D9D3F5', textAlign: 'center', marginTop: 2 },

  cardLecturas: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
    marginTop: SPACING.md,
    minHeight: 140,
    ...SOMBRA_TARJETA,
  },
  centro: { alignItems: 'center', justifyContent: 'center', paddingVertical: SPACING.lg },
  suave: { fontSize: FONT.texto - 1, color: COLORS.textMuted, textAlign: 'center', marginTop: SPACING.sm },
  lectura: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: SPACING.sm + 2,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  numero: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm + 4,
    marginTop: 2,
  },
  numeroTexto: { color: '#FFFFFF', fontWeight: '800', fontSize: FONT.texto - 1 },
  etiqueta: { fontSize: FONT.pequeno, fontWeight: '700', color: COLORS.textMuted, textTransform: 'uppercase' },
  cita: { fontSize: FONT.subtitulo + 1, fontWeight: '800', color: COLORS.text, marginTop: 2 },
  extra: { fontSize: FONT.texto - 1, fontStyle: 'italic', color: COLORS.text, marginTop: SPACING.xs },

  botonPrincipal: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 54,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.sm + 4,
    marginTop: SPACING.md,
  },
  botonPrincipalTexto: { color: '#FFFFFF', fontWeight: '700', fontSize: FONT.texto, marginLeft: SPACING.sm },
  credito: { fontSize: FONT.pequeno - 1, color: COLORS.textMuted, textAlign: 'center', marginTop: SPACING.lg },
});
