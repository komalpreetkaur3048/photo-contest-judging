import { Link, useNavigate } from "react-router-dom";
import { AuthAPI } from "../api";

function Navbar({ currentUser, setCurrentUser }) {
    const navigate = useNavigate();

    function handleLogout() {
        AuthAPI.logout();
        setCurrentUser(null);
        navigate("/");
    }

    const contestsDropdown = (
        <li className="nav-dropdown">
            <Link to="/contests" className="dropdown-trigger">
                Contests ▾
            </Link>
            <ul className="contest-dropdown">
                <li>
                    <Link to="/contests">🏆 All Contests</Link>
                </li>
                <li>
                    <Link to="/contests?status=active">🟢 Active Contests</Link>
                </li>
                <li>
                    <Link to="/contests?status=upcoming">⏳ Upcoming Contests</Link>
                </li>
                <li>
                    <Link to="/contests?status=completed">🏁 Completed Contests</Link>
                </li>
            </ul>
        </li>
    );

    const initial = currentUser?.name
        ? currentUser.name.charAt(0).toUpperCase()
        : "U";

    return (
        <header>
            <nav className="navbar">
                <Link to="/" className="logo">
                    PhotoJudge
                </Link>

                <ul className="nav-links" id="mainNav">
                    <li>
                        <Link to="/">Home</Link>
                    </li>

                    {contestsDropdown}

                    <li>
                        <Link to="/explore">Explore</Link>
                    </li>

                    {currentUser && currentUser.role === "participant" && (
                        <>
                            <li>
                                <Link to="/participant-dashboard">Dashboard</Link>
                            </li>
                            <li>
                                <Link to="/my-entries">My Entries</Link>
                            </li>
                            <li>
                                <Link to="/submit" className="nav-submit">
                                    + Submit Photo
                                </Link>
                            </li>
                        </>
                    )}

                    {currentUser && currentUser.role === "judge" && (
                        <li>
                            <Link to="/judge">Judge Dashboard</Link>
                        </li>
                    )}

                    <li>
                        <Link to="/leaderboard">Leaderboard</Link>
                    </li>

                    {!currentUser ? (
                        <li className="nav-auth-actions">
                            <Link to="/login" className="nav-login-btn">
                                Login
                            </Link>
                            <Link to="/register" className="nav-register-btn">
                                Register →
                            </Link>
                        </li>
                    ) : (
                        <li className="nav-profile-item">
                            <div className="user-profile-badge">
                                <div className="user-avatar" title={currentUser.name}>
                                    {initial}
                                </div>
                                <div className="user-meta">
                                    <span className="user-name">{currentUser.name}</span>
                                    <span
                                        className={`user-role-tag ${
                                            currentUser.role === "judge"
                                                ? "judge-tag"
                                                : "participant-tag"
                                        }`}
                                    >
                                        {currentUser.role === "judge"
                                            ? "Official Judge"
                                            : "Participant"}
                                    </span>
                                </div>
                                <button
                                    type="button"
                                    className="nav-logout-btn"
                                    onClick={handleLogout}
                                    title="Log Out"
                                >
                                    Sign Out
                                </button>
                            </div>
                        </li>
                    )}
                </ul>
            </nav>
        </header>
    );
}

export default Navbar;
