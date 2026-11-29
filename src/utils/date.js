// Europe/Paris Timezone & Advent Date Lock Utilities

/**
 * Returns the current date and time parts in the Europe/Paris timezone.
 * Month is 1-indexed (12 = Décembre), hour is 0-23.
 */
export function getParisDateTime(now = new Date()) {
  const formatter = new Intl.DateTimeFormat('fr-FR', {
    timeZone: 'Europe/Paris',
    day: 'numeric',
    month: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
    hourCycle: 'h23',
  });
  const parts = formatter.formatToParts(now);
  const readPart = (type, fallback) =>
    parseInt(parts.find((p) => p.type === type)?.value ?? fallback, 10);

  return {
    day: readPart('day', '1'),
    month: readPart('month', '1'),
    year: readPart('year', '2026'),
    hour: readPart('hour', '0'),
    minute: readPart('minute', '0'),
    second: readPart('second', '0'),
  };
}

/**
 * Returns the current date in the Europe/Paris timezone.
 * Format: { day: number, month: number, year: number }
 * Month is 1-indexed (12 = Décembre).
 */
export function getParisDate(now = new Date()) {
  const { day, month, year } = getParisDateTime(now);
  return { day, month, year };
}

/**
 * Returns the current Advent day number (1..24) in Europe/Paris, or null outside Dec 1-24.
 */
export function getTodayAdventDay(now = new Date()) {
  const { day, month } = getParisDate(now);
  if (month === 12 && day >= 1 && day <= 24) {
    return day;
  }
  return null;
}

/**
 * Determines if a given calendar day is currently locked.
 * In Europe/Paris time:
 * - Only days in December (month 12) can be unlocked.
 * - Prior to December or if dayNumber > current Paris day, the door is locked.
 */
export function isDayLocked(dayNumber, now = new Date()) {
  const { day, month } = getParisDate(now);
  const isDecember = month === 12;
  if (!isDecember) return true;
  return dayNumber > day;
}

function formatHoursMinutes(hours, minutes) {
  if (hours > 0) {
    return `${hours}h ${String(minutes).padStart(2, '0')}m`;
  }
  return `${minutes}m`;
}

/**
 * Computes the user-facing countdown message in Europe/Paris timezone.
 * @returns {{ status: 'before' | 'active' | 'eve' | 'after', label: string }}
 */
export function getNextSurpriseCountdown(now = new Date()) {
  const { year, month, day, hour, minute } = getParisDateTime(now);

  if (month < 12) {
    const todayUtc = Date.UTC(year, month - 1, day);
    const dec1Utc = Date.UTC(year, 11, 1);
    const daysUntil = Math.max(1, Math.round((dec1Utc - todayUtc) / 86400000));

    if (daysUntil === 1) {
      const remainingMinutes = Math.max(1, 24 * 60 - (hour * 60 + minute));
      const h = Math.floor(remainingMinutes / 60);
      const m = remainingMinutes % 60;
      return {
        status: 'before',
        label: `J-1 avant le 1er décembre (${formatHoursMinutes(h, m)})`,
      };
    }

    return {
      status: 'before',
      label: `J-${daysUntil} avant le 1er décembre`,
    };
  }

  if (day < 24) {
    const remainingMinutes = Math.max(1, 24 * 60 - (hour * 60 + minute));
    const h = Math.floor(remainingMinutes / 60);
    const m = remainingMinutes % 60;
    return {
      status: 'active',
      label: `Prochaine surprise dans ${formatHoursMinutes(h, m)}`,
    };
  }

  if (day === 24) {
    return {
      status: 'eve',
      label: 'Joyeux Réveillon ! Toutes les cases sont déverrouillées 🎄',
    };
  }

  return {
    status: 'after',
    label: 'Joyeux Noël ! Toutes les surprises sont ouvertes 🎅',
  };
}
