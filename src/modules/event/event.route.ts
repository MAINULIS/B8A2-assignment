import { Router } from "express";
import { event_controller } from "./event.controller";

const router = Router();

router.post("/", event_controller.create_event);
router.get("/", event_controller.get_all_events);


export const event_router = router;