/**
 * La respuesta de la persona al aviso de cookies.
 *
 * Vive en una cookie propia de todo contapp.com.co para que el registro
 * (app.contapp.com.co) respete la misma respuesta sin volver a preguntar.
 * El nombre y los valores son un contrato con la aplicación:
 * `resources/views/layouts/medicion.blade.php`.
 *
 * Un "si" cubre solo a quienes nombraba el aviso. Desde el 2026-12-29 nombra
 * solo a Google: antes de poner el píxel de Meta hay que cambiar NOMBRE aquí y
 * en la aplicación, para volver a preguntar.
 */
export type Respuesta = 'si' | 'no';

const NOMBRE = 'contapp_medicion';
const SEIS_MESES = 60 * 60 * 24 * 180;

const enContapp = () => /(^|\.)contapp\.com\.co$/.test(location.hostname);
const alcance = () => (enContapp() ? '; domain=.contapp.com.co; secure' : '');

export function leer(): Respuesta | null {
  const valor = document.cookie.match(new RegExp(`(?:^|; )${NOMBRE}=(si|no)(?:;|$)`))?.[1];
  return (valor as Respuesta | undefined) ?? null;
}

export function guardar(respuesta: Respuesta): void {
  document.cookie = `${NOMBRE}=${respuesta}; path=/; max-age=${SEIS_MESES}; samesite=lax${alcance()}`;
  if (respuesta === 'no') borrarDeTerceros();
}

/** Quien retira el permiso no se queda con las cookies que ya se crearon. */
function borrarDeTerceros(): void {
  for (const par of document.cookie.split('; ')) {
    const nombre = par.split('=')[0];
    if (!/^(_fbp|_fbc|_ga|_ga_.+)$/.test(nombre)) continue;
    document.cookie = `${nombre}=; path=/; max-age=0`;
    document.cookie = `${nombre}=; path=/; max-age=0${alcance()}`;
  }
}
