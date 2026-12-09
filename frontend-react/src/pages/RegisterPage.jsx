import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthAPI } from "../api";
import "../styles/auth.css";

function RegisterPage() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [role, setRole] = useState("participant");
    const [judgeAccessKey, setJudgeAccessKey] = useState("");
    const [specialization, setSpecialization] = useState("");
    const [bio, setBio] = useState("");
    const [message, setMessage] = useState({ text: "", isError: false });
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    async function handleSubmit(e) {
        e.preventDefault();
        setMessage({ text: "", isError: false });

        if (password.length < 6) {
            setMessage({
                text: "Password must contain at least 6 characters.",
                isError: true
            });
            return;
        }

        if (password !== confirmPassword) {
            setMessage({ text: "Passwords do not match.", isError: true });
            return;
        }

        if (role === "judge" && !judgeAccessKey.trim()) {
            setMessage({
                text: "Please enter the Judge Access Key.",
                isError: true
            });
            return;
        }

        setLoading(true);
        const res = await AuthAPI.register({
            name: name.trim(),
            email: email.trim().toLowerCase(),
            password,
            role,
            judgeAccessKey: role === "judge" ? judgeAccessKey.trim() : "",
            specialization:
                role === "judge"
                    ? specialization.trim() || "Official Contest Judge"
                    : "",
            bio: role === "judge" ? bio.trim() : ""
        });
        setLoading(false);

        if (res.ok) {
            setMessage({
                text:
                    role === "judge"
                        ? "✓ Judge account verified and created successfully!"
                        : "✓ Account created successfully!",
                isError: false
            });

            setTimeout(() => {
                navigate("/login");
            }, 1000);
        } else {
            setMessage({
                text: res.data?.message || "Registration failed.",
                isError: true
            });
        }
    }

    return (
        <main className="auth-section">
            <div className="auth-container">
                <p className="small-heading">JOIN PHOTOJUDGE</p>
                <h1>Create Your Account</h1>
                <p className="auth-description">
                    Register to participate in photo contests or judge submitted
                    photographs.
                </p>

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="registerName">Full Name</label>
                        <input
                            type="text"
                            id="registerName"
                            placeholder="Enter your full name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="registerEmail">Email</label>
                        <input
                            type="email"
                            id="registerEmail"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="registerPassword">Password</label>
                        <input
                            type="password"
                            id="registerPassword"
                            placeholder="Create a password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="confirmPassword">Confirm Password</label>
                        <input
                            type="password"
                            id="confirmPassword"
                            placeholder="Confirm your password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Register As</label>
                        <div className="role-selector">
                            <label
                                className={`role-option ${
                                    role === "participant" ? "active" : ""
                                }`}
                            >
                                <input
                                    type="radio"
                                    name="registerRole"
                                    value="participant"
                                    checked={role === "participant"}
                                    onChange={() => setRole("participant")}
                                />
                                <span className="role-title">Participant</span>
                                <span className="role-desc">
                                    Submit photos to contests
                                </span>
                            </label>

                            <label
                                className={`role-option ${
                                    role === "judge" ? "active" : ""
                                }`}
                            >
                                <input
                                    type="radio"
                                    name="registerRole"
                                    value="judge"
                                    checked={role === "judge"}
                                    onChange={() => setRole("judge")}
                                />
                                <span className="role-title">Contest Judge</span>
                                <span className="role-desc">Evaluate submissions</span>
                            </label>
                        </div>
                    </div>

                    {role === "judge" && (
                        <div className="judge-fields">
                            <div className="judge-alert">
                                <strong>Official Judge Registration:</strong> Requires
                                an authorized organizer access key.
                            </div>

                            <div className="form-group">
                                <label htmlFor="judgeAccessKey">
                                    Judge Access Key{" "}
                                    <span style={{ color: "#dc2626" }}>*</span>
                                </label>
                                <input
                                    type="password"
                                    id="judgeAccessKey"
                                    placeholder="Enter organizer secret key"
                                    value={judgeAccessKey}
                                    onChange={(e) => setJudgeAccessKey(e.target.value)}
                                    autoComplete="off"
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="judgeSpecialization">
                                    Specialization / Title
                                </label>
                                <input
                                    type="text"
                                    id="judgeSpecialization"
                                    placeholder="e.g. Senior Wildlife Photographer"
                                    maxLength={80}
                                    value={specialization}
                                    onChange={(e) => setSpecialization(e.target.value)}
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="judgeBio">
                                    Short Bio / Credentials
                                </label>
                                <textarea
                                    id="judgeBio"
                                    rows={2}
                                    placeholder="e.g. 10+ years experience, nature documentary specialist"
                                    maxLength={200}
                                    value={bio}
                                    onChange={(e) => setBio(e.target.value)}
                                />
                            </div>
                        </div>
                    )}

                    <button type="submit" className="auth-btn" disabled={loading}>
                        {loading ? "Creating Account..." : "Create Account"}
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
                    Already have an account? <Link to="/login">Login</Link>
                </p>
            </div>
        </main>
    );
}

export default RegisterPage;
