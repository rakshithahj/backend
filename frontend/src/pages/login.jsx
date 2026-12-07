import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest } from "../services/api";

export default function Login() {
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const data = await apiRequest("/auth/login", "POST", {
                email,
                password
            });

            localStorage.setItem("token", data.token);
            navigate("/");
        } catch (error) {
            setMessage(error.message);
        }
    };

    return (
        <div className="auth-container">
            <form className="form-card" onSubmit={handleSubmit}>
                <h1>Welcome Back!</h1>
                <p>Login to manage your appointments.</p>

                <input
                    type="email"
                    placeholder="Email"
                    required
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                />

                <input
                    type="password"
                    placeholder="Password"
                    required
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                />

                <button type="submit">Login</button>

                <p>{message}</p>
                <p>New user? <Link to="/signup">Create Account</Link></p>
            </form>
        </div>
    );
}