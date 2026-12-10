import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { EntriesAPI, ScoresAPI } from "../api";
import "../styles/judge.css";

const TOTAL_JUDGES = 3;

function JudgePage({ currentUser }) {
    const navigate = useNavigate();
    const [entries, setEntries] = useState([]);
    const [myScoredIds, setMyScoredIds] = useState(new Set());
    const [allScores, setAllScores] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!currentUser) {
            navigate("/login");
            return;
        }
        if (currentUser.role !== "judge") {
            navigate("/participant-dashboard");
            return;
        }

        async function loadJudgeData() {
            setLoading(true);
            const [entriesRes, scoresRes] = await Promise.all([
                EntriesAPI.getAll(),
                ScoresAPI.getAll()
            ]);

            if (entriesRes.ok && entriesRes.data.entries) {
                setEntries(entriesRes.data.entries);
            }
            if (scoresRes.ok && scoresRes.data.scores) {
                setAllScores(scoresRes.data.scores);
                const myId = String(currentUser._id || currentUser.id);
                const scored = new Set(
                    scoresRes.data.scores
                        .filter((s) => String(s.judgeId) === myId)
                        .map((s) => String(s.entryId))
                );
                setMyScoredIds(scored);
            }
            setLoading(false);
        }

        loadJudgeData();
    }, [currentUser, navigate]);

    return (
        <main className="judge-section">
            {/* HEADER */}
            <div className="judge-header">
                <div>
                    <p className="small-heading">JUDGE DASHBOARD</p>
                    <h1>Review Submitted Photographs</h1>
                    <p className="judge-intro">
                        Evaluate each photograph based on creativity, technical
                        quality, and theme fit.
                    </p>
                </div>

                {/* Current Judge */}
                <div className="judge-identity">
                    <span className="judge-identity-label">OFFICIAL JUROR</span>
                    <strong id="currentJudgeName">
                        {currentUser?.name || "Judge"}
                    </strong>
                    <span
                        id="currentJudgeTitle"
                        style={{
                            fontSize: "13px",
                            color: "#64748b",
                            marginTop: "2px",
                            fontWeight: 500
                        }}
                    >
                        {currentUser?.specialization || "Official Contest Judge"}
                    </span>
                </div>
            </div>

            {/* CONTEST INFORMATION */}
            <section className="judge-info-bar">
                <div className="info-item">
                    <span>CONTEST</span>
                    <strong>Nature Through My Lens</strong>
                </div>

                <div className="info-item">
                    <span>JUDGES REQUIRED</span>
                    <strong>3</strong>
                </div>

                <div className="info-item">
                    <span>CRITERIA</span>
                    <strong>40% · 30% · 30%</strong>
                </div>
            </section>

            {/* ENTRIES */}
            <section>
                {loading ? (
                    <div
                        style={{
                            textAlign: "center",
                            padding: "40px",
                            color: "var(--text-muted)"
                        }}
                    >
                        Loading submissions for review...
                    </div>
                ) : entries.length === 0 ? (
                    <div
                        id="noJudgeEntries"
                        className="no-judge-entries"
                        style={{ display: "block" }}
                    >
                        <div className="empty-icon">📷</div>
                        <h2>No submissions available</h2>
                        <p>
                            Participants have not submitted any photographs yet.
                        </p>
                        <Link to="/submit" className="btn primary-btn">
                            Submit a Photograph
                        </Link>
                    </div>
                ) : (
                    <div
                        id="judgeEntriesContainer"
                        className="judge-entries-container"
                    >
                        {entries.map((entry) => {
                            const entryId = String(entry._id || entry.id);
                            const uniqueJudges = new Set(
                                allScores
                                    .filter((s) => String(s.entryId) === entryId)
                                    .map((s) => String(s.judgeId))
                            );
                            const completedCount = Math.min(
                                Math.max(
                                    uniqueJudges.size,
                                    Number(entry.judgesCompleted || 0)
                                ),
                                TOTAL_JUDGES
                            );
                            const isComplete =
                                completedCount >= TOTAL_JUDGES ||
                                entry.judgingStatus === "ranked" ||
                                entry.isRanked === true;
                            const alreadyScored = myScoredIds.has(entryId);
                            const isOwn =
                                String(entry.participantId) ===
                                String(currentUser?._id || currentUser?.id);
                            const percentage = (completedCount / TOTAL_JUDGES) * 100;

                            return (
                                <article key={entryId} className="judge-card">
                                    <div className="judge-image-wrapper">
                                        <img
                                            src={entry.image}
                                            alt={entry.title || "Submitted photograph"}
                                        />
                                    </div>

                                    <div className="judge-card-content">
                                        <div className="judge-card-top">
                                            <h2>
                                                {entry.title || "Untitled Photograph"}
                                            </h2>
                                            {isComplete ? (
                                                <span className="judging-status status-complete">
                                                    Evaluation Complete
                                                </span>
                                            ) : (
                                                <span className="judging-status status-pending">
                                                    Pending ({completedCount}/
                                                    {TOTAL_JUDGES})
                                                </span>
                                            )}
                                        </div>

                                        <p className="participant-name">
                                            By{" "}
                                            <strong>
                                                {entry.participantName || "Anonymous"}
                                            </strong>
                                        </p>

                                        <p className="judge-description">
                                            {entry.description ||
                                                "No description provided."}
                                        </p>

                                        <div className="judging-progress">
                                            <div className="progress-header">
                                                <span className="progress-label">
                                                    Judging Progress
                                                </span>
                                                <span className="progress-count">
                                                    {completedCount}/{TOTAL_JUDGES}
                                                </span>
                                            </div>
                                            <div className="progress-track">
                                                <div
                                                    className="progress-bar"
                                                    style={{ width: `${percentage}%` }}
                                                ></div>
                                            </div>
                                        </div>

                                        {isComplete ? (
                                            <>
                                                <div
                                                    className="completed-message"
                                                    style={{
                                                        background: "#ecfdf5",
                                                        color: "#065f46",
                                                        border: "1px solid #a7f3d0",
                                                        marginBottom: "10px"
                                                    }}
                                                >
                                                    ✓ All 3 judges have evaluated this
                                                    photo
                                                </div>
                                                <div
                                                    style={{
                                                        display: "flex",
                                                        gap: "10px",
                                                        marginTop: "8px"
                                                    }}
                                                >
                                                    <Link
                                                        to={`/result/${encodeURIComponent(
                                                            entryId
                                                        )}`}
                                                        style={{
                                                            flex: 1,
                                                            textAlign: "center",
                                                            padding: "9px 12px",
                                                            background: "#f1f5f9",
                                                            color: "#334155",
                                                            borderRadius: "6px",
                                                            fontWeight: 700,
                                                            textDecoration: "none",
                                                            fontSize: "0.84rem"
                                                        }}
                                                    >
                                                        View Evaluation
                                                    </Link>
                                                    <Link
                                                        to="/leaderboard"
                                                        style={{
                                                            flex: 1,
                                                            textAlign: "center",
                                                            padding: "9px 12px",
                                                            background: "#0f172a",
                                                            color: "#fff",
                                                            borderRadius: "6px",
                                                            fontWeight: 700,
                                                            textDecoration: "none",
                                                            fontSize: "0.84rem"
                                                        }}
                                                    >
                                                        Leaderboard →
                                                    </Link>
                                                </div>
                                            </>
                                        ) : isOwn ? (
                                            <div
                                                className="completed-message"
                                                style={{
                                                    background: "#fef3c7",
                                                    color: "#92400e",
                                                    border: "1px solid #fde68a"
                                                }}
                                            >
                                                Your submission (Self-judging disabled)
                                            </div>
                                        ) : alreadyScored ? (
                                            <div
                                                className="completed-message"
                                                style={{
                                                    background: "#eff6ff",
                                                    color: "#1e40af",
                                                    border: "1px solid #bfdbfe"
                                                }}
                                            >
                                                ✓ Your evaluation has been submitted (
                                                {completedCount}/3 judges)
                                            </div>
                                        ) : (
                                            <Link
                                                to={`/score/${encodeURIComponent(
                                                    entryId
                                                )}`}
                                                className="score-btn"
                                            >
                                                Score This Photo →
                                            </Link>
                                        )}
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}
            </section>
        </main>
    );
}

export default JudgePage;
