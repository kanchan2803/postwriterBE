import express from 'express';

const router = express.Router();

router.post("/signup", validateSignUp , signup);

router.post("/login" , validateLogin , login);

export default router;