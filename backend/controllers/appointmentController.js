import crypto from 'node:crypto';
import mongoose from 'mongoose';
import Appointment from '../database/models/Appointment.js';
import Doctor from '../database/models/Doctor.js';
import User from '../database/models/User.js';
import {
  calculateAppointmentFee,
  normalizeUtcMidnightDate,
} from '../utils/appointmentRules.js';
import appointmentEvents, {
  APPOINTMENT_BOOKED_EVENT,
} from '../events/appointmentEvents.js';

const NEXT_STATUS_MAP = Object.freeze({
  booked: 'checked-in',
  'checked-in': 'in-consultation',
  'in-consultation': 'completed',
});

function generateAppointmentNo() {
  const randomDigits = crypto.randomInt(1000, 9999);
  return `MS${Date.now()}${randomDigits}`;
}

export async function createAppointment(req, res, next) {
  try {
    const { doctorId, date, timeSlot, visitType } = req.body;
    const normalizedDate = normalizeUtcMidnightDate(date);

    const doctor = await Doctor.findById(doctorId);
    if (!doctor || !doctor.isAvailable) {
      return res.status(400).json({
        success: false,
        message: !doctor
          ? 'Doctor does not exist'
          : 'Selected doctor is currently not available',
      });
    }

    const conflict = await Appointment.findOne({
      doctorId,
      date: normalizedDate,
      timeSlot,
      status: { $ne: 'cancelled' },
    }).lean();

    if (conflict) {
      return res.status(409).json({
        success: false,
        message: 'This doctor is already booked for the selected date and time slot',
      });
    }

    // Always compute fee server-side; ignore any fee sent by client
    const fee = calculateAppointmentFee(doctor.consultationFee, visitType);

    const created = await Appointment.create({
      appointmentNo: generateAppointmentNo(),
      patientId: req.user.id,
      doctorId,
      date: normalizedDate,
      timeSlot,
      visitType,
      fee,
      status: 'booked',
    });

    const appointment = await Appointment.findById(created._id)
      .populate('doctorId', 'name specialization')
      .lean();

    appointmentEvents.emit(APPOINTMENT_BOOKED_EVENT, {
      appointmentNo: appointment.appointmentNo,
      doctorName: doctor.name,
      date: normalizedDate.toISOString().slice(0, 10),
      timeSlot: appointment.timeSlot,
    });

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
      .sort({ date: -1, timeSlot: 1 })
      .populate('doctorId', 'name specialization')
      .lean();

    return res.status(200).json({
      success: true,
      appointments,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getDoctorAppointments(req, res, next) {
  try {
    const user = await User.findById(req.user.id).select('name').lean();
    const filter = {};

    if (user?.name) {
      const escaped = user.name.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const matchedDoctor = await Doctor.findOne({
        name: new RegExp(`^${escaped}$`, 'i'),
      })
        .select('_id')
        .lean();

      if (matchedDoctor) {
        filter.doctorId = matchedDoctor._id;
      }
    }

    const appointments = await Appointment.find(filter)
      .sort({ date: -1, timeSlot: 1 })
      .populate('doctorId', 'name specialization')
      .populate('patientId', 'name email phone')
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
        message: `Only booked appointments can be cancelled (current status: '${appointment.status}')`,
      });
    }

    appointment.status = 'cancelled';
    await appointment.save();

    await appointment.populate('doctorId', 'name specialization');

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
        message: `Invalid status move from '${appointment.status}' to '${req.body.status}'. Next allowed status is '${expectedNext}'.`,
      });
    }

    appointment.status = expectedNext;
    await appointment.save();

    await appointment.populate('doctorId', 'name specialization');
    await appointment.populate('patientId', 'name email phone');

    return res.status(200).json({
      success: true,
      appointment,
    });
  } catch (err) {
    return next(err);
  }
}
