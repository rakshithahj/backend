import mongoose, { Schema, Document } from "mongoose";

export interface IAppointment extends Document {
    userId?: mongoose.Types.ObjectId;
    name: string;
    email: string;
    phone: string;
    date: Date;
    time: string;
    reason: string;
    status: string;
}

const appointmentSchema = new Schema<IAppointment>({
    userId: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: false
    },
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true
    },
    phone: {
        type: String,
        required: true
    },
    date: {
        type: Date,
        required: true
    },
    time: {
        type: String,
        required: true
    },
    reason: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ["Pending", "Confirmed", "Cancelled", "Completed"],
        default: "Pending"
    }
});

appointmentSchema.index(
    { date: 1, time: 1 },
    {
        unique: true,
        partialFilterExpression: {
            status: { $in: ["Pending", "Confirmed"] }
        }
    }
);

const Appointment = mongoose.model<IAppointment>(
    "Appointment",
    appointmentSchema
);

export default Appointment;