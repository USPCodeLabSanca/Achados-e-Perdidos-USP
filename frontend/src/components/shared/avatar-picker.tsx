import { Ban } from "lucide-react"

export const AVATAR_PRESETS = [
    { id: "bob", label: "Bob", src: "/avatars/bob.png" },
    { id: "capybara", label: "Capivara", src: "/avatars/capybara.png" },
    { id: "cat", label: "Gato", src: "/avatars/cat.png" },
    { id: "dog", label: "Cachorro", src: "/avatars/dog.png" },
    { id: "eric", label: "Eric", src: "/avatars/eric.png" },
    { id: "gisele", label: "Gisele", src: "/avatars/gisele.png" },
    { id: "igor", label: "Igor", src: "/avatars/igor.png" },
    { id: "samantha", label: "Samantha", src: "/avatars/samantha.png" },
    { id: "turtle", label: "Tartaruga", src: "/avatars/turtle.png" },
] as const

export function generateInitialAvatarPng(name: string): string {
    const firstLetter = (name.trim().charAt(0) || "U").toUpperCase()
    const canvas = document.createElement("canvas")
    canvas.width = 128
    canvas.height = 128
    const ctx = canvas.getContext("2d")

    if (!ctx) return ""

    ctx.fillStyle = "#1B5EA8"
    ctx.fillRect(0, 0, 128, 128)

    ctx.fillStyle = "#FFFFFF"
    ctx.font = "600 64px sans-serif"
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.fillText(firstLetter, 64, 67)

    return canvas.toDataURL("image/png")
}

interface AvatarPickerProps {
    selectedFoto: string | null
    onChange: (foto: string | null) => void
    googleFoto?: string | null
    userName?: string
}

export default function AvatarPicker({
    selectedFoto,
    onChange,
    googleFoto,
    userName = "",
}: AvatarPickerProps) {
    const isGoogleSelected =
        Boolean(googleFoto) &&
        (selectedFoto === null || selectedFoto === googleFoto)
    const isInitialSelected = Boolean(
        selectedFoto?.startsWith("data:image/png")
    )

    return (
        <div className="flex flex-col gap-3">
            {/* Grade de avatares (foto do Google como primeira opção se existir) */}
            <div className="grid grid-cols-5 gap-2">
                {googleFoto && (
                    <button
                        type="button"
                        title="Foto do Google"
                        onClick={() => onChange(googleFoto)}
                        className={`relative aspect-square cursor-pointer overflow-hidden rounded-full border-2 p-0.5 transition-all ${
                            isGoogleSelected
                                ? "border-primary ring-2 ring-primary/40"
                                : "border-transparent hover:border-muted-foreground/40"
                        }`}
                    >
                        <img
                            src={googleFoto}
                            alt="Foto do Google"
                            className="size-full rounded-full object-cover"
                        />
                    </button>
                )}

                {AVATAR_PRESETS.map((avatar) => {
                    const isSelected = selectedFoto === avatar.src
                    return (
                        <button
                            key={avatar.id}
                            type="button"
                            title={avatar.label}
                            onClick={() => onChange(avatar.src)}
                            className={`relative aspect-square cursor-pointer overflow-hidden rounded-full border-2 p-0.5 transition-all ${
                                isSelected
                                    ? "border-primary ring-2 ring-primary/40"
                                    : "border-transparent hover:border-muted-foreground/40"
                            }`}
                        >
                            <img
                                src={avatar.src}
                                alt={avatar.label}
                                className="size-full rounded-full object-cover"
                            />
                        </button>
                    )
                })}
            </div>

            <button
                type="button"
                onClick={() => onChange(generateInitialAvatarPng(userName))}
                className={`inline-flex w-fit cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                    isInitialSelected
                        ? "border-primary bg-primary/15 text-foreground"
                        : "border-input bg-background text-muted-foreground hover:bg-accent hover:text-foreground"
                }`}
            >
                <Ban className="size-3.5" />
                Sem foto
            </button>
        </div>
    )
}
