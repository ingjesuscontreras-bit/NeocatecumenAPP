import React, { useEffect, useState } from 'react';
import { View, TouchableOpacity, Image, StyleSheet, Linking, ActivityIndicator, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Text from './TextoEscalable';
import {
  CANAL_LAUDES,
  CANAL_EVANGELIO,
  videosRecientes,
  ultimoCon,
  urlBusquedaEnCanal,
  urlVideo,
  miniatura,
  textoPublicado,
} from '../utils/videosYoutube';
import { COLORS } from '../theme/colors';
import { SPACING, RADIUS, FONT, SOMBRA_TARJETA } from '../theme/layout';

// Qué se muestra: una tarjeta por cada palabra que se busca en los títulos del canal
// "canal" = de dónde sale; "palabra" = qué buscar en el título; "oSiNoElUltimo" = si no hay coincidencia, el más reciente
const APARTADOS = [
  { clave: 'laudes', titulo: 'Laudes de hoy', icono: 'musical-notes', palabra: 'laudes', canal: CANAL_LAUDES, oSiNoElUltimo: false },
  { clave: 'evangelio', titulo: 'Evangelio de hoy', icono: 'book', palabra: 'evangelio', canal: CANAL_EVANGELIO, oSiNoElUltimo: true },
];

const abrir = (url) => Linking.openURL(url).catch(() => {});

function Tarjeta({ apartado, video, cargando }) {
  // Sin video (web, sin internet o no se encontró): tarjeta sencilla que abre el canal
  if (!video) {
    return (
      <TouchableOpacity
        style={styles.tarjetaSimple}
        onPress={() => abrir(urlBusquedaEnCanal(apartado.canal.id, apartado.palabra))}
        activeOpacity={0.8}
        accessibilityRole="button"
        accessibilityLabel={`${apartado.titulo} en YouTube`}
      >
        <View style={styles.iconoSimple}>
          <Ionicons name={apartado.icono} size={24} color="#FFFFFF" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.tituloApartado}>{apartado.titulo}</Text>
          <Text style={styles.textoSuave}>
            {cargando ? 'Buscando el último video…' : `Buscar en el canal "${apartado.canal.nombre}"`}
          </Text>
        </View>
        {cargando ? (
          <ActivityIndicator color={COLORS.primary} />
        ) : (
          <Ionicons name="logo-youtube" size={26} color="#E62117" />
        )}
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      style={styles.tarjeta}
      onPress={() => abrir(urlVideo(video.id))}
      activeOpacity={0.85}
      accessibilityRole="button"
      accessibilityLabel={`${apartado.titulo}: ${video.titulo}`}
    >
      <View style={styles.marcoMiniatura}>
        <Image source={{ uri: miniatura(video.id) }} style={styles.miniatura} resizeMode="cover" />
        <View style={styles.botonPlay}>
          <Ionicons name="play" size={26} color="#FFFFFF" style={{ marginLeft: 3 }} />
        </View>
        <View style={styles.etiqueta}>
          <Ionicons name={apartado.icono} size={14} color="#FFFFFF" />
          <Text style={styles.etiquetaTexto}>{apartado.titulo}</Text>
        </View>
      </View>
      <View style={styles.pie}>
        <Text style={styles.tituloVideo} numberOfLines={2}>
          {video.titulo}
        </Text>
        <Text style={styles.textoSuave}>
          {apartado.canal.nombre}
          {textoPublicado(video.publicado) ? `  ·  ${textoPublicado(video.publicado)}` : ''}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

export default function EscucharHoy() {
  const [videosPorCanal, setVideosPorCanal] = useState({});
  const [cargando, setCargando] = useState(Platform.OS !== 'web');

  useEffect(() => {
    let activo = true;
    const ids = [...new Set(APARTADOS.map((a) => a.canal.id))];
    Promise.all(ids.map((id) => videosRecientes(id))).then((listas) => {
      if (!activo) return;
      const mapa = {};
      ids.forEach((id, i) => {
        mapa[id] = listas[i];
      });
      setVideosPorCanal(mapa);
      setCargando(false);
    });
    return () => {
      activo = false;
    };
  }, []);

  return (
    <View>
      {APARTADOS.map((a) => (
        <Tarjeta
          key={a.clave}
          apartado={a}
          video={ultimoCon(videosPorCanal[a.canal.id] || [], a.palabra, a.oSiNoElUltimo)}
          cargando={cargando}
        />
      ))}
      <Text style={styles.credito}>Los videos se abren en YouTube. No son canales oficiales del Camino.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tarjeta: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
    marginBottom: SPACING.md,
    ...SOMBRA_TARJETA,
  },
  marcoMiniatura: { width: '100%', aspectRatio: 16 / 9, backgroundColor: '#1E1B2E' },
  miniatura: { width: '100%', height: '100%' },
  botonPlay: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    width: 56,
    height: 56,
    marginTop: -28,
    marginLeft: -28,
    borderRadius: 28,
    backgroundColor: 'rgba(230, 33, 23, 0.92)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  etiqueta: {
    position: 'absolute',
    top: SPACING.sm,
    left: SPACING.sm,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: 4,
  },
  etiquetaTexto: { color: '#FFFFFF', fontSize: FONT.pequeno - 1, fontWeight: '700', marginLeft: 5 },
  pie: { padding: SPACING.md - 2 },
  tituloVideo: { fontSize: FONT.texto, fontWeight: '700', color: COLORS.text, marginBottom: 4 },
  textoSuave: { fontSize: FONT.pequeno, color: COLORS.textMuted },
  tarjetaSimple: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 64,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md - 2,
    marginBottom: SPACING.sm + 2,
    ...SOMBRA_TARJETA,
  },
  iconoSimple: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md - 4,
  },
  tituloApartado: { fontSize: FONT.texto, fontWeight: '700', color: COLORS.text, marginBottom: 2 },
  credito: { fontSize: FONT.pequeno - 2, color: COLORS.textMuted, fontStyle: 'italic', marginTop: -SPACING.xs },
});
