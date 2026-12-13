import { Booking } from '../models/booking.model';

interface CreateBookingInput {
  userId: string;
  eventId: string;
  tickets: number;
  totalPrice: number;
  bookedAt: Date;
  status: string;
}

export const bookingRepository = {
  async create(data: CreateBookingInput) {
    const booking = new Booking(data);
    return booking.save();
  },

  async findById(id: string) {
    return Booking.findById(id).lean();
  },

  async findByUser(userId: string) {
    return Booking.find({ userId }).sort({ bookedAt: -1 }).lean();
  },

  async update(id: string, data: any) {
    return Booking.findByIdAndUpdate(id, data, { new: true }).lean();
  },
};
