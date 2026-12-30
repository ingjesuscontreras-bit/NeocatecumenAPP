import SelectorTamanoLetra from '../components/SelectorTamanoLetra';
import React, { useCallback, useEffect, useState } from 'react';
import { View, TouchableOpacity, ScrollView, StyleSheet, Alert, ActivityIndicator, RefreshControl, Platform, BackHandler } from 'react-native';
import Text from '../components/TextoEscalable';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase/config';
import { useComunidad } from '../context/ComunidadContext';
import LiturgiaHoy from '../components/LiturgiaHoy';
import AsistenteScreen from './AsistenteScreen';
import AvisosComunidad from '../components/AvisosComunidad';
import BotonComoLlegar from '../components/BotonComoLlegar';
import { ordenarProximas } from '../utils/eventos';
import { usePantallaAncha } from '../utils/pantallaAncha';
import { COLORS } from '../theme/colors';
import { SPACING, RADIUS, FONT, SOMBRA_TARJETA } from '../theme/layout';

export default function InicioScreen() {
  const { salir, comunidad, comunidadId, modo } = useComunidad();
  const ancha = usePantallaAncha();
  const [celebraciones, setCelebraciones] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [refrescando, setRefrescando] = useState(false);
  const [refresco, setRefresco] = useState(0); // le avisa a los avisos que recarguen
  const [mostrarAsistente, setMostrarAsistente] = useState(false);

  // Botón físico "atrás" de Android: cierra el asistente
  useEffect(() => {
    if (!mostrarAsistente) return undefined;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      setMostrarAsistente(false);
      return true;
    });
    return () => sub.remove();
  }, [mostrarAsistente]);

  const cargar = useCallback(async () => {
    if (!comunidadId) return;
    try {
      const snap = await getDocs(collection(db, 'comunidades', comunidadId, 'celebraciones'));
      const lista = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setCelebraciones(ordenarProximas(lista));
    } catch (error) {
      console.log('Error cargando celebraciones:', error);
    } finally {
      setCargando(false);
      setRefrescando(false);
    }
  }, [comunidadId]);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar])
  );

  const sinComunidad = modo === 'rezar';

  const handleCambiarModo = () => {
    const como = modo === 'admin' ? 'Responsable' : sinComunidad ? 'visitante, sin comunidad' : 'Hermano';
    const mensaje = `Ahora estás como ${como}. ¿Quieres salir y volver a la pantalla de inicio?`;
    // En la web, Alert de React Native no muestra nada: usamos la ventana del navegador
    if (Platform.OS === 'web') {
      if (window.confirm(`Cambiar de modo\n\n${mensaje}`)) salir();
      return;
    }
    Alert.alert('Cambiar de modo', mensaje, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Salir', style: 'destructive', onPress: salir },
    ]);
  };

  const banner = (
    <View style={styles.banner}>
      <View style={{ flex: 1 }}>
        <Text style={styles.bannerEtiqueta}>{sinComunidad ? 'SINODÍA' : 'TU COMUNIDAD'}</Text>
        <Text style={styles.bannerNombre} numberOfLines={2}>
          {sinComunidad ? 'Liturgia y oración' : comunidad?.nombre || 'Tu comunidad'}
        </Text>
      </View>
      <TouchableOpacity style={styles.botonModo} onPress={handleCambiarModo} accessibilityLabel="Cambiar de modo">
        <Ionicons name="swap-horizontal" size={22} color="#FFFFFF" />
      </TouchableOpacity>
    </View>
  );

  // Próximos encuentros primero y compactos: así se ven sin mover la pantalla,
  // aunque el teléfono tenga la letra grande. Si no hay, queda una línea visible.
  const encuentros = (
    <>
      <View style={styles.tituloFila}>
        <Ionicons name="calendar" size={22} color={COLORS.primary} />
        <Text style={styles.tituloSeccion}>Próximos encuentros</Text>
        {!cargando && celebraciones.length > 0 && (
          <View style={styles.contador}>
            <Text style={styles.contadorTexto}>{celebraciones.length}</Text>
          </View>
        )}
      </View>

      {cargando && <ActivityIndicator color={COLORS.primary} style={{ marginVertical: SPACING.sm }} />}

      {!cargando && celebraciones.length === 0 && (
        <View style={styles.cardVacia}>
          <Ionicons name="calendar-outline" size={22} color={COLORS.textMuted} />
          <Text style={styles.vaciaTexto}>No hay encuentros próximos.</Text>
        </View>
      )}

      {celebraciones.map((c) => (
        <View key={c.id} style={styles.cardEvento}>
          <Text style={styles.cardEventoTitulo}>{c.titulo}</Text>
          <Text style={styles.cardEventoDetalle}>
            📅 {c.fecha}
            {c.hora ? `  ·  🕗 ${c.hora}` : ''}
          </Text>
          {c.lugar && !/^https?:\/\//i.test(c.lugar) ? <Text style={styles.cardEventoDetalle}>📍 {c.lugar}</Text> : null}
          <BotonComoLlegar lugar={c.lugar} />
        </View>
      ))}
    </>
  );

  // Sin comunidad: primero el asistente católico, luego la invitación a entrar con código
  const tarjetaAsistente = (
    <TouchableOpacity
      style={styles.cardAsistente}
      onPress={() => setMostrarAsistente(true)}
      activeOpacity={0.85}
      accessibilityRole="button"
      accessibilityLabel="Abrir tu asistente católico"
    >
      <View style={styles.asistenteIcono}>
        <Ionicons name="sparkles" size={26} color={COLORS.primary} />
      </View>
      <View style={{ flex: 1, marginLeft: SPACING.sm + 4 }}>
        <Text style={styles.asistenteTitulo}>Tu asistente católico</Text>
        <Text style={styles.asistenteTexto}>
          Pregunta lo que quieras sobre la fe y te responde con la Biblia, el Catecismo y los santos.
        </Text>
      </View>
      <Ionicons name="chevron-forward" size={22} color="#FFFFFF" />
    </TouchableOpacity>
  );

  const invitacion = (
    <View style={styles.cardInvitacion}>
      <Ionicons name="people-outline" size={28} color={COLORS.primary} />
      <View style={{ flex: 1, marginLeft: SPACING.sm + 4 }}>
        <Text style={styles.invitacionTitulo}>¿Tienes una comunidad?</Text>
        <Text style={styles.invitacionTexto}>
          Si tu responsable te dio un código, entra con él para ver los encuentros y avisos.
        </Text>
        <TouchableOpacity style={styles.invitacionBoton} onPress={salir} accessibilityRole="button">
          <Text style={styles.invitacionBotonTexto}>Entrar con código</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const avisosYEncuentros = sinComunidad ? (
    <>
      {tarjetaAsistente}
      <View style={{ height: SPACING.sm + 2 }} />
      {invitacion}
    </>
  ) : (
    <>
      {encuentros}
      <View style={{ height: SPACING.sm }} />
      <AvisosComunidad refresco={refresco} />
    </>
  );

  if (mostrarAsistente) {
    return (
      <View style={ancha ? styles.asistenteAncho : styles.pantalla}>
        <AsistenteScreen onVolver={() => setMostrarAsistente(false)} />
      </View>
    );
  }

  // ========== DISEÑO DE COMPUTADORA (solo web, pantalla ancha) ==========
  if (ancha) {
    return (
      <View style={styles.pantalla}>
        <View style={styles.contenedorAncho}>
          <View style={styles.cabeceraAncha}>
            <Text style={[styles.saludo, styles.saludoAncho]}>👋 ¡Bienvenido/a!</Text>
            <View style={styles.selectorAncho}>
              <SelectorTamanoLetra />
            </View>
          </View>

          <View style={styles.columnas}>
            <ScrollView style={styles.columnaIzquierda} contentContainerStyle={styles.columnaIzquierdaContenido}>
              {banner}
              {avisosYEncuentros}
            </ScrollView>
            <View style={styles.columnaDerecha}>
              <LiturgiaHoy />
            </View>
          </View>
        </View>
      </View>
    );
  }

  // ========== DISEÑO DE TELÉFONO ==========
  return (
    <View style={styles.pantalla}>
      {/* ========== MITAD SUPERIOR ========== */}
      <View style={styles.mitadSuperior}>
        <ScrollView
          style={{ flexGrow: 0 }}
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl
              refreshing={refrescando}
              onRefresh={() => {
                setRefrescando(true);
                setRefresco((n) => n + 1);
                cargar();
              }}
              tintColor={COLORS.primary}
            />
          }
        >
          {banner}
          <View style={styles.selectorArriba}>
            <SelectorTamanoLetra />
          </View>
          {avisosYEncuentros}
        </ScrollView>
      </View>

      {/* ========== MITAD INFERIOR ========== */}
      <View style={styles.mitadInferior}>
        <LiturgiaHoy />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  cardAsistente: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.accent,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    ...SOMBRA_TARJETA,
  },
  asistenteIcono: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  asistenteTitulo: { fontSize: FONT.texto + 1, fontWeight: '800', color: '#FFFFFF' },
  asistenteTexto: { fontSize: FONT.pequeno + 1, color: '#FFFFFF', opacity: 0.92, marginTop: 2 },
  asistenteAncho: { flex: 1, width: '100%', maxWidth: 900, alignSelf: 'center', backgroundColor: COLORS.background },
  cardInvitacion: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
    ...SOMBRA_TARJETA,
  },
  invitacionTitulo: { fontSize: FONT.texto + 1, fontWeight: '800', color: COLORS.text },
  invitacionTexto: { fontSize: FONT.pequeno + 1, color: COLORS.textMuted, marginTop: 2 },
  invitacionBoton: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.primary,
    borderRadius: 20,
    paddingVertical: SPACING.xs + 2,
    paddingHorizontal: SPACING.md,
    marginTop: SPACING.sm,
    minHeight: 40,
    justifyContent: 'center',
  },
  invitacionBotonTexto: { color: '#FFFFFF', fontWeight: '700', fontSize: FONT.pequeno + 1 },
  pantalla: { flex: 1, backgroundColor: COLORS.background },
  mitadSuperior: { flexGrow: 0, flexShrink: 1, maxHeight: '62%' },
  mitadInferior: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderTopLeftRadius: RADIUS.lg + 6,
    borderTopRightRadius: RADIUS.lg + 6,
    borderTopWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
    ...SOMBRA_TARJETA,
    shadowOffset: { width: 0, height: -3 },
  },
  scrollContent: { padding: SPACING.md, paddingBottom: SPACING.lg },
  saludo: { fontSize: FONT.titulo - 4, fontWeight: '800', color: COLORS.text, marginBottom: SPACING.sm },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    paddingVertical: SPACING.sm + 2,
    paddingHorizontal: SPACING.md,
    marginBottom: SPACING.md,
    ...SOMBRA_TARJETA,
    shadowColor: COLORS.primary,
    shadowOpacity: 0.3,
  },
  bannerEtiqueta: { fontSize: FONT.pequeno - 2, fontWeight: '700', letterSpacing: 1.5, color: '#D9D3F5' },
  bannerNombre: { fontSize: FONT.subtitulo + 3, fontWeight: '800', color: '#FFFFFF', marginTop: 2 },
  botonModo: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: SPACING.sm,
  },
  tituloFila: { flexDirection: 'row', alignItems: 'center', marginBottom: SPACING.sm },
  tituloSeccion: { flex: 1, fontSize: FONT.subtitulo + 3, fontWeight: '800', color: COLORS.text, marginLeft: SPACING.sm },
  contador: {
    minWidth: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  contadorTexto: { color: '#FFFFFF', fontWeight: '800', fontSize: FONT.pequeno },
  cardVacia: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.md,
    paddingVertical: SPACING.sm + 4,
    paddingHorizontal: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderStyle: 'dashed',
  },
  vaciaTexto: { flex: 1, fontSize: FONT.texto - 1, color: COLORS.textMuted, marginLeft: SPACING.sm },
  selectorArriba: { marginBottom: SPACING.md },
  cardEvento: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.md,
    paddingVertical: SPACING.sm + 2,
    paddingHorizontal: SPACING.md,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderLeftWidth: 5,
    borderLeftColor: COLORS.primary,
    ...SOMBRA_TARJETA,
  },
  cardEventoTitulo: { fontSize: FONT.subtitulo, fontWeight: '700', color: COLORS.text },
  cardEventoDetalle: { fontSize: FONT.texto - 1, color: COLORS.textMuted, marginTop: 2 },

  // ----- Diseño de computadora -----
  contenedorAncho: {
    flex: 1,
    width: '100%',
    maxWidth: 1100,
    alignSelf: 'center',
    paddingHorizontal: 32,
    paddingTop: 28,
  },
  cabeceraAncha: { flexDirection: 'row', alignItems: 'center', marginBottom: SPACING.md },
  saludoAncho: { flex: 1, fontSize: FONT.titulo + 2, marginBottom: 0 },
  selectorAncho: { width: 340 },
  columnas: { flex: 1, flexDirection: 'row', gap: 28 },
  columnaIzquierda: { flex: 1.15 },
  columnaIzquierdaContenido: { paddingBottom: SPACING.lg, paddingRight: 4 },
  columnaDerecha: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
    marginBottom: SPACING.lg,
    ...SOMBRA_TARJETA,
  },
});