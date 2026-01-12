import { Router } from 'express';
import { AuthController } from '../controllers';
import { 
  authMiddleware, 
  authRateLimiter,
  registerValidation, 
  loginValidation, 
  validate 
} from '../middleware';

const router = Router();

// POST /api/auth/register
router.post(
  '/register',
  authRateLimiter,
  registerValidation,
  validate,
  AuthController.register
);

// POST /api/auth/login
router.post(
  '/login',
  authRateLimiter,
  loginValidation,
  validate,
  AuthController.login
);

// GET /api/auth/me (protected)
router.get(
  '/me',
  authMiddleware,
  AuthController.me
);

export default router;
