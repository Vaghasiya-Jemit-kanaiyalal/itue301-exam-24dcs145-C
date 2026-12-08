import { Router } from 'express';
import {
  createAppointment,
  getMyAppointments,
  getDoctorAppointments,
  cancelAppointment,
  advanceAppointmentStatus,
} from '../controllers/appointmentController.js';
import { authGuard } from '../middleware/authGuard.js';
import { authorize } from '../middleware/authorize.js';
import { validateAppointment } from '../middleware/validateAppointment.js';

const router = Router();

router.post(
  '/',
  authGuard,
  authorize('patient'),
  validateAppointment,
  createAppointment
);
router.get('/my', authGuard, authorize('patient'), getMyAppointments);
router.get('/doctor', authGuard, authorize('doctor'), getDoctorAppointments);
router.patch('/:id/cancel', authGuard, cancelAppointment);
router.patch(
  '/:id/status',
  authGuard,
  authorize('doctor'),
  advanceAppointmentStatus
);

export default router;
