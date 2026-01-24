import express from 'express';
import { validateLogin, validateSignUp } from '../middleware/authValidation.js';
import { getUser, login, logout, signup } from '../controller/auth.controller.js';
import { ensureAuthenticated } from '../middleware/auth.middleware.js';

const router = express.Router();

router.post("/signup", validateSignUp , signup);

router.post("/login" , validateLogin , login);

router.get("/me", ensureAuthenticated, getUser);
router.post("/logout", logout);

export default router;