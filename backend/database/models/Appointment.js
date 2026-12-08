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
      required: [true, 'Appointment number is required'],
      unique: true,
      trim: true,
      match: [/^MS-[A-Z0-9-]+$/, 'Invalid appointment number format'],
    },
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Patient reference is required'],
    },
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doctor',
      required: [true, 'Doctor reference is required'],
    },
    date: {
      type: String,
      required: [true, 'Appointment date is required'],
      trim: true,
      match: [/^\d{4}-\d{2}-\d{2}$/, 'Date must follow YYYY-MM-DD format'],
    },
    timeSlot: {
      type: String,
      enum: ALLOWED_TIME_SLOTS,
      required: [true, 'Time slot is required'],
    },
    visitType: {
      type: String,
      enum: VISIT_TYPES,
      required: [true, 'Visit type is required'],
    },
    fee: {
      type: Number,
      required: [true, 'Fee is required'],
      min: [0, 'Fee cannot be negative'],
      max: [50000, 'Fee exceeds maximum limit'],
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
