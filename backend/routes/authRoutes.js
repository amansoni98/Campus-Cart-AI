import express from 'express';
const router = express.Router();
import asyncHandler from 'express-async-handler';
import { registerUser, loginUser, getProfile } from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

router.post('/register', asyncHandler(registerUser));
router.post('/login', asyncHandler(loginUser));
router.get('/profile', protect, asyncHandler(getProfile));

export default router;
