import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ContestsAPI } from "../api";
import "../styles/contests.css";

const FALLBACK_IMAGE =
    "https://images.unsplash.com/photo-1452421822248-d4c2b47f0c81?auto=format&fit=crop&w=1200&q=80";

function ContestsPage() {
    const [searchParams, setSearchParams] = useSearchParams();
    const initialFilter = searchParams.get("status") || "all";

    const [contests, setContests] = useState([]);
    const [filter, setFilter] = useState(initialFilter);
    const [loading, setLoading] = useState(true);
    const [slideIndex, setSlideIndex] = useState(0);
    const [isPaused, setIsPaused] = useState(false);

    useEffect(() => {
        setFilter(searchParams.get("status") || "all");
    }, [searchParams]);

    useEffect(() => {
        async function loadContests() {
            setLoading(true);
            const res = await ContestsAPI.getAll();
            if (res.ok && res.data.contests) {
                setContests(
                    res.data.contests.map((c) => ({
                        ...c,
                        id: c.id || c.contestId || c._id
                    }))
                );
            }
            setLoading(false);
        }
        loadContests();
    }, []);

    const carouselContests = contests.slice(0, 6);

    useEffect(() => {
        if (carouselContests.length === 0 || isPaused) return;
        const timer = setInterval(() => {
            setSlideIndex((prev) => (prev + 1) % carouselContests.length);
        }, 6000);
        return () => clearInterval(timer);
    }, [carouselContests.length, isPaused]);

    function handleFilterChange(newFilter) {
        setFilter(newFilter);
        if (newFilter === "all") {
            setSearchParams({});
        } else {
            setSearchParams({ status: newFilter });
        }
    }

    const filteredContests =
        filter === "all"
            ? contests
            : contests.filter(
                  (c) => (c.status || "active").toLowerCase() === filter.toLowerCase()
              );

    function prevSlide() {
        if (carouselContests.length === 0) return;
        setSlideIndex(
            (prev) => (prev - 1 + carouselContests.length) % carouselContests.length
        );
    }

    function nextSlide() {
        if (carouselContests.length === 0) return;
        setSlideIndex((prev) => (prev + 1) % carouselContests.length);
    }

    return (
        <main className="contests-page">
            {/* HERO */}
            <section className="contests-hero">
                <div className="contests-hero-inner">
                    <div className="hero-copy">
                        <span className="hero-kicker">PHOTO CONTEST 2026</span>
                        <h1 className="hero-title">
                            Choose your next <span>frame.</span>
                        </h1>
                        <p className="hero-description">
                            Explore active photography contests, discover their themes,
                            understand the judging criteria, and submit your best work.
                        </p>
                    </div>

                    {/* LARGE THEME CAROUSEL */}
                    <div
                        className="theme-carousel"
                        aria-label="Photography contest themes"
                        onMouseEnter={() => setIsPaused(true)}
                        onMouseLeave={() => setIsPaused(false)}
                    >
                        <div className="theme-carousel-viewport">
                            <div
                                id="themeCarouselTrack"
                                className="theme-carousel-track"
                            >
                                {carouselContests.map((contest, index) => (
                                    <article
                                        key={contest.id}
                                        className={`theme-slide ${
                                            index === slideIndex ? "active" : ""
                                        }`}
                                    >
                                        <img
                                            src={contest.image}
                                            alt={`${contest.title} theme photography`}
                                            loading={index === 0 ? "eager" : "lazy"}
                                            onError={(e) => {
                                                e.currentTarget.onerror = null;
                                                e.currentTarget.src = FALLBACK_IMAGE;
                                            }}
                                        />
                                        <div className="theme-slide-content">
                                            <span className="theme-slide-category">
                                                {contest.category}
                                            </span>
                                            <h2 className="theme-slide-title">
                                                {contest.title}
                                            </h2>
                                            <p className="theme-slide-description">
                                                {contest.description}
                                            </p>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        </div>

                        <button
                            type="button"
                            id="carouselPrev"
                            className="carousel-arrow carousel-arrow-prev"
                            onClick={prevSlide}
                            aria-label="Previous contest theme"
                        >
                            <span aria-hidden="true">←</span>
                        </button>

                        <button
                            type="button"
                            id="carouselNext"
                            className="carousel-arrow carousel-arrow-next"
                            onClick={nextSlide}
                            aria-label="Next contest theme"
                        >
                            <span aria-hidden="true">→</span>
                        </button>

                        <div
                            id="carouselProgress"
                            className="carousel-progress"
                            aria-label="Carousel navigation"
                        >
                            {carouselContests.map((c, index) => (
                                <span
                                    key={c.id}
                                    className={`progress-dot ${
                                        index === slideIndex ? "active" : ""
                                    }`}
                                    onClick={() => setSlideIndex(index)}
                                ></span>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* CONTEST LIST */}
            <section className="contests-section">
                <div className="section-heading">
                    <div>
                        <span className="section-kicker">AVAILABLE CONTESTS</span>
                        <h2>
                            Explore the <span>frames.</span>
                        </h2>
                        <p>
                            Explore photography contests, review their themes and judging
                            criteria, and participate in the contest that inspires you.
                        </p>
                    </div>
                </div>

                <div className="contest-filters">
                    {["all", "active", "upcoming", "completed"].map((status) => (
                        <button
                            key={status}
                            type="button"
                            className={`filter-btn ${filter === status ? "active" : ""}`}
                            onClick={() => handleFilterChange(status)}
                        >
                            {status === "all"
                                ? "All Contests"
                                : status.charAt(0).toUpperCase() + status.slice(1)}
                        </button>
                    ))}
                </div>

                <div id="contestsContainer" className="contests-grid">
                    {loading ? (
                        <div
                            style={{
                                gridColumn: "1/-1",
                                textAlign: "center",
                                padding: "60px 20px"
                            }}
                        >
                            <p style={{ fontSize: "1.1rem", color: "var(--text-muted, #64748b)" }}>
                                Loading contests...
                            </p>
                        </div>
                    ) : filteredContests.length === 0 ? (
                        <div
                            style={{
                                gridColumn: "1/-1",
                                textAlign: "center",
                                padding: "60px 20px"
                            }}
                        >
                            <p style={{ fontSize: "1.2rem", color: "var(--text-muted, #64748b)" }}>
                                No contests found in this category.
                            </p>
                        </div>
                    ) : (
                        filteredContests.map((contest) => {
                            const status = (contest.status || "active").toLowerCase();
                            const criteria = contest.criteria || {
                                creativity: 40,
                                technical: 30,
                                themeFit: 30
                            };

                            return (
                                <article key={contest.id} className="contest-card">
                                    <div className="contest-card-image">
                                        <img
                                            src={contest.image}
                                            alt={`${contest.title} photography theme`}
                                            loading="lazy"
                                            onError={(e) => {
                                                e.currentTarget.onerror = null;
                                                e.currentTarget.src = FALLBACK_IMAGE;
                                            }}
                                        />
                                        <span className="contest-card-image-label">
                                            {contest.category}
                                        </span>
                                    </div>

                                    <div className="contest-card-content">
                                        <div className="contest-card-top">
                                            <span className="contest-category">
                                                {contest.category}
                                            </span>
                                            <span
                                                className={`contest-status status-${status} ${status}`}
                                            >
                                                {status.toUpperCase()}
                                            </span>
                                        </div>

                                        <h2>{contest.title}</h2>
                                        <p>{contest.description}</p>

                                        <div className="contest-card-meta">
                                            <div>
                                                <strong>Status</strong>
                                                <span>{status.toUpperCase()}</span>
                                            </div>
                                            <div>
                                                <strong>Deadline</strong>
                                                <span>
                                                    {new Date(
                                                        contest.deadline
                                                    ).toLocaleDateString()}
                                                </span>
                                            </div>
                                            <div>
                                                <strong>Max Entries</strong>
                                                <span>
                                                    {contest.maxSubmissions || 3} Photos
                                                </span>
                                            </div>
                                        </div>

                                        <div className="contest-weights">
                                            <p>
                                                <strong>Judging Weights</strong>
                                            </p>
                                            <span>Creativity: {criteria.creativity}%</span>
                                            <span>Technical: {criteria.technical}%</span>
                                            <span>Theme Fit: {criteria.themeFit}%</span>
                                        </div>

                                        <Link
                                            to={`/contests/${encodeURIComponent(contest.id)}`}
                                            className="contest-view-btn"
                                        >
                                            View Contest Details →
                                        </Link>
                                    </div>
                                </article>
                            );
                        })
                    )}
                </div>
            </section>
        </main>
    );
}

export default ContestsPage;
