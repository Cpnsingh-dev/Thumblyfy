
import { colorSchemes } from "../assets/assets";

const ColorSchemeSelector = ({ value, onChange }: { value: string; onChange: (color: string) => void }) => {
    return (
        <div className="space-y-3">
            <label className="block text-sm font-medium text-zinc-200">Color Schemes</label>

            <div className="grid grid-cols-4 gap-3">
                {colorSchemes.map((scheme) => (
                    <button key={scheme.id} onClick={() => onChange(scheme.id)} title={scheme.name} className={`relative rounded-lg transition-all duration-200 cursor-pointer overflow-hidden ${value === scheme.id ? 'ring-2 ring-indigo-400 ring-offset-2 ring-offset-zinc-950 scale-[1.03]' : 'ring-1 ring-white/15 hover:ring-white/35 hover:scale-[1.03] opacity-85 hover:opacity-100'}`}>
                        <div className="flex h-10 w-full rounded-lg overflow-hidden">
                            {scheme.colors.map((color, i) => (
                                <div key={i} className="flex-1 h-full" style={{ backgroundColor: color }} />
                            ))}
                        </div>
                    </button>
                ))}
            </div>
            <p className="text-xs text-zinc-400">Selected : {colorSchemes.find((s) => s.id === value)?.name}</p>
        </div>
    )
}

export default ColorSchemeSelector