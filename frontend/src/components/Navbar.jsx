import { Link, useNavigate } from "react-router-dom";

export default function Navbar() {
    const navigate = useNavigate();
    const token = localStorage.getItem("token");

    const logout = () => {
        localStorage.removeItem("token");
        navigate("/login");
    };

    return (
        <nav className="navbar">
            <h2>EasyAppointment</h2>

            {token && (
                <div className="nav-links">
                    <Link to="/">Dashboard</Link>
                    <Link to="/book">Book</Link>
                    <Link to="/appointments">My Appointments</Link>
                    <button onClick={logout}>Logout</button>
                </div>
            )}
        </nav>
    );
}