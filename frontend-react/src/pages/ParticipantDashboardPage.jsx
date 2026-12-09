import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ContestsAPI, EntriesAPI } from "../api";
import "../styles/dashboard.css";

function ParticipantDashboardPage({ currentUser }) {
    const navigate = useNavigate();
    const [entries, setEntries] = useState([]);
    const [contests, setContests] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!currentUser) {
            navigate("/login");
            return;
        }
        if (currentUser.role !== "participant") {
            navigate("/judge");
            return;
        }

        async function loadDashboard() {
            setLoading(true);
            const [entriesRes, contestsRes] = await Promise.all([
                EntriesAPI.getMyEntries(),
                ContestsAPI.getAll("active")
            ]);

            if (entriesRes.ok && entriesRes.data.entries) {
                setEntries(entriesRes.data.entries);
            }
            if (contestsRes.ok && contestsRes.data.contests) {
                setContests(contestsRes.data.contests);
            }
            setLoading(false);
        }

        loadDashboard();
    }, [currentUser, navigate]);

    const rankedCount = entries.filter((e) => e.judgingStatus === "ranked").length;
    const judgingCount = entries.filter((e) => e.judgingStatus === "judging").length;

    return (
        <main className="dashboard-page">
            <section className="dashboard-container">
                {/* HERO */}
                <section className="dashboard-hero">
                    <div className="dashboard-hero-content">
                        <p className="hero-kicker">PHOTO CONTEST 2026</p>

                        <h1>
                            Welcome,{" "}
                            <span id="userName">
                                {currentUser?.name || "Participant"}
                            </span>
                            .
                        </h1>

                        <p className="hero-description">
                            Submit your best work, follow the judging process, and see
                            where your photograph ranks.
                        </p>

                        <Link to="/submit" className="hero-submit-btn">
                            Submit Photo <span>→</span>
                        </Link>
                    </div>
                </section>

                {/* QUICK STATS */}
                <section className="dashboard-stats">
                    <div className="dashboard-stat">
                        <span className="stat-label">ACTIVE CONTESTS</span>
                        <strong id="activeContestCount">
                            {loading ? "—" : contests.length}
                        </strong>
                        <span className="stat-description">
                            competitions open for submission
                        </span>
                    </div>

                    <div className="dashboard-stat">
                        <span className="stat-label">MY ENTRIES</span>
                        <strong id="myEntryCount">
                            {loading ? "—" : entries.length}
                        </strong>
                        <span className="stat-description">
                            photographs submitted
                        </span>
                    </div>

                    <div className="dashboard-stat">
                        <span className="stat-label">UNDER JUDGING</span>
                        <strong id="judgingEntryCount">
                            {loading ? "—" : judgingCount}
                        </strong>
                        <span className="stat-description">
                            entries currently being evaluated
                        </span>
                    </div>

                    <div className="dashboard-stat">
                        <span className="stat-label">FINAL RESULTS</span>
                        <strong id="rankedEntryCount">
                            {loading ? "—" : rankedCount}
                        </strong>
                        <span className="stat-description">
                            entries with final rankings
                        </span>
                    </div>
                </section>

                {/* QUICK ACTION STRIP */}
                <section className="dashboard-actions">
                    <Link to="/contests" className="dashboard-action">
                        <div>
                            <span className="action-label">EXPLORE</span>
                            <h2>Contests</h2>
                            <p>Find an active competition for your photograph.</p>
                        </div>
                        <span className="action-arrow">→</span>
                    </Link>

                    <Link to="/my-entries" className="dashboard-action">
                        <div>
                            <span className="action-label">YOUR WORK</span>
                            <h2>My Entries</h2>
                            <p>Track submissions, judging and final results.</p>
                        </div>
                        <span className="action-arrow">→</span>
                    </Link>

                    <Link to="/leaderboard" className="dashboard-action dark-action">
                        <div>
                            <span className="action-label">COMPETITION</span>
                            <h2>Leaderboard</h2>
                            <p>See the leading photographs and final rankings.</p>
                        </div>
                        <span className="action-arrow">→</span>
                    </Link>
                </section>

                {/* INFORMATION AREA */}
                <section className="dashboard-info">
                    <div className="info-heading">
                        <p>YOUR JOURNEY</p>
                        <h2>From submission to final result.</h2>
                    </div>

                    <div className="journey">
                        <div className="journey-item">
                            <span>01</span>
                            <div>
                                <h3>Submit</h3>
                                <p>Choose a contest and upload your photograph.</p>
                            </div>
                        </div>

                        <div className="journey-item">
                            <span>02</span>
                            <div>
                                <h3>Judging</h3>
                                <p>
                                    Your photograph is evaluated by the contest judges.
                                </p>
                            </div>
                        </div>

                        <div className="journey-item">
                            <span>03</span>
                            <div>
                                <h3>Result</h3>
                                <p>
                                    Receive your normalized score, rank, and evaluation.
                                </p>
                            </div>
                        </div>
                    </div>
                </section>
            </section>
        </main>
    );
}

export default ParticipantDashboardPage;
