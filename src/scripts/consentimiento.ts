/**
 * La respuesta de la persona al aviso de cookies.
 *
 * Vive en una cookie propia de todo contapp.com.co para que el registro
 * (app.contapp.com.co) respete la misma respuesta sin volver a preguntar.
 * El nombre y los valores son un contrato con la aplicación
 * (`App\Support\Medicion::PERMISO`), que además los lee en el servidor.
 *
 * Un "si" cubre solo lo que decía el aviso. El `_2` pregunta de nuevo porque
 * Google empezó a recibir el valor del primer pago. Hoy el aviso nombra solo a
 * Google: antes de poner el píxel de Meta hay que cambiar NOMBRE otra vez, aquí
 * y en la aplicación.
 */
export type Respuesta = 'si' | 'no';

const NOMBRE = 'contapp_medicion_2';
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
    if (!/^(_fbp|_fbc|_ga|_ga_.+|_gcl_.+)$/.test(nombre)) continue;
    document.cookie = `${nombre}=; path=/; max-age=0`;
    document.cookie = `${nombre}=; path=/; max-age=0${alcance()}`;
  }
}
