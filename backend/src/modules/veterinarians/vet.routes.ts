import { Router } from 'express';
import { VetController } from './vet.controller';
import { authenticate } from '../../middleware/auth.middleware';
import { authorizeRole } from '../../middleware/role.middleware';

const router = Router();

router.use(authenticate);

router.get('/me', VetController.getMyProfile);
router.patch('/me', authorizeRole('VETERINARIAN', 'ADMIN'), VetController.updateMyProfile);
router.patch('/me/location', authorizeRole('VETERINARIAN', 'ADMIN'), VetController.updateLocation);
router.patch('/me/status', authorizeRole('VETERINARIAN', 'ADMIN'), VetController.updateStatus);
router.get('/me/availability', VetController.getAvailability);
router.put('/me/availability', authorizeRole('VETERINARIAN', 'ADMIN'), VetController.updateAvailability);

export default router;
