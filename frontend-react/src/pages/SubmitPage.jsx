import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ContestsAPI, EntriesAPI } from "../api";
import { compressImage } from "../utils/imageHelper";
import "../styles/submit.css";

function SubmitPage({ currentUser }) {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const preselectedContest = searchParams.get("contestId") || "";

    const [contests, setContests] = useState([]);
    const [contestId, setContestId] = useState(preselectedContest);
    const [participantName, setParticipantName] = useState(
        currentUser?.name || ""
    );
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [previewImage, setPreviewImage] = useState("");
    const [selectedFile, setSelectedFile] = useState(null);
    const [fileError, setFileError] = useState("");
    const [message, setMessage] = useState({ text: "", isError: false });
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (!currentUser) {
            navigate("/login");
            return;
        }
        if (currentUser.role !== "participant") {
            navigate("/judge");
            return;
        }
        setParticipantName(currentUser.name || "");

        async function loadActiveContests() {
            const res = await ContestsAPI.getAll("active");
            if (res.ok && res.data.contests) {
                const list = res.data.contests.map((c) => ({
                    ...c,
                    id: c.id || c.contestId || c._id
                }));
                setContests(list);
                if (preselectedContest) {
                    const matched = list.find(
                        (c) => String(c.id) === String(preselectedContest)
                    );
                    if (matched) setContestId(matched.id);
                }
            }
        }
        loadActiveContests();
    }, [currentUser, navigate, preselectedContest]);

    function handleFileChange(e) {
        const file = e.target.files[0];
        if (!file) return;
        setFileError("");

        if (!file.type.startsWith("image/")) {
            setFileError("Please select a valid image file (JPG, PNG, WEBP).");
            e.target.value = "";
            return;
        }

        if (file.size > 8 * 1024 * 1024) {
            setFileError("Image is too large. Maximum allowed size is 8 MB.");
            e.target.value = "";
            return;
        }

        setSelectedFile(file);
        const reader = new FileReader();
        reader.onload = (ev) => setPreviewImage(ev.target.result);
        reader.readAsDataURL(file);
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setMessage({ text: "", isError: false });

        if (!selectedFile) {
            setMessage({
                text: "Please select a photograph to submit.",
                isError: true
            });
            return;
        }

        if (
            !contestId ||
            !participantName.trim() ||
            !title.trim() ||
            !description.trim()
        ) {
            setMessage({
                text: "Please fill in all required fields and select an active contest.",
                isError: true
            });
            return;
        }

        setSubmitting(true);
        setMessage({
            text: "Optimizing and saving your photograph...",
            isError: false
        });

        try {
            const compressedImage = await compressImage(selectedFile);

            const res = await EntriesAPI.create({
                contestId,
                title: title.trim(),
                description: description.trim(),
                image: compressedImage
            });

            if (res.ok) {
                setMessage({
                    text: "✓ Photograph submitted successfully! Redirecting to your gallery...",
                    isError: false
                });
                setTimeout(() => navigate("/my-entries"), 1000);
            } else {
                setMessage({
                    text: res.data?.message || "Failed to submit photograph.",
                    isError: true
                });
            }
        } catch {
            setMessage({
                text: "Could not process image file.",
                isError: true
            });
        } finally {
            setSubmitting(false);
        }
    }

    const activeContest = contests.find(
        (c) => String(c.id) === String(contestId)
    );

    return (
        <main className="submit-page">
            <section className="submit-header">
                <div>
                    <p className="eyebrow">PHOTO CONTEST 2026</p>
                    <h1>
                        Submit your <em>perspective.</em>
                    </h1>
                    <p className="submit-intro">
                        Share a photograph that tells a story. Your entry will be
                        evaluated fairly across creativity, technical quality and theme
                        fit.
                    </p>
                </div>

                <div className="contest-mini-card">
                    <span className="status-dot"></span>
                    <div>
                        <small>SELECTED CONTEST</small>
                        <strong id="selectedContestName">
                            {activeContest
                                ? activeContest.title
                                : "No contest selected"}
                        </strong>
                    </div>
                </div>
            </section>

            {/* SUBMISSION FORM */}
            <section className="submission-layout">
                <form
                    id="submissionForm"
                    className="submission-form"
                    onSubmit={handleSubmit}
                >
                    <div className="form-group">
                        <label htmlFor="contestSelect">Select Contest</label>
                        <select
                            id="contestSelect"
                            value={contestId}
                            onChange={(e) => setContestId(e.target.value)}
                            required
                        >
                            <option value="">Select an active contest</option>
                            {contests.length === 0 ? (
                                <option value="" disabled>
                                    No active contests currently open
                                </option>
                            ) : (
                                contests.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        {c.title} ({c.category || "General"})
                                    </option>
                                ))
                            )}
                        </select>
                    </div>

                    {/* PHOTO UPLOAD */}
                    <div className="form-section">
                        <div className="section-label">
                            <span>01</span>
                            <div>
                                <h2>Upload your photograph</h2>
                                <p>Choose the image you want to submit.</p>
                            </div>
                        </div>

                        <label htmlFor="photo" className="upload-zone" id="uploadZone">
                            <input
                                type="file"
                                id="photo"
                                accept="image/jpeg,image/png,image/webp"
                                onChange={handleFileChange}
                                required
                            />

                            {!previewImage && (
                                <div
                                    className="upload-placeholder"
                                    id="uploadPlaceholder"
                                >
                                    <div className="upload-icon">+</div>
                                    <h3>Drop your photograph here</h3>
                                    <p>
                                        or <span>browse from your device</span>
                                    </p>
                                    <small>JPG, PNG or WEBP · Maximum 5 MB</small>
                                </div>
                            )}

                            <div
                                className={`preview-wrapper ${
                                    previewImage ? "active" : ""
                                }`}
                                id="previewContainer"
                            >
                                {previewImage && (
                                    <img
                                        id="imagePreview"
                                        className="image-preview"
                                        src={previewImage}
                                        alt="Selected photograph preview"
                                    />
                                )}
                                <div className="preview-overlay">
                                    <span>Change photograph</span>
                                </div>
                            </div>
                        </label>

                        {fileError && (
                            <p id="fileError" className="field-error">
                                {fileError}
                            </p>
                        )}
                    </div>

                    {/* PHOTO DETAILS */}
                    <div className="form-section">
                        <div className="section-label">
                            <span>02</span>
                            <div>
                                <h2>Tell us about it</h2>
                                <p>
                                    Give your photograph a title and a little context.
                                </p>
                            </div>
                        </div>

                        <div className="form-group">
                            <label htmlFor="participantName">Your name</label>
                            <input
                                type="text"
                                id="participantName"
                                placeholder="e.g. Aarav Sharma"
                                maxLength={60}
                                value={participantName}
                                onChange={(e) => setParticipantName(e.target.value)}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="photoTitle">Photograph title</label>
                            <input
                                type="text"
                                id="photoTitle"
                                placeholder="Give your photograph a meaningful title"
                                maxLength={80}
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                required
                            />
                            <div className="character-count">
                                <span id="titleCount">{title.length}</span>/80
                            </div>
                        </div>

                        <div className="form-group">
                            <label htmlFor="photoDescription">
                                Story behind the photograph
                            </label>
                            <textarea
                                id="photoDescription"
                                rows={6}
                                maxLength={500}
                                placeholder="What inspired this photograph? What should the judges notice?"
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                required
                            />
                            <div className="character-count">
                                <span id="descriptionCount">
                                    {description.length}
                                </span>
                                /500
                            </div>
                        </div>
                    </div>

                    {/* CRITERIA */}
                    <div className="criteria-info">
                        <p className="criteria-title">
                            YOUR ENTRY WILL BE JUDGED ON
                        </p>
                        <div className="criteria-row" id="submissionCriteria">
                            {activeContest && activeContest.criteria ? (
                                <>
                                    <div>
                                        <strong>
                                            {activeContest.criteria.creativity || 40}%
                                        </strong>
                                        <span>Creativity</span>
                                    </div>
                                    <div>
                                        <strong>
                                            {activeContest.criteria.technical || 30}%
                                        </strong>
                                        <span>Technical Quality</span>
                                    </div>
                                    <div>
                                        <strong>
                                            {activeContest.criteria.themeFit || 30}%
                                        </strong>
                                        <span>Theme Fit</span>
                                    </div>
                                </>
                            ) : (
                                <p
                                    style={{
                                        color: "var(--text-muted)",
                                        fontSize: "0.9rem"
                                    }}
                                >
                                    Please select a contest above to view evaluation
                                    criteria.
                                </p>
                            )}
                        </div>
                    </div>

                    {/* SUBMIT */}
                    <div className="submit-actions">
                        <button
                            type="submit"
                            className="submit-btn"
                            id="submitButton"
                            disabled={submitting}
                        >
                            <span>
                                {submitting ? "Submitting..." : "Submit Photograph"}
                            </span>
                            <span className="arrow">→</span>
                        </button>

                        <p className="privacy-note">
                            Your photograph is securely stored for fair jury evaluation.
                        </p>
                    </div>

                    {message.text && (
                        <div
                            id="formMessage"
                            className={`form-message ${
                                message.isError ? "error" : "success"
                            }`}
                            role="status"
                        >
                            {message.text}
                        </div>
                    )}
                </form>

                {/* SIDE INFORMATION */}
                <aside className="submission-sidebar">
                    <div className="sidebar-card">
                        <p className="eyebrow">BEFORE YOU SUBMIT</p>
                        <h3>Make your entry count.</h3>
                        <ul>
                            <li>
                                <span>01</span>
                                Use an original photograph.
                            </li>
                            <li>
                                <span>02</span>
                                Make sure your image is clear.
                            </li>
                            <li>
                                <span>03</span>
                                Connect your photograph to the theme.
                            </li>
                            <li>
                                <span>04</span>
                                Tell the story behind your image.
                            </li>
                        </ul>
                    </div>

                    <div className="fairness-card">
                        <span className="fairness-icon">✓</span>
                        <p className="eyebrow">BUILT FOR FAIRNESS</p>
                        <h3>Every photograph gets an equal chance.</h3>
                        <p>
                            Judges score independently across weighted criteria. Their
                            scoring differences are normalized before the final
                            ranking.
                        </p>
                    </div>
                </aside>
            </section>
        </main>
    );
}

export default SubmitPage;
