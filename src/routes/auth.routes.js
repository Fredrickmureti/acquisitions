import { signup, signin, signout } from "#controllers/auth.cotroller.js";
import express from "express";

const router = express.Router();

//sign up route
router.post('/sign-up',  signup);
router.post('/sign-in',  signin);
router.post('/sign-out',  signout);

export default router;