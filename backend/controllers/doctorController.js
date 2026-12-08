import mongoose from 'mongoose';
import Doctor from '../database/models/Doctor.js';

export async function getDoctors(_req, res, next) {
  try {
    const doctors = await Doctor.find().sort({ name: 1 }).lean();
    return res.status(200).json({
      success: true,
      doctors,
    });
  } catch (err) {
    return next(err);
  }
}

export async function toggleDoctorAvailability(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid doctor ID',
      });
    }

    const doctor = await Doctor.findById(id);
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found',
      });
    }

    doctor.isAvailable =
      typeof req.body?.isAvailable === 'boolean'
        ? req.body.isAvailable
        : !doctor.isAvailable;

    await doctor.save();

    return res.status(200).json({
      success: true,
      doctor,
    });
  } catch (err) {
    return next(err);
  }
}
