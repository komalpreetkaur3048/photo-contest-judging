import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthAPI } from "../api";
import "../styles/auth.css";

function LoginPage({ setCurrentUser }) {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState({ text: "", isError: false });
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    async function handleSubmit(e) {
        e.preventDefault();
        setLoading(true);
        setMessage({ text: "", isError: false });

        const res = await AuthAPI.login(email.trim().toLowerCase(), password);
        setLoading(false);

        if (res.ok && res.data.user) {
            localStorage.setItem("token", res.data.token);
            const loggedInUser = {
                ...res.data.user,
                id: res.data.user._id
            };
            localStorage.setItem("currentUser", JSON.stringify(loggedInUser));
            setCurrentUser(loggedInUser);

            setMessage({ text: "✓ Login successful!", isError: false });

            setTimeout(() => {
                if (loggedInUser.role === "judge") {
                    navigate("/judge");
                } else {
                    navigate("/participant-dashboard");
                }
            }, 600);
        } else {
            setMessage({
                text: res.data?.message || "Invalid email or password.",
                isError: true
            });
        }
    }

    return (
        <main className="auth-section">
            <div className="auth-container">
                <p className="small-heading">WELCOME BACK</p>
                <h1>Login</h1>
                <p className="auth-description">
                    Login to participate in contests or judge submitted photographs.
                </p>

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="loginEmail">Email</label>
                        <input
                            type="email"
                            id="loginEmail"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="loginPassword">Password</label>
                        <input
                            type="password"
                            id="loginPassword"
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    <button type="submit" className="auth-btn" disabled={loading}>
                        {loading ? "Logging in..." : "Login"}
                    </button>

                    {message.text && (
                        <p
                            className="auth-message"
                            style={{ color: message.isError ? "#dc2626" : "#16a34a" }}
                        >
                            {message.text}
                        </p>
                    )}
                </form>

                <p className="auth-switch">
                    Don&apos;t have an account? <Link to="/register">Register here</Link>
                </p>
            </div>
        </main>
    );
}

export default LoginPage;
