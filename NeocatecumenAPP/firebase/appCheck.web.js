// App Check en la versión web: reCAPTCHA Enterprise (invisible para el usuario).
// Firebase exige App Check para el Asistente (Firebase AI Logic) desde noviembre de 2026.
//
// La clave del sitio de reCAPTCHA es pública por diseño (no es secreta como la de Gemini).
// Se toma de EXPO_PUBLIC_RECAPTCHA_SITE_KEY en el archivo .env al armar la web.
// Si falta, la app web funciona igual, pero el Asistente no podrá responder.

import { initializeAppCheck, ReCaptchaEnterpriseProvider } from 'firebase/app-check';

export function activarAppCheck(app) {
  const claveDelSitio = process.env.EXPO_PUBLIC_RECAPTCHA_SITE_KEY;
  if (!claveDelSitio) {
    console.warn('Falta EXPO_PUBLIC_RECAPTCHA_SITE_KEY: el Asistente no podrá responder en la web.');
    return null;
  }
  try {
    return initializeAppCheck(app, {
      provider: new ReCaptchaEnterpriseProvider(claveDelSitio),
      isTokenAutoRefreshEnabled: true,
    });
  } catch (e) {
    console.warn('No se pudo activar App Check:', e?.message || e);
    return null;
  }
}
