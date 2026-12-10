import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { LeaderboardAPI } from "../api";
import "../styles/result.css";

const TOTAL_JURORS = 3;

function ResultPage() {
    const { id } = useParams();
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function loadResult() {
            setLoading(true);
            const res = await LeaderboardAPI.getResult(id);
            if (res.ok && res.data.entry) {
                setResult(res.data);
            } else {
                setError(res.data?.message || "Result not found.");
            }
            setLoading(false);
        }
        loadResult();
    }, [id]);

    if (loading) {
        return (
            <main className="result-page">
                <div id="resultContainer">
                    <div className="result-skeleton" aria-hidden="true">
                        <div className="skeleton-block skeleton-hero" />
                        <div className="skeleton-block skeleton-photo" />
                        <div className="skeleton-block skeleton-lines" />
                    </div>
                </div>
                <Link to="/my-entries" className="back-link">
                    ← Back to My Entries
                </Link>
            </main>
        );
    }

    if (error || !result) {
        return (
            <main className="result-page">
                <div id="resultContainer">
                    <section className="result-error">
                        <h1>Result not found</h1>
                        <p>
                            {error ||
                                "We couldn't find the requested evaluation."}
                        </p>
                        <Link to="/my-entries" className="result-btn">
                            Back to My Entries
                        </Link>
                    </section>
                </div>
                <Link to="/my-entries" className="back-link">
                    ← Back to My Entries
                </Link>
            </main>
        );
    }

    const { entry, contest, scores = [], finalScore } = result;
    const weights = contest?.criteria || {
        creativity: 40,
        technical: 30,
        themeFit: 30
    };

    let cAvg = 0;
    let tAvg = 0;
    let thAvg = 0;
    if (scores.length > 0) {
        cAvg =
            scores.reduce((sum, s) => sum + Number(s.creativity || 0), 0) /
            scores.length;
        tAvg =
            scores.reduce((sum, s) => sum + Number(s.technical || 0), 0) /
            scores.length;
        thAvg =
            scores.reduce((sum, s) => sum + Number(s.theme || 0), 0) /
            scores.length;
    }

    const formattedFinal =
        finalScore !== undefined
            ? Number(finalScore).toFixed(2)
            : Number(entry.finalScore || 0).toFixed(2);
    const rankDisplay = entry.rank ? `#${entry.rank}` : "Official";
    const submittedDate = entry.createdAt ? new Date(entry.createdAt) : null;
    const submittedLabel =
        submittedDate && !Number.isNaN(submittedDate.getTime())
            ? submittedDate.toLocaleDateString()
            : "an earlier date";

    return (
        <main className="result-page">
            <div id="resultContainer">
                <section className="result-header">
                    <p className="eyebrow">FINAL EVALUATION</p>
                    <h1>{entry.title}</h1>
                    <p className="result-contest">
                        {contest?.title || "Photo Contest"}
                    </p>
                    <p className="result-participant">
                        by <strong>{entry.participantName}</strong>
                    </p>
                </section>

                {/* SCORE HERO */}
                <section className="result-score-card">
                    <div className="result-rank-box">
                        <span>FINAL STANDING</span>
                        <strong>{rankDisplay}</strong>
                    </div>

                    <div className="main-score">
                        <span>NORMALIZED SCORE</span>
                        <strong>{formattedFinal}</strong>
                        <small>/ 10</small>
                    </div>

                    <div className="judges-complete">
                        <span>EVALUATIONS</span>
                        <strong>
                            {result.scoresCount || scores.length}/{TOTAL_JURORS}{" "}
                            JURORS
                        </strong>
                    </div>
                </section>

                {/* PHOTO SECTION */}
                <section className="result-photo-section">
                    <div className="result-photo">
                        <img src={entry.image} alt={entry.title} />
                    </div>

                    <div className="result-story">
                        <p className="eyebrow">ABOUT THE ENTRY</p>
                        <h2>{entry.title}</h2>
                        <p>
                            {entry.description ||
                                "No description was provided for this entry."}
                        </p>
                        <div className="result-submitted">
                            <p>Submitted on {submittedLabel}</p>
                        </div>
                    </div>
                </section>

                {/* SCORE BREAKDOWN */}
                <section className="evaluation-section">
                    <div className="section-header">
                        <p className="eyebrow">SCORE BREAKDOWN</p>
                        <h2>Evaluation Dimensions</h2>
                        <p>
                            Calculated across independent weighted judging criteria.
                        </p>
                    </div>

                    <div className="criteria-results">
                        <div className="criteria-result">
                            <div className="criteria-top">
                                <div>
                                    <strong>Creativity</strong>
                                    <span>{weights.creativity || 40}% Weight</span>
                                </div>
                                <strong>{cAvg.toFixed(2)} / 10</strong>
                            </div>
                            <div className="result-progress">
                                <div style={{ width: `${cAvg * 10}%` }}></div>
                            </div>
                        </div>

                        <div className="criteria-result">
                            <div className="criteria-top">
                                <div>
                                    <strong>Technical Quality</strong>
                                    <span>{weights.technical || 30}% Weight</span>
                                </div>
                                <strong>{tAvg.toFixed(2)} / 10</strong>
                            </div>
                            <div className="result-progress">
                                <div style={{ width: `${tAvg * 10}%` }}></div>
                            </div>
                        </div>

                        <div className="criteria-result">
                            <div className="criteria-top">
                                <div>
                                    <strong>Theme Fit</strong>
                                    <span>{weights.themeFit || 30}% Weight</span>
                                </div>
                                <strong>{thAvg.toFixed(2)} / 10</strong>
                            </div>
                            <div className="result-progress">
                                <div style={{ width: `${thAvg * 10}%` }}></div>
                            </div>
                        </div>
                    </div>

                    <div className="result-jurors">
                        <span className="result-jurors-label">
                            Evaluated By Official Jury:
                        </span>
                        <div className="juror-chips">
                            {scores.length > 0 ? (
                                scores.map((s, index) => (
                                    <span
                                        key={
                                            s.judgeId ||
                                            s.judgeName ||
                                            `juror-${index}`
                                        }
                                        className="juror-chip"
                                    >
                                        ✓ {s.judgeName || "Official Juror"} (Score:{" "}
                                        {Number(
                                            s.rawWeightedScore ??
                                                s.weightedScore ??
                                                0
                                        ).toFixed(2)}
                                        )
                                    </span>
                                ))
                            ) : (
                                <span className="juror-chip juror-chip-empty">
                                    Pending evaluations
                                </span>
                            )}
                        </div>
                    </div>
                </section>

                {/* FAIRNESS INFO */}
                <section className="fairness-result">
                    <div>
                        <p className="eyebrow">FAIR EVALUATION</p>
                        <h2>Your score is bias-normalized.</h2>
                        <p>
                            PhotoJudge adjusts for differences in judge strictness
                            before determining the final standing.
                        </p>
                    </div>
                    <div className="fairness-badge">
                        ✓<span>Normalized</span>
                    </div>
                </section>

                {/* ACTIONS */}
                <section className="result-actions">
                    <Link to="/my-entries" className="secondary-result-btn">
                        ← My Entries
                    </Link>
                    <Link to="/leaderboard" className="primary-result-btn">
                        View Leaderboard →
                    </Link>
                </section>
            </div>

            <Link to="/my-entries" className="back-link">
                ← Back to My Entries
            </Link>
        </main>
    );
}

export default ResultPage;
