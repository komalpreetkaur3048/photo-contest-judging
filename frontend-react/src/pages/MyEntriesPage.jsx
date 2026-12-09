import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ContestsAPI, EntriesAPI } from "../api";
import "../styles/my-entries.css";

function MyEntriesPage({ currentUser }) {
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

        async function loadMyEntries() {
            setLoading(true);
            const [entriesRes, contestsRes] = await Promise.all([
                EntriesAPI.getMyEntries(),
                ContestsAPI.getAll()
            ]);
            if (entriesRes.ok && entriesRes.data.entries) {
                setEntries(entriesRes.data.entries);
            }
            if (contestsRes.ok && contestsRes.data.contests) {
                setContests(
                    contestsRes.data.contests.map((c) => ({
                        ...c,
                        id: c.id || c.contestId || c._id
                    }))
                );
            }
            setLoading(false);
        }
        loadMyEntries();
    }, [currentUser, navigate]);

    async function handleDelete(id) {
        if (!window.confirm("Are you sure you want to withdraw this entry?")) {
            return;
        }

        const res = await EntriesAPI.delete(id);
        if (res.ok) {
            setEntries((prev) => prev.filter((e) => e._id !== id));
        } else {
            alert(res.data?.message || "Could not withdraw entry.");
        }
    }

    return (
        <main className="entries-page">
            {/* HEADER */}
            <section className="entries-hero">
                <p className="eyebrow">PARTICIPANT DASHBOARD</p>

                <div className="entries-heading-row">
                    <div>
                        <h1>
                            My <span>Entries.</span>
                        </h1>
                        <p className="entries-description">
                            View, edit and manage the photographs you&apos;ve submitted
                            to the contest.
                        </p>
                    </div>

                    <Link to="/submit" className="new-entry-btn">
                        + Submit New Photo
                    </Link>
                </div>
            </section>

            {/* ENTRY CONTENT */}
            <section className="entries-content">
                {loading ? (
                    <div
                        style={{
                            gridColumn: "1 / -1",
                            textAlign: "center",
                            padding: "40px",
                            color: "var(--text-muted)"
                        }}
                    >
                        Loading your entries...
                    </div>
                ) : entries.length === 0 ? (
                    <div
                        id="noEntriesMessage"
                        className="empty-state"
                        style={{ display: "block" }}
                    >
                        <div className="empty-icon">+</div>
                        <p className="eyebrow">NO SUBMISSIONS YET</p>
                        <h2>Your gallery is waiting.</h2>
                        <p>
                            Submit your first photograph to enter Nature Through My
                            Lens.
                        </p>
                        <Link to="/submit" className="empty-btn">
                            Submit Your First Photo →
                        </Link>
                    </div>
                ) : (
                    <div id="entriesContainer" className="entries-grid">
                        {entries.map((entry) => {
                            const entryIdStr = String(entry._id || entry.id);
                            const parentContest = contests.find(
                                (c) =>
                                    String(c.id) === String(entry.contestId) ||
                                    String(c._id) === String(entry.contestId)
                            );
                            const contestTitle = parentContest
                                ? parentContest.title
                                : "Photo Contest";

                            const judgesCount = Number(entry.judgesCompleted || 0);
                            const isRanked =
                                entry.judgingStatus === "ranked" ||
                                entry.isRanked ||
                                judgesCount >= 3;
                            const isUnderJudging =
                                judgesCount > 0 || entry.judgingStatus === "judging";
                            const contestDeadlinePassed =
                                parentContest &&
                                (parentContest.status === "completed" ||
                                    (parentContest.deadline &&
                                        new Date(parentContest.deadline) < new Date()));

                            const finalScoreDisplay =
                                entry.finalScore !== undefined &&
                                !isNaN(entry.finalScore)
                                    ? Number(entry.finalScore).toFixed(2)
                                    : "—";
                            const rankDisplay = entry.rank
                                ? `#${entry.rank}`
                                : "Ranked";

                            let statusBadgeText = "Submitted";
                            if (isRanked) statusBadgeText = "✓ Ranked";
                            else if (isUnderJudging)
                                statusBadgeText = "🔒 Under Judging";
                            else if (contestDeadlinePassed)
                                statusBadgeText = "🔒 Submissions Closed";

                            return (
                                <article key={entryIdStr} className="entry-card">
                                    <div className="entry-image-wrapper">
                                        <img
                                            src={entry.image}
                                            alt={entry.title}
                                            className="entry-image"
                                        />
                                        <span className="entry-status">
                                            {statusBadgeText}
                                        </span>
                                    </div>

                                    <div className="entry-content">
                                        <p
                                            className="small-heading"
                                            style={{ color: "var(--accent-gold-dark)" }}
                                        >
                                            {contestTitle.toUpperCase()}
                                        </p>

                                        <h2>{entry.title}</h2>

                                        <p className="entry-description">
                                            {entry.description}
                                        </p>

                                        <p className="entry-participant">
                                            By{" "}
                                            <strong>
                                                {entry.participantName ||
                                                    currentUser?.name}
                                            </strong>
                                        </p>

                                        <p className="entry-date">
                                            Submitted{" "}
                                            {new Date(
                                                entry.createdAt
                                            ).toLocaleDateString()}
                                        </p>

                                        <div className="entry-actions">
                                            {isRanked ? (
                                                <div className="final-result-box">
                                                    <div className="result-main">
                                                        <div className="result-score">
                                                            <span className="result-label">
                                                                FINAL NORMALIZED SCORE
                                                            </span>
                                                            <strong>
                                                                {finalScoreDisplay}
                                                            </strong>
                                                            <span className="score-max">
                                                                / 10
                                                            </span>
                                                        </div>
                                                        <div className="result-rank">
                                                            <span>RANK</span>
                                                            <strong>{rankDisplay}</strong>
                                                        </div>
                                                    </div>
                                                    <div className="result-status">
                                                        ✓ Evaluation Complete &amp;
                                                        Normalized
                                                    </div>
                                                    <Link
                                                        to={`/result/${entryIdStr}`}
                                                        className="result-btn"
                                                    >
                                                        View Detailed Evaluation →
                                                    </Link>
                                                </div>
                                            ) : isUnderJudging ? (
                                                <div className="judging-status-box">
                                                    <div className="judging-status-header">
                                                        <span className="status-lock">
                                                            🔒
                                                        </span>
                                                        <div>
                                                            <strong>
                                                                Evaluation in Progress
                                                            </strong>
                                                            <span>
                                                                Jury members are
                                                                currently scoring your
                                                                photograph.
                                                            </span>
                                                        </div>
                                                    </div>
                                                    <div className="judging-progress">
                                                        <div className="progress-text">
                                                            <span>
                                                                Evaluations Completed
                                                            </span>
                                                            <strong>
                                                                {judgesCount}/3 Judges
                                                            </strong>
                                                        </div>
                                                        <div className="progress-bar">
                                                            <div
                                                                style={{
                                                                    width: `${
                                                                        (judgesCount / 3) *
                                                                        100
                                                                    }%`
                                                                }}
                                                            ></div>
                                                        </div>
                                                    </div>
                                                    <p className="judging-note">
                                                        🔒 Editing and withdrawal are
                                                        locked once evaluation begins to
                                                        guarantee judging integrity.
                                                    </p>
                                                </div>
                                            ) : contestDeadlinePassed ? (
                                                <div className="judging-status-box">
                                                    <div className="judging-status-header">
                                                        <span className="status-lock">
                                                            🔒
                                                        </span>
                                                        <div>
                                                            <strong>
                                                                Submissions Closed
                                                            </strong>
                                                            <span>
                                                                The competition deadline
                                                                has passed. Awaiting
                                                                final juror scores.
                                                            </span>
                                                        </div>
                                                    </div>
                                                    <p className="judging-note">
                                                        Modifications are no longer
                                                        permitted after the submission
                                                        deadline.
                                                    </p>
                                                </div>
                                            ) : (
                                                <>
                                                    <div
                                                        className="active-entry-actions"
                                                        style={{
                                                            display: "flex",
                                                            gap: "12px",
                                                            marginTop: "14px"
                                                        }}
                                                    >
                                                        <button
                                                            type="button"
                                                            className="entry-btn"
                                                            onClick={() =>
                                                                navigate(
                                                                    `/edit-entry/${entryIdStr}`
                                                                )
                                                            }
                                                            style={{ flex: 1 }}
                                                        >
                                                            ✏️ Edit Details
                                                        </button>
                                                        <button
                                                            type="button"
                                                            className="entry-btn delete-btn"
                                                            onClick={() =>
                                                                handleDelete(entryIdStr)
                                                            }
                                                            style={{ flex: 1 }}
                                                        >
                                                            🗑️ Withdraw Entry
                                                        </button>
                                                    </div>
                                                    <p
                                                        style={{
                                                            fontSize: "0.78rem",
                                                            color: "var(--text-muted)",
                                                            marginTop: "8px"
                                                        }}
                                                    >
                                                        You can edit or withdraw your
                                                        photograph until juror
                                                        evaluation begins.
                                                    </p>
                                                </>
                                            )}
                                        </div>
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

export default MyEntriesPage;
