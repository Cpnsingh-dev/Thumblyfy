import express from "express";
import protect from "../middlewares/auth.js";
import {
    deleteThumbnail,
    generateThumbnail,
    getThumbnailById,
    getUserThumbnails,
} from "../controllers/ThumbnailController.js";

const ThumbnailRouter = express.Router();

ThumbnailRouter.post("/generate", protect, generateThumbnail);
ThumbnailRouter.get("/", protect, getUserThumbnails);
ThumbnailRouter.get("/:id", protect, getThumbnailById);
ThumbnailRouter.delete("/:id", protect, deleteThumbnail);

export default ThumbnailRouter;
