/**
 * utils/registroHermano.js
 * Deja constancia, en el registro del hermano dentro de su comunidad
 * (comunidades/{id}/miembros/{uid}), de cuándo usó la app por última vez y de su
 * nombre "normalizado", para reconocer a la misma persona si reinstala la app.
 *
 * No pide datos nuevos: usa el nombre que ya escribió al entrar.
 * Nunca interrumpe la app: si falla (sin señal o las reglas no lo permiten), se ignora.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase/config';

const CLAVE_ULTIMO_REGISTRO = 'neocatecumenapp:ultimoUsoRegistrado';

/** "  José  Pérez " y "jose perez" dan lo mismo: "jose perez". */
export function normalizarNombre(nombre) {
  return String(nombre || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9ñ ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Fecha del día en formato AAAA-MM-DD (hora del teléfono). */
export function diaDe(fecha = new Date()) {
  const a = fecha.getFullYear();
  const m = String(fecha.getMonth() + 1).padStart(2, '0');
  const d = String(fecha.getDate()).padStart(2, '0');
  return `${a}-${m}-${d}`;
}

/** Al entrar con el código: agrega el nombre normalizado y el primer uso. */
export async function registrarIngreso(comunidadId, uid, nombreMostrado) {
  try {
    const ahora = new Date();
    await updateDoc(doc(db, 'comunidades', comunidadId, 'miembros', uid), {
      nombreClave: normalizarNombre(nombreMostrado),
      ultimoUso: ahora.toISOString(),
    });
    await AsyncStorage.setItem(CLAVE_ULTIMO_REGISTRO, diaDe(ahora));
  } catch (error) {
    console.log('registrarIngreso:', error?.code || error?.message || error);
  }
}

/** Al abrir la app: actualiza "ultimoUso" una vez por día como máximo (ahorra escrituras). */
export async function registrarUso(comunidadId, uid) {
  try {
    const hoy = diaDe();
    if ((await AsyncStorage.getItem(CLAVE_ULTIMO_REGISTRO)) === hoy) return false;
    await updateDoc(doc(db, 'comunidades', comunidadId, 'miembros', uid), {
      ultimoUso: new Date().toISOString(),
    });
    await AsyncStorage.setItem(CLAVE_ULTIMO_REGISTRO, hoy);
    return true;
  } catch (error) {
    console.log('registrarUso:', error?.code || error?.message || error);
    return false;
  }
}
