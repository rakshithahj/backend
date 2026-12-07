import { useEffect, useState } from "react";
import { apiRequest } from "../services/api";

export default function MyAppointments() {
    const [appointments, setAppointments] = useState([]);
    const [message, setMessage] = useState("");

    const loadAppointments = async () => {
        try {
            const data = await apiRequest("/appointments");
            setAppointments(data);
        } catch (error) {
            setMessage(error.message);
        }
    };

    useEffect(() => {
        loadAppointments();
    }, []);

    const cancelAppointment = async (id) => {
        if (!window.confirm("Are you sure you want to cancel?")) return;

        try {
            await apiRequest(`/appointments/${id}/cancel`, "PATCH");
            setMessage("Appointment cancelled successfully.");
            loadAppointments();
        } catch (error) {
            setMessage(error.message);
        }
    };

    const updateAppointment = async (appointment) => {
        const date = window.prompt(
            "Enter new date (YYYY-MM-DD):",
            new Date(appointment.date).toISOString().slice(0, 10)
        );

        if (!date) return;

        const time = window.prompt(
            "Enter new time (HH:mm):",
            appointment.time
        );

        if (!time) return;

        try {
            await apiRequest(`/appointments/${appointment._id}`, "PUT", {
                name: appointment.name,
                email: appointment.email,
                phone: appointment.phone,
                date,
                time,
                reason: appointment.reason
            });

            setMessage("Appointment updated successfully.");
            loadAppointments();
        } catch (error) {
            setMessage(error.message);
        }
    };

    return (
        <div className="appointments-page">

            <div className="appointments-header">
                <span className="page-tag">EASY APPOINTMENT</span>
                <h1>My Appointments</h1>
                <p>Manage and keep track of your appointments.</p>
            </div>

            {message && (
                <div className="appointment-message">
                    {message}
                </div>
            )}

            {appointments.length === 0 ? (
                <div className="empty-appointments">
                    <h2>No appointments yet</h2>
                    <p>Your booked appointments will appear here.</p>
                </div>
            ) : (
                <div className="appointment-list">
                    {appointments.map(item => (
                        <div className="appointment-card" key={item._id}>

                            <div className="appointment-top">
                                <div>
                                    <span className="appointment-label">
                                        PATIENT NAME
                                    </span>
                                    <h3>{item.name}</h3>
                                </div>

                                <span className={`status-badge ${item.status.toLowerCase()}`}>
                                    {item.status}
                                </span>
                            </div>

                            <div className="appointment-details">
                                <div className="detail-item">
                                    <span>📅 Date</span>
                                    <strong>
                                        {new Date(item.date).toLocaleDateString("en-IN", {
                                            day: "2-digit",
                                            month: "short",
                                            year: "numeric",
                                            timeZone: "UTC"
                                        })}
                                    </strong>
                                </div>

                                <div className="detail-item">
                                    <span>🕒 Time</span>
                                    <strong>{item.time}</strong>
                                </div>

                                <div className="detail-item reason-item">
                                    <span>📝 Reason</span>
                                    <strong>{item.reason}</strong>
                                </div>
                            </div>

                            {["Pending", "Confirmed"].includes(item.status) && (
                                <div className="appointment-actions">
                                    <button
                                        className="update-button"
                                        onClick={() => updateAppointment(item)}
                                    >
                                        Update Appointment
                                    </button>

                                    <button
                                        className="cancel-button"
                                        onClick={() => cancelAppointment(item._id)}
                                    >
                                        Cancel
                                    </button>
                                </div>
                            )}

                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}