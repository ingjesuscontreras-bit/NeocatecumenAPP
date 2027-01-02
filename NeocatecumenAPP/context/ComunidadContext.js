/**
 * context/ComunidadContext.js
 * -----------------------------------------------------------------------
 * Estado global de acceso. Modos posibles:
 *  - null       → mostrar Bienvenida
 *  - 'admin'    → Responsable (correo y contraseña)
 *  - 'miembro'  → celular unido a una comunidad con el código
 *  - 'rezar'    → entró sin comunidad (solo Liturgia y Oraciones, sin cuenta)
 *
 * Códigos de acceso: viven en la colección "codigos" (id = el código).
 * Esa colección no se puede listar; solo consultar un código que ya sabes.
 * -----------------------------------------------------------------------
 */
import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInAnonymously,
  signOut,
  sendPasswordResetEmail,
} from 'firebase/auth';
import {
  doc,
  setDoc,
  getDoc,
  updateDoc,
  deleteDoc,
  collection,
  query,
  where,
  getDocs,
} from 'firebase/firestore';
import { auth, db } from '../firebase/config';
import { generarCodigoAcceso } from '../utils/generarCodigo';
import { registrarPush } from '../utils/registrarPush';
import { registrarIngreso, registrarUso } from '../utils/registroHermano';

const ComunidadContext = createContext(null);
const CLAVE_STORAGE = 'neocatecumenapp:comunidadId';
// Copia de los datos de la comunidad: permite entrar al instante aunque no haya señal
const CLAVE_DATOS = 'neocatecumenapp:comunidadDatos';
// Marca de "entrar sin comunidad": se recuerda para no pasar por la Bienvenida cada vez
const CLAVE_SIN_COMUNIDAD = 'neocatecumenapp:modoSinComunidad';

async function entroSinComunidad() {
  try {
    return (await AsyncStorage.getItem(CLAVE_SIN_COMUNIDAD)) === '1';
  } catch (e) {
    return false;
  }
}

const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

// Si un paso de "entrar con código" no responde, avisamos en vez de quedarnos pensando.
// El nombre del paso ayuda a saber dónde se traba.
function conLimite(promesa, paso, ms = 20000) {
  let reloj;
  const limite = new Promise((_, rechazar) => {
    reloj = setTimeout(
      () =>
        rechazar(
          new Error(
            `La conexión está tardando demasiado (paso: ${paso}). Revisa tu internet, cambia entre wifi y datos, e inténtalo de nuevo.`
          )
        ),
      ms
    );
  });
  return Promise.race([promesa, limite]).finally(() => clearTimeout(reloj));
}

// Repite una consulta si falla por conexión (señal débil al abrir la app).
async function conReintentos(consulta, intentos = 3) {
  let ultimoError;
  for (let i = 0; i < intentos; i++) {
    try {
      return await consulta();
    } catch (error) {
      ultimoError = error;
      if (i < intentos - 1) await esperar(1500 * (i + 1));
    }
  }
  throw ultimoError;
}

async function leerDatosGuardados() {
  try {
    const texto = await AsyncStorage.getItem(CLAVE_DATOS);
    return texto ? JSON.parse(texto) : null;
  } catch (e) {
    return null;
  }
}

export function ComunidadProvider({ children }) {
  const [modo, setModo] = useState(null);
  const [comunidadId, setComunidadId] = useState(null);
  const [comunidad, setComunidad] = useState(null);
  const [cargando, setCargando] = useState(true);

  // Al abrir la app: restaura la sesión guardada en el teléfono
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      try {
        if (!user) {
          if (await entroSinComunidad()) setModo('rezar');
          return;
        }

        // Responsable: tiene correo
        if (user.email) {
          const q = query(collection(db, 'comunidades'), where('adminUid', '==', user.uid));
          const resultados = await conReintentos(() => getDocs(q));
          if (!resultados.empty) {
            const docComunidad = resultados.docs[0];
            setComunidadId(docComunidad.id);
            setComunidad(docComunidad.data());
            setModo('admin');
          }
          return;
        }

        // Miembro: sesión anónima + comunidad guardada
        const idGuardado = await AsyncStorage.getItem(CLAVE_STORAGE);
        if (!idGuardado) {
          if (await entroSinComunidad()) setModo('rezar');
          return;
        }

        // 1) Entrar de inmediato con lo guardado, sin esperar a internet
        const datosGuardados = await leerDatosGuardados();
        if (datosGuardados) {
          setComunidadId(idGuardado);
          setComunidad(datosGuardados);
          setModo('miembro');
          setCargando(false);
        }

        // 2) Confirmar con el servidor (con reintentos si la señal es débil)
        let snapMiembro;
        try {
          snapMiembro = await conReintentos(() =>
            getDoc(doc(db, 'comunidades', idGuardado, 'miembros', user.uid))
          );
        } catch (error) {
          // Sin conexión: si ya entró con lo guardado, se queda dentro.
          console.log('No se pudo comprobar el miembro (se reintentará al volver a abrir):', error?.code);
          return;
        }

        // Solo se borra el registro si el servidor confirma que ya no es miembro
        if (!snapMiembro.exists()) {
          if (!snapMiembro.metadata?.fromCache) {
            // El responsable lo expulsó: limpiamos
            await AsyncStorage.multiRemove([CLAVE_STORAGE, CLAVE_DATOS]);
            setModo((await entroSinComunidad()) ? 'rezar' : null);
            setComunidadId(null);
            setComunidad(null);
          }
          return;
        }

        const snapComunidad = await conReintentos(() => getDoc(doc(db, 'comunidades', idGuardado)));
        if (snapComunidad.exists()) {
          const datos = snapComunidad.data();
          setComunidadId(idGuardado);
          setComunidad(datos);
          setModo('miembro');
          AsyncStorage.setItem(CLAVE_DATOS, JSON.stringify(datos)).catch(() => {});
          registrarPush(idGuardado, user.uid);
          registrarUso(idGuardado, user.uid); // fecha del último uso (1 vez al día)
        }
      } catch (error) {
        console.log('Error al restaurar la sesión:', error);
      } finally {
        setCargando(false);
      }
    });

    return unsubscribe;
  }, []);

  /** Crea la comunidad + la cuenta del responsable + su código de acceso. */
  const crearComunidad = async (nombreComunidad, email, password) => {
    const credenciales = await createUserWithEmailAndPassword(auth, email, password);
    const uid = credenciales.user.uid;
    const codigo = generarCodigoAcceso();

    const refNueva = doc(collection(db, 'comunidades'));
    await setDoc(refNueva, { nombre: nombreComunidad, codigoAcceso: codigo, adminUid: uid });
    await setDoc(doc(db, 'codigos', codigo), { comunidadId: refNueva.id, adminUid: uid });

    setComunidadId(refNueva.id);
    setComunidad({ nombre: nombreComunidad, codigoAcceso: codigo, adminUid: uid });
    setModo('admin');
    return codigo;
  };

  const loginAdmin = async (email, password) => {
    const resultado = await signInWithEmailAndPassword(auth, email, password);
    AsyncStorage.removeItem(CLAVE_SIN_COMUNIDAD).catch(() => {});
    return resultado;
  };

  /** Entrar sin comunidad: solo Liturgia y Oraciones. No crea cuenta ni guarda datos personales. */
  const entrarSinComunidad = async () => {
    await AsyncStorage.setItem(CLAVE_SIN_COMUNIDAD, '1');
    setComunidadId(null);
    setComunidad(null);
    setModo('rezar');
  };

  const recuperarContrasena = (email) => sendPasswordResetEmail(auth, email);

  /**
   * Cambia el código de acceso. Los miembros que ya están dentro siguen con
   * acceso; el código anterior deja de servir para entrar (útil tras expulsar).
   */
  const regenerarCodigo = async () => {
    const codigoViejo = comunidad?.codigoAcceso;
    const codigoNuevo = generarCodigoAcceso();
    const uid = auth.currentUser.uid;

    await setDoc(doc(db, 'codigos', codigoNuevo), { comunidadId, adminUid: uid });
    await updateDoc(doc(db, 'comunidades', comunidadId), { codigoAcceso: codigoNuevo });

    if (codigoViejo) {
      try {
        await deleteDoc(doc(db, 'codigos', codigoViejo));
      } catch (error) {
        // Puede no existir si la comunidad es anterior a este cambio
        console.log('Código anterior no encontrado:', error?.code);
      }
    }

    setComunidad((prev) => ({ ...prev, codigoAcceso: codigoNuevo }));
    return codigoNuevo;
  };

  /** Un hermano se une usando el código. */
  const unirseConCodigo = async (codigoIngresado, nombreMostrado) => {
    const codigoLimpio = codigoIngresado.trim().toUpperCase();
    const mensajeInvalido = 'Código inválido. Verifica con tu responsable que esté bien escrito.';

    if (!codigoLimpio || codigoLimpio.includes('/')) {
      throw new Error(mensajeInvalido);
    }

    let credenciales;
    try {
      credenciales = await conLimite(signInAnonymously(auth), 'sesión');
    } catch (error) {
      if (error?.code === 'auth/network-request-failed') {
        throw new Error(
          'No se pudo conectar con el servidor. Revisa que tengas internet, que la fecha y hora del teléfono sean automáticas, y que no haya una VPN o un "DNS privado" activo. Luego inténtalo de nuevo.'
        );
      }
      throw error;
    }
    try {
      const snapCodigo = await conLimite(getDoc(doc(db, 'codigos', codigoLimpio)), 'código');
      if (!snapCodigo.exists()) {
        throw new Error(mensajeInvalido);
      }
      const idComunidad = snapCodigo.data().comunidadId;

      // Guardamos el código en el registro: así las reglas comprueban que lo conoce
      await conLimite(
        setDoc(doc(db, 'comunidades', idComunidad, 'miembros', credenciales.user.uid), {
          nombreMostrado: nombreMostrado || 'Hermano/a',
          fechaUnion: new Date().toISOString(),
          codigo: codigoLimpio,
        }),
        'registro'
      );

      const snapComunidad = await conLimite(getDoc(doc(db, 'comunidades', idComunidad)), 'comunidad');
      await AsyncStorage.setItem(CLAVE_STORAGE, idComunidad);
      await AsyncStorage.setItem(CLAVE_DATOS, JSON.stringify(snapComunidad.data() || {}));
      await AsyncStorage.removeItem(CLAVE_SIN_COMUNIDAD);
      setComunidadId(idComunidad);
      registrarPush(idComunidad, credenciales.user.uid);
      registrarIngreso(idComunidad, credenciales.user.uid, nombreMostrado || 'Hermano/a');
      setComunidad(snapComunidad.data());
      setModo('miembro');
    } catch (error) {
      try {
        await credenciales.user.delete();
      } catch (e) {
        // sin importancia
      }
      if (error?.code === 'permission-denied') throw new Error(mensajeInvalido);
      throw error;
    }
  };

  const salir = async () => {
    // Sin comunidad no hay sesión que cerrar: solo se olvida la marca
    if (modo === 'rezar') {
      await AsyncStorage.removeItem(CLAVE_SIN_COMUNIDAD);
      setModo(null);
      return;
    }
    try {
      // Un miembro que sale libera su lugar en la lista del responsable
      if (modo === 'miembro' && comunidadId && auth.currentUser) {
        await deleteDoc(doc(db, 'comunidades', comunidadId, 'miembros', auth.currentUser.uid));
      }
    } catch (error) {
      console.log('No se pudo quitar el registro de miembro:', error?.code);
    }
    await AsyncStorage.multiRemove([CLAVE_STORAGE, CLAVE_DATOS, CLAVE_SIN_COMUNIDAD]);
    await signOut(auth);
    setModo(null);
    setComunidadId(null);
    setComunidad(null);
  };

  return (
    <ComunidadContext.Provider
      value={{
        modo,
        comunidadId,
        comunidad,
        cargando,
        crearComunidad,
        loginAdmin,
        recuperarContrasena,
        regenerarCodigo,
        unirseConCodigo,
        entrarSinComunidad,
        salir,
      }}
    >
      {children}
    </ComunidadContext.Provider>
  );
}

export function useComunidad() {
  return useContext(ComunidadContext);
}
