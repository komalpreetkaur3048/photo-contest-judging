// Simple API helper using fetch() and localStorage JWT token

const DEFAULT_BACKEND_URL = "https://photo-contest-backend-5zxl.onrender.com/api";

function normalizeApiBaseUrl(rawUrl) {
    const trimmed = (rawUrl || DEFAULT_BACKEND_URL).trim().replace(/\/+$/, "");
    if (!trimmed) return DEFAULT_BACKEND_URL;
    return trimmed.endsWith("/api") ? trimmed : `${trimmed}/api`;
}

const API_BASE_URL = normalizeApiBaseUrl(import.meta.env.VITE_API_BASE_URL);

async function apiRequest(endpoint, options = {}) {
    const token = localStorage.getItem("token");

    const headers = {
        "Content-Type": "application/json",
        ...(options.headers || {})
    };

    if (token) {
        headers["Authorization"] = `Bearer ${token}`;
    }

    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            ...options,
            headers
        });

        const rawText = await response.text();
        let data = {};

        if (rawText) {
            try {
                data = JSON.parse(rawText);
            } catch {
                data = {
                    message:
                        rawText.trim().slice(0, 200) ||
                        `Server returned non-JSON response (${response.status}).`
                };
            }
        }

        if (!response.ok && !data.message) {
            data.message = `Request failed with status ${response.status}${
                response.statusText ? ` (${response.statusText})` : ""
            }.`;
        }

        return { ok: response.ok, status: response.status, data };
    } catch (error) {
        console.error(`API Error on ${endpoint}:`, error);
        return {
            ok: false,
            status: 0,
            data: { message: "Could not connect to backend server." }
        };
    }
}

export const AuthAPI = {
    register: (userData) =>
        apiRequest("/auth/register", {
            method: "POST",
            body: JSON.stringify(userData)
        }),

    login: (email, password) =>
        apiRequest("/auth/login", {
            method: "POST",
            body: JSON.stringify({ email, password })
        }),

    getMe: () => apiRequest("/auth/me", { method: "GET" }),

    logout: () => {
        localStorage.removeItem("token");
        localStorage.removeItem("currentUser");
    }
};

export const ContestsAPI = {
    getAll: (status = "") => {
        const query = status && status !== "all" ? `?status=${encodeURIComponent(status)}` : "";
        return apiRequest(`/contests${query}`, { method: "GET" });
    },

    getById: (id) => apiRequest(`/contests/${id}`, { method: "GET" })
};

export const EntriesAPI = {
    create: (entryData) =>
        apiRequest("/entries", {
            method: "POST",
            body: JSON.stringify(entryData)
        }),

    getAll: (contestId = "") => {
        const query = contestId ? `?contestId=${encodeURIComponent(contestId)}` : "";
        return apiRequest(`/entries${query}`, { method: "GET" });
    },

    getMyEntries: () => apiRequest("/entries/my", { method: "GET" }),

    getById: (id) => apiRequest(`/entries/${id}`, { method: "GET" }),

    update: (id, data) =>
        apiRequest(`/entries/${id}`, {
            method: "PUT",
            body: JSON.stringify(data)
        }),

    delete: (id) =>
        apiRequest(`/entries/${id}`, {
            method: "DELETE"
        })
};

export const ScoresAPI = {
    submit: (scoreData) =>
        apiRequest("/scores", {
            method: "POST",
            body: JSON.stringify(scoreData)
        }),

    getByEntry: (entryId) => apiRequest(`/scores/entry/${entryId}`, { method: "GET" }),

    getAll: () => apiRequest("/scores", { method: "GET" })
};

export const ExploreAPI = {
    getAll: (category = "", search = "") => {
        const params = new URLSearchParams();
        if (category && category !== "All") params.append("category", category);
        if (search) params.append("search", search);
        const query = params.toString() ? `?${params.toString()}` : "";
        return apiRequest(`/explore${query}`, { method: "GET" });
    },

    create: (photoData) =>
        apiRequest("/explore", {
            method: "POST",
            body: JSON.stringify(photoData)
        }),

    like: (id) =>
        apiRequest(`/explore/${id}/like`, {
            method: "PUT"
        })
};

export const LeaderboardAPI = {
    get: (contestId = "") => {
        const query =
            contestId && contestId !== "all"
                ? `?contestId=${encodeURIComponent(contestId)}`
                : "";
        return apiRequest(`/leaderboard${query}`, { method: "GET" });
    },

    getResult: (entryId) =>
        apiRequest(`/leaderboard/result/${entryId}`, { method: "GET" })
};
