import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ContestsAPI, EntriesAPI, ScoresAPI } from "../api";
import "../styles/score.css";

const TOTAL_JUDGES = 3;

function ScorePage({ currentUser }) {
    const { entryId } = useParams();
    const navigate = useNavigate();

    const [entry, setEntry] = useState(null);
    const [contest, setContest] = useState(null);
    const [creativity, setCreativity] = useState(5);
    const [technical, setTechnical] = useState(5);
    const [theme, setTheme] = useState(5);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [message, setMessage] = useState({ text: "", isError: false });

    useEffect(() => {
        if (!currentUser) {
            navigate("/login");
            return;
        }
        if (currentUser.role !== "judge") {
            navigate("/participant-dashboard");
            return;
        }

        async function loadData() {
            setLoading(true);
            const entryRes = await EntriesAPI.getById(entryId);
            if (entryRes.ok && entryRes.data.entry) {
                setEntry(entryRes.data.entry);
                const contestRes = await ContestsAPI.getById(
                    entryRes.data.entry.contestId
                );
                if (contestRes.ok && contestRes.data.contest) {
                    setContest(contestRes.data.contest);
                }
            } else {
                setMessage({
                    text: entryRes.data?.message || "Entry not found.",
                    isError: true
                });
            }
            setLoading(false);
        }
        loadData();
    }, [entryId, currentUser, navigate]);

    const creativityWeight = contest?.criteria?.creativity || 40;
    const technicalWeight = contest?.criteria?.technical || 30;
    const themeWeight = contest?.criteria?.themeFit || 30;

    const weightedPreview = (
        creativity * (creativityWeight / 100) +
        technical * (technicalWeight / 100) +
        theme * (themeWeight / 100)
    ).toFixed(2);

    function resetScores() {
        setCreativity(5);
        setTechnical(5);
        setTheme(5);
        setMessage({ text: "", isError: false });
    }

    async function handleSubmit() {
        if (!entry) return;
        setSubmitting(true);
        setMessage({ text: "", isError: false });

        const res = await ScoresAPI.submit({
            entryId: entry._id,
            creativity: Number(creativity),
            technical: Number(technical),
            theme: Number(theme)
        });
        setSubmitting(false);

        if (res.ok) {
            setMessage({
                text: "✓ Evaluation score submitted successfully!",
                isError: false
            });
            setTimeout(() => navigate("/judge"), 900);
        } else {
            setMessage({
                text: res.data?.message || "Could not submit score.",
                isError: true
            });
        }
    }

    if (loading) {
        return (
            <main className="score-page">
                <div className="score-container">
                    <p className="score-loading">
                        Loading evaluation console...
                    </p>
                </div>
            </main>
        );
    }

    if (!entry) {
        return (
            <main className="score-page">
                <div className="score-container score-not-found">
                    <h2>Photograph not found</h2>
                    <Link to="/judge" className="btn primary-btn">
                        Back to Judge Dashboard
                    </Link>
                </div>
            </main>
        );
    }

    return (
        <main className="score-page">
            <div className="score-container">
                {/* PAGE HEADER */}
                <section className="score-header">
                    <div>
                        <p className="small-heading">JUDGE EVALUATION</p>
                        <h1>Evaluate the Photograph</h1>
                        <p>
                            Score this photograph based on creativity, technical
                            quality, and how well it fits the contest theme.
                        </p>
                    </div>
                </section>

                {/* JUDGE IDENTITY */}
                <section className="judge-selector card">
                    <div className="judge-selector-text">
                        <span className="eyebrow">YOUR EVALUATION</span>
                        <h2>Select Judge</h2>
                        <p>Each judge can evaluate a photograph only once.</p>
                    </div>

                    <div className="judge-select-wrapper">
                        <label>Judge</label>
                        <div className="logged-in-judge">
                            Logged in as:{" "}
                            <strong id="currentJudgeName">
                                {currentUser?.name}
                            </strong>
                            <span
                                id="currentJudgeTitle"
                                className="judge-identity-title"
                            >
                                {currentUser?.specialization ||
                                    "Official Contest Judge"}
                            </span>
                        </div>
                    </div>
                </section>

                {/* PHOTO + SCORING AREA */}
                <section className="evaluation-layout">
                    {/* PHOTO */}
                    <div className="photo-panel card">
                        <div className="photo-wrapper">
                            <img
                                id="scoreImage"
                                src={entry.image}
                                alt={entry.title || "Photograph being evaluated"}
                            />
                        </div>

                        <div className="photo-information">
                            <span className="eyebrow">SUBMISSION</span>
                            <h2 id="scorePhotoTitle">{entry.title}</h2>
                            <p className="participant">
                                <strong>Participant:</strong>{" "}
                                <span id="scoreParticipant">
                                    {entry.participantName}
                                </span>
                            </p>
                            <p id="scoreDescription" className="photo-description">
                                {entry.description ||
                                    "No description provided for this entry."}
                            </p>
                        </div>
                    </div>

                    {/* SCORING PANEL */}
                    <div className="scoring-panel card">
                        <div className="scoring-header">
                            <span className="eyebrow">WEIGHTED CRITERIA</span>
                            <h2>Score the Photograph</h2>
                            <p>
                                Rate each criterion from 0 to 10. The final score is
                                automatically weighted.
                            </p>
                        </div>

                        {/* CREATIVITY */}
                        <div className="score-criterion">
                            <div className="criterion-header">
                                <div>
                                    <h3>Creativity</h3>
                                    <span>{creativityWeight}% weight</span>
                                </div>
                                <strong id="creativityValue">{creativity}</strong>
                            </div>

                            <input
                                type="range"
                                id="creativity"
                                aria-label="Creativity score"
                                min="0"
                                max="10"
                                step="1"
                                value={creativity}
                                onChange={(e) => setCreativity(Number(e.target.value))}
                            />

                            <div className="range-labels">
                                <span>0 — Poor</span>
                                <span>10 — Exceptional</span>
                            </div>
                        </div>

                        {/* TECHNICAL QUALITY */}
                        <div className="score-criterion">
                            <div className="criterion-header">
                                <div>
                                    <h3>Technical Quality</h3>
                                    <span>{technicalWeight}% weight</span>
                                </div>
                                <strong id="technicalValue">{technical}</strong>
                            </div>

                            <input
                                type="range"
                                id="technical"
                                aria-label="Technical quality score"
                                min="0"
                                max="10"
                                step="1"
                                value={technical}
                                onChange={(e) => setTechnical(Number(e.target.value))}
                            />

                            <div className="range-labels">
                                <span>0 — Poor</span>
                                <span>10 — Exceptional</span>
                            </div>
                        </div>

                        {/* THEME FIT */}
                        <div className="score-criterion">
                            <div className="criterion-header">
                                <div>
                                    <h3>Theme Fit</h3>
                                    <span>{themeWeight}% weight</span>
                                </div>
                                <strong id="themeValue">{theme}</strong>
                            </div>

                            <input
                                type="range"
                                id="theme"
                                aria-label="Theme fit score"
                                min="0"
                                max="10"
                                step="1"
                                value={theme}
                                onChange={(e) => setTheme(Number(e.target.value))}
                            />

                            <div className="range-labels">
                                <span>0 — Poor</span>
                                <span>10 — Perfect fit</span>
                            </div>
                        </div>

                        <div className="scoring-actions">
                            <button
                                type="button"
                                className="reset-scores-btn"
                                onClick={resetScores}
                            >
                                Reset all criteria to 5
                            </button>
                        </div>

                        {/* FINAL SCORE */}
                        <div className="final-score-box">
                            <div>
                                <span>WEIGHTED SCORE</span>
                                <p>Based on all three criteria</p>
                            </div>
                            <strong id="weightedScore">{weightedPreview}</strong>
                            <small>/ 10</small>
                        </div>

                        {/* SUBMISSION STATUS */}
                        <div id="scoreStatus" className="score-progress-note">
                            Judges completed: {entry.judgesCompleted || 0} /{" "}
                            {TOTAL_JUDGES}
                        </div>

                        {message.text && (
                            <p
                                id="scoreMessage"
                                className={`score-message ${
                                    message.isError ? "error" : "success"
                                }`}
                            >
                                {message.text}
                            </p>
                        )}

                        <button
                            type="button"
                            id="submitScoreBtn"
                            className="btn primary-btn submit-score-btn"
                            onClick={handleSubmit}
                            disabled={submitting}
                        >
                            {submitting ? "Submitting..." : "Submit Evaluation"}
                        </button>

                        <p className="score-note">
                            Your evaluation cannot be submitted twice for the same
                            photograph.
                        </p>
                    </div>
                </section>
            </div>
        </main>
    );
}

export default ScorePage;
