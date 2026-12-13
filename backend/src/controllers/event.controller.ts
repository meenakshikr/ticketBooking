// @ts-nocheck
import { Request, Response, NextFunction } from 'express';
import { eventService } from '../services/event.service';

export const eventController = {
  async createEvent(req: Request, res: Response, next: NextFunction) {
    try {
      const event = await eventService.createEvent(req.body);
      res.status(201).json({
        success: true,
        data: event,
      });
    } catch (error: any) {
      if (error.statusCode === 409) {
        res.status(409).json({
          success: false,
          error: {
            code: 'CONFLICT',
            message: error.message,
          },
        });
      } else {
        next(error);
      }
    }
  },

  async getUpcomingEvents(req: Request, res: Response, next: NextFunction) {
    try {
      const events = await eventService.getUpcoming();
      res.json({
        success: true,
        data: events,
      });
    } catch (error) {
      next(error);
    }
  },

  async searchEvents(req: Request, res: Response, next: NextFunction) {
    try {
      const events = await eventService.search(req.query);
      res.json({
        success: true,
        data: events,
      });
    } catch (error) {
      next(error);
    }
  },

  async getEventById(req: Request, res: Response, next: NextFunction) {
    try {
      const id = req.params.id ? String(req.params.id) : '';
      const event = await eventService.getById(id);
      if (!event) {
        return res.status(404).json({
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: 'Event not found',
          },
        });
      }
      res.json({
        success: true,
        data: event,
      });
    } catch (error) {
      next(error);
    }
  },

  async updateEvent(req: Request, res: Response, next: NextFunction) {
    try {
      const id = req.params.id ? String(req.params.id) : '';
      const event = await eventService.updateEvent(id, req.body);
      if (!event) {
        return res.status(404).json({
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: 'Event not found',
          },
        });
      }
      res.json({
        success: true,
        data: event,
      });
    } catch (error: any) {
      if (error.statusCode === 409) {
        res.status(409).json({
          success: false,
          error: {
            code: 'CONFLICT',
            message: error.message,
          },
        });
      } else {
        next(error);
      }
    }
  },

  async deleteEvent(req: Request, res: Response, next: NextFunction) {
    try {
      const id = req.params.id ? String(req.params.id) : '';
      const deleted = await eventService.deleteEvent(id);
      if (!deleted) {
        return res.status(404).json({
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: 'Event not found',
          },
        });
      }
      res.json({
        success: true,
        message: 'Event deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  },
};