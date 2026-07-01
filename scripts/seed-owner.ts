import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import Owner from '../src/models/Owner';

async function seedOwner() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('Error: MONGODB_URI is missing from environment variables.');
    process.exit(1);
  }

  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  const pin = process.env.ADMIN_PIN;

  if (!email || !password || !pin) {
    console.error('Error: Missing ADMIN_EMAIL, ADMIN_PASSWORD, or ADMIN_PIN in .env');
    process.exit(1);
  }

  const force = process.argv.includes('--force');

  try {
    await mongoose.connect(uri, { bufferCommands: false });
    console.log('Connected to MongoDB.');

    const existingOwner = await Owner.findOne();

    if (existingOwner && !force) {
      console.error('Owner already seeded. Use --force to overwrite.');
      process.exit(1);
    }

    const saltRounds = 12;
    console.log('Hashing credentials...');
    const passwordHash = await bcrypt.hash(password, saltRounds);
    const pinHash = await bcrypt.hash(pin, saltRounds);

    if (existingOwner) {
      existingOwner.email = email;
      existingOwner.passwordHash = passwordHash;
      existingOwner.pinHash = pinHash;
      existingOwner.sessionVersion += 1;
      await existingOwner.save();
      console.log('Owner updated successfully.');
    } else {
      await Owner.create({
        email,
        passwordHash,
        pinHash,
        sessionVersion: 1,
      });
      console.log('Owner seeded successfully.');
    }

    console.log('Please remove ADMIN_PASSWORD and ADMIN_PIN from your .env file in production.');
    process.exit(0);
  } catch (err) {
    console.error('Error seeding owner:', err);
    process.exit(1);
  }
}

seedOwner();
