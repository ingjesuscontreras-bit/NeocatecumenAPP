// App Check en Android (y iPhone si algún día se compila para iOS).
// Firebase exige App Check para el Asistente (Firebase AI Logic) desde noviembre de 2026:
// cada pregunta lleva una "constancia" de que viene de la app real instalada desde Google Play.
//
// La constancia la da Play Integrity, que es código nativo (@react-native-firebase/app-check).
// Aquí se le pasa esa constancia al SDK de Firebase que ya usa la app (firebase/app-check).
//
// En Expo Go no existe ese código nativo: se omite y el Asistente no podrá responder ahí
// (sí en la app de Play o en un APK compilado). Si algo falla, la app sigue funcionando igual;
// solo el Asistente quedaría sin responder.

import Constants, { ExecutionEnvironment } from 'expo-constants';
import { CustomProvider, initializeAppCheck } from 'firebase/app-check';

// Lee cuándo vence la constancia (viene dentro del token). Si no se puede, 30 minutos.
function vencimiento(token) {
  try {
    const parte = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const datos = JSON.parse(globalThis.atob(parte + '='.repeat((4 - (parte.length % 4)) % 4)));
    if (datos?.exp) return datos.exp * 1000;
  } catch (e) {
    // sin cambios
  }
  return Date.now() + 30 * 60 * 1000;
}

export function activarAppCheck(app) {
  if (Constants.executionEnvironment === ExecutionEnvironment.StoreClient) {
    return null; // Expo Go
  }
  let nativo;
  try {
    const { getApp } = require('@react-native-firebase/app');
    const modulo = require('@react-native-firebase/app-check');
    const instancia = modulo.initializeAppCheck(getApp(), {
      provider: {
        providerOptions: {
          android: { provider: __DEV__ ? 'debug' : 'playIntegrity' },
          apple: { provider: __DEV__ ? 'debug' : 'appAttestWithDeviceCheckFallback' },
        },
      },
      isTokenAutoRefreshEnabled: true,
    });
    nativo = { modulo, instancia };
  } catch (e) {
    console.warn('App Check no disponible en esta versión de la app:', e?.message || e);
    return null;
  }

  try {
    const proveedor = new CustomProvider({
      getToken: async () => {
        // Si Google tarda en dar la constancia, no dejamos la app esperando para siempre:
        // a los 8 segundos se sigue sin ella (entrar, avisos y liturgia funcionan igual).
        const instancia = await nativo.instancia;
        const pedido = nativo.modulo.getToken(instancia, false);
        const limite = new Promise((_, rechazar) =>
          setTimeout(() => rechazar(new Error('App Check tardó demasiado')), 8000)
        );
        const { token } = await Promise.race([pedido, limite]);
        return { token, expireTimeMillis: vencimiento(token) };
      },
    });
    return initializeAppCheck(app, { provider: proveedor, isTokenAutoRefreshEnabled: true });
  } catch (e) {
    console.warn('No se pudo activar App Check:', e?.message || e);
    return null;
  }
}
