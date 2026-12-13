import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDB, disconnectDB } from '../config/db';
import { Roles } from '../constants/roles';
import { User } from '../models/user.model';

export interface SeedAdminInput {
  email: string;
  password: string;
  name: string;
}

export type SeedAdminResult = { action: 'created' | 'updated'; email: string };

export async function seedAdmin(input: SeedAdminInput): Promise<SeedAdminResult> {
  const email = input.email.trim().toLowerCase();
  const password = input.password;
  const name = input.name.trim();

  if (!email || !password) {
    throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD are required');
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const existing = await User.findOne({ email });

  if (!existing) {
    await User.create({ name, email, passwordHash, role: Roles.Admin });
    return { action: 'created', email };
  }

  existing.name = name;
  existing.passwordHash = passwordHash;
  existing.role = Roles.Admin;
  await existing.save();
  return { action: 'updated', email };
}

async function runFromCli() {
  const email = process.env.ADMIN_EMAIL ?? '';
  const password = process.env.ADMIN_PASSWORD ?? '';
  const name = process.env.ADMIN_NAME ?? 'Admin';

  await connectDB();
  try {
    const result = await seedAdmin({ email, password, name });
    console.log(`Admin ${result.action}: ${result.email}`);
  } finally {
    await disconnectDB();
  }
}

if (require.main === module) {
  runFromCli().catch((err) => {
    console.error('seed:admin failed:', err instanceof Error ? err.message : err);
    process.exit(1);
  });
}
