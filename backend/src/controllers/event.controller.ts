import { NextFunction, Request, Response } from 'express';
import {
  EventSearchFilters,
  eventService,
} from '../services/event.service';

const pagination = (req: Request) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
  return { page, limit, skip: (page - 1) * limit };
};

export const eventController = {
  async createEvent(req: Request, res: Response, next: NextFunction) {
    try {
      const event = await eventService.createEvent(req.body);
      res.status(201).json({ success: true, data: event });
    } catch (error) {
      next(error);
    }
  },

  async getUpcomingEvents(req: Request, res: Response, next: NextFunction) {
    try {
      const { page, limit, skip } = pagination(req);
      const events = await eventService.getUpcoming(skip, limit);
      res.json({ success: true, data: events, meta: { page, limit } });
    } catch (error) {
      next(error);
    }
  },

  async searchEvents(req: Request, res: Response, next: NextFunction) {
    try {
      const { page, limit, skip } = pagination(req);
      const events = await eventService.search(
        req.query as unknown as EventSearchFilters,
        skip,
        limit,
      );
      res.json({ success: true, data: events, meta: { page, limit } });
    } catch (error) {
      next(error);
    }
  },

  async getEventById(req: Request, res: Response, next: NextFunction) {
    try {
      const event = await eventService.getById(String(req.params.id));
      res.json({ success: true, data: event });
    } catch (error) {
      next(error);
    }
  },

  async updateEvent(req: Request, res: Response, next: NextFunction) {
    try {
      const event = await eventService.updateEvent(
        String(req.params.id),
        req.body,
      );
      res.json({ success: true, data: event });
    } catch (error) {
      next(error);
    }
  },

  async deleteEvent(req: Request, res: Response, next: NextFunction) {
    try {
      await eventService.deleteEvent(String(req.params.id));
      res.json({ success: true, message: 'Event deleted successfully' });
    } catch (error) {
      next(error);
    }
  },

  async addSeats(req: Request, res: Response, next: NextFunction) {
    try {
      const event = await eventService.addSeats(
        String(req.params.id),
        req.body.seats,
      );
      res.json({ success: true, data: event });
    } catch (error) {
      next(error);
    }
  },
};
