import { CpuIcon, ImageIcon, PenToolIcon, SquareIcon, SparkleIcon, ChevronDownIcon } from "lucide-react";
import { thumbnailStyles, type ThumbnailStyle } from "../assets/assets"

const StyleSelector = ({ value, onChange, isOpen, setIsOpen }: { value: ThumbnailStyle; onChange: (style: ThumbnailStyle) => void; isOpen: boolean; setIsOpen: (open: boolean) => void }) => {


    const styleDescription: Record<ThumbnailStyle, string> = {
        "Bold & Graphic": "High contrast, bold typography, striking visuals",
        "Minimalist": "Clean, simple, lots of white space",
        "Photorealistic": "Photo based, natural Looking",
        "Illustrated": "Hand-drawn , artistic , creative",
        "Tech/Futuristic": "Modern, sleek , tech-inspired",
    }
    const styleIcon: Record<ThumbnailStyle, React.ReactNode> = {
        "Bold & Graphic": <SparkleIcon className="h-4 w-4" />,
        "Minimalist": <SquareIcon className="h-4 w-4" />,
        "Photorealistic": <ImageIcon className="h-4 w-4" />,
        "Illustrated": <PenToolIcon className="h-4 w-4" />,
        "Tech/Futuristic": <CpuIcon className="h-4 w-4" />,
    }

    return (

        <div className="relative space-y-2">
            <label className="block text-sm font-medium text-zinc-200">Thumbnail Style</label>

            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left transition-all duration-200 bg-white/[0.05] hover:bg-white/[0.08] border-white/12 hover:border-white/20 text-zinc-200 cursor-pointer">
                <div className="space-y-1">
                    <div className="flex items-center gap-2 font-medium text-sm text-white">
                        {styleIcon[value]}
                        <span>{value}</span>
                    </div>
                    <p className="text-xs text-zinc-400">
                        {styleDescription[value]}
                    </p>
                </div>
                <ChevronDownIcon className={`h-5 w-5 text-zinc-400 shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
            </button>

            {isOpen && (
                <div className="absolute z-50 mt-2 w-full rounded-2xl border border-white/15 bg-zinc-900/95 backdrop-blur-xl p-1.5 shadow-2xl shadow-black/70 space-y-1">
                    {thumbnailStyles.map((style) => (
                        <button key={style} type="button" onClick={() => {
                            onChange(style); setIsOpen(false);
                        }} className={`flex w-full items-start gap-3 rounded-xl px-3.5 py-2.5 text-left transition-all duration-150 cursor-pointer ${value === style ? 'bg-indigo-500/20 text-white ring-1 ring-indigo-400/50' : 'text-zinc-300 hover:bg-white/[0.07] hover:text-white'}`}>
                            <div className={`mt-0.5 shrink-0 ${value === style ? 'text-indigo-400' : 'text-zinc-400'}`}>{styleIcon[style]}</div>
                            <div className="space-y-0.5">
                                <p className="text-sm font-medium text-white">{style}</p>
                                <p className="text-xs text-zinc-400">{styleDescription[style]}</p>
                            </div>
                        </button>
                    ))}
                </div>
            )}
        </div>
    )
}

export default StyleSelector