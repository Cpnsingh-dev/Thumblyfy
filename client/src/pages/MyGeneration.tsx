import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowUpRightIcon, DownloadIcon, TrashIcon } from "lucide-react";
import toast from "react-hot-toast";
import SoftBackdrop from "../components/SoftBackdrop";
import { type IThumbnail } from "../assets/assets";
import api, { downloadImage, getApiErrorMessage } from "../configs/api";
import { useAuth } from "../context/AuthContext";

const MyGeneration = () => {
    const navigate = useNavigate();
    const { isLoggedIn, authLoading } = useAuth();

    const aspectRatioClassMap: Record<string, string> = {
        "16:9": "aspect-video",
        "1:1": "aspect-square",
        "9:16": "aspect-[9/16]",
    };

    const [thumbnails, setThumbnails] = useState<IThumbnail[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (authLoading) return;
        if (!isLoggedIn) {
            setThumbnails([]);
            setLoading(false);
            return;
        }

        let cancelled = false;
        const fetchThumbnails = async () => {
            try {
                setLoading(true);
                const { data } = await api.get<{ thumbnails: IThumbnail[] }>("/api/thumbnail");
                if (!cancelled) {
                    setThumbnails(data.thumbnails || []);
                }
            } catch (error) {
                if (!cancelled) {
                    toast.error(getApiErrorMessage(error, "Failed to load thumbnails"));
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        };

        void fetchThumbnails();
        return () => {
            cancelled = true;
        };
    }, [authLoading, isLoggedIn]);

    const handleDownload = (image_url: string, title: string) => {
        void downloadImage(image_url, title);
    };

    const handleDelete = async (id: string) => {
        try {
            const { data } = await api.delete<{ message: string }>(`/api/thumbnail/${id}`);
            setThumbnails((prev) => prev.filter((item) => item._id !== id));
            toast.success(data.message || "Thumbnail deleted");
        } catch (error) {
            toast.error(getApiErrorMessage(error, "Failed to delete thumbnail"));
        }
    };

    return (
        <>
            <SoftBackdrop />
            <div className="pt-28 pb-16 min-h-screen max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* HEADER */}
                <div className="mb-8 space-y-1">
                    <h1 className="text-2xl sm:text-3xl font-semibold text-white tracking-tight">My Generations</h1>
                    <p className="text-sm text-zinc-400">View and manage all your AI-generated thumbnails</p>
                </div>

                {/* LOADING */}
                {(loading || authLoading) && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {Array.from({ length: 6 }).map((_, i) => (
                            <div key={i} className="rounded-2xl bg-white/10 border border-white/15 animate-pulse h-[260px]" />
                        ))}
                    </div>
                )}

                {/* Logged-out State */}
                {!loading && !authLoading && !isLoggedIn && (
                    <div className="text-center py-24 rounded-3xl bg-white/[0.04] backdrop-blur-xl border border-white/15 ring-1 ring-white/5 space-y-4">
                        <h3 className="text-lg font-semibold text-zinc-200">Sign in to view your thumbnails</h3>
                        <p className="text-sm text-zinc-400">Your generated thumbnails are saved to your account.</p>
                        <button
                            onClick={() => navigate("/login")}
                            className="px-6 py-2.5 rounded-full text-sm font-medium text-white bg-pink-600 hover:bg-pink-700 transition cursor-pointer"
                        >
                            Login
                        </button>
                    </div>
                )}

                {/* Empty State */}
                {!loading && !authLoading && isLoggedIn && thumbnails.length === 0 && (
                    <div className="text-center py-24 rounded-3xl bg-white/[0.04] backdrop-blur-xl border border-white/15 ring-1 ring-white/5 space-y-4">
                        <h3 className="text-lg font-semibold text-zinc-200">No Thumbnails yet</h3>
                        <p className="text-sm text-zinc-400">Generate your first thumbnail to see it here.</p>
                        <button
                            onClick={() => navigate("/generate")}
                            className="px-6 py-2.5 rounded-full text-sm font-medium text-white bg-linear-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 transition cursor-pointer"
                        >
                            Generate Thumbnail
                        </button>
                    </div>
                )}

                {/* GRID */}
                {!loading && !authLoading && isLoggedIn && thumbnails.length > 0 && (
                    <div className="columns-1 sm:columns-2 lg:columns-3 gap-6">
                        {thumbnails.map((thumb: IThumbnail) => {
                            const aspectClass = aspectRatioClassMap[thumb.aspect_ratio || "16:9"];

                            return (
                                <div
                                    key={thumb._id}
                                    onClick={() => navigate(`/generate/${thumb._id}`)}
                                    className="mb-6 break-inside-avoid group relative cursor-pointer rounded-2xl bg-white/[0.04] backdrop-blur-xl border border-white/15 ring-1 ring-white/5 hover:border-indigo-400/50 hover:ring-indigo-500/20 shadow-xl shadow-black/50 transition-all duration-200 overflow-hidden"
                                >
                                    {/* Image */}
                                    <div className={`relative overflow-hidden w-full rounded-t-2xl bg-black/50 ${aspectClass}`}>
                                        {thumb.image_url ? (
                                            <img src={thumb.image_url} alt={thumb.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-sm text-zinc-400">
                                                {thumb.isGenerating ? "Generating..." : "No Image"}
                                            </div>
                                        )}

                                        {thumb.isGenerating && (
                                            <div className="absolute inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center text-sm font-medium text-white">
                                                Generating...
                                            </div>
                                        )}
                                    </div>

                                    {/* Content */}
                                    <div className="p-4 space-y-2.5">
                                        <h3 className="text-sm font-semibold text-zinc-100 line-clamp-2 group-hover:text-white transition-colors">{thumb.title}</h3>
                                        <div className="flex flex-wrap gap-2 text-xs text-zinc-300">
                                            <span className="px-2.5 py-0.5 rounded-full bg-white/[0.06] border border-white/10">{thumb.style}</span>
                                            {thumb.color_scheme && (
                                                <span className="px-2.5 py-0.5 rounded-full bg-white/[0.06] border border-white/10 capitalize">{thumb.color_scheme}</span>
                                            )}
                                            <span className="px-2.5 py-0.5 rounded-full bg-white/[0.06] border border-white/10">{thumb.aspect_ratio}</span>
                                        </div>
                                        {thumb.createdAt && (
                                            <p className="text-xs text-zinc-500 pt-0.5">{new Date(thumb.createdAt).toDateString()}</p>
                                        )}
                                    </div>

                                    <div onClick={(e) => e.stopPropagation()} className="absolute bottom-3 right-3 max-sm:flex sm:hidden group-hover:flex gap-1.5">
                                        <TrashIcon
                                            onClick={() => void handleDelete(thumb._id)}
                                            className="size-7 bg-black/60 backdrop-blur-md border border-white/10 p-1.5 rounded-lg text-zinc-200 hover:bg-red-500/90 hover:text-white transition-all cursor-pointer"
                                        />
                                        {thumb.image_url && (
                                            <>
                                                <DownloadIcon
                                                    onClick={() => handleDownload(thumb.image_url!, thumb.title)}
                                                    className="size-7 bg-black/60 backdrop-blur-md border border-white/10 p-1.5 rounded-lg text-zinc-200 hover:bg-indigo-600 hover:text-white transition-all cursor-pointer"
                                                />
                                                <Link
                                                    target="_blank"
                                                    to={`/preview?thumbnail_url=${encodeURIComponent(thumb.image_url)}&title=${encodeURIComponent(thumb.title)}`}
                                                >
                                                    <ArrowUpRightIcon className="size-7 bg-black/60 backdrop-blur-md border border-white/10 p-1.5 rounded-lg text-zinc-200 hover:bg-indigo-600 hover:text-white transition-all cursor-pointer" />
                                                </Link>
                                            </>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </>
    );
};

export default MyGeneration;
