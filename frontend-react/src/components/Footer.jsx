import { Link } from "react-router-dom";

function Footer() {
    return (
        <footer className="site-footer">
            <div className="footer-container">
                <div className="footer-brand">
                    <Link to="/" className="footer-logo">
                        PhotoJudge<span>.</span>
                    </Link>
                    <p>
                        A modern photo contest platform dedicated to artistic
                        integrity, fair weighted judging, and bias-adjusted
                        normalization.
                    </p>
                    <div className="footer-badge">✓ Verified Fair Normalization</div>
                </div>

                <div className="footer-column">
                    <h3>COMPETITIONS</h3>
                    <Link to="/explore">Explore Community</Link>
                    <Link to="/contests">All Contests</Link>
                    <Link to="/contests?status=active">Active Contests</Link>
                    <Link to="/contests?status=upcoming">Upcoming Contests</Link>
                    <Link to="/leaderboard">Final Leaderboard</Link>
                </div>

                <div className="footer-column">
                    <h3>PARTICIPANT PORTAL</h3>
                    <Link to="/submit">Submit Photograph</Link>
                    <Link to="/my-entries">My Entries &amp; Scores</Link>
                    <Link to="/participant-dashboard">Participant Dashboard</Link>
                    <Link to="/register">Create Free Account</Link>
                </div>

                <div className="footer-column">
                    <h3>OFFICIAL JURY</h3>
                    <Link to="/judge">Judge Dashboard</Link>
                    <Link to="/login">Juror Sign In</Link>
                    <Link to="/#how-it-works">Judging Criteria Guide</Link>
                    <Link to="/leaderboard">Fairness Engine</Link>
                </div>
            </div>

            <div className="footer-bottom">
                <p>
                    © 2026 PhotoJudge. Fair judging for better photography. All
                    rights reserved.
                </p>
                <span className="footer-status">
                    <span className="status-dot"></span>
                    Scoring Engine Active
                </span>
            </div>
        </footer>
    );
}

export default Footer;
