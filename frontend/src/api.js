const BASE_URL = import.meta.env.VITE_API_URL || "";

export const apiRequest = async (
    path,
    { method = "GET", body, token, onAuthFailure } = {}
) => {
    const headers = { "Content-Type": "application/json" };
    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    let res;
    try {
        res = await fetch(BASE_URL + path, {
            method,
            headers,
            body: body !== undefined ? JSON.stringify(body) : undefined,
        });
    } catch {
        throw new Error("Unable to reach server. Please try again.");
    }

    if ((res.status === 401 || res.status === 403) && onAuthFailure) {
        onAuthFailure();
        throw new Error("Session expired");
    }

    const raw = await res.text();
    let data = {};
    if (raw) {
        try {
            data = JSON.parse(raw);
        } catch {
            data = { message: raw };
        }
    }

    if (!res.ok) {
        const error = new Error(
            data.message || "Request failed. Please try again."
        );
        error.status = res.status;
        throw error;
    }

    return data;
};
