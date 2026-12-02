import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_BASE_URL || "http://localhost:3000",
    withCredentials: true,
});

/** Extracts a user-friendly error message from an Axios or unknown error. */
export const getApiErrorMessage = (error: unknown, fallback = "Something went wrong"): string => {
    if (axios.isAxiosError(error)) {
        const message = (error.response?.data as { message?: string } | undefined)?.message;
        if (message) return message;
    }
    if (error instanceof Error && error.message) {
        return error.message;
    }
    return fallback;
};

/** Downloads an image URL to the user's device, falling back to a new tab if cross-origin fetch fails. */
export const downloadImage = async (imageUrl: string, filename = "thumbnail"): Promise<void> => {
    try {
        const response = await fetch(imageUrl);
        if (!response.ok) throw new Error("Download failed");
        const blob = await response.blob();
        const objectUrl = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = objectUrl;
        link.download = `${filename.replace(/[^a-z0-9-_]+/gi, "_").toLowerCase() || "thumbnail"}.png`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(objectUrl);
    } catch {
        window.open(imageUrl, "_blank");
    }
};

export default api;
