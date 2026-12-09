import { Link } from "react-router-dom";
import "../styles/home.css";

function HomePage() {
    return (
        <main className="home-page">
            {/* HERO */}
            <section className="hero">
                <div className="hero-content">
                    <span className="hero-eyebrow">FAIR • TRANSPARENT • SMART</span>
                    <h1>
                        Let every photo <em>tell its story.</em>
                    </h1>
                    <p className="hero-description">
                        A modern photo contest platform where creativity, technical
                        quality, and theme-fit come together through transparent
                        weighted judging.
                    </p>

                    <div className="hero-actions">
                        <Link to="/contests" className="btn light-btn">
                            Explore Contest
                        </Link>
                        <a href="#how-it-works" className="btn hero-outline-btn">
                            How It Works
                        </a>
                    </div>

                    <div className="hero-note">
                        <span className="hero-dot"></span>
                        Currently accepting submissions
                    </div>
                </div>

                <div className="hero-visual">
                    <img
                        src="https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=85"
                        alt="Mountain landscape photographed during golden hour"
                    />
                    <div className="hero-image-label">
                        <span>Featured Contest</span>
                        <strong>Nature Through My Lens</strong>
                    </div>
                </div>
            </section>

            {/* CONTEST SNAPSHOT */}
            <section className="contest-snapshot">
                <div className="snapshot-inner">
                    <div className="snapshot-title">
                        <span className="small-heading">CURRENT CONTEST</span>
                        <h2>Nature Through My Lens</h2>
                        <p>
                            Show us how you see the natural world. Landscapes, wildlife,
                            plants and unforgettable moments are all welcome.
                        </p>
                    </div>

                    <div className="snapshot-details">
                        <div className="snapshot-item">
                            <strong>30 AUG</strong>
                            <span>Submission deadline</span>
                        </div>
                        <div className="snapshot-item">
                            <strong>3</strong>
                            <span>Professional judges</span>
                        </div>
                        <div className="snapshot-item">
                            <strong>3</strong>
                            <span>Photos per participant</span>
                        </div>
                    </div>
                </div>
            </section>

            {/* HOW IT WORKS */}
            <section id="how-it-works" className="how-section">
                <div className="container">
                    <div className="section-heading">
                        <span className="small-heading">THE PROCESS</span>
                        <h2>Simple for participants. Serious about fairness.</h2>
                        <p>
                            From your first upload to the final ranking, every stage is
                            designed to make the judging process clear and consistent.
                        </p>
                    </div>

                    <div className="process-grid">
                        <article className="process-card">
                            <span className="process-number">01</span>
                            <h3>Submit</h3>
                            <p>
                                Upload your photograph and tell the story behind it.
                            </p>
                        </article>

                        <article className="process-card">
                            <span className="process-number">02</span>
                            <h3>Judge</h3>
                            <p>
                                Judges independently evaluate every photograph across
                                three criteria.
                            </p>
                        </article>

                        <article className="process-card featured-process">
                            <span className="process-number">03</span>
                            <h3>Normalize</h3>
                            <p>
                                Differences between strict and lenient judges are
                                accounted for.
                            </p>
                            <span className="process-tag">OUR DIFFERENCE</span>
                        </article>

                        <article className="process-card">
                            <span className="process-number">04</span>
                            <h3>Rank</h3>
                            <p>
                                Weighted scores are combined to create the final
                                leaderboard.
                            </p>
                        </article>
                    </div>
                </div>
            </section>

            {/* FAIRNESS SECTION */}
            <section className="fairness-section">
                <div className="container fairness-grid">
                    <div className="fairness-copy">
                        <span className="small-heading">BUILT FOR FAIRNESS</span>
                        <h2>Not every judge scores the same way.</h2>
                        <p>
                            Some judges naturally score generously. Others are more
                            critical. PhotoJudge accounts for these differences before
                            producing the final ranking.
                        </p>
                        <p>
                            The result is a scoring system designed to compare
                            photographs more fairly across multiple judges.
                        </p>
                    </div>

                    <div className="fairness-visual">
                        <div className="judge-comparison">
                            <div className="judge-row">
                                <div className="judge-name">
                                    Judge A <span>Lenient</span>
                                </div>
                                <div className="score-bar">
                                    <span style={{ width: "88%" }}></span>
                                </div>
                                <strong>8.8</strong>
                            </div>

                            <div className="judge-row">
                                <div className="judge-name">
                                    Judge B <span>Strict</span>
                                </div>
                                <div className="score-bar">
                                    <span style={{ width: "64%" }}></span>
                                </div>
                                <strong>6.4</strong>
                            </div>

                            <div className="normalization-arrow">↓</div>

                            <div className="normalized-result">
                                <span>NORMALIZED</span>
                                <strong>Comparable scoring</strong>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* JUDGING CRITERIA */}
            <section className="weights-section">
                <div className="container">
                    <div className="section-heading">
                        <span className="small-heading">JUDGING CRITERIA</span>
                        <h2>Every part of the photograph has a purpose.</h2>
                        <p>
                            Final scores are calculated using the contest&apos;s weighted
                            evaluation criteria.
                        </p>
                    </div>

                    <div className="weights-grid">
                        <article className="weight-card">
                            <div className="weight-top">
                                <span>01</span>
                                <strong>40%</strong>
                            </div>
                            <h3>Creativity</h3>
                            <p>
                                Originality, visual storytelling and creative
                                perspective.
                            </p>
                            <div className="weight-bar">
                                <span style={{ width: "40%" }}></span>
                            </div>
                        </article>

                        <article className="weight-card">
                            <div className="weight-top">
                                <span>02</span>
                                <strong>30%</strong>
                            </div>
                            <h3>Technical Quality</h3>
                            <p>
                                Composition, exposure, focus and overall photographic
                                execution.
                            </p>
                            <div className="weight-bar">
                                <span style={{ width: "30%" }}></span>
                            </div>
                        </article>

                        <article className="weight-card">
                            <div className="weight-top">
                                <span>03</span>
                                <strong>30%</strong>
                            </div>
                            <h3>Theme Fit</h3>
                            <p>
                                How effectively the photograph responds to the
                                contest theme.
                            </p>
                            <div className="weight-bar">
                                <span style={{ width: "30%" }}></span>
                            </div>
                        </article>
                    </div>
                </div>
            </section>

            {/* FINAL CTA */}
            <section className="final-cta">
                <div className="container">
                    <span className="small-heading">
                        YOUR PERSPECTIVE MATTERS
                    </span>
                    <h2>
                        Ready to tell
                        your story?
                    </h2>
                    <p>
                        Enter Nature Through My Lens and let your
                        photograph speak for itself.
                    </p>
                    <Link
                        to="/submit"
                        className="btn light-btn"
                    >
                        Submit Your Photo
                    </Link>
                </div>
            </section>
        </main>
    );
}

export default HomePage;
