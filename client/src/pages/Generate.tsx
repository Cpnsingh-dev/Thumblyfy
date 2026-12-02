import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { colorSchemes, type AspectRatio, type IThumbnail, type ThumbnailStyle } from "../assets/assets";
import SoftBackdrop from "../components/SoftBackdrop";
import AspectRatioSelector from "../components/AspectRatioSelector";
import StyleSelector from "../components/StyleSelector";
import ColorSchemeSelector from "../components/ColorSchemeSelector";
import PreviewPanle from "../components/PreviewPanle";
import api, { getApiErrorMessage } from "../configs/api";
import { useAuth } from "../context/AuthContext";

const Generate = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { isLoggedIn, authLoading } = useAuth();

    const [title, setTitle] = useState("");
    const [additionalDetails, setAdditionalDetails] = useState("");
    const [thumbnail, setThumbnail] = useState<IThumbnail | null>(null);
    const [loading, setLoading] = useState(false);
    const [aspectRatios, setAspectRatio] = useState<AspectRatio>("16:9");
    const [colorSchemeId, setColorSchemeId] = useState<string>(colorSchemes[0].id);
    const [style, setStyle] = useState<ThumbnailStyle>("Bold & Graphic");

    const [styleDropdownOpen, setStyleDropDownOpen] = useState(false);

    const handleGenerate = async () => {
        if (!isLoggedIn) {
            toast.error("Please login to generate thumbnails");
            navigate("/login");
            return;
        }

        if (!title.trim()) {
            toast.error("Please enter a title or topic");
            return;
        }

        try {
            setLoading(true);
            const { data } = await api.post<{ message: string; thumbnail: IThumbnail }>("/api/thumbnail/generate", {
                title: title.trim(),
                prompt: additionalDetails.trim(),
                style,
                aspect_ratio: aspectRatios,
                color_scheme: colorSchemeId,
            });
            setThumbnail(data.thumbnail);
            toast.success(data.message || "Thumbnail generated!");
        } catch (error) {
            toast.error(getApiErrorMessage(error, "Failed to generate thumbnail"));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!id) {
            setThumbnail(null);
            return;
        }
        if (authLoading) return;
        if (!isLoggedIn) {
            navigate("/login");
            return;
        }

        let cancelled = false;
        const fetchThumbnail = async () => {
            try {
                setLoading(true);
                const { data } = await api.get<{ thumbnail: IThumbnail }>(`/api/thumbnail/${id}`);
                if (cancelled) return;
                const item = data.thumbnail;
                setThumbnail(item);
                setTitle(item.title || "");
                setAdditionalDetails(item.user_prompt || "");
                if (item.style) setStyle(item.style);
                if (item.color_scheme) setColorSchemeId(item.color_scheme);
                if (item.aspect_ratio) setAspectRatio(item.aspect_ratio);
            } catch (error) {
                if (!cancelled) {
                    toast.error(getApiErrorMessage(error, "Failed to load thumbnail"));
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        };

        void fetchThumbnail();
        return () => {
            cancelled = true;
        };
    }, [id, authLoading, isLoggedIn, navigate]);

    return (
        <>
            <SoftBackdrop />
            <div className="pt-24 min-h-screen">
                <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-28 lg:pb-12">
                    <div className="grid lg:grid-cols-[400px_1fr] gap-8 items-start">
                        {/* left pannel */}
                        <div className="space-y-6">
                            <div className="p-6 rounded-3xl bg-white/[0.04] backdrop-blur-xl border border-white/15 ring-1 ring-white/5 shadow-2xl shadow-black/60 space-y-6">
                                <div className="space-y-1">
                                    <h2 className="text-xl font-semibold text-white tracking-tight">Create Your Thumbnail</h2>
                                    <p className="text-sm text-zinc-400">Describe your vision and let AI bring it to life</p>
                                </div>

                                <div className="space-y-5">
                                    {/* title input */}
                                    <div className="space-y-2">
                                        <label className="block text-sm font-medium text-zinc-200">Title or Topic</label>
                                        <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={100} placeholder="e.g., 10 Tips for better Sleep" className="w-full px-4 py-3 rounded-xl border border-white/12 bg-white/[0.05] hover:bg-white/[0.07] text-sm text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-indigo-400/70 focus:ring-2 focus:ring-indigo-500/30 focus:bg-white/[0.08] transition-all duration-200" />
                                        <div className="flex justify-end">
                                            <span className="text-xs text-zinc-400 tabular-nums">{title.length}/100</span>
                                        </div>
                                    </div>

                                    {/* AspectRatioSelector  */}
                                    <AspectRatioSelector value={aspectRatios} onChange={setAspectRatio} />

                                    {/* StyleSelector */}
                                    <StyleSelector value={style} onChange={setStyle} isOpen={styleDropdownOpen} setIsOpen={setStyleDropDownOpen} />

                                    {/* COlorSchemeSelector */}
                                    <ColorSchemeSelector value={colorSchemeId} onChange={setColorSchemeId} />

                                    {/* Additional details */}
                                    <div className="space-y-2">
                                        <label className="block text-sm font-medium text-zinc-200">
                                            Additional prompts <span className="text-zinc-400 text-xs font-normal">(optional)</span>
                                        </label>
                                        <textarea value={additionalDetails} onChange={(e) => setAdditionalDetails(e.target.value)} rows={3} placeholder="Add any specific elements, moods, or style prefrences..." className="w-full px-4 py-3 rounded-xl border border-white/12 bg-white/[0.05] hover:bg-white/[0.07] text-sm text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-indigo-400/70 focus:ring-2 focus:ring-indigo-500/30 focus:bg-white/[0.08] resize-none transition-all duration-200" />
                                    </div>
                                </div>

                                {!id && (
                                    <button
                                        onClick={handleGenerate}
                                        disabled={loading}
                                        className="w-full py-3.5 rounded-xl font-medium text-sm text-white bg-linear-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 active:scale-[0.99] shadow-lg shadow-indigo-600/30 hover:shadow-indigo-500/40 transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {loading ? "Generating..." : "Generate Thumbnail"}
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Right Panel */}
                        <div className="lg:sticky lg:top-28">
                            <div className="p-6 rounded-3xl bg-white/[0.04] backdrop-blur-xl border border-white/15 ring-1 ring-white/5 shadow-2xl shadow-black/60 space-y-4">
                                <h2 className="text-lg font-semibold text-white tracking-tight">Preview</h2>
                                <PreviewPanle thumbnail={thumbnail} isLoading={loading} aspectRatio={aspectRatios} />
                            </div>
                        </div>
                    </div>
                </main>
            </div>
        </>
    );
};

export default Generate;
