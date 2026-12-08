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
