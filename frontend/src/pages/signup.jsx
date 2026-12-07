import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest } from "../services/api";

export default function Signup() {
    const navigate = useNavigate();
    const [form, setForm] = useState({
        name: "",
        email: "",
        password: ""
    });
    const [message, setMessage] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            await apiRequest("/auth/signup", "POST", form);
            setMessage("Registration successful! Please login.");
            setTimeout(() => navigate("/login"), 1000);
        } catch (error) {
            setMessage(error.message);
        }
    };

    return (
        <div className="auth-container">
            <form className="form-card" onSubmit={handleSubmit}>
                <h1>Create Account</h1>
                <p>Register to book your appointments.</p>

                <input
                    placeholder="Full Name"
                    required
                    value={form.name}
                    onChange={e => setForm({...form, name: e.target.value})}
                />

                <input
                    type="email"
                    placeholder="Email"
                    required
                    value={form.email}
                    onChange={e => setForm({...form, email: e.target.value})}
                />

                <input
                    type="password"
                    placeholder="Password"
                    required
                    minLength="6"
                    value={form.password}
                    onChange={e => setForm({...form, password: e.target.value})}
                />

                <button type="submit">Sign Up</button>

                <p>{message}</p>
                <p>Already registered? <Link to="/login">Login</Link></p>
            </form>
        </div>
    );
}