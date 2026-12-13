import mongoose, { Schema, model, Document } from 'mongoose';

export interface IEvent extends Document {
  code: string;
  name: string;
  venue: string;
  category: string;
  dateTime: Date;
  price: number;
  seatsAvailable: number;
  imageUrl?: string;
}

const eventSchema = new Schema(
  {
    code: {
      type: String,
      required: [true, 'Event code is required'],
      unique: true,
    },
    name: {
      type: String,
      required: [true, 'Event name is required'],
      trim: true,
    },
    venue: {
      type: String,
      required: [true, 'Venue is required'],
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: ['concert', 'conference', 'sports', 'theatre'],
    },
    dateTime: {
      type: Date,
      required: [true, 'Event dateTime is required'],
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: 0,
    },
    seatsAvailable: {
      type: Number,
      required: [true, 'Seats available is required'],
      min: 0,
    },
    imageUrl: {
      type: String,
      trim: true,
    },
  },
  { timestamps: true },
);

// Spec-mandated indexes: compound (dateTime, category) for list/search,
// price for range filtering, and text on name+venue for text search.
eventSchema.index({ dateTime: 1, category: 1 });
eventSchema.index({ price: 1 });
eventSchema.index({ name: 'text', venue: 'text' });

export const Event = model<IEvent>('Event', eventSchema);