import { Request, Response } from "express";
import mongoose from "mongoose";
import Appointment from "../models/Appointment";

// Convert YYYY-MM-DD into a consistent database date
const parseDate = (value: string) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;

    const [year, month, day] = value.split("-").map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));

    if (
        date.getUTCFullYear() !== year ||
        date.getUTCMonth() !== month - 1 ||
        date.getUTCDate() !== day
    ) {
        return null;
    }

    return date;
};

// Validate time and check whether appointment is in the future (IST)
const isFutureSlot = (date: Date, time: string) => {
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) return false;

    const [hours, minutes] = time.split(":").map(Number);

    const appointmentTime = new Date(
        date.getTime() + (hours * 60 + minutes - 330) * 60000
    );

    return appointmentTime > new Date();
};

const isDuplicateError = (error: any) => error?.code === 11000;

// 1. Create appointment
export const createAppointment = async (req: Request, res: Response) => {
    try {
        const { name, email, phone, date, time, reason } = req.body;

        if (!name || !email || !phone || !date || !time || !reason) {
            res.status(400).json({ message: "All fields are required" });
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            res.status(400).json({ message: "Invalid email address" });
            return;
        }

        const appointmentDate = parseDate(date);

        if (!appointmentDate || !isFutureSlot(appointmentDate, time)) {
            res.status(400).json({
                message: "Invalid date/time or past appointment"
            });
            return;
        }

        const appointment = await Appointment.create({
            name: name.trim(),
            email: email.trim().toLowerCase(),
            phone: phone.trim(),
            date: appointmentDate,
            time,
            reason: reason.trim(),
            status: "Pending"
        });

        res.status(201).json({
            message: "Appointment booked successfully",
            appointment
        });
    } catch (error: any) {
        if (isDuplicateError(error)) {
            res.status(409).json({
                message: "This appointment slot is already booked"
            });
            return;
        }

        res.status(500).json({
            message: "Error booking appointment"
        });
    }
};

// 2. Get all appointments
export const getAppointments = async (req: Request, res: Response) => {
    try {
        const appointments = await Appointment.find({})
            .sort({ date: 1, time: 1 });

        res.status(200).json(appointments);
    } catch (error) {
        res.status(500).json({
            message: "Error fetching appointments"
        });
    }
};

// 3. Get appointment by ID
export const getAppointmentById = async (req: Request, res: Response) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            res.status(400).json({
                message: "Invalid appointment ID"
            });
            return;
        }

        const appointment = await Appointment.findById(req.params.id);

        if (!appointment) {
            res.status(404).json({
                message: "Appointment not found"
            });
            return;
        }

        res.status(200).json(appointment);
    } catch (error) {
        res.status(500).json({
            message: "Error fetching appointment"
        });
    }
};

// 4. Update appointment
export const updateAppointment = async (req: Request, res: Response) => {
    try {
        const { name, email, phone, date, time, reason } = req.body;

        if (!mongoose.isValidObjectId(req.params.id)) {
            res.status(400).json({
                message: "Invalid appointment ID"
            });
            return;
        }

        if (!name || !email || !phone || !date || !time || !reason) {
            res.status(400).json({
                message: "All fields are required"
            });
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            res.status(400).json({
                message: "Invalid email address"
            });
            return;
        }

        const appointmentDate = parseDate(date);

        if (!appointmentDate || !isFutureSlot(appointmentDate, time)) {
            res.status(400).json({
                message: "Invalid date/time or past appointment"
            });
            return;
        }

        const appointment = await Appointment.findById(req.params.id);

        if (!appointment) {
            res.status(404).json({
                message: "Appointment not found"
            });
            return;
        }

        if (["Cancelled", "Completed"].includes(appointment.status)) {
            res.status(400).json({
                message: "Cancelled or completed appointments cannot be updated"
            });
            return;
        }

        appointment.name = name.trim();
        appointment.email = email.trim().toLowerCase();
        appointment.phone = phone.trim();
        appointment.date = appointmentDate;
        appointment.time = time;
        appointment.reason = reason.trim();

        await appointment.save();

        res.status(200).json({
            message: "Appointment updated successfully",
            appointment
        });
    } catch (error: any) {
        if (isDuplicateError(error)) {
            res.status(409).json({
                message: "This appointment slot is already booked"
            });
            return;
        }

        res.status(500).json({
            message: "Error updating appointment"
        });
    }
};

// 5. Cancel appointment (do not delete)
export const cancelAppointment = async (req: Request, res: Response) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            res.status(400).json({
                message: "Invalid appointment ID"
            });
            return;
        }

        const appointment = await Appointment.findById(req.params.id);

        if (!appointment) {
            res.status(404).json({
                message: "Appointment not found"
            });
            return;
        }

        if (["Cancelled", "Completed"].includes(appointment.status)) {
            res.status(400).json({
                message: "This appointment cannot be cancelled"
            });
            return;
        }

        appointment.status = "Cancelled";
        await appointment.save();

        res.status(200).json({
            message: "Appointment cancelled successfully",
            appointment
        });
    } catch (error) {
        res.status(500).json({
            message: "Error cancelling appointment"
        });
    }
};

// 6. Get available slots for a date
export const getAvailableSlots = async (req: Request, res: Response) => {
    try {
        const date = req.query.date as string;
        const appointmentDate = parseDate(date);

        if (!appointmentDate) {
            res.status(400).json({
                message: "Provide a valid date in YYYY-MM-DD format"
            });
            return;
        }

        const bookedAppointments = await Appointment.find({
            date: appointmentDate,
            status: { $in: ["Pending", "Confirmed"] }
        }).select("time");

        const bookedTimes = bookedAppointments.map(item => item.time);

        const availableSlots: string[] = [];

        for (let hour = 9; hour < 17; hour++) {
            for (const minute of [0, 30]) {
                const time =
                    `${String(hour).padStart(2, "0")}:` +
                    `${String(minute).padStart(2, "0")}`;

                if (
                    isFutureSlot(appointmentDate, time) &&
                    !bookedTimes.includes(time)
                ) {
                    availableSlots.push(time);
                }
            }
        }

        res.status(200).json({
            date,
            availableSlots
        });
    } catch (error) {
        res.status(500).json({
            message: "Error fetching available slots"
        });
    }
};