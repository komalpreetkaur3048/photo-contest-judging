import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ContestsAPI, LeaderboardAPI } from "../api";
import "../styles/leaderboard.css";

function LeaderboardPage() {
    const [searchParams, setSearchParams] = useSearchParams();
    const initialContest = searchParams.get("contestId") || "all";

    const [contestFilter, setContestFilter] = useState(initialContest);
    const [contests, setContests] = useState([]);
    const [data, setData] = useState({
        totalEntries: 0,
        totalRanked: 0,
        totalJudges: 0,
        overallMean: 0,
        podium: [],
        rankings: []
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [reloadKey, setReloadKey] = useState(0);

    useEffect(() => {
        async function loadContests() {
            const res = await ContestsAPI.getAll();
            if (res.ok && res.data.contests) {
                setContests(
                    res.data.contests.map((c) => ({
                        ...c,
                        id: c.id || c.contestId || c._id
                    }))
                );
            }
        }
        loadContests();
    }, []);

    useEffect(() => {
        async function loadLeaderboard() {
            setLoading(true);
            setError("");
            const res = await LeaderboardAPI.get(contestFilter);
            if (res.ok && res.data) {
                setData({
                    totalEntries: res.data.totalEntries || 0,
                    totalRanked: res.data.totalRanked || 0,
                    totalJudges: res.data.totalJudges || 0,
                    overallMean: res.data.overallMean || 0,
                    podium: res.data.podium || [],
                    rankings: res.data.rankings || []
                });
            } else {
                setError(
                    res.data?.message || "Unable to load the leaderboard."
                );
                setData({
                    totalEntries: 0,
                    totalRanked: 0,
                    totalJudges: 0,
                    overallMean: 0,
                    podium: [],
                    rankings: []
                });
            }
            setLoading(false);
        }
        loadLeaderboard();
    }, [contestFilter, reloadKey]);

    function handleContestChange(e) {
        const value = e.target.value;
        setContestFilter(value);
        if (value === "all") {
            setSearchParams({});
        } else {
            setSearchParams({ contestId: value });
        }
    }

    const selectedContest =
        contestFilter === "all"
            ? null
            : contests.find((c) => String(c.id) === String(contestFilter));

    const contestNameLabel = selectedContest
        ? selectedContest.title
        : "All Competitions";
    const criteriaLabel = selectedContest?.criteria
        ? `${selectedContest.criteria.creativity || 40}% · ${
              selectedContest.criteria.technical || 30
          }% · ${selectedContest.criteria.themeFit || 30}%`
        : "Multi-Criteria Normalized";

    const rankings = data.rankings || [];
    const podiumItems =
        data.podium && data.podium.length > 0
            ? data.podium
            : rankings.slice(0, 3);
    const orderedPodium =
        podiumItems.length >= 3
            ? [podiumItems[1], podiumItems[0], podiumItems[2]]
            : podiumItems;

    const totalRanked = data.totalRanked || rankings.length;
    const totalJudges = data.totalJudges || 0;

    function formatScore(value) {
        const num = Number(value);
        return Number.isFinite(num) ? num.toFixed(2) : "—";
    }

    return (
        <main className="leaderboard-page">
            {/* HEADER */}
            <section className="leaderboard-hero">
                <div className="leaderboard-hero-content">
                    <p className="small-heading">PHOTO CONTEST 2026</p>
                    <h1>
                        The Final <span>Leaderboard.</span>
                    </h1>
                    <p className="hero-description">
                        Discover the highest-ranked photographs based on creativity,
                        technical quality, and theme fit.
                    </p>
                </div>
            </section>

            {/* CONTEST STATUS */}
            <section className="leaderboard-summary">
                <div className="summary-item">
                    <span className="summary-label">Contest</span>
                    <strong id="leaderboardContestName">{contestNameLabel}</strong>
                </div>

                <div className="summary-item">
                    <span className="summary-label">Criteria</span>
                    <strong id="leaderboardCriteria">{criteriaLabel}</strong>
                </div>

                <div className="summary-item">
                    <span className="summary-label">Active Jurors</span>
                    <strong id="judgeCount">{totalJudges}</strong>
                </div>

                <div className="summary-item">
                    <span className="summary-label">Ranked Photographs</span>
                    <strong id="entryCount">{totalRanked}</strong>
                </div>
            </section>

            {/* PODIUM */}
            {!loading && orderedPodium.length > 0 && (
                <section id="podiumSection" className="podium-section">
                    <div className="section-heading">
                        <p className="small-heading">TOP PHOTOGRAPHS</p>
                        <h2>Leading the competition</h2>
                        <p>
                            The top three photographs are highlighted based on their
                            final normalized scores.
                        </p>
                    </div>

                    <div id="podium" className="podium">
                        {orderedPodium.map((item) => {
                            const rankNum = item.rank || 1;
                            const rankClass =
                                rankNum === 1
                                    ? "first"
                                    : rankNum === 2
                                    ? "second"
                                    : "third";
                            const entryIdStr = String(
                                item.id || item._id || item.entryId
                            );

                            return (
                                <article
                                    key={entryIdStr}
                                    className={`podium-card ${rankClass}`}
                                >
                                    <span className={`rank-badge ${rankClass}`}>
                                        {rankNum}
                                    </span>

                                    <div className="podium-image">
                                        <img
                                            src={item.image}
                                            alt={item.title}
                                            loading="lazy"
                                        />
                                    </div>

                                    <div className="podium-content">
                                        <span
                                            style={{
                                                fontSize: "0.72rem",
                                                fontWeight: 800,
                                                letterSpacing: "1.5px",
                                                color: "var(--accent-gold-dark)",
                                                textTransform: "uppercase",
                                                display: "block",
                                                marginBottom: "4px"
                                            }}
                                        >
                                            {item.contestTitle || "PHOTO CONTEST"}
                                        </span>

                                        <h3>{item.title}</h3>
                                        <p className="participant-name">
                                            By <strong>{item.participantName}</strong>
                                        </p>

                                        <div className="final-score">
                                            <span className="final-score-number">
                                                {formatScore(item.finalScore)}
                                            </span>
                                            <span className="final-score-label">
                                                / 10
                                            </span>
                                        </div>

                                        <Link
                                            to={`/result/${encodeURIComponent(
                                                entryIdStr
                                            )}`}
                                            style={{
                                                marginTop: "16px",
                                                width: "100%",
                                                textAlign: "center",
                                                fontSize: "0.84rem",
                                                padding: "10px 14px",
                                                background: "#0f172a",
                                                color: "#ffffff",
                                                borderRadius: "var(--radius-sm)",
                                                textDecoration: "none",
                                                display: "block",
                                                fontWeight: 700,
                                                transition: "background 0.2s"
                                            }}
                                        >
                                            View Detailed Evaluation →
                                        </Link>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                </section>
            )}

            {/* FULL LEADERBOARD */}
            <section className="ranking-section">
                <div className="ranking-header">
                    <div>
                        <p className="small-heading">COMPLETE RANKINGS</p>
                        <h2>Official Standings</h2>
                    </div>

                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "16px",
                            flexWrap: "wrap"
                        }}
                    >
                        <div
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "8px"
                            }}
                        >
                            <label
                                htmlFor="contestFilterSelect"
                                style={{
                                    fontSize: "0.78rem",
                                    fontWeight: 800,
                                    letterSpacing: "1px",
                                    color: "var(--accent-gold-dark)",
                                    textTransform: "uppercase"
                                }}
                            >
                                Contest:
                            </label>
                            <select
                                id="contestFilterSelect"
                                value={contestFilter}
                                onChange={handleContestChange}
                                style={{
                                    padding: "8px 14px",
                                    borderRadius: "var(--radius-sm)",
                                    border: "1px solid var(--border-strong)",
                                    fontSize: "0.88rem",
                                    fontWeight: 600,
                                    background: "#ffffff",
                                    color: "var(--text-main)",
                                    cursor: "pointer",
                                    outline: "none"
                                }}
                            >
                                <option value="all">
                                    🏆 All Contests (Global Rankings)
                                </option>
                                {contests.map((c) => {
                                    const statusLabel =
                                        c.status === "completed"
                                            ? " [Completed]"
                                            : c.status === "active"
                                            ? " [Active]"
                                            : "";
                                    return (
                                        <option key={c.id} value={c.id}>
                                            {c.title}
                                            {statusLabel}
                                        </option>
                                    );
                                })}
                            </select>
                        </div>

                        <div
                            id="leaderboardStatus"
                            className="leaderboard-status"
                            role="status"
                            aria-live="polite"
                        >
                            {loading
                                ? "Calculating normalized rankings..."
                                : totalRanked > 0
                                ? `✓ ${totalRanked} evaluated ${
                                      totalRanked === 1 ? "entry" : "entries"
                                  } normalized`
                                : "Awaiting juror evaluations"}
                        </div>
                    </div>
                </div>

                {loading ? (
                    <div
                        className="leaderboard-skeleton"
                        aria-hidden="true"
                    >
                        {[0, 1, 2, 3].map((row) => (
                            <div key={row} className="skeleton-row" />
                        ))}
                    </div>
                ) : error ? (
                    <div
                        id="leaderboardError"
                        className="empty-leaderboard"
                        style={{ display: "block" }}
                    >
                        <div className="empty-icon">⚠</div>
                        <h2>Couldn&apos;t load the leaderboard</h2>
                        <p>{error}</p>
                        <button
                            type="button"
                            className="btn primary-btn"
                            onClick={() => setReloadKey((key) => key + 1)}
                        >
                            Try Again
                        </button>
                    </div>
                ) : rankings.length === 0 ? (
                    <div
                        id="emptyLeaderboard"
                        className="empty-leaderboard"
                        style={{ display: "block" }}
                    >
                        <div className="empty-icon">◇</div>
                        <h2>No Official Rankings Yet</h2>
                        <p>
                            Rankings will appear once photographs for this contest have
                            been submitted and evaluated by the jury.
                        </p>
                        <Link
                            to={
                                contestFilter !== "all"
                                    ? `/submit?contestId=${encodeURIComponent(
                                          contestFilter
                                      )}`
                                    : "/submit"
                            }
                            className="btn primary-btn"
                            style={{
                                display: "inline-block",
                                marginTop: "18px",
                                padding: "12px 24px",
                                background: "#0f172a",
                                color: "#fff",
                                borderRadius: "var(--radius-sm)",
                                textDecoration: "none",
                                fontWeight: 700
                            }}
                        >
                            Submit a Photograph →
                        </Link>
                    </div>
                ) : (
                    <div
                        id="leaderboardContainer"
                        className="leaderboard-container"
                        style={{ display: "flex" }}
                    >
                        {rankings.map((item) => {
                            const entryIdStr = String(
                                item.id || item._id || item.entryId
                            );
                            const isTop3 = item.rank <= 3;

                            return (
                                <article key={entryIdStr} className="ranking-row">
                                    <div
                                        className={`ranking-position ${
                                            isTop3 ? "top" : ""
                                        }`}
                                    >
                                        #{item.rank}
                                    </div>

                                    <div className="ranking-thumbnail">
                                        <img
                                            src={item.image}
                                            alt={item.title}
                                            loading="lazy"
                                        />
                                    </div>

                                    <div className="ranking-info">
                                        <span
                                            style={{
                                                fontSize: "0.7rem",
                                                fontWeight: 800,
                                                letterSpacing: "1px",
                                                color: "var(--accent-gold-dark)",
                                                textTransform: "uppercase"
                                            }}
                                        >
                                            {item.contestTitle || "Photo Contest"}
                                        </span>
                                        <h3>{item.title}</h3>
                                        <p>
                                            By <strong>{item.participantName}</strong>{" "}
                                            · {item.scoresCount || 1} Juror{" "}
                                            {(item.scoresCount || 1) === 1
                                                ? "Score"
                                                : "Scores"}{" "}
                                            Recorded
                                        </p>
                                    </div>

                                    <div className="ranking-score">
                                        <span className="ranking-score-number">
                                            {formatScore(item.finalScore)}
                                        </span>
                                        <span className="ranking-score-label">
                                            Normalized / 10
                                        </span>
                                        <Link
                                            to={`/result/${encodeURIComponent(
                                                entryIdStr
                                            )}`}
                                            style={{
                                                display: "inline-block",
                                                marginTop: "6px",
                                                fontSize: "0.78rem",
                                                fontWeight: 700,
                                                color: "var(--accent-gold-dark)",
                                                textDecoration: "none"
                                            }}
                                        >
                                            Evaluation Details →
                                        </Link>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}
            </section>

            {/* FAIRNESS EXPLANATION */}
            <section className="fairness-section">
                <div className="fairness-content">
                    <p className="small-heading">FAIR JUDGING</p>
                    <h2>Built to reduce judging bias.</h2>
                    <p>
                        Different judges may naturally score differently. One judge
                        may be stricter, while another may give higher scores.
                    </p>
                    <p>
                        PhotoJudge normalizes judge scores before calculating the final
                        ranking, helping reduce the influence of individual judging
                        styles.
                    </p>
                </div>

                <div className="fairness-steps">
                    <div className="fairness-step">
                        <span>01</span>
                        <div>
                            <h3>Collect</h3>
                            <p>
                                Scores are collected independently from each judge.
                            </p>
                        </div>
                    </div>

                    <div className="fairness-step">
                        <span>02</span>
                        <div>
                            <h3>Normalize</h3>
                            <p>
                                Judge scoring differences are adjusted before
                                aggregation.
                            </p>
                        </div>
                    </div>

                    <div className="fairness-step">
                        <span>03</span>
                        <div>
                            <h3>Rank</h3>
                            <p>
                                Normalized scores are combined to determine the final
                                ranking.
                            </p>
                        </div>
                    </div>
                </div>
            </section>
        </main>
    );
}

export default LeaderboardPage;
