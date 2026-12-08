import mongoose from 'mongoose';
import {
  ALLOWED_TIME_SLOTS,
  VISIT_TYPES,
  normalizeUtcMidnightDate,
} from '../utils/appointmentRules.js';

function isValidFutureOrTodayDate(dateStr) {
  const utcDate = normalizeUtcMidnightDate(dateStr);
  if (!utcDate) return false;

  const now = new Date();
  const todayUtc = new Date(
    Date.UTC(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0)
  );

  return utcDate.getTime() >= todayUtc.getTime();
}

export function validateAppointment(req, res, next) {
  const body = req.body || {};
  const { doctorId, date, timeSlot } = body;
  const visitType = body.visitType ?? 'in-person';

  if (!doctorId || !mongoose.isValidObjectId(doctorId)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid or missing doctorId',
    });
  }

  if (!isValidFutureOrTodayDate(date)) {
    return res.status(400).json({
      success: false,
      message: 'Date must be a valid YYYY-MM-DD date that is not in the past',
    });
  }

  if (!ALLOWED_TIME_SLOTS.includes(timeSlot)) {
    return res.status(400).json({
      success: false,
      message: `Invalid timeSlot. Allowed slots: ${ALLOWED_TIME_SLOTS.join(', ')}`,
    });
  }

  if (!VISIT_TYPES.includes(visitType)) {
    return res.status(400).json({
      success: false,
      message: `Invalid visitType. Allowed types: ${VISIT_TYPES.join(', ')}`,
    });
  }

  req.body.visitType = visitType;
  return next();
}
