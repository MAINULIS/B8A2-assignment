import express, { type Application, type Request, type Response } from "express";
const app: Application = express()

//* middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

//* Paths


app.get('/', (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "This is EventHive root Route.",
    author: "EventHive"
  })
});


export default app;