import { Router } from 'express';
import { AuthController } from './auth.controller';
import { validateRequest } from '../../middleware/validation.middleware';
import { RegisterSchema, LoginSchema } from './auth.schema';
import { authenticate } from '../../middleware/auth.middleware';

const router = Router();

router.post('/register', validateRequest(RegisterSchema), AuthController.register);
router.post('/login', validateRequest(LoginSchema), AuthController.login);
router.post('/refresh', AuthController.refresh);
router.post('/logout', AuthController.logout);
router.get('/me', authenticate, AuthController.me);

export default router;
