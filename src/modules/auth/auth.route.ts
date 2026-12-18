import { Router } from "express";
import { authController } from "./auth.controller";

const router = Router();

router.post("/signup", authController.register_user)

router.post("/login", authController.user_login)

export const auth_router = router;