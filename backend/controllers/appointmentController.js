import crypto from 'node:crypto';
import mongoose from 'mongoose';
import Appointment from '../database/models/Appointment.js';
import Doctor from '../database/models/Doctor.js';
import { calculateAppointmentFee } from '../utils/appointmentRules.js';

const NEXT_STATUS_MAP = Object.freeze({
  booked: 'checked-in',
  'checked-in': 'in-consultation',
  'in-consultation': 'completed',
});

function generateAppointmentNo() {
  const token = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `MS-${Date.now().toString(36).toUpperCase()}-${token}`;
}

export async function createAppointment(req, res, next) {
  try {
    const { doctorId, date, timeSlot, visitType } = req.body;

    const doctor = await Doctor.findById(doctorId);
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found',
      });
    }

    if (!doctor.isAvailable) {
      return res.status(409).json({
        success: false,
        message: 'Selected doctor is currently unavailable',
      });
    }

    const conflict = await Appointment.findOne({
      doctorId,
      date: date.trim(),
      timeSlot,
      status: { $ne: 'cancelled' },
    }).lean();

    if (conflict) {
      return res.status(409).json({
        success: false,
        message: 'This doctor is already booked for the selected date and time slot',
      });
    }

    const fee = calculateAppointmentFee(doctor.consultationFee, visitType);

    const created = await Appointment.create({
      appointmentNo: generateAppointmentNo(),
      patientId: req.user.id,
      doctorId,
      date: date.trim(),
      timeSlot,
      visitType,
      fee,
      status: 'booked',
    });

    const appointment = await Appointment.findById(created._id)
      .populate('doctorId', 'name specialization consultationFee')
      .lean();

    return res.status(201).json({
      success: true,
      appointment,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getMyAppointments(req, res, next) {
  try {
    const appointments = await Appointment.find({ patientId: req.user.id })
      .populate('doctorId', 'name specialization consultationFee')
      .sort({ date: -1, timeSlot: 1 })
      .lean();

    return res.status(200).json({
      success: true,
      appointments,
    });
  } catch (err) {
    return next(err);
  }
}

export async function cancelAppointment(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid appointment ID',
      });
    }

    const appointment = await Appointment.findById(id);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found',
      });
    }

    if (appointment.patientId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: you can only cancel your own appointments',
      });
    }

    if (appointment.status !== 'booked') {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel appointment with status '${appointment.status}'`,
      });
    }

    appointment.status = 'cancelled';
    await appointment.save();

    await appointment.populate('doctorId', 'name specialization consultationFee');

    return res.status(200).json({
      success: true,
      appointment,
    });
  } catch (err) {
    return next(err);
  }
}

export async function advanceAppointmentStatus(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid appointment ID',
      });
    }

    const appointment = await Appointment.findById(id);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found',
      });
    }

    const expectedNext = NEXT_STATUS_MAP[appointment.status];
    if (!expectedNext) {
      return res.status(400).json({
        success: false,
        message: `Cannot transition appointment from '${appointment.status}'`,
      });
    }

    if (req.body?.status && req.body.status !== expectedNext) {
      return res.status(400).json({
        success: false,
        message: `Invalid status transition: expected '${expectedNext}'`,
      });
    }

    appointment.status = expectedNext;
    await appointment.save();

    await appointment.populate('doctorId', 'name specialization consultationFee');
    await appointment.populate('patientId', 'name email phone');

    return res.status(200).json({
      success: true,
      appointment,
    });
  } catch (err) {
    return next(err);
  }
}
