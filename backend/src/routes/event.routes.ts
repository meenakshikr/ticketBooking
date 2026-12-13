import { Router } from 'express';
import { eventController } from '../controllers/event.controller';

const router = Router();

router.post('/', (req, res, next) => eventController.createEvent(req, res, next));
router.get('/upcoming', (req, res, next) => eventController.getUpcomingEvents(req, res, next));
router.get('/search', (req, res, next) => eventController.searchEvents(req, res, next));
router.get('/:id', (req, res, next) => eventController.getEventById(req, res, next));
router.put('/:id', (req, res, next) => eventController.updateEvent(req, res, next));
router.delete('/:id', (req, res, next) => eventController.deleteEvent(req, res, next));

export default router;