import { DownloadIcon, ImageIcon, Loader2Icon } from "lucide-react";
import type { AspectRatio, IThumbnail } from "../assets/assets"
import { downloadImage } from "../configs/api";


const PreviewPanle = ({ thumbnail, isLoading, aspectRatio }: { thumbnail: IThumbnail | null, isLoading: boolean, aspectRatio: AspectRatio }) => {

    const aspectClasses = {
        "16:9": "aspect-video",
        "1:1": "aspect-square",
        "9:16": "aspect-[9/16]",
    } as Record<AspectRatio, string>;

    const onDownload = () => {
        if (!thumbnail?.image_url) return;
        void downloadImage(thumbnail.image_url, thumbnail.title);
    }

    return (
        <div className="relative mx-auto w-full max-w-2xl">
            <div className={`relative overflow-hidden rounded-2xl bg-black/30 ${aspectClasses[aspectRatio]}`}>
                {isLoading && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-black/30 backdrop-blur-sm">
                        <Loader2Icon className="size-8 animate-spin text-indigo-400" />
                        <div className="text-center space-y-1">
                            <p className="text-sm font-medium text-zinc-200">AI is generating your thumbnail</p>
                            <p className="text-xs text-zinc-400">This may takes 10 to 20 seconds</p>
                        </div>
                    </div>
                )}

                {/* Image Preview */}
                {!isLoading && thumbnail?.image_url && (
                    <div className="group relative h-full w-full">
                        <img src={thumbnail?.image_url} alt={thumbnail.title} className="h-full w-full object-cover" />
                        <div className="absolute inset-0 flex items-end justify-center bg-black/25 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                            <button onClick={onDownload} type="button" className="mb-6 flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-medium transition-all duration-200 bg-white/15 hover:bg-white/25 text-white ring-1 ring-white/25 backdrop-blur-md active:scale-95 cursor-pointer">
                                <DownloadIcon className="size-4 shrink-0" />
                                Download thumbnail
                            </button>
                        </div>
                    </div>
                )}

                {/* Empty state */}
                {!isLoading && !thumbnail?.image_url && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed border-white/15 bg-white/[0.02] px-6 text-center">
                        <div className="flex size-16 items-center justify-center rounded-full bg-white/[0.06] ring-1 ring-white/10">
                            <ImageIcon className="size-8 text-zinc-400" />
                        </div>
                        <div className="space-y-1">
                            <p className="text-sm font-medium text-zinc-200">Generate your first thumbnail</p>
                            <p className="text-xs text-zinc-400">Fill out the form and click Generate</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}

export default PreviewPanle