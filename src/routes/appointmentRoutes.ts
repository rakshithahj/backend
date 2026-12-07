import express from "express";

import {
    createAppointment,
    getAppointments,
    getAppointmentById,
    updateAppointment,
    cancelAppointment,
    getAvailableSlots
} from "../controllers/appointmentController";

const router = express.Router();

router.post("/", createAppointment);
router.get("/", getAppointments);

// Keep available-slots before /:id
router.get("/available-slots", getAvailableSlots);

router.get("/:id", getAppointmentById);
router.put("/:id", updateAppointment);
router.patch("/:id/cancel", cancelAppointment);

export default router;