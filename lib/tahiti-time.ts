/**
 * Heure de référence des locations : Tahiti (UTC−10, sans heure d'été).
 *
 * Les sélecteurs de date travaillent en heure « murale » de l'appareil (10 h = 10 h affiché).
 * Avant l'envoi au serveur, cette heure murale est interprétée comme heure de Tahiti ;
 * à l'affichage, les instants du serveur sont ramenés en heure murale de Tahiti.
 * Sur un appareil réglé sur Tahiti, ces conversions ne changent rien.
 */

const TAHITI_OFFSET_MS = -10 * 60 * 60 * 1000;

function toDate(value: string | number | Date): Date {
  return value instanceof Date ? value : new Date(value);
}

/** Heure murale (champs locaux de `wall`) → instant ISO correspondant à cette heure à Tahiti. */
export function wallToTahitiIso(wall: Date): string {
  const utc = Date.UTC(
    wall.getFullYear(),
    wall.getMonth(),
    wall.getDate(),
    wall.getHours(),
    wall.getMinutes(),
    wall.getSeconds(),
    wall.getMilliseconds()
  );
  return new Date(utc - TAHITI_OFFSET_MS).toISOString();
}

/** Instant (ISO, timestamp, Date) → Date dont les champs locaux valent l'heure murale de Tahiti. */
export function tahitiWall(value: string | number | Date): Date {
  const instant = toDate(value);
  if (Number.isNaN(instant.getTime())) return instant;
  const t = new Date(instant.getTime() + TAHITI_OFFSET_MS);
  return new Date(
    t.getUTCFullYear(),
    t.getUTCMonth(),
    t.getUTCDate(),
    t.getUTCHours(),
    t.getUTCMinutes(),
    t.getUTCSeconds(),
    t.getUTCMilliseconds()
  );
}

export function formatTahitiDate(value: string | number | Date, options: Intl.DateTimeFormatOptions): string {
  return tahitiWall(value).toLocaleDateString('fr-FR', options);
}

export function formatTahitiTime(value: string | number | Date): string {
  return tahitiWall(value).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
}

/** Jours calendaires (heure de Tahiti) entre aujourd'hui et `value` : 0 = aujourd'hui, 1 = demain. */
export function tahitiDaysFromToday(value: string | number | Date, now: Date = new Date()): number | null {
  const d = toDate(value);
  if (Number.isNaN(d.getTime())) return null;
  const dayIndex = (x: Date) => Math.floor((x.getTime() + TAHITI_OFFSET_MS) / 86400000);
  return dayIndex(d) - dayIndex(now);
}
