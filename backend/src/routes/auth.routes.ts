import { Router } from 'express';
import { authController } from '../controllers/auth.controller';

const router = Router();

// Type assertion to bypass strict typing
const register = authController.register as any;
const login = authController.login as any;

router.post('/register', register);
router.post('/login', login);

export default router;