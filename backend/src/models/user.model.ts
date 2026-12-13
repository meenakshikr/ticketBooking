import mongoose, { Schema, model } from 'mongoose';
import { Roles } from '../constants/roles';

const userSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: [true, 'Password hash is required'],
    },
    role: {
      type: String,
      enum: [Roles.User, Roles.Admin],
      default: Roles.User,
    },
  },
  { timestamps: true }
);

export const User = model('User', userSchema);