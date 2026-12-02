import { Request, Response } from "express";
import type { UploadApiResponse } from "cloudinary";
import { getCloudinary } from "../configs/cloudinary.js";
import Thumbnail from "../models/Thumbnail.js";

const DEFAULT_CF_MODEL = "@cf/black-forest-labs/flux-2-klein-4b";
const CLOUDINARY_FOLDER = "thumblyfy/thumbnails";

const STYLE_PROMPTS: Record<string, string> = {
    "Bold & Graphic": "eye-catching YouTube thumbnail, bold typography, vibrant colors, expressive facial reaction, dramatic lighting, high contrast, click-worthy composition, professional style",
    "Tech/Futuristic": "futuristic YouTube thumbnail, sleek modern design, digital UI elements, glowing accents, holographic effects, cyber-tech aesthetic, sharp lighting, high-tech atmosphere",
    "Minimalist": "minimalist YouTube thumbnail, clean layout, simple shapes, limited color palette, plenty of negative space, modern flat design, clear focal point",
    "Photorealistic": "photorealistic YouTube thumbnail, ultra-realistic lighting, natural skin tones, candid moment, DSLR-style photography, lifestyle realism, shallow depth of field",
    "Illustrated": "illustrated YouTube thumbnail, custom digital illustration, stylized characters, bold outlines, vibrant colors, creative cartoon or vector art style",
};

const COLOR_SCHEME_PROMPTS: Record<string, string> = {
    vibrant: "vibrant and energetic colors, high saturation, bold contrasts, eye-catching palette",
    sunset: "warm sunset tones, orange pink and purple hues, soft gradients, cinematic glow",
    forest: "natural green tones, earthy colors, calm and organic palette, fresh atmosphere",
    neon: "neon glow effects, electric blues and pinks, cyberpunk lighting, high contrast glow",
    purple: "purple-dominant color palette, magenta and violet tones, modern and stylish mood",
    monochrome: "black and white color scheme, high contrast, dramatic lighting, timeless aesthetic",
    ocean: "cool blue and teal tones, aquatic color palette, fresh and clean atmosphere",
    pastel: "soft pastel colors, low saturation, gentle tones, calm and friendly aesthetic",
};

const ASPECT_RATIO_DIMENSIONS: Record<string, { width: number; height: number }> = {
    "16:9": { width: 1344, height: 768 },
    "1:1": { width: 1024, height: 1024 },
    "9:16": { width: 768, height: 1344 },
};

/** Builds a cohesive image-generation prompt from thumbnail parameters. */
const buildThumbnailPrompt = (params: {
    title: string;
    style: string;
    color_scheme?: string;
    user_prompt?: string;
    text_overlay?: boolean;
}): string => {
    const parts = [
        `Create a high-click-through-rate thumbnail for "${params.title}".`,
        STYLE_PROMPTS[params.style] ?? STYLE_PROMPTS["Bold & Graphic"],
        params.color_scheme ? COLOR_SCHEME_PROMPTS[params.color_scheme] : undefined,
        params.text_overlay ? `Include bold, readable focal text related to "${params.title}".` : "No cluttered text.",
        params.user_prompt?.trim() ? `Additional details: ${params.user_prompt.trim()}` : undefined,
        "Sharp focus, studio quality, visually striking composition.",
    ].filter(Boolean);

    return parts.join(" ").slice(0, 2000);
};

/** Calls Cloudflare Workers AI REST API and returns the generated image buffer. */
const generateWithCloudflareAI = async (
    prompt: string,
    aspectRatio: string
): Promise<Buffer> => {
    const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
    const apiToken = process.env.CLOUDFLARE_API_TOKEN;
    const model = process.env.CLOUDFLARE_AI_MODEL || DEFAULT_CF_MODEL;

    if (!accountId || !apiToken) {
        throw new Error("Missing CLOUDFLARE_ACCOUNT_ID or CLOUDFLARE_API_TOKEN in server/.env");
    }

    const isFlux2Model = model.includes("flux-2");
    const isFlux1Model = model.includes("flux-1");
    const dimensions = ASPECT_RATIO_DIMENSIONS[aspectRatio] ?? ASPECT_RATIO_DIMENSIONS["16:9"];

    let headers: Record<string, string> = {
        Authorization: `Bearer ${apiToken}`,
    };
    let body: FormData | string;

    if (isFlux2Model) {
        const form = new FormData();
        form.append("prompt", prompt);
        form.append("width", String(dimensions.width));
        form.append("height", String(dimensions.height));
        body = form;
    } else {
        headers["Content-Type"] = "application/json";
        body = JSON.stringify(
            isFlux1Model
                ? { prompt, steps: 4 }
                : {
                      prompt,
                      width: dimensions.width,
                      height: dimensions.height,
                  }
        );
    }

    const response = await fetch(
        `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/${model}`,
        {
            method: "POST",
            headers,
            body,
        }
    );

    const contentType = response.headers.get("content-type") || "";
    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Cloudflare AI error (${response.status}): ${errorText}`);
    }

    if (contentType.includes("application/json")) {
        const json = (await response.json()) as {
            result?: { image?: string };
            errors?: Array<{ message?: string }>;
        };
        const base64Image = json.result?.image;
        if (!base64Image) {
            const msg = json.errors?.[0]?.message || "Cloudflare AI returned no image data";
            throw new Error(msg);
        }
        return Buffer.from(base64Image, "base64");
    }

    const arrayBuffer = await response.arrayBuffer();
    return Buffer.from(arrayBuffer);
};

/** Streams an in-memory image buffer directly to Cloudinary and returns the upload result. */
const uploadBufferToCloudinary = (buffer: Buffer, publicId: string): Promise<UploadApiResponse> => {
    const cloudinary = getCloudinary();

    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            {
                folder: CLOUDINARY_FOLDER,
                public_id: publicId,
                resource_type: "image",
                overwrite: true,
            },
            (error, result) => {
                if (error || !result) {
                    return reject(error ?? new Error("Cloudinary upload returned an empty result"));
                }
                resolve(result);
            }
        );

        stream.end(buffer);
    });
};

export const generateThumbnail = async (req: Request, res: Response) => {
    let createdThumbnailId: string | null = null;

    try {
        const { userId } = req.session;
        const {
            title,
            prompt: user_prompt,
            style = "Bold & Graphic",
            aspect_ratio = "16:9",
            color_scheme,
            text_overlay,
        } = req.body;

        if (!title || typeof title !== "string" || !title.trim()) {
            return res.status(400).json({ message: "Title is required" });
        }

        // Validate Cloudinary config before spending AI generation quota.
        getCloudinary();

        const promptUsed = buildThumbnailPrompt({
            title: title.trim(),
            style,
            color_scheme,
            user_prompt,
            text_overlay,
        });

        const thumbnail = await Thumbnail.create({
            userId,
            title: title.trim(),
            prompt_used: promptUsed,
            user_prompt,
            style,
            aspect_ratio,
            color_scheme,
            text_overlay,
            isGenerating: true,
        });
        createdThumbnailId = String(thumbnail._id);

        const imageBuffer = await generateWithCloudflareAI(promptUsed, aspect_ratio);
        const uploadResult = await uploadBufferToCloudinary(imageBuffer, createdThumbnailId);

        thumbnail.image_url = uploadResult.secure_url;
        thumbnail.isGenerating = false;
        await thumbnail.save();

        return res.status(201).json({
            message: "Thumbnail generated successfully",
            thumbnail,
        });
    } catch (error: unknown) {
        if (createdThumbnailId) {
            await Thumbnail.findByIdAndDelete(createdThumbnailId).catch(() => undefined);
        }
        console.error("generateThumbnail error:", error);
        const message = error instanceof Error ? error.message : "Failed to generate thumbnail";
        return res.status(500).json({ message });
    }
};

export const getUserThumbnails = async (req: Request, res: Response) => {
    try {
        const { userId } = req.session;
        const thumbnails = await Thumbnail.find({ userId }).sort({ createdAt: -1 });
        return res.json({ thumbnails });
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : "Failed to fetch thumbnails";
        return res.status(500).json({ message });
    }
};

export const getThumbnailById = async (req: Request, res: Response) => {
    try {
        const { userId } = req.session;
        const { id } = req.params;
        const thumbnail = await Thumbnail.findOne({ _id: id, userId });

        if (!thumbnail) {
            return res.status(404).json({ message: "Thumbnail not found" });
        }

        return res.json({ thumbnail });
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : "Failed to fetch thumbnail";
        return res.status(500).json({ message });
    }
};

export const deleteThumbnail = async (req: Request, res: Response) => {
    try {
        const { userId } = req.session;
        const { id } = req.params;
        const thumbnail = await Thumbnail.findOneAndDelete({ _id: id, userId });

        if (!thumbnail) {
            return res.status(404).json({ message: "Thumbnail not found" });
        }

        if (thumbnail.image_url?.includes("res.cloudinary.com")) {
            const cloudinary = getCloudinary();
            await cloudinary.uploader
                .destroy(`${CLOUDINARY_FOLDER}/${thumbnail._id}`, { resource_type: "image" })
                .catch(() => undefined);
        }

        return res.json({ message: "Thumbnail deleted successfully" });
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : "Failed to delete thumbnail";
        return res.status(500).json({ message });
    }
};
