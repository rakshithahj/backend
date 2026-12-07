import { useState } from "react";
import { apiRequest } from "../services/api";

export default function BookAppointment() {
    const [form, setForm] = useState({
        name: "",
        email: "",
        phone: "",
        date: "",
        time: "",
        reason: ""
    });

    const [slots, setSlots] = useState([]);
    const [message, setMessage] = useState("");
    const [loadingSlots, setLoadingSlots] = useState(false);

    const loadSlots = async (date) => {
        setForm(prev => ({ ...prev, date, time: "" }));
        setSlots([]);
        setMessage("");

        if (!date) return;

        setLoadingSlots(true);

        try {
            const data = await apiRequest(
                `/appointments/available-slots?date=${date}`
            );

            const available = Array.isArray(data.availableSlots)
                ? data.availableSlots
                : [];

            setSlots(available);

            if (available.length === 0) {
                setMessage("No available slots for this date.");
            }
        } catch (error) {
            setMessage(error.message || "Unable to load time slots.");
        } finally {
            setLoadingSlots(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("");

        try {
            await apiRequest("/appointments", "POST", form);

            setMessage("Appointment booked successfully!");

            setForm({
                name: "",
                email: "",
                phone: "",
                date: "",
                time: "",
                reason: ""
            });

            setSlots([]);
        } catch (error) {
            setMessage(error.message || "Booking failed.");
        }
    };

    return (
        <div className="page-container">
            <form className="form-card" onSubmit={handleSubmit}>
                <h1>Book Appointment</h1>

                <input
                    type="text"
                    placeholder="Full Name"
                    required
                    value={form.name}
                    onChange={e =>
                        setForm(prev => ({ ...prev, name: e.target.value }))
                    }
                />

                <input
                    type="email"
                    placeholder="Email"
                    required
                    value={form.email}
                    onChange={e =>
                        setForm(prev => ({ ...prev, email: e.target.value }))
                    }
                />

                <input
                    type="tel"
                    placeholder="Phone Number"
                    required
                    value={form.phone}
                    onChange={e =>
                        setForm(prev => ({ ...prev, phone: e.target.value }))
                    }
                />

                <label>Choose Date</label>

                <input
                    type="date"
                    required
                    min={new Date().toLocaleDateString("en-CA")}
                    value={form.date}
                    onChange={e => loadSlots(e.target.value)}
                />

                <label>Available Time Slots</label>

                <select
                    required
                    value={form.time}
                    disabled={!form.date || loadingSlots || slots.length === 0}
                    onChange={e =>
                        setForm(prev => ({ ...prev, time: e.target.value }))
                    }
                >
                    <option value="">
                        {loadingSlots
                            ? "Loading slots..."
                            : "Select a time"}
                    </option>

                    {slots.map(slot => (
                        <option key={slot} value={slot}>
                            {slot}
                        </option>
                    ))}
                </select>

                <textarea
                    placeholder="Reason for appointment"
                    required
                    value={form.reason}
                    onChange={e =>
                        setForm(prev => ({ ...prev, reason: e.target.value }))
                    }
                />

                <button type="submit">
                    Confirm Booking
                </button>

                <p>{message}</p>
            </form>
        </div>
    );
}