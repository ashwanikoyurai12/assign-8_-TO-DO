
import { Router } from 'express';
import { register, login } from './auth.controller.js';

const router = Router();

// Register a new user
router.post('/register', register);

// Login an existing user
router.post('/login', login);

export default router;
