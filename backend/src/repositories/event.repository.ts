import { Event, IEvent } from '../models/event.model';

export const eventRepository = {
  async findByCode(code: string) {
    return Event.findOne({ code }).lean();
  },

  async findUpcoming(skip = 0, limit = 20) {
    return Event.find({ dateTime: { $gt: new Date() } })
      .sort({ dateTime: 1 })
      .skip(skip)
      .limit(limit)
      .lean();
  },

  async search(filters: any, skip = 0, limit = 20) {
    const query: any = {};
    
    if (filters.q) {
      const escaped = String(filters.q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const match = { $regex: escaped, $options: 'i' };
      query.$or = [{ name: match }, { venue: match }];
    }
    if (filters.name) {
      query.name = { $regex: filters.name, $options: 'i' };
    }
    if (filters.venue) {
      query.venue = { $regex: filters.venue, $options: 'i' };
    }
    if (filters.category) {
      query.category = filters.category;
    }
    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
      query.price = {};
      if (filters.minPrice !== undefined) query.price.$gte = filters.minPrice;
      if (filters.maxPrice !== undefined) query.price.$lte = filters.maxPrice;
    }
    if (filters.dateFrom || filters.dateTo) {
      query.dateTime = {};
      if (filters.dateFrom) query.dateTime.$gte = new Date(filters.dateFrom);
      if (filters.dateTo) query.dateTime.$lte = new Date(filters.dateTo);
    }
    
    return Event.find(query)
      .sort({ dateTime: 1 })
      .skip(skip)
      .limit(limit)
      .lean();
  },

  async findById(id: string) {
    return Event.findById(id).lean();
  },

  /**
   * Atomically reserves seats only when the event is still upcoming and has
   * enough left, so concurrent bookings can never oversell.
   */
  async decrementSeats(eventId: string, tickets: number) {
    return Event.findOneAndUpdate(
      {
        _id: eventId,
        dateTime: { $gt: new Date() },
        seatsAvailable: { $gte: tickets },
      },
      { $inc: { seatsAvailable: -tickets } },
      { new: true },
    ).lean();
  },

  async incrementSeats(eventId: string, tickets: number) {
    return Event.findByIdAndUpdate(
      eventId,
      { $inc: { seatsAvailable: tickets } },
      { new: true },
    ).lean();
  },

  async create(data: any) {
    const event = new Event(data);
    return event.save();
  },

  async update(id: string, data: any) {
    return Event.findByIdAndUpdate(id, data, { new: true });
  },

  async delete(id: string) {
    return Event.findByIdAndDelete(id);
  },
};