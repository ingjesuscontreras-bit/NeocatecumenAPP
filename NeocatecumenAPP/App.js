import { TamanoLetraProvider } from './context/TamanoLetraContext';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, BackHandler, Platform, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider, SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';

import { ComunidadProvider, useComunidad } from './context/ComunidadContext';
import { COLORS } from './theme/colors';
import BienvenidaScreen from './screens/BienvenidaScreen';
import UnirseScreen from './screens/UnirseScreen';
import AdminAccesoScreen from './screens/AdminAccesoScreen';
import InicioScreen from './screens/InicioScreen';
import ComunidadScreen from './screens/ComunidadScreen';
import LiturgiaScreen from './screens/LiturgiaScreen';
import AdminScreen from './screens/AdminScreen';
import MenuLateral from './components/MenuLateral';
import AvisoNuevoNombre from './components/AvisoNuevoNombre';
import { usePantallaAncha } from './utils/pantallaAncha';

const Tab = createBottomTabNavigator();

// Cuántos puntos sube la barra inferior en Android. Súbelo si aún te queda baja.
const ELEVAR_BARRA_ANDROID = 10;

const ICONOS = {
  Inicio: { activo: 'home', inactivo: 'home-outline' },
  Comunidad: { activo: 'people', inactivo: 'people-outline' },
  Liturgia: { activo: 'book', inactivo: 'book-outline' },
  Oraciones: { activo: 'heart', inactivo: 'heart-outline' },
  Admin: { activo: 'settings', inactivo: 'settings-outline' },
};

// Envuelve una pantalla para respetar el espacio seguro de arriba (notch)
function conEspacioSeguro(ComponentePantalla) {
  return function PantallaEnvuelta(props) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <ComponentePantalla {...props} />
      </SafeAreaView>
    );
  };
}

const InicioConEspacio = conEspacioSeguro(InicioScreen);
const ComunidadConEspacio = conEspacioSeguro(ComunidadScreen);
const LiturgiaConEspacio = conEspacioSeguro(LiturgiaScreen);
const OracionesConEspacio = conEspacioSeguro((props) => <LiturgiaScreen {...props} seccion="oraciones" />);
const AdminConEspacio = conEspacioSeguro(AdminScreen);

// sinComunidad: entró sin comunidad → no se muestran Comunidad ni Admin
function AppTabs({ esAdmin, sinComunidad = false }) {
  const insets = useSafeAreaInsets();
  const margenInferior = Math.max(insets.bottom, 8) + (Platform.OS === 'android' ? ELEVAR_BARRA_ANDROID : 0);
  // En la web con pantalla ancha: menú lateral a la izquierda en vez de la barra de abajo
  const ancha = usePantallaAncha();

  return (
    <Tab.Navigator
      initialRouteName="Inicio"
      tabBar={ancha ? (props) => <MenuLateral {...props} /> : undefined}
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarPosition: ancha ? 'left' : 'bottom',
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: '#9089B8',
        tabBarStyle: ancha ? undefined : { height: 66 + margenInferior, paddingBottom: margenInferior, paddingTop: 8 },
        tabBarHideOnKeyboard: true,
        tabBarLabelStyle: { fontSize: 13, fontWeight: '700' },
        tabBarIcon: ({ focused, color, size }) => {
          const nombreIcono = focused ? ICONOS[route.name].activo : ICONOS[route.name].inactivo;
          return <Ionicons name={nombreIcono} size={size + 4} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Inicio" component={InicioConEspacio} />
      {!sinComunidad && <Tab.Screen name="Comunidad" component={ComunidadConEspacio} />}
      <Tab.Screen name="Liturgia" component={LiturgiaConEspacio} />
      <Tab.Screen name="Oraciones" component={OracionesConEspacio} />
      {/* La Tómbola vive dentro del panel Admin (solo para el Responsable) */}
      {esAdmin && <Tab.Screen name="Admin" component={AdminConEspacio} />}
    </Tab.Navigator>
  );
}

function Portero() {
  const { modo, cargando, entrarSinComunidad } = useComunidad();
  // Siempre arranca en 'bienvenida'
  const [pantalla, setPantalla] = useState('bienvenida');

  const volverABienvenida = () => setPantalla('bienvenida');

  // Botón físico "atrás" de Android: vuelve a Bienvenida si estás en otra pantalla
  useEffect(() => {
    const suscripcion = BackHandler.addEventListener('hardwareBackPress', () => {
      if (pantalla !== 'bienvenida') {
        setPantalla('bienvenida');
        return true;
      }
      return false;
    });
    return () => suscripcion.remove();
  }, [pantalla]);

  if (cargando) {
    return (
      <SafeAreaView style={styles.cargandoContainer} edges={['top']}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </SafeAreaView>
    );
  }

  if (modo === 'admin') return <AppTabs esAdmin />;
  if (modo === 'miembro') return <AppTabs esAdmin={false} />;
  if (modo === 'rezar') return <AppTabs esAdmin={false} sinComunidad />;

  if (pantalla === 'unirse') {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <UnirseScreen onVolver={volverABienvenida} />
      </SafeAreaView>
    );
  }

  if (pantalla === 'adminAcceso') {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <AdminAccesoScreen onVolver={volverABienvenida} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <BienvenidaScreen
        onElegirMiembro={() => setPantalla('unirse')}
        onElegirAdmin={() => setPantalla('adminAcceso')}
        onElegirSinComunidad={entrarSinComunidad}
      />
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <TamanoLetraProvider>
      <ComunidadProvider>
        <NavigationContainer>
          <StatusBar style="dark" />
          <Portero />
          <AvisoNuevoNombre />
        </NavigationContainer>
      </ComunidadProvider>
    </TamanoLetraProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  cargandoContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.background },
});