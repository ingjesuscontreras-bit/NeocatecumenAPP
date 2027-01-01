import React from 'react';
import { Text as TextoRN, StyleSheet } from 'react-native';
import { useTamanoLetra } from '../context/TamanoLetraContext';

// Tope de agrandamiento total: letra de la app × letra del teléfono.
// Así se respeta la letra grande del teléfono sin que rompa las pantallas.
export const TOPE_LETRA = 1.6;

// Igual que el Text normal, pero agranda la letra según lo que eligió cada persona
// en la app, y limita cuánto más la puede agrandar el ajuste del teléfono.
export default function Text({ style, maxFontSizeMultiplier, ...props }) {
  const { factor } = useTamanoLetra();
  // Si la app ya agranda (mediana/grande), el teléfono agrega menos, hasta el tope.
  const topeTelefono = maxFontSizeMultiplier ?? Math.max(1, TOPE_LETRA / factor);

  if (factor === 1) return <TextoRN style={style} maxFontSizeMultiplier={topeTelefono} {...props} />;

  const plano = StyleSheet.flatten(style) || {};
  if (!plano.fontSize) return <TextoRN style={style} maxFontSizeMultiplier={topeTelefono} {...props} />;

  const ajuste = { fontSize: Math.round(plano.fontSize * factor) };
  if (plano.lineHeight) ajuste.lineHeight = Math.round(plano.lineHeight * factor);
  return <TextoRN style={[style, ajuste]} maxFontSizeMultiplier={topeTelefono} {...props} />;
}
