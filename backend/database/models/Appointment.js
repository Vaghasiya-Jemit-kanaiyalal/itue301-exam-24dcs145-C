import mongoose from 'mongoose';
import {
  ALLOWED_TIME_SLOTS,
  APPOINTMENT_STATUSES,
  VISIT_TYPES,
} from '../../utils/appointmentRules.js';

const appointmentSchema = new mongoose.Schema(
  {
    appointmentNo: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doctor',
      required: true,
    },
    date: {
      type: String,
      required: true,
      trim: true,
    },
    timeSlot: {
      type: String,
      enum: ALLOWED_TIME_SLOTS,
      required: true,
    },
    visitType: {
      type: String,
      enum: VISIT_TYPES,
      required: true,
    },
    fee: {
      type: Number,
      required: true,
      min: 0,
    },
    status: {
      type: String,
      enum: APPOINTMENT_STATUSES,
      default: 'booked',
    },
  },
  { timestamps: true }
);

// Prevent double-booking the same doctor, date, and timeSlot for active appointments
appointmentSchema.index(
  { doctorId: 1, date: 1, timeSlot: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: { $in: ['booked', 'checked-in', 'in-consultation', 'completed'] },
    },
  }
);

const Appointment = mongoose.model('Appointment', appointmentSchema, 'Appointment');
export default Appointment;
