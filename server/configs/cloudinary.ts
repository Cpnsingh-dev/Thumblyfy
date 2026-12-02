import { v2 as cloudinary } from "cloudinary";

/**
 * Validates that CLOUDINARY_URL is configured and returns the configured v2 client.
 */
export const getCloudinary = () => {
    if (!process.env.CLOUDINARY_URL) {
        throw new Error("Missing CLOUDINARY_URL in server/.env");
    }

    const config = cloudinary.config(true);
    if (!config.cloud_name || !config.api_key || !config.api_secret) {
        throw new Error("Invalid CLOUDINARY_URL format in server/.env");
    }

    cloudinary.config({ secure: true });
    return cloudinary;
};
