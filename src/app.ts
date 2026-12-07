import express from "express";
import cors from "cors";

import authRoutes from "./routes/authRoutes";
import appointmentRoutes from "./routes/appointmentRoutes";

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/appointments", appointmentRoutes);

// Home Route
app.get("/", (req, res) => {
    res.send("Appointment Booking System API is working!");
});

export default app;