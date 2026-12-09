import { useEffect, useRef, useState } from "react";
import { ExploreAPI } from "../api";
import { compressImage } from "../utils/imageHelper";
import "../styles/explore.css";

const FALLBACK_EXPLORE_IMAGE =
    "https://images.unsplash.com/photo-1452421822248-d4c2b47f0c81?auto=format&fit=crop&w=800&q=80";

const CATEGORIES = [
    { value: "all", label: "✨ All Frames" },
    { value: "Nature", label: "🌲 Nature" },
    { value: "Wildlife", label: "🦁 Wildlife" },
    { value: "Architecture", label: "🏛️ Architecture" },
    { value: "Street", label: "🚶 Street & Urban" },
    { value: "Portraits", label: "👤 Portraits" },
    { value: "Travel", label: "✈️ Travel" },
    { value: "Night", label: "🌌 Night & Astro" },
    { value: "Minimalist", label: "⚪ Minimalist" }
];

function ExplorePage() {
    const [photos, setPhotos] = useState([]);
    const [category, setCategory] = useState("all");
    const [search, setSearch] = useState("");
    const [sortBy, setSortBy] = useState("newest");
    const [loading, setLoading] = useState(true);

    // Post Modal state
    const [showPostModal, setShowPostModal] = useState(false);
    const [postTitle, setPostTitle] = useState("");
    const [postAuthor, setPostAuthor] = useState("");
    const [postCategory, setPostCategory] = useState("Nature");
    const [postTags, setPostTags] = useState("");
    const [postImageUrl, setPostImageUrl] = useState("");
    const [uploadedPreview, setUploadedPreview] = useState("");
    const [postDescription, setPostDescription] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const fileInputRef = useRef(null);

    // Lightbox state
    const [selectedPhoto, setSelectedPhoto] = useState(null);

    async function loadPhotos() {
        setLoading(true);
        const cat = category === "all" ? "" : category;
        const res = await ExploreAPI.getAll(cat, search.trim());
        if (res.ok && res.data.photos) {
            setPhotos(res.data.photos);
        }
        setLoading(false);
    }

    useEffect(() => {
        loadPhotos();
    }, [category]);

    function handleSearchSubmit(e) {
        e.preventDefault();
        loadPhotos();
    }

    async function handleLike(e, id) {
        if (e) e.stopPropagation();
        const res = await ExploreAPI.like(id);
        if (res.ok) {
            setPhotos((prev) =>
                prev.map((p) => (p._id === id ? { ...p, likes: res.data.likes } : p))
            );
            if (selectedPhoto && selectedPhoto._id === id) {
                setSelectedPhoto((prev) => ({ ...prev, likes: res.data.likes }));
            }
        }
    }

    function handleDownload(e, imageUrl, title) {
        if (e) e.stopPropagation();
        fetch(imageUrl)
            .then((res) => res.blob())
            .then((blob) => {
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = (title || "photo") + ".jpg";
                a.click();
                window.URL.revokeObjectURL(url);
            })
            .catch(() => {
                window.open(imageUrl, "_blank");
            });
    }

    async function handleFileSelect(e) {
        const file = e.target.files[0];
        if (!file) return;
        try {
            const compressed = await compressImage(file, 1000, 0.75);
            setUploadedPreview(compressed);
        } catch {
            alert("Could not read image file.");
        }
    }

    function handleRemovePreview() {
        setUploadedPreview("");
        if (fileInputRef.current) fileInputRef.current.value = "";
    }

    async function handlePostSubmit(e) {
        e.preventDefault();
        const finalImage = uploadedPreview || postImageUrl.trim();
        if (!finalImage) {
            alert("Please upload a file or paste an image URL.");
            return;
        }
        setSubmitting(true);
        const res = await ExploreAPI.create({
            title: postTitle.trim(),
            author: postAuthor.trim(),
            category: postCategory,
            imageUrl: finalImage,
            description: postDescription.trim() || "Shared with the community.",
            tags: postTags
                .split(",")
                .map((t) => t.trim())
                .filter(Boolean)
        });
        setSubmitting(false);

        if (res.ok && res.data.photo) {
            setPhotos((prev) => [res.data.photo, ...prev]);
            setShowPostModal(false);
            setPostTitle("");
            setPostAuthor("");
            setPostTags("");
            setPostImageUrl("");
            setUploadedPreview("");
            setPostDescription("");
            if (fileInputRef.current) fileInputRef.current.value = "";
        } else {
            alert(res.data?.message || "Failed to share photo.");
        }
    }

    const filteredBySearch = search.trim()
        ? photos.filter((p) => {
              const q = search.trim().toLowerCase();
              return (
                  (p.title || "").toLowerCase().includes(q) ||
                  (p.author || "").toLowerCase().includes(q) ||
                  (p.description || "").toLowerCase().includes(q)
              );
          })
        : photos;

    const sortedPhotos = [...filteredBySearch].sort((a, b) => {
        if (sortBy === "popular") return (b.likes || 0) - (a.likes || 0);
        if (sortBy === "oldest") return new Date(a.createdAt) - new Date(b.createdAt);
        return new Date(b.createdAt) - new Date(a.createdAt);
    });

    return (
        <main className="explore-page">
            {/* HERO SECTION */}
            <section className="explore-hero">
                <div className="explore-hero-inner">
                    <div className="explore-badge">✨ Community Showcase</div>
                    <h1 className="explore-title">
                        Explore &amp; Discover <span>Inspiration</span>
                    </h1>
                    <p className="explore-subtitle">
                        A vibrant space to share your creative photography, discover
                        stunning visual stories, like your favorites, and download
                        high-resolution frames — no contest entry required.
                    </p>
                </div>
            </section>

            {/* CONTROLS: SEARCH, FILTERS & POST PHOTO */}
            <section className="explore-controls-wrapper">
                <div className="explore-top-bar">
                    <form className="explore-search-box" onSubmit={handleSearchSubmit}>
                        <span className="explore-search-icon">🔍</span>
                        <input
                            type="text"
                            id="exploreSearchInput"
                            placeholder="Search by title, creator, or tags..."
                            autoComplete="off"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </form>

                    <div className="explore-actions">
                        <div className="sort-select-wrapper">
                            <select
                                id="exploreSortSelect"
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value)}
                                aria-label="Sort Photos"
                            >
                                <option value="newest">⚡ Newest First</option>
                                <option value="popular">❤️ Most Liked</option>
                                <option value="oldest">⏳ Oldest First</option>
                            </select>
                        </div>

                        <button
                            type="button"
                            className="btn-post-photo"
                            id="btnOpenPostModal"
                            onClick={() => setShowPostModal(true)}
                        >
                            <span>📷</span> Share a Photo
                        </button>
                    </div>
                </div>

                {/* Category Pills */}
                <div className="explore-categories" id="categoryPills">
                    {CATEGORIES.map((cat) => (
                        <button
                            key={cat.value}
                            type="button"
                            className={`category-pill ${
                                category === cat.value ? "active" : ""
                            }`}
                            onClick={() => setCategory(cat.value)}
                        >
                            {cat.label}
                        </button>
                    ))}
                </div>
            </section>

            {/* PINTEREST-STYLE MASONRY GALLERY */}
            <section className="gallery-section">
                {loading ? (
                    <p style={{ textAlign: "center", padding: "40px" }}>
                        Loading gallery...
                    </p>
                ) : sortedPhotos.length === 0 ? (
                    <div className="gallery-empty" id="galleryEmptyState">
                        <h3>No photos found</h3>
                        <p>
                            Try searching for a different keyword or be the first to
                            share a photo in this category!
                        </p>
                        <button
                            type="button"
                            className="btn-post-photo"
                            id="btnEmptyPost"
                            onClick={() => setShowPostModal(true)}
                        >
                            <span>📷</span> Share a Photo Now
                        </button>
                    </div>
                ) : (
                    <div className="masonry-grid" id="exploreGallery">
                        {sortedPhotos.map((photo) => (
                            <div
                                key={photo._id}
                                className="pin-card"
                                onClick={() => setSelectedPhoto(photo)}
                            >
                                <div className="pin-image-wrapper">
                                    <img
                                        src={photo.imageUrl}
                                        alt={photo.title}
                                        onError={(e) => {
                                            e.currentTarget.onerror = null;
                                            e.currentTarget.src = FALLBACK_EXPLORE_IMAGE;
                                        }}
                                    />

                                    <div className="pin-overlay">
                                        <div className="pin-top-actions">
                                            <span className="pin-category-tag">
                                                {photo.category}
                                            </span>
                                            <div className="pin-btn-group">
                                                <button
                                                    type="button"
                                                    className="pin-btn btn-like"
                                                    onClick={(e) => handleLike(e, photo._id)}
                                                    title="Like"
                                                >
                                                    ❤️
                                                </button>
                                                <button
                                                    type="button"
                                                    className="pin-btn btn-download"
                                                    onClick={(e) =>
                                                        handleDownload(
                                                            e,
                                                            photo.imageUrl,
                                                            photo.title
                                                        )
                                                    }
                                                    title="Download"
                                                >
                                                    ⬇️
                                                </button>
                                            </div>
                                        </div>

                                        <div className="pin-bottom-info">
                                            <h3 className="pin-title">{photo.title}</h3>
                                            <div className="pin-author">
                                                By {photo.author}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="pin-card-meta">
                                    <div>
                                        <div className="pin-meta-title">{photo.title}</div>
                                        <div className="pin-meta-author">
                                            By {photo.author}
                                        </div>
                                    </div>
                                    <div className="pin-meta-stats">
                                        ❤️ {photo.likes || 0}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            {/* POST / SHARE PHOTO MODAL */}
            {showPostModal && (
                <div
                    className="modal-overlay active"
                    id="postPhotoModal"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="postModalTitle"
                    onClick={() => setShowPostModal(false)}
                >
                    <div
                        className="post-modal-container"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="modal-header">
                            <h2 id="postModalTitle">Share a Photo with Community</h2>
                            <button
                                type="button"
                                className="btn-close-modal"
                                id="btnClosePostModal"
                                aria-label="Close modal"
                                onClick={() => setShowPostModal(false)}
                            >
                                &times;
                            </button>
                        </div>

                        <form
                            id="postPhotoForm"
                            className="modal-body"
                            onSubmit={handlePostSubmit}
                        >
                            {!uploadedPreview ? (
                                <div
                                    className="upload-dropzone"
                                    id="uploadDropzone"
                                    onClick={() => fileInputRef.current?.click()}
                                >
                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        id="fileUploadInput"
                                        accept="image/*"
                                        style={{ display: "none" }}
                                        onChange={handleFileSelect}
                                    />
                                    <div className="dropzone-icon">📁</div>
                                    <div className="dropzone-text">
                                        Click to choose image or drag &amp; drop
                                    </div>
                                    <div className="dropzone-subtext">
                                        Supports JPG, PNG, WEBP up to 10MB
                                    </div>
                                </div>
                            ) : (
                                <div
                                    className="image-preview-wrapper"
                                    id="imagePreviewWrapper"
                                    style={{ display: "block" }}
                                >
                                    <img
                                        id="imagePreview"
                                        src={uploadedPreview}
                                        alt="Selected Preview"
                                    />
                                    <button
                                        type="button"
                                        className="btn-remove-preview"
                                        id="btnRemovePreview"
                                        title="Remove image"
                                        onClick={handleRemovePreview}
                                    >
                                        &times;
                                    </button>
                                </div>
                            )}

                            <div className="form-group">
                                <label htmlFor="postImageUrl">Or Paste Image URL</label>
                                <input
                                    type="url"
                                    id="postImageUrl"
                                    placeholder="https://images.unsplash.com/..."
                                    value={postImageUrl}
                                    onChange={(e) => setPostImageUrl(e.target.value)}
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="postTitle">Photo Title *</label>
                                <input
                                    type="text"
                                    id="postTitle"
                                    placeholder="e.g. Golden Mist Over Misty Valley"
                                    required
                                    maxLength={80}
                                    value={postTitle}
                                    onChange={(e) => setPostTitle(e.target.value)}
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="postAuthor">Photographer Name *</label>
                                <input
                                    type="text"
                                    id="postAuthor"
                                    placeholder="Your name or handle"
                                    required
                                    maxLength={50}
                                    value={postAuthor}
                                    onChange={(e) => setPostAuthor(e.target.value)}
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="postCategory">Category</label>
                                <select
                                    id="postCategory"
                                    value={postCategory}
                                    onChange={(e) => setPostCategory(e.target.value)}
                                >
                                    {CATEGORIES.filter((c) => c.value !== "all").map((c) => (
                                        <option key={c.value} value={c.value}>
                                            {c.label}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-group">
                                <label htmlFor="postTags">
                                    Tags (separated by commas)
                                </label>
                                <input
                                    type="text"
                                    id="postTags"
                                    placeholder="e.g. mountains, sunset, fujifilm, 4k"
                                    value={postTags}
                                    onChange={(e) => setPostTags(e.target.value)}
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="postDescription">Story / Caption</label>
                                <textarea
                                    id="postDescription"
                                    placeholder="Share a few words about the moment, camera settings, or location..."
                                    value={postDescription}
                                    onChange={(e) => setPostDescription(e.target.value)}
                                />
                            </div>

                            <button
                                type="submit"
                                className="btn-submit-post"
                                id="btnSubmitPost"
                                disabled={submitting}
                            >
                                {submitting ? "Posting..." : "🚀 Post to Explore"}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* LIGHTBOX / PHOTO DETAIL MODAL */}
            {selectedPhoto && (
                <div
                    className="modal-overlay active"
                    id="lightboxModal"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="lightboxTitle"
                    onClick={() => setSelectedPhoto(null)}
                >
                    <div
                        className="lightbox-container"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="lightbox-photo-side">
                            <img
                                id="lightboxImg"
                                src={selectedPhoto.imageUrl}
                                alt={selectedPhoto.title}
                            />
                        </div>

                        <div className="lightbox-info-side">
                            <div className="lightbox-header">
                                <div className="lightbox-author-block">
                                    <div
                                        className="lightbox-author-avatar"
                                        id="lightboxAvatar"
                                    >
                                        {(selectedPhoto.author || "P")
                                            .charAt(0)
                                            .toUpperCase()}
                                    </div>
                                    <div>
                                        <div
                                            className="lightbox-author-name"
                                            id="lightboxAuthor"
                                        >
                                            By {selectedPhoto.author}
                                        </div>
                                        <div
                                            className="lightbox-post-date"
                                            id="lightboxDate"
                                        >
                                            {selectedPhoto.category}
                                        </div>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    className="btn-close-modal"
                                    id="btnCloseLightbox"
                                    aria-label="Close details"
                                    onClick={() => setSelectedPhoto(null)}
                                >
                                    &times;
                                </button>
                            </div>

                            <div className="lightbox-content">
                                <h2 className="lightbox-title" id="lightboxTitle">
                                    {selectedPhoto.title}
                                </h2>
                                <p
                                    className="lightbox-description"
                                    id="lightboxDescription"
                                >
                                    {selectedPhoto.description || ""}
                                </p>

                                {Array.isArray(selectedPhoto.tags) &&
                                    selectedPhoto.tags.length > 0 && (
                                        <div className="lightbox-tags" id="lightboxTags">
                                            {selectedPhoto.tags.map((tag, idx) => (
                                                <span key={idx} className="lightbox-tag">
                                                    #{tag}
                                                </span>
                                            ))}
                                        </div>
                                    )}
                            </div>

                            <div className="lightbox-actions-bar">
                                <button
                                    type="button"
                                    className="btn-lightbox-action btn-lightbox-like"
                                    id="lightboxLikeBtn"
                                    onClick={(e) => handleLike(e, selectedPhoto._id)}
                                >
                                    <span className="like-icon">🤍</span>
                                    <span id="lightboxLikeCount">
                                        {selectedPhoto.likes || 0}
                                    </span>{" "}
                                    Likes
                                </button>

                                <button
                                    type="button"
                                    className="btn-lightbox-action btn-lightbox-download"
                                    id="lightboxDownloadBtn"
                                    onClick={(e) =>
                                        handleDownload(
                                            e,
                                            selectedPhoto.imageUrl,
                                            selectedPhoto.title
                                        )
                                    }
                                >
                                    <span>⬇️</span> Download Photo
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </main>
    );
}

export default ExplorePage;
