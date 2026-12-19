import { Router } from "express";
import { event_controller } from "./event.controller";

const router = Router();

router.post("/", event_controller.create_event);


export const event_router = router;