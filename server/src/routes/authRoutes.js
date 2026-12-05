import { Router } from 'express';
import {
  changePassword,
  getMe,
  login,
  logout,
  updateProfile,
} from '../controllers/authController.js';
import { authenticate, requirePasswordChanged } from '../middleware/authMiddleware.js';
import { loginLimiter } from '../middleware/rateLimiter.js';
import { validate } from '../middleware/validateMiddleware.js';
import {
  changePasswordSchema,
  loginSchema,
  updateProfileSchema,
} from '../validators/authValidator.js';

const router = Router();

router.post('/login', loginLimiter, validate(loginSchema), login);
router.post('/logout', logout);
router.get('/me', authenticate, getMe);
router.put('/change-password', authenticate, validate(changePasswordSchema), changePassword);
router.put('/profile', authenticate, requirePasswordChanged, validate(updateProfileSchema), updateProfile);

export default router;
