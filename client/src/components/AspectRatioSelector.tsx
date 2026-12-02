import { RectangleHorizontal, RectangleVertical, Square } from "lucide-react"
import { aspectRatios, type AspectRatio } from "../assets/assets"

const AspectRatioSelector = ({ value, onChange }: { value: AspectRatio; onChange: (ratio: AspectRatio) => void }) => {

  const iconMap = {
    '16:9': <RectangleHorizontal className="size-5 shrink-0" />,
    '1:1': <Square className="size-5 shrink-0" />,
    '9:16': <RectangleVertical className="size-5 shrink-0" />,
  } as Record<AspectRatio, React.ReactNode>

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-zinc-200">Aspect Ratio</label>
      <div className="grid grid-cols-3 gap-2.5">
        {aspectRatios.map((ratio) => {
          const selected = value === ratio;
          return (
            <button key={ratio} type="button" onClick={() => onChange(ratio)} className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-medium transition-all duration-200 cursor-pointer ${selected ? 'border-indigo-400/80 bg-indigo-500/20 text-white ring-2 ring-indigo-500/30 shadow-md shadow-indigo-500/15' : 'border-white/12 bg-white/[0.04] text-zinc-300 hover:bg-white/[0.08] hover:border-white/20 hover:text-white'}`}>
              {iconMap[ratio]}
              <span className="tracking-widest">{ratio}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default AspectRatioSelector