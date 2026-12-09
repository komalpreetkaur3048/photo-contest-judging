import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ContestsAPI } from "../api";
import "../styles/contests.css";

const FALLBACK_IMAGE =
    "https://images.unsplash.com/photo-1452421822248-d4c2b47f0c81?auto=format&fit=crop&w=1200&q=80";

function ContestDetailsPage() {
    const { id } = useParams();
    const [contest, setContest] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    let currentUser = null;
    try {
        currentUser = JSON.parse(localStorage.getItem("currentUser"));
    } catch {
        currentUser = null;
    }

    useEffect(() => {
        async function loadContest() {
            setLoading(true);
            const res = await ContestsAPI.getById(id);
            if (res.ok && res.data.contest) {
                const c = res.data.contest;
                setContest({ ...c, id: c.id || c.contestId || c._id });
            } else {
                setError(res.data?.message || "Contest not found.");
            }
            setLoading(false);
        }
        loadContest();
    }, [id]);

    const status = (contest?.status || "active").toLowerCase();
    const criteria = contest?.criteria || {
        creativity: 40,
        technical: 30,
        themeFit: 30
    };

    return (
        <main className="contest-details-page">
            <Link to="/contests" className="back-link">
                ← Back to Contests
            </Link>

            <section className="contest-details">
                <div id="contestDetailsContainer">
                    {loading ? (
                        <p className="details-loading">Loading contest...</p>
                    ) : error || !contest ? (
                        <div className="contest-detail-card" style={{ textAlign: "center" }}>
                            <div className="detail-content">
                                <h1>Contest Not Found</h1>
                                <p className="contest-description">
                                    {error ||
                                        "The contest you are looking for does not exist or has been removed."}
                                </p>
                                <Link to="/contests" className="contest-submit-btn">
                                    Back to Contests
                                </Link>
                            </div>
                        </div>
                    ) : (
                        <div className="contest-detail-card">
                            <div className="detail-theme-image">
                                <img
                                    src={contest.image}
                                    alt={`${contest.title} photography theme`}
                                    onError={(e) => {
                                        e.currentTarget.onerror = null;
                                        e.currentTarget.src = FALLBACK_IMAGE;
                                    }}
                                />
                                <div className="detail-theme-caption">
                                    <small>{contest.category} competition</small>
                                    <strong>Explore the theme through your lens</strong>
                                </div>
                            </div>

                            <div className="detail-content">
                                <span
                                    className="eyebrow"
                                    style={{
                                        color: "var(--accent-gold-dark, #d97706)",
                                        fontWeight: 800
                                    }}
                                >
                                    {(contest.category || "GENERAL").toUpperCase()} COMPETITION
                                </span>

                                <h1>{contest.title}</h1>
                                <p className="contest-description">{contest.description}</p>

                                <div className="contest-detail-meta">
                                    <div>
                                        <strong>Status</strong>
                                        <span style={{ fontWeight: 700 }}>
                                            {status.toUpperCase()}
                                        </span>
                                    </div>
                                    <div>
                                        <strong>Submission Deadline</strong>
                                        <span>
                                            {new Date(contest.deadline).toLocaleDateString()}
                                        </span>
                                    </div>
                                    <div>
                                        <strong>Max Submissions</strong>
                                        <span>
                                            {contest.maxSubmissions || 3} per Photographer
                                        </span>
                                    </div>
                                    <div>
                                        <strong>Evaluation Jury</strong>
                                        <span>3 Professional Jurors</span>
                                    </div>
                                </div>

                                <section className="contest-criteria">
                                    <h2>Weighted Judging Criteria</h2>
                                    <div className="criteria-grid">
                                        <div>
                                            <strong>{criteria.creativity}%</strong>
                                            <span>Creativity &amp; Storytelling</span>
                                        </div>
                                        <div>
                                            <strong>{criteria.technical}%</strong>
                                            <span>Technical Quality &amp; Composition</span>
                                        </div>
                                        <div>
                                            <strong>{criteria.themeFit}%</strong>
                                            <span>Theme Fit &amp; Interpretation</span>
                                        </div>
                                    </div>
                                </section>

                                {status === "active" ? (
                                    currentUser && currentUser.role === "judge" ? (
                                        <Link to="/judge" className="contest-submit-btn">
                                            Open Judge Dashboard →
                                        </Link>
                                    ) : (
                                        <Link
                                            to={`/submit?contestId=${encodeURIComponent(
                                                contest.id
                                            )}`}
                                            className="contest-submit-btn"
                                        >
                                            Submit Photo to This Contest →
                                        </Link>
                                    )
                                ) : status === "completed" ? (
                                    <div
                                        className="contest-submit-btn"
                                        style={{
                                            opacity: 0.7,
                                            cursor: "not-allowed",
                                            textAlign: "center",
                                            background: "#64748b"
                                        }}
                                    >
                                        Submissions Closed (COMPLETED)
                                    </div>
                                ) : (
                                    <div
                                        className="contest-submit-btn"
                                        style={{
                                            opacity: 0.65,
                                            cursor: "not-allowed",
                                            textAlign: "center"
                                        }}
                                    >
                                        Submissions Open Soon ({status.toUpperCase()})
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </section>
        </main>
    );
}

export default ContestDetailsPage;
