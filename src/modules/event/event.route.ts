import { Router } from "express";
import { event_controller } from "./event.controller";

const router = Router();
// create event
router.post("/", event_controller.create_event);
// get all events
router.get("/", event_controller.get_all_events);
// get event by id
router.get("/:id", event_controller.get_single_event);


export const event_router = router;