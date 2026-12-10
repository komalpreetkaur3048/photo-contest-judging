import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { EntriesAPI } from "../api";
import "../styles/submit.css";

function EditEntryPage({ currentUser }) {
    const { id } = useParams();
    const navigate = useNavigate();

    const [participantName, setParticipantName] = useState(
        currentUser?.name || ""
    );
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [image, setImage] = useState("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState({ text: "", isError: false });

    useEffect(() => {
        if (!currentUser) {
            navigate("/login");
            return;
        }
        if (currentUser.role !== "participant") {
            navigate("/judge");
            return;
        }

        async function loadEntry() {
            setLoading(true);
            const res = await EntriesAPI.getById(id);
            if (res.ok && res.data.entry) {
                setParticipantName(
                    res.data.entry.participantName || currentUser.name || ""
                );
                setTitle(res.data.entry.title || "");
                setDescription(res.data.entry.description || "");
                setImage(res.data.entry.image || "");
            } else {
                setMessage({
                    text: res.data?.message || "Entry not found.",
                    isError: true
                });
            }
            setLoading(false);
        }
        loadEntry();
    }, [id, currentUser, navigate]);

    async function handleSubmit(e) {
        e.preventDefault();
        setSaving(true);
        setMessage({ text: "", isError: false });

        const res = await EntriesAPI.update(id, {
            title: title.trim(),
            description: description.trim()
        });
        setSaving(false);

        if (res.ok) {
            setMessage({ text: "✓ Entry updated successfully!", isError: false });
            setTimeout(() => navigate("/my-entries"), 800);
        } else {
            setMessage({
                text: res.data?.message || "Could not update entry.",
                isError: true
            });
        }
    }

    return (
        <main className="submission-section">
            <Link to="/my-entries" className="back-link">
                ← Back to My Entries
            </Link>

            <div className="submission-container">
                <p className="small-heading">UPDATE SUBMISSION</p>
                <h1>Edit Your Photograph</h1>
                <p className="submission-description">
                    Update the details of your submitted photograph.
                </p>

                {loading ? (
                    <p style={{ padding: "30px 0", color: "var(--text-muted)" }}>
                        Loading entry...
                    </p>
                ) : (
                    <form id="editForm" onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label htmlFor="editParticipantName">
                                Participant Name
                            </label>
                            <input
                                type="text"
                                id="editParticipantName"
                                value={participantName}
                                readOnly
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="editPhotoTitle">Photo Title</label>
                            <input
                                type="text"
                                id="editPhotoTitle"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="editPhotoDescription">
                                Description
                            </label>
                            <textarea
                                id="editPhotoDescription"
                                rows={5}
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Current Photograph</label>
                            <div
                                id="editImagePreview"
                                className="preview-container"
                            >
                                {image && (
                                    <img
                                        src={image}
                                        alt={title}
                                        className="image-preview"
                                    />
                                )}
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="submit-btn"
                            disabled={saving}
                        >
                            {saving ? "Saving..." : "Save Changes"}
                        </button>

                        {message.text && (
                            <p
                                id="editMessage"
                                className={`form-message ${
                                    message.isError ? "error" : "success"
                                }`}
                            >
                                {message.text}
                            </p>
                        )}
                    </form>
                )}
            </div>
        </main>
    );
}

export default EditEntryPage;
