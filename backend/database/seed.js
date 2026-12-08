import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from './connection.js';
import Doctor from './models/Doctor.js';

const SEED_DOCTORS = [
  {
    name: 'Dr. Ananya Sharma',
    specialization: 'Cardiology',
    consultationFee: 800,
    isAvailable: true,
  },
  {
    name: 'Dr. Rohan Patel',
    specialization: 'Dermatology',
    consultationFee: 500,
    isAvailable: true,
  },
  {
    name: 'Dr. Meera Nair',
    specialization: 'Pediatrics',
    consultationFee: 600,
    isAvailable: true,
  },
  {
    name: 'Dr. Vikram Joshi',
    specialization: 'Orthopedics',
    consultationFee: 750,
    isAvailable: false,
  },
];

async function seedDoctors() {
  await connectDB(process.env.MONGO_URI);

  let inserted = 0;
  for (const docData of SEED_DOCTORS) {
    const exists = await Doctor.findOne({
      name: docData.name,
      specialization: docData.specialization,
    });
    if (!exists) {
      await Doctor.create(docData);
      inserted += 1;
    }
  }

  const total = await Doctor.countDocuments();
  console.log(`Doctor seeding complete. Inserted: ${inserted}, Total doctors: ${total}`);
  await mongoose.disconnect();
}

seedDoctors().catch(async (err) => {
  console.error('Seed failed:', err.message);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
