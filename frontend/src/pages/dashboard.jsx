import React from "react";
import { useNavigate } from "react-router-dom";

export default function Dashboard() {
  const navigate = useNavigate();

  return (
    <div className="dashboard-page">
      <h1>Welcome to EasyAppointment ✨</h1>
      <p>Your personal space for simple and stress-free appointment booking.</p>

      <div className="dashboard-cards">
        <div
          className="dashboard-card"
          onClick={() => navigate("/book-appointment")}
        >
          <h2>📅 Book Appointment</h2>
          <p>Schedule your next appointment easily and quickly.</p>
        </div>

        <div
          className="dashboard-card"
          onClick={() => navigate("/my-appointments")}
        >
          <h2>🗓️ My Appointments</h2>
          <p>View and manage all your upcoming appointments.</p>
        </div>
      </div>
    </div>
  );
}