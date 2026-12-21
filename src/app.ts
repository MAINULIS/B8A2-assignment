import express, { type Application, type Request, type Response } from "express";
import { auth_router } from "./modules/auth/auth.route";
import global_error_handler from "./middleware/global_error_handler";
import { event_router } from "./modules/event/event.route";
import { booking_router } from "./modules/booking/booking.route";
const app: Application = express()

//* middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

//* Routes for users
app.use("/api/v1/auth", auth_router);

// * Routes for event
app.use("/api/v1/events", event_router);

//* Routes for bookings
app.use("/api/v1/bookings", booking_router)


app.get('/', (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "This is EventHive root Route.",
    author: "EventHive"
  })
});

// Global error
app.use(global_error_handler);

export default app;