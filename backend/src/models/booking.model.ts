import { Document, Schema, Types, model } from 'mongoose';
import { BookingStatus } from '../constants/bookingStatus';

export interface IBooking extends Document {
  userId: Types.ObjectId;
  eventId: Types.ObjectId;
  tickets: number;
  totalPrice: number;
  bookedAt: Date;
  status: string;
}

const bookingSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User is required'],
    },
    eventId: {
      type: Schema.Types.ObjectId,
      ref: 'Event',
      required: [true, 'Event is required'],
    },
    tickets: {
      type: Number,
      required: [true, 'Tickets are required'],
      min: [1, 'At least one ticket is required'],
    },
    totalPrice: {
      type: Number,
      required: [true, 'Total price is required'],
      min: 0,
    },
    bookedAt: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: [BookingStatus.Confirmed, BookingStatus.Cancelled],
      default: BookingStatus.Confirmed,
    },
  },
  { timestamps: true },
);

bookingSchema.index({ userId: 1, bookedAt: -1 });

export const Booking = model<IBooking>('Booking', bookingSchema);
