/**
 * screens/OracionesScreen.js
 * Oraciones de la Iglesia dentro de la app, y el Santo Rosario guiado
 * paso a paso (con contador de Ave María).
 * Se abre desde Liturgia → Oraciones. "onVolver" regresa a Liturgia.
 */
import React, { useEffect, useRef, useState } from 'react';
import { View, TouchableOpacity, ScrollView, StyleSheet, BackHandler } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Text from '../components/TextoEscalable';
import { usePantallaAncha } from '../utils/pantallaAncha';
import { COLORS } from '../theme/colors';
import { SPACING, RADIUS, FONT, SOMBRA_TARJETA } from '../theme/layout';
import {
  ORACIONES,
  GRUPOS,
  oracionPorId,
  MISTERIOS,
  ORDEN_MISTERIOS,
  misteriosDeHoy,
  pasosRosario,
  pasosCoronilla,
  COMO_REZAR_ROSARIO,
} from '../utils/oraciones';

const NOMBRE_DIA = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];

// ---------- Piezas pequeñas ----------

function Cabecera({ titulo, onAtras }) {
  return (
    <View style={styles.cabecera}>
      <TouchableOpacity
        onPress={onAtras}
        style={styles.botonAtras}
        accessibilityRole="button"
        accessibilityLabel="Volver"
      >
        <Ionicons name="arrow-back" size={26} color={COLORS.primary} />
      </TouchableOpacity>
      <Text style={styles.cabeceraTitulo} numberOfLines={2}>
        {titulo}
      </Text>
    </View>
  );
}

function Fila({ icono, texto, detalle, onPress }) {
  return (
    <TouchableOpacity style={styles.fila} onPress={onPress} activeOpacity={0.7} accessibilityRole="button">
      <Ionicons name={icono} size={22} color={COLORS.primary} />
      <View style={{ flex: 1, marginLeft: SPACING.sm + 4 }}>
        <Text style={styles.filaTexto}>{texto}</Text>
        {detalle ? <Text style={styles.filaDetalle}>{detalle}</Text> : null}
      </View>
      <Ionicons name="chevron-forward" size={20} color={COLORS.textMuted} />
    </TouchableOpacity>
  );
}

// Dibuja las partes de una oración (párrafos, ℣/℟, letanías…)
function Partes({ partes }) {
  return partes.map((parte, i) => {
    switch (parte.tipo) {
      case 'sub':
        return (
          <Text key={i} style={styles.subtitulo}>
            {parte.texto}
          </Text>
        );
      case 'nota':
        return (
          <Text key={i} style={styles.nota}>
            {parte.texto}
          </Text>
        );
      case 'v':
        return (
          <Text key={i} style={styles.parrafo}>
            <Text style={styles.marca}>℣. </Text>
            {parte.texto}
          </Text>
        );
      case 'r':
        return (
          <Text key={i} style={[styles.parrafo, styles.respuesta]}>
            <Text style={styles.marca}>℟. </Text>
            {parte.texto}
          </Text>
        );
      case 'pares':
        return (
          <View key={i} style={styles.bloqueLista}>
            {parte.items.map(([dice, responde], j) => (
              <Text key={j} style={styles.lineaLista}>
                {dice} <Text style={styles.respuesta}>{responde}</Text>
              </Text>
            ))}
          </View>
        );
      case 'lista':
        return (
          <View key={i} style={styles.bloqueLista}>
            <Text style={styles.nota}>
              A cada invocación se responde: <Text style={styles.respuesta}>{parte.respuesta}</Text>
            </Text>
            {parte.items.map((item, j) => (
              <Text key={j} style={styles.lineaLista}>
                {item}
              </Text>
            ))}
          </View>
        );
      default:
        return (
          <Text key={i} style={styles.parrafo}>
            {parte.texto}
          </Text>
        );
    }
  });
}

// Contador de Ave María: se toca cada cuenta (o el botón grande) para avanzar
function Cuentas({ total, nombre = 'Ave María' }) {
  const [rezadas, setRezadas] = useState(0);
  const completo = rezadas >= total;
  return (
    <View style={styles.cuentasCaja}>
      <View style={styles.cuentasFila}>
        {Array.from({ length: total }, (_, i) => (
          <TouchableOpacity
            key={i}
            onPress={() => setRezadas(i + 1 === rezadas ? i : i + 1)}
            style={[styles.cuenta, i < rezadas && styles.cuentaLlena]}
            accessibilityRole="button"
            accessibilityLabel={`${nombre} ${i + 1}`}
          />
        ))}
      </View>
      <TouchableOpacity
        style={[styles.botonContar, completo && styles.botonContarListo]}
        onPress={() => setRezadas(completo ? 0 : rezadas + 1)}
        accessibilityRole="button"
      >
        <Text style={styles.botonContarTexto}>
          {completo ? `✓ ${total} de ${total} — volver a empezar` : `${nombre}: ${rezadas + 1} de ${total}  (tocar)`}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

// ---------- Pantalla ----------

export default function OracionesScreen({ onVolver }) {
  const ancha = usePantallaAncha();
  // vista: { tipo: 'lista' } | { tipo: 'oracion', id } | { tipo: 'rosarioMenu' }
  //      | { tipo: 'rosario', clave, paso } | { tipo: 'coronilla', paso }
  const [vista, setVista] = useState({ tipo: 'lista' });
  const scrollRef = useRef(null);

  const atras = () => {
    if (vista.tipo === 'lista') onVolver?.();
    else if (vista.tipo === 'rosario') setVista({ tipo: 'rosarioMenu' });
    else setVista({ tipo: 'lista' });
  };

  // Botón físico "atrás" de Android
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      atras();
      return true;
    });
    return () => sub.remove();
  });

  // Al cambiar de pantalla o de paso, volver arriba
  useEffect(() => {
    scrollRef.current?.scrollTo?.({ y: 0, animated: false });
  }, [vista]);

  let titulo = 'Oraciones';
  let contenido = null;

  if (vista.tipo === 'lista') {
    const hoy = misteriosDeHoy();
    contenido = (
      <>
        <TouchableOpacity
          style={styles.cardRosario}
          onPress={() => setVista({ tipo: 'rosarioMenu' })}
          activeOpacity={0.85}
          accessibilityRole="button"
        >
          <Text style={styles.rosarioIcono}>📿</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.rosarioTitulo}>Santo Rosario</Text>
            <Text style={styles.rosarioTexto}>
              Hoy {NOMBRE_DIA[new Date().getDay()]}: {MISTERIOS[hoy].nombre}. Guiado paso a paso.
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={22} color="#FFFFFF" />
        </TouchableOpacity>

        {GRUPOS.map((g) => (
          <View key={g.id}>
            <Text style={styles.seccion}>{g.titulo}</Text>
            {ORACIONES.filter((o) => o.grupo === g.id).map((o) => (
              <Fila
                key={o.id}
                icono={o.icono}
                texto={o.titulo}
                detalle={o.guiado ? 'Guiada paso a paso' : undefined}
                onPress={() =>
                  setVista(o.guiado ? { tipo: o.guiado, paso: 0 } : { tipo: 'oracion', id: o.id })
                }
              />
            ))}
          </View>
        ))}
      </>
    );
  }

  if (vista.tipo === 'oracion') {
    const o = oracionPorId(vista.id);
    titulo = o?.titulo || 'Oración';
    contenido = (
      <View style={styles.cardTexto}>
        <Partes partes={o?.partes || []} />
      </View>
    );
  }

  if (vista.tipo === 'rosarioMenu') {
    const hoy = misteriosDeHoy();
    titulo = 'Santo Rosario';
    contenido = (
      <>
        <TouchableOpacity
          style={styles.cardRosario}
          onPress={() => setVista({ tipo: 'rosario', clave: hoy, paso: 0 })}
          activeOpacity={0.85}
          accessibilityRole="button"
        >
          <Ionicons name="play-circle" size={34} color="#FFFFFF" />
          <View style={{ flex: 1, marginLeft: SPACING.sm + 4 }}>
            <Text style={styles.rosarioTitulo}>Rezar el Rosario de hoy</Text>
            <Text style={styles.rosarioTexto}>{MISTERIOS[hoy].nombre}</Text>
          </View>
          <Ionicons name="chevron-forward" size={22} color="#FFFFFF" />
        </TouchableOpacity>

        <Text style={styles.seccion}>Elegir los misterios</Text>
        {ORDEN_MISTERIOS.map((clave) => (
          <Fila
            key={clave}
            icono="ellipse-outline"
            texto={MISTERIOS[clave].nombre}
            detalle={MISTERIOS[clave].dias}
            onPress={() => setVista({ tipo: 'rosario', clave, paso: 0 })}
          />
        ))}

        <Text style={styles.seccion}>Cómo rezar el Rosario</Text>
        <View style={styles.cardTexto}>
          {COMO_REZAR_ROSARIO.map((t, i) => (
            <Text key={i} style={styles.parrafo}>
              {i + 1}. {t}
            </Text>
          ))}
        </View>
      </>
    );
  }

  if (vista.tipo === 'rosario' || vista.tipo === 'coronilla') {
    const esRosario = vista.tipo === 'rosario';
    const pasos = esRosario ? pasosRosario(vista.clave) : pasosCoronilla();
    const paso = pasos[vista.paso];
    const esUltimo = vista.paso === pasos.length - 1;
    titulo = esRosario ? MISTERIOS[vista.clave].nombre : 'Coronilla de la Misericordia';
    const ir = (n) => setVista({ ...vista, paso: n });
    const terminar = () => setVista(esRosario ? { tipo: 'rosarioMenu' } : { tipo: 'lista' });

    contenido = (
      <>
        {/* Puntos de avance */}
        <View style={styles.progreso}>
          {pasos.map((_, i) => (
            <TouchableOpacity
              key={i}
              onPress={() => ir(i)}
              style={[styles.punto, i === vista.paso && styles.puntoActual, i < vista.paso && styles.puntoHecho]}
              accessibilityLabel={`Paso ${i + 1} de ${pasos.length}`}
            />
          ))}
        </View>

        <View style={styles.cardPaso}>
          <Text style={styles.pasoTitulo}>{paso.titulo}</Text>
          {paso.subtitulo ? <Text style={styles.pasoSubtitulo}>{paso.subtitulo}</Text> : null}
          {paso.cita ? <Text style={styles.pasoCita}>📖 {paso.cita}</Text> : null}
        </View>

        <View style={styles.cardTexto}>
          <Partes partes={paso.partes} />
          {paso.cuentas ? (
            <Cuentas key={`${vista.tipo}-${vista.clave || ''}-${vista.paso}`} total={paso.cuentas} nombre={paso.nombreCuenta} />
          ) : null}
          {paso.despues ? <Partes partes={paso.despues} /> : null}
        </View>

        <View style={styles.navegacion}>
          <TouchableOpacity
            style={[styles.botonNav, vista.paso === 0 && styles.botonNavApagado]}
            disabled={vista.paso === 0}
            onPress={() => ir(vista.paso - 1)}
            accessibilityRole="button"
          >
            <Ionicons name="chevron-back" size={22} color={COLORS.primary} />
            <Text style={styles.botonNavTexto}>Anterior</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.botonNav, styles.botonNavPrincipal]}
            onPress={() => (esUltimo ? terminar() : ir(vista.paso + 1))}
            accessibilityRole="button"
          >
            <Text style={[styles.botonNavTexto, { color: '#FFFFFF' }]}>
              {esUltimo ? 'Terminar' : pasos[vista.paso + 1].titulo}
            </Text>
            <Ionicons name={esUltimo ? 'checkmark' : 'chevron-forward'} size={22} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </>
    );
  }

  return (
    <View style={styles.container}>
      <View style={[styles.marco, ancha && styles.marcoAncho]}>
        <Cabecera titulo={titulo} onAtras={atras} />
        <ScrollView ref={scrollRef} contentContainerStyle={styles.scrollContent}>
          {contenido}
          <Text style={styles.credito}>
            Oraciones tradicionales de la Iglesia. El orden del Rosario sigue la guía de la Santa Sede; la Coronilla, la de Santa Faustina.
          </Text>
        </ScrollView>
      </View>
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
  botonAtras: { padding: SPACING.sm, marginRight: SPACING.xs },
  cabeceraTitulo: { flex: 1, fontSize: FONT.subtitulo + 2, fontWeight: '800', color: COLORS.text },

  seccion: {
    fontSize: FONT.subtitulo + 1,
    fontWeight: '800',
    color: COLORS.text,
    marginTop: SPACING.lg,
    marginBottom: SPACING.sm,
  },
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 54,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.sm + 4,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    marginBottom: SPACING.sm,
    ...SOMBRA_TARJETA,
  },
  filaTexto: { fontSize: FONT.texto, fontWeight: '600', color: COLORS.text },
  filaDetalle: { fontSize: FONT.pequeno, color: COLORS.textMuted, marginTop: 2 },

  cardRosario: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    ...SOMBRA_TARJETA,
  },
  rosarioIcono: { fontSize: 32, marginRight: SPACING.sm + 4 },
  rosarioTitulo: { fontSize: FONT.subtitulo + 1, fontWeight: '800', color: '#FFFFFF' },
  rosarioTexto: { fontSize: FONT.texto - 2, color: '#F1EEFC', marginTop: 2 },

  cardTexto: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md + 2,
    marginTop: SPACING.sm,
    ...SOMBRA_TARJETA,
  },
  parrafo: { fontSize: FONT.texto + 1, lineHeight: (FONT.texto + 1) * 1.55, color: COLORS.text, marginBottom: SPACING.sm + 2 },
  subtitulo: {
    fontSize: FONT.texto,
    fontWeight: '800',
    color: COLORS.primary,
    marginTop: SPACING.sm,
    marginBottom: SPACING.xs,
  },
  nota: { fontSize: FONT.pequeno + 1, fontStyle: 'italic', color: COLORS.textMuted, marginBottom: SPACING.sm },
  marca: { color: '#B3261E', fontWeight: '800' },
  respuesta: { fontWeight: '700' },
  bloqueLista: { marginBottom: SPACING.sm + 2 },
  lineaLista: { fontSize: FONT.texto + 1, lineHeight: (FONT.texto + 1) * 1.5, color: COLORS.text },

  cuentasCaja: { marginVertical: SPACING.sm, alignItems: 'center' },
  cuentasFila: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', marginBottom: SPACING.sm },
  cuenta: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    borderColor: COLORS.primary,
    margin: 4,
    backgroundColor: 'transparent',
  },
  cuentaLlena: { backgroundColor: COLORS.primary },
  botonContar: {
    backgroundColor: COLORS.primary,
    borderRadius: 24,
    paddingVertical: SPACING.sm + 2,
    paddingHorizontal: SPACING.md + 4,
    minHeight: 48,
    justifyContent: 'center',
  },
  botonContarListo: { backgroundColor: '#2E7D32' },
  botonContarTexto: { color: '#FFFFFF', fontWeight: '700', fontSize: FONT.texto - 1, textAlign: 'center' },

  progreso: { flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap', marginBottom: SPACING.sm },
  punto: { width: 12, height: 12, borderRadius: 6, backgroundColor: COLORS.border, margin: 4 },
  puntoHecho: { backgroundColor: '#B9AEE8' },
  puntoActual: { backgroundColor: COLORS.primary, width: 22 },

  cardPaso: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    ...SOMBRA_TARJETA,
  },
  pasoTitulo: { fontSize: FONT.pequeno + 1, fontWeight: '700', color: '#D9D3F5', textTransform: 'uppercase' },
  pasoSubtitulo: { fontSize: FONT.subtitulo + 2, fontWeight: '800', color: '#FFFFFF', marginTop: 4 },
  pasoCita: { fontSize: FONT.texto - 1, color: '#F1EEFC', marginTop: SPACING.xs },

  navegacion: { flexDirection: 'row', gap: SPACING.sm, marginTop: SPACING.md },
  botonNav: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 52,
    borderRadius: RADIUS.sm + 4,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    backgroundColor: COLORS.card,
    paddingHorizontal: SPACING.sm,
  },
  botonNavPrincipal: { flex: 1.6, backgroundColor: COLORS.primary },
  botonNavApagado: { opacity: 0.35 },
  botonNavTexto: { fontSize: FONT.texto - 1, fontWeight: '700', color: COLORS.primary, marginHorizontal: 4, flexShrink: 1 },

  credito: { fontSize: FONT.pequeno - 1, color: COLORS.textMuted, textAlign: 'center', marginTop: SPACING.lg },
});
