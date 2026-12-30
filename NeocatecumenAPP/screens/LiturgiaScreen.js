/**
 * screens/LiturgiaScreen.js
 * Sirve a dos pestañas:
 *  - seccion="liturgia": fecha, Escuchar, Misa del día, Evangelio, lecturas por día,
 *    Santos y Liturgia de las Horas.
 *  - seccion="oraciones": Rosario, oraciones y Ritos (OracionesScreen), más devociones,
 *    el Asistente y los Recursos.
 */
import React, { useCallback, useEffect, useState } from 'react';
import { View, TouchableOpacity, ScrollView, StyleSheet, Linking, Alert, ActivityIndicator, BackHandler } from 'react-native';
import Text from '../components/TextoEscalable';
import AsistenteScreen from './AsistenteScreen';
import OracionesScreen from './OracionesScreen';
import LecturasDiaScreen, { textoDia } from './LecturasDiaScreen';
import CalendarioModal from '../components/CalendarioModal';
import SantoDelDia from '../components/SantoDelDia';
import EvangelioDia from '../components/EvangelioDia';
import { dentroDeRango } from '../utils/lecturas';
import { RECURSOS_FIJOS, obtenerRecursosGlobales } from '../utils/recursosFijos';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase/config';
import { useComunidad } from '../context/ComunidadContext';
import { informacionLiturgica, HORAS, urlHora, URL_LECTURAS } from '../utils/liturgia';
import { usePantallaAncha } from '../utils/pantallaAncha';
import EscucharHoy from '../components/EscucharHoy';
import { COLORS } from '../theme/colors';
import { SPACING, RADIUS, FONT, SOMBRA_TARJETA } from '../theme/layout';

const URL_MISAL = 'http://www.ibreviary.com/m2/messale.php?b=1&lang=es';
const URL_ORACIONES = 'http://www.ibreviary.com/m2/preghiere.php?b=1&lang=es';

async function abrirEnlace(url) {
  if (!/^https?:\/\//i.test(url)) {
    Alert.alert('Enlace no válido', 'Solo se pueden abrir enlaces web (http o https).');
    return;
  }
  try {
    await Linking.openURL(url);
  } catch (error) {
    Alert.alert('No se pudo abrir el enlace', 'Revisa tu conexión e inténtalo de nuevo.');
  }
}

function Fila({ icono, texto, onPress, color = COLORS.primary }) {
  return (
    <TouchableOpacity style={styles.fila} onPress={onPress} activeOpacity={0.7}>
      <Ionicons name={icono} size={22} color={color} />
      <Text style={styles.filaTexto}>{texto}</Text>
      <Ionicons name="chevron-forward" size={20} color={COLORS.textMuted} />
    </TouchableOpacity>
  );
}

// Una línea con las lecturas de hoy y un botón para elegir otro día en el calendario
function LineaLecturas({ hoy, onAbrir, onCalendario }) {
  return (
    <View style={styles.lineaLecturas}>
      <TouchableOpacity style={styles.lineaLecturasPrincipal} onPress={onAbrir} activeOpacity={0.7}>
        <Ionicons name="reader-outline" size={22} color={COLORS.accent} />
        <View style={{ flex: 1, marginLeft: SPACING.sm + 4 }}>
          <Text style={styles.filaTextoSolo}>Lecturas de hoy</Text>
          <Text style={styles.lineaLecturasFecha}>{textoDia(hoy)}</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={COLORS.textMuted} />
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.botonCalendario}
        onPress={onCalendario}
        accessibilityRole="button"
        accessibilityLabel="Elegir otro día en el calendario"
      >
        <Ionicons name="calendar" size={24} color="#FFFFFF" />
        <Text style={styles.botonCalendarioTexto}>Otro día</Text>
      </TouchableOpacity>
    </View>
  );
}

export default function LiturgiaScreen({ seccion = 'liturgia' }) {
  const { comunidadId } = useComunidad();
  const esOraciones = seccion === 'oraciones';
  const ancha = usePantallaAncha();
  const [hoy, setHoy] = useState(new Date());
  const [recursos, setRecursos] = useState([]);
  const [globales, setGlobales] = useState(RECURSOS_FIJOS); // documentos para todas las comunidades
  const [cargando, setCargando] = useState(true);
  const [mostrarAsistente, setMostrarAsistente] = useState(false);
  const [fechaLecturas, setFechaLecturas] = useState(null); // si tiene fecha, se muestran las lecturas de ese día
  const [calendario, setCalendario] = useState(false);

  // Botón físico "atrás" de Android: cierra el asistente y vuelve a Liturgia
  useEffect(() => {
    if (!mostrarAsistente) return undefined;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      setMostrarAsistente(false);
      return true;
    });
    return () => sub.remove();
  }, [mostrarAsistente]);

  const cargar = useCallback(async () => {
    // Sin comunidad no se muestran recursos: ni los fijos ni los de una comunidad
    if (!comunidadId) {
      setGlobales([]);
      setRecursos([]);
      setCargando(false);
      return;
    }
    obtenerRecursosGlobales().then(setGlobales);
    try {
      const snap = await getDocs(collection(db, 'comunidades', comunidadId, 'recursos'));
      const lista = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      lista.sort((a, b) => (a.creadoEn || '').localeCompare(b.creadoEn || ''));
      setRecursos(lista);
    } catch (error) {
      console.log('Error cargando recursos:', error);
    } finally {
      setCargando(false);
    }
  }, [comunidadId]);

  useFocusEffect(
    useCallback(() => {
      setHoy(new Date());
      cargar();
    }, [cargar])
  );

  const info = informacionLiturgica(hoy);

  // Lecturas de otro día (pantalla propia, con su botón de volver)
  if (fechaLecturas) {
    return (
      <LecturasDiaScreen
        fecha={fechaLecturas}
        onVolver={() => setFechaLecturas(null)}
        onCambiarFecha={setFechaLecturas}
      />
    );
  }

  if (mostrarAsistente) {
    return (
      <View style={ancha ? styles.asistenteAncho : styles.asistenteNormal}>
        <AsistenteScreen onVolver={() => setMostrarAsistente(false)} />
      </View>
    );
  }

  // ---------------- Pestaña Oraciones ----------------
  if (esOraciones) {
    const extra = (
      <>
        <Fila icono="globe-outline" texto="Más devociones (iBreviary)" onPress={() => abrirEnlace(URL_ORACIONES)} color={COLORS.accent} />

        {/* Sin comunidad, el asistente está en Inicio y aquí no hay recursos */}
        {comunidadId && (
          <>
            <Text style={styles.seccion}>Recursos de tu comunidad</Text>
        <TouchableOpacity
          style={styles.cardAsistente}
          onPress={() => setMostrarAsistente(true)}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="Abrir el Asistente Católico"
        >
          <View style={styles.asistenteIcono}>
            <Ionicons name="chatbubbles" size={28} color={COLORS.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.asistenteTitulo}>Asistente Católico</Text>
            <Text style={styles.asistenteTexto}>
              Consulta qué dicen la Biblia, el Catecismo, los papas y los santos sobre un tema.
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={22} color="#FFFFFF" />
        </TouchableOpacity>
          </>
        )}
        {/* Documentos fijos: solo para quien tiene comunidad */}
        {comunidadId && globales.map((r) => (
          <Fila key={r.url} icono="document-text-outline" texto={r.titulo} onPress={() => abrirEnlace(r.url)} />
        ))}
        {comunidadId && cargando && <ActivityIndicator color={COLORS.primary} />}
        {comunidadId && !cargando && recursos.length === 0 && globales.length === 0 && (
          <View style={styles.cardVacia}>
            <Ionicons name="link-outline" size={26} color={COLORS.textMuted} />
            <Text style={styles.vaciaTexto}>
              Tu responsable todavía no ha agregado enlaces (cantos, salterio, hojas de celebración).
            </Text>
          </View>
        )}
        {recursos.map((r) => (
          <Fila key={r.id} icono="link-outline" texto={r.titulo} onPress={() => abrirEnlace(r.url)} color={COLORS.accent} />
        ))}
      </>
    );
    return <OracionesScreen enPestana extra={extra} />;
  }

  // ---------------- Pestaña Liturgia ----------------
  const seccionMisa = (
    <>
      <Text style={styles.seccion}>Escuchar</Text>
      <EscucharHoy />

      <Text style={styles.seccion}>Misa del día</Text>
      <Fila icono="reader-outline" texto="Lecturas de la Misa" onPress={() => abrirEnlace(URL_LECTURAS)} color={COLORS.accent} />
      <Fila icono="library-outline" texto="Misal" onPress={() => abrirEnlace(URL_MISAL)} color={COLORS.accent} />

      <Text style={styles.subseccion}>Evangelio del día</Text>
      <EvangelioDia fecha={hoy} />

      <Text style={styles.subseccion}>Lecturas por día</Text>
      <LineaLecturas hoy={hoy} onAbrir={() => setFechaLecturas(hoy)} onCalendario={() => setCalendario(true)} />
    </>
  );

  const seccionHoras = (
    <>
      <Text style={styles.seccion}>Liturgia de las Horas</Text>
      {HORAS.map((h) => (
        <Fila key={h.clave} icono={h.icono} texto={h.nombre} onPress={() => abrirEnlace(urlHora(h.clave))} />
      ))}

      <Text style={styles.seccion}>Santos</Text>
      <SantoDelDia fecha={hoy} />
    </>
  );

  return (
    <ScrollView style={styles.container} contentContainerStyle={[styles.scrollContent, ancha && styles.contenidoAncho]}>
      <Text style={styles.titulo}>✝️ Liturgia</Text>

      <View style={styles.cardFecha}>
        <Text style={styles.fecha}>{info.fechaTexto}</Text>
        <Text style={styles.fechaLinea}>
          {info.titulo}
          {info.anioFerial ? ` (${info.anioFerial})` : ''}
        </Text>
        <Text style={styles.fechaSuave}>
          Tiempo: {info.tiempo}
          {info.salterio ? `  ·  Salterio: ${info.salterio}ª semana` : ''}
        </Text>
      </View>

      {ancha ? (
        <View style={styles.columnas}>
          <View style={styles.columna}>{seccionMisa}</View>
          <View style={styles.columna}>{seccionHoras}</View>
        </View>
      ) : (
        <>
          {seccionMisa}
          {seccionHoras}
        </>
      )}

      <Text style={styles.credito}>
        Los textos de la Misa y las horas se abren en iBreviary (Pro Terra Sancta). Las citas de cada día vienen de
        Evangelizo y los textos completos se abren en EWTN. Los audios de Laudes y Evangelio se abren en YouTube.
      </Text>
      <CalendarioModal
        visible={calendario}
        seleccion={hoy}
        titulo="¿De qué día quieres las lecturas?"
        permitido={(d) => dentroDeRango(d)}
        onCerrar={() => setCalendario(false)}
        onElegir={(d) => {
          setCalendario(false);
          setFechaLecturas(d);
        }}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  lineaLecturas: { flexDirection: 'row', alignItems: 'stretch', marginBottom: SPACING.sm, gap: SPACING.sm },
  lineaLecturasPrincipal: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 60,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.sm + 4,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: SPACING.md,
    ...SOMBRA_TARJETA,
  },
  filaTextoSolo: { fontSize: FONT.texto, fontWeight: '600', color: COLORS.text },
  lineaLecturasFecha: { fontSize: FONT.pequeno, color: COLORS.textMuted, marginTop: 2 },
  botonCalendario: {
    width: 84,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.accent,
    borderRadius: RADIUS.sm + 4,
    paddingVertical: SPACING.xs,
    ...SOMBRA_TARJETA,
  },
  botonCalendarioTexto: { color: '#FFFFFF', fontWeight: '700', fontSize: FONT.pequeno, marginTop: 2 },
  container: { flex: 1, backgroundColor: COLORS.background },
  scrollContent: { padding: SPACING.lg - 4, paddingBottom: SPACING.xl + 28 },
  contenidoAncho: { width: '100%', maxWidth: 1100, alignSelf: 'center', paddingHorizontal: 32, paddingTop: 28 },
  columnas: { flexDirection: 'row', alignItems: 'flex-start', gap: 24 },
  columna: { flex: 1, minWidth: 0 },
  asistenteNormal: { flex: 1 },
  asistenteAncho: { flex: 1, width: '100%', maxWidth: 900, alignSelf: 'center' },
  titulo: { fontSize: FONT.titulo, fontWeight: '800', color: COLORS.text, marginBottom: SPACING.md },
  cardFecha: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    ...SOMBRA_TARJETA,
    shadowColor: COLORS.primary,
    shadowOpacity: 0.3,
  },
  fecha: { fontSize: FONT.subtitulo + 1, fontWeight: '800', color: '#FFFFFF', marginBottom: SPACING.xs },
  fechaLinea: { fontSize: FONT.texto, color: '#FFFFFF', marginBottom: SPACING.xs },
  fechaSuave: { fontSize: FONT.pequeno, color: '#D9D3F5' },
  seccion: {
    fontSize: FONT.subtitulo + 2,
    fontWeight: '800',
    color: COLORS.text,
    marginTop: SPACING.lg,
    marginBottom: SPACING.sm,
  },
  subseccion: {
    fontSize: FONT.subtitulo,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: SPACING.md,
    marginBottom: SPACING.sm,
  },
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 52,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.sm + 4,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: SPACING.md,
    marginBottom: SPACING.sm,
    ...SOMBRA_TARJETA,
  },
  filaTexto: { flex: 1, fontSize: FONT.texto, fontWeight: '600', color: COLORS.text, marginLeft: SPACING.sm + 4 },
  cardSemana: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.sm + 4,
    ...SOMBRA_TARJETA,
  },
  semanaCabecera: { flexDirection: 'row', alignItems: 'center', marginBottom: SPACING.sm },
  flecha: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: COLORS.border,
  },
  semanaCentro: { flex: 1, alignItems: 'center' },
  semanaRango: { fontSize: FONT.subtitulo, fontWeight: '800', color: COLORS.text },
  volverSemana: { fontSize: FONT.pequeno, fontWeight: '700', color: COLORS.primary, marginTop: 2, paddingVertical: 4 },
  dia: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 48,
    paddingHorizontal: SPACING.sm + 4,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  diaHoy: { backgroundColor: '#EFEBFC', borderRadius: RADIUS.sm },
  diaTexto: { flex: 1, fontSize: FONT.texto, color: COLORS.text },
  diaTextoHoy: { fontWeight: '800', color: COLORS.primary },
  etiquetaHoy: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    marginRight: SPACING.sm,
  },
  etiquetaHoyTexto: { fontSize: FONT.pequeno - 2, fontWeight: '700', color: '#FFFFFF' },
  notaGuardar: { fontSize: FONT.pequeno - 1, color: COLORS.textMuted, fontStyle: 'italic', marginTop: SPACING.sm },
  cardAsistente: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    ...SOMBRA_TARJETA,
    shadowColor: COLORS.primary,
    shadowOpacity: 0.3,
  },
  asistenteIcono: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  asistenteTitulo: { fontSize: FONT.subtitulo, fontWeight: '800', color: '#FFFFFF', marginBottom: 2 },
  asistenteTexto: { fontSize: FONT.texto - 2, color: '#F1EEFC', lineHeight: 21 },
  cardVacia: {
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.md,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  vaciaTexto: { fontSize: FONT.texto - 1, color: COLORS.textMuted, textAlign: 'center', marginTop: SPACING.sm },
  credito: { fontSize: FONT.pequeno - 2, color: COLORS.textMuted, fontStyle: 'italic', marginTop: SPACING.lg },
});
