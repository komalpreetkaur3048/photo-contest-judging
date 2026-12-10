import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { EntriesAPI, ScoresAPI } from "../api";
import "../styles/judge.css";

const TOTAL_JUDGES = 3;

const FILTERS = [
    { key: "all", label: "All" },
    { key: "pending", label: "Pending" },
    { key: "completed", label: "Completed" }
];

function JudgePage({ currentUser }) {
    const navigate = useNavigate();
    const [entries, setEntries] = useState([]);
    const [myScoredIds, setMyScoredIds] = useState(new Set());
    const [allScores, setAllScores] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [reloadKey, setReloadKey] = useState(0);
    const [filter, setFilter] = useState("all");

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
            setError("");
            const [entriesRes, scoresRes] = await Promise.all([
                EntriesAPI.getAll(),
                ScoresAPI.getAll()
            ]);

            if (entriesRes.ok && entriesRes.data.entries) {
                setEntries(entriesRes.data.entries);
            } else {
                setError(
                    entriesRes.data?.message ||
                        "Could not load submissions for review."
                );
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
    }, [currentUser, navigate, reloadKey]);

    // Enrich each entry with judging progress so it can be reused by the
    // stats bar, the filter tabs and the card list.
    const enrichedEntries = useMemo(() => {
        return entries.map((entry) => {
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

            return {
                entry,
                entryId,
                completedCount,
                isComplete,
                alreadyScored,
                isOwn,
                percentage
            };
        });
    }, [entries, allScores, myScoredIds, currentUser]);

    const completedTotal = enrichedEntries.filter((e) => e.isComplete).length;
    const pendingTotal = enrichedEntries.length - completedTotal;

    const visibleEntries = enrichedEntries.filter(({ isComplete }) => {
        if (filter === "pending") return !isComplete;
        if (filter === "completed") return isComplete;
        return true;
    });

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
                    <span id="currentJudgeTitle" className="judge-identity-title">
                        {currentUser?.specialization || "Official Contest Judge"}
                    </span>
                </div>
            </div>

            {/* CONTEST INFORMATION */}
            <section className="judge-info-bar">
                <div className="info-item">
                    <span>SUBMISSIONS</span>
                    <strong>{entries.length}</strong>
                </div>

                <div className="info-item">
                    <span>FULLY EVALUATED</span>
                    <strong>{completedTotal}</strong>
                </div>

                <div className="info-item">
                    <span>AWAITING REVIEW</span>
                    <strong>{pendingTotal}</strong>
                </div>
            </section>

            {/* FILTERS */}
            {!loading && entries.length > 0 && (
                <div
                    className="judge-filters"
                    role="tablist"
                    aria-label="Filter submissions"
                >
                    {FILTERS.map((tab) => {
                        let count = enrichedEntries.length;
                        if (tab.key === "pending") count = pendingTotal;
                        if (tab.key === "completed") count = completedTotal;
                        const isActive = filter === tab.key;

                        return (
                            <button
                                key={tab.key}
                                type="button"
                                role="tab"
                                aria-selected={isActive}
                                className={`filter-tab${
                                    isActive ? " active" : ""
                                }`}
                                onClick={() => setFilter(tab.key)}
                            >
                                {tab.label} ({count})
                            </button>
                        );
                    })}
                </div>
            )}

            {/* ENTRIES */}
            <section>
                {loading ? (
                    <div className="judge-loading">
                        Loading submissions for review...
                    </div>
                ) : error ? (
                    <div
                        id="judgeError"
                        className="no-judge-entries"
                        style={{ display: "block" }}
                    >
                        <div className="empty-icon">⚠</div>
                        <h2>Couldn&apos;t load submissions</h2>
                        <p>{error}</p>
                        <button
                            type="button"
                            className="btn primary-btn"
                            onClick={() => setReloadKey((key) => key + 1)}
                        >
                            Try Again
                        </button>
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
                ) : visibleEntries.length === 0 ? (
                    <div
                        id="noFilteredEntries"
                        className="no-judge-entries"
                        style={{ display: "block" }}
                    >
                        <div className="empty-icon">◇</div>
                        <h2>Nothing to show</h2>
                        <p>No photographs match the “{filter}” filter.</p>
                    </div>
                ) : (
                    <div
                        id="judgeEntriesContainer"
                        className="judge-entries-container"
                    >
                        {visibleEntries.map(
                            ({
                                entry,
                                entryId,
                                completedCount,
                                isComplete,
                                alreadyScored,
                                isOwn,
                                percentage
                            }) => (
                                <article key={entryId} className="judge-card">
                                    <div className="judge-image-wrapper">
                                        <img
                                            src={entry.image}
                                            alt={
                                                entry.title ||
                                                "Submitted photograph"
                                            }
                                        />
                                    </div>

                                    <div className="judge-card-content">
                                        <div className="judge-card-top">
                                            <h2>
                                                {entry.title ||
                                                    "Untitled Photograph"}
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
                                                {entry.participantName ||
                                                    "Anonymous"}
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
                                                    {completedCount}/
                                                    {TOTAL_JUDGES}
                                                </span>
                                            </div>
                                            <div className="progress-track">
                                                <div
                                                    className="progress-bar"
                                                    style={{
                                                        width: `${percentage}%`
                                                    }}
                                                ></div>
                                            </div>
                                        </div>

                                        {isComplete ? (
                                            <>
                                                <div className="completed-message msg-complete">
                                                    ✓ All {TOTAL_JUDGES} judges
                                                    have evaluated this photo
                                                </div>
                                                <div className="judge-actions">
                                                    <Link
                                                        to={`/result/${encodeURIComponent(
                                                            entryId
                                                        )}`}
                                                        className="judge-action-btn secondary"
                                                    >
                                                        View Evaluation
                                                    </Link>
                                                    <Link
                                                        to="/leaderboard"
                                                        className="judge-action-btn primary"
                                                    >
                                                        Leaderboard →
                                                    </Link>
                                                </div>
                                            </>
                                        ) : isOwn ? (
                                            <div className="completed-message msg-own">
                                                Your submission (Self-judging
                                                disabled)
                                            </div>
                                        ) : alreadyScored ? (
                                            <div className="completed-message msg-scored">
                                                ✓ Your evaluation has been
                                                submitted ({completedCount}/
                                                {TOTAL_JUDGES} judges)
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
                            )
                        )}
                    </div>
                )}
            </section>
        </main>
    );
}

export default JudgePage;
