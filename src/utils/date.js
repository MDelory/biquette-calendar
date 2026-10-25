// Europe/Paris Timezone & Advent Date Lock Utilities

/**
 * Returns the current date in the Europe/Paris timezone.
 * Format: { day: number, month: number, year: number }
 * Month is 1-indexed (12 = Décembre).
 */
export function getParisDate() {
  const now = new Date();
  const formatter = new Intl.DateTimeFormat('fr-FR', {
    timeZone: 'Europe/Paris',
    day: 'numeric',
    month: 'numeric',
    year: 'numeric',
  });
  const parts = formatter.formatToParts(now);
  const day = parseInt(parts.find((p) => p.type === 'day')?.value || '1', 10);
  const month = parseInt(parts.find((p) => p.type === 'month')?.value || '1', 10);
  const year = parseInt(parts.find((p) => p.type === 'year')?.value || '2026', 10);
  return { day, month, year };
}

/**
 * Determines if a given calendar day is currently locked.
 * In Europe/Paris time:
 * - Only days in December (month 12) can be unlocked.
 * - Prior to December or if dayNumber > current Paris day, the door is locked.
 */
export function isDayLocked(dayNumber) {
  const { day, month } = getParisDate();
  const isDecember = month === 12;
  if (!isDecember) return true;
  return dayNumber > day;
}
