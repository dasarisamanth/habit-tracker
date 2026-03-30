import express from "express";
import { authRouter } from "./routes/authRoutes.ts";
import { userRouter } from "./routes/userRoutes.ts";
import { habitRouter } from "./routes/habitRoutes.ts";
import helmet from "helmet";
import cors from "cors";
import morgan from "morgan";
import { isTest } from "../env.ts";

const app = express();
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev', {
    skip: () => isTest(),
}));

app.get('/health',(req, res)=>{
    res.status(200).json({
        status: 'Ok',
        dateCreated: new Date().toISOString(),
        service: "Habbit Tracker API"
    });

})

app.use("/api/auth", authRouter);
app.use("/api/users", userRouter);
app.use("/api/habits", habitRouter);

export { app };