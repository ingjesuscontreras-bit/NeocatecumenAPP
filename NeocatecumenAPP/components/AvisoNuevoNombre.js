/**
 * components/AvisoNuevoNombre.js
 * Ventana que aparece UNA sola vez a quien ya usaba la app cuando se llamaba
 * NeocatecumenAPP, para contarle que ahora se llama Sinodía y qué significa.
 * Para quitarla en el futuro: borrar <AvisoNuevoNombre /> de App.js.
 */
import React, { useEffect, useState } from 'react';
import { Modal, View, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Text from './TextoEscalable';
import { COLORS } from '../theme/colors';
import { SPACING, RADIUS, FONT } from '../theme/layout';

const CLAVE_VISTO = 'neocatecumenapp:avisoSinodiaVisto';
// Si existe alguna de estas, la persona ya usaba la app con el nombre anterior
const CLAVES_ANTERIORES = ['neocatecumenapp:comunidadId', 'neocatecumenapp:tamanoLetra', 'neocatecumenapp:noticiasCerradas'];

export default function AvisoNuevoNombre() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        if (await AsyncStorage.getItem(CLAVE_VISTO)) return;
        const anteriores = await AsyncStorage.multiGet(CLAVES_ANTERIORES);
        const yaLaUsaba = anteriores.some(([, valor]) => valor != null);
        if (yaLaUsaba) setVisible(true);
        else await AsyncStorage.setItem(CLAVE_VISTO, '1'); // persona nueva: no hace falta el aviso
      } catch (e) {
        // si falla la lectura, no se muestra nada
      }
    })();
  }, []);

  const cerrar = () => {
    setVisible(false);
    AsyncStorage.setItem(CLAVE_VISTO, '1').catch(() => {});
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={cerrar}>
      <View style={styles.fondo}>
        <View style={styles.caja}>
          <ScrollView contentContainerStyle={styles.contenido}>
            <Text style={styles.icono}>🕊️</Text>
            <Text style={styles.titulo}>¡Ahora nos llamamos Sinodía!</Text>
            <Text style={styles.texto}>
              NeocatecumenAPP cambió de nombre. Todo sigue igual: tu comunidad, tus avisos, tus encuentros y tus datos.
            </Text>

            <Text style={styles.subtitulo}>¿Qué significa?</Text>
            <Text style={styles.texto}>
              Sinodía viene del griego <Text style={styles.negrita}>synodía</Text> y quiere decir{' '}
              <Text style={styles.negrita}>"los que caminan juntos"</Text>: el grupo de viajeros que hace el camino
              unido.
            </Text>

            <Text style={styles.subtitulo}>¿De dónde viene?</Text>
            <Text style={styles.texto}>
              Aparece en el Evangelio de Lucas (2,44). Cuando el Niño Jesús se quedó en el templo, María y José
              pensaron que iba "en la caravana": en griego, en la synodía. Así subían las familias a Jerusalén: juntas,
              cuidándose unas a otras.
            </Text>

            <Text style={styles.subtitulo}>¿Por qué este nombre?</Text>
            <Text style={styles.texto}>
              Porque eso somos: hermanos que caminan juntos en la fe, que rezan juntos y que no dejan a nadie atrás.
            </Text>
          </ScrollView>

          <TouchableOpacity style={styles.boton} onPress={cerrar} accessibilityRole="button">
            <Text style={styles.botonTexto}>¡Caminemos juntos!</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fondo: {
    flex: 1,
    backgroundColor: 'rgba(20, 16, 40, 0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.md,
  },
  caja: {
    width: '100%',
    maxWidth: 460,
    maxHeight: '88%',
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
  },
  contenido: { padding: SPACING.lg, paddingBottom: SPACING.md },
  icono: { fontSize: 44, textAlign: 'center' },
  titulo: {
    fontSize: FONT.titulo,
    fontWeight: '800',
    color: COLORS.primary,
    textAlign: 'center',
    marginTop: SPACING.sm,
    marginBottom: SPACING.md,
  },
  subtitulo: { fontSize: FONT.subtitulo, fontWeight: '800', color: COLORS.text, marginTop: SPACING.md, marginBottom: 4 },
  texto: { fontSize: FONT.texto, lineHeight: FONT.texto * 1.45, color: COLORS.text },
  negrita: { fontWeight: '800' },
  boton: {
    backgroundColor: COLORS.primary,
    margin: SPACING.md,
    marginTop: SPACING.sm,
    minHeight: 54,
    borderRadius: RADIUS.sm + 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  botonTexto: { color: '#FFFFFF', fontSize: FONT.texto + 1, fontWeight: '800' },
});
