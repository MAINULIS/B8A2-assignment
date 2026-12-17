import { Router } from "express";
import { authController } from "./auth.controller";

const router = Router();

router.post("/signup", authController.register_user)

export const auth_router = router;