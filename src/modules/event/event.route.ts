import { Router } from "express";
import { event_controller } from "./event.controller";
import auth from "../../middleware/auth.middleware";

const router = Router();
// create event
router.post("/", auth("organizer"), event_controller.create_event);
// get all events
router.get("/", event_controller.get_all_events);
// get event by id
router.get("/:id", event_controller.get_single_event);
// update event by id
router.patch("/:id", auth("organizer"), event_controller.update_event);
// delete event
router.delete("/:id", auth("organizer"), event_controller.delete_event);

export const event_router = router;