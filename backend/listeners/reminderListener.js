import appointmentEvents, {
  APPOINTMENT_BOOKED_EVENT,
} from '../events/appointmentEvents.js';

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function handleAppointmentBooked(payload) {
  const { appointmentNo, doctorName, date, timeSlot } = payload || {};

  try {
    const startTime = new Date().toISOString();
    console.log(
      `[REMINDER] start ${startTime} | appointmentNo=${appointmentNo} doctor=${doctorName} date=${date} slot=${timeSlot}`
    );

    if (!appointmentNo) {
      throw new Error('Missing appointmentNo for SMS reminder');
    }

    // Simulate a 2-second external SMS gateway call
    await delay(2000);

    const doneTime = new Date().toISOString();
    console.log(
      `[REMINDER] done ${doneTime} | SMS reminder sent for ${appointmentNo}`
    );
  } catch (err) {
    console.error(
      `[REMINDER] error ${new Date().toISOString()} |`,
      err?.message || err
    );
  }
}

appointmentEvents.on(APPOINTMENT_BOOKED_EVENT, (payload) => {
  void handleAppointmentBooked(payload);
});

appointmentEvents.on('error', (err) => {
  console.error(
    `[REMINDER] emitter error ${new Date().toISOString()} |`,
    err?.message || err
  );
});
