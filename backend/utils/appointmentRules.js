export const USER_ROLES = Object.freeze(['patient', 'doctor', 'admin']);

export const ALLOWED_TIME_SLOTS = Object.freeze([
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
]);

export const VISIT_TYPES = Object.freeze(['in-person', 'video']);

export const APPOINTMENT_STATUSES = Object.freeze([
  'booked',
  'checked-in',
  'in-consultation',
  'completed',
  'cancelled',
]);

/**
 * Computes appointment fee: full consultationFee for in-person,
 * or 80% rounded to the nearest rupee for video visits.
 */
export function calculateAppointmentFee(consultationFee, visitType) {
  if (visitType === 'video') {
    return Math.round(consultationFee * 0.8);
  }
  return consultationFee;
}

/**
 * Parses a YYYY-MM-DD string (or ISO string starting with YYYY-MM-DD)
 * and returns a Date normalized to midnight UTC.
 */
export function normalizeUtcMidnightDate(dateInput) {
  if (typeof dateInput !== 'string') return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(dateInput.trim());
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  const utcDate = new Date(Date.UTC(year, month - 1, day, 0, 0, 0, 0));
  if (
    utcDate.getUTCFullYear() !== year ||
    utcDate.getUTCMonth() + 1 !== month ||
    utcDate.getUTCDate() !== day
  ) {
    return null;
  }

  return utcDate;
}
