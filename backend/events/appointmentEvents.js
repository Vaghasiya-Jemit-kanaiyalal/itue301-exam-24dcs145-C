import { EventEmitter } from 'node:events';

export const APPOINTMENT_BOOKED_EVENT = 'appointment-booked';

class AppointmentEvents extends EventEmitter {}

export const appointmentEvents = new AppointmentEvents();

export default appointmentEvents;
