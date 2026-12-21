import { Router } from "express";
import { booking_controller } from "./booking.controller";
import auth from "../../middleware/auth.middleware";

const router = Router();
// book event ticket
router.post("/", auth("attendee", "organizer"), booking_controller.booking_event)
// get bookings of a authorized user
router.get("/", auth("attendee", "organizer"), booking_controller.get_bookings)
// cancel booking
router.patch("/:id/cancel", auth("attendee", "organizer"), booking_controller.cancel_booking)

export const booking_router = router;