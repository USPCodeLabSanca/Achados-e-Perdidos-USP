import React from "react"
import { Link, useNavigate } from "react-router"
import { ImagePlus, RefreshCw, Trash2, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import api from "@/lib/axios"
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"

const tipos = [
    { label: "Selecione o tipo", value: null },
    { label: "Objeto", value: "objeto" },
    { label: "Documento", value: "documento" },
    { label: "Roupa", value: "roupa" },
]

const FORMATOS_PERMITIDOS = ["image/jpeg", "image/jpg", "image/png", "image/webp"]
const EXTENSOES_PERMITIDAS = /\.(jpe?g|png|webp)$/i
const TAMANHO_MAXIMO_BYTES = 5 * 1024 * 1024 // 5 MB (mesmo limite do backend)

function formatarTamanhoArquivo(bytes: number) {
    if (bytes < 1024 * 1024) {
        return `${(bytes / 1024).toFixed(0)} KB`
    }
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

export default function FoundItem() {
    const navigate = useNavigate()
    const fileInputRef = React.useRef<HTMLInputElement | null>(null)

    const [nome, setNome] = React.useState("")
    const [local, setLocal] = React.useState("")
    const [data, setData] = React.useState("")
    const [descricao, setDescricao] = React.useState("")
    const [foto, setFoto] = React.useState<File | null>(null)
    const [fotoPreview, setFotoPreview] = React.useState<string | null>(null)
    const [erroFoto, setErroFoto] = React.useState<string | null>(null)
    const [tipo, setTipo] = React.useState<string | null>(null)
    const [enviando, setEnviando] = React.useState(false)

    React.useEffect(() => {
        if (!foto) {
            setFotoPreview(null)
            return
        }

        const url = URL.createObjectURL(foto)
        setFotoPreview(url)

        return () => URL.revokeObjectURL(url)
    }, [foto])

    function handleSelecionarFoto(e: React.ChangeEvent<HTMLInputElement>) {
        const arquivo = e.target.files?.[0]
        if (!arquivo) return

        const tipoValido =
            FORMATOS_PERMITIDOS.includes(arquivo.type.toLowerCase()) ||
            EXTENSOES_PERMITIDAS.test(arquivo.name)

        if (!tipoValido) {
            setErroFoto("Formato inválido. Selecione uma imagem JPG, JPEG, PNG ou WEBP.")
            e.target.value = ""
            return
        }

        if (arquivo.size > TAMANHO_MAXIMO_BYTES) {
            setErroFoto(
                `A imagem (${formatarTamanhoArquivo(arquivo.size)}) ultrapassa o limite máximo de 5 MB.`
            )
            e.target.value = ""
            return
        }

        setErroFoto(null)
        setFoto(arquivo)
    }

    function handleRemoverFoto() {
        setFoto(null)
        setErroFoto(null)
        if (fileInputRef.current) {
            fileInputRef.current.value = ""
        }
    }

    const onSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault()
        if (erroFoto || enviando) return

        try {
            setEnviando(true)
            const formData = new FormData()

            formData.append(
                "dados",
                new Blob(
                    [
                        JSON.stringify({
                            nome,
                            tipo,
                            local,
                            descricao,
                            dataOcorrencia: data || null,
                        }),
                    ],
                    { type: "application/json" }
                )
            )

            if (foto) formData.append("foto", foto)

            await api.post("/v1/items/found", formData)
            navigate("/")
        } catch (error) {
            console.error(error)
            alert("Não foi possível cadastrar o item. Verifique os dados e tente novamente.")
        } finally {
            setEnviando(false)
        }
    }

    return (
        <div className="flex flex-1 flex-col bg-[#FFF0D8]">
            <section className="mx-auto w-full max-w-6xl px-4 py-8">
                <h2 className="mb-3 font-semibold">
                    Relatar um Item Encontrado:
                </h2>

                <form
                    onSubmit={onSubmit}
                    className="grid gap-10 rounded-md bg-white p-6 md:grid-cols-2 md:p-10"
                >
                    {/* Campos de texto */}
                    <div className="flex flex-col gap-6">
                        <div className="flex flex-col gap-2">
                            <label htmlFor="item" className="text-sm">
                                Item:
                            </label>
                            <Input
                                id="item"
                                name="item"
                                placeholder="Nome do item"
                                value={nome}
                                onChange={(e) => setNome(e.target.value)}
                                required
                            />
                        </div>

                        <div className="flex flex-col gap-2">
                            <label htmlFor="location" className="text-sm">
                                Local onde encontrou:
                            </label>
                            <Input
                                id="location"
                                name="location"
                                placeholder="Local"
                                value={local}
                                onChange={(e) => setLocal(e.target.value)}
                                required
                            />
                        </div>

                        <div className="flex flex-col gap-2">
                            <label htmlFor="date" className="text-sm">
                                Data em que encontrou:
                            </label>
                            <Input
                                id="date"
                                name="date"
                                type="date"
                                value={data}
                                onChange={(e) => setData(e.target.value)}
                            />
                        </div>

                        <Select id="tipo-1" items={tipos} onValueChange={setTipo} value={tipo}>
                            <SelectTrigger className="w-full max-w-48">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectGroup>
                                    {tipos.map((itemTipo) => (
                                        <SelectItem key={itemTipo.value} value={itemTipo.value}>
                                            {itemTipo.label}
                                        </SelectItem>
                                    ))}
                                </SelectGroup>
                            </SelectContent>
                        </Select>

                        <div className="flex flex-col gap-2">
                            <label htmlFor="description" className="text-sm">
                                Descrição:
                            </label>
                            <Textarea
                                id="description"
                                name="description"
                                value={descricao}
                                onChange={(e) => setDescricao(e.target.value)}
                                placeholder="Descreva o item..."
                                className="min-h-32 resize-y"
                            />
                        </div>
                    </div>

                    {/* Foto com pré-visualização e ações */}
                    <div className="flex flex-col gap-6">
                        <div className="flex flex-col gap-2">
                            <label htmlFor="photo" className="text-sm">
                                Foto:
                            </label>

                            <input
                                ref={fileInputRef}
                                id="photo"
                                name="photo"
                                type="file"
                                accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                                className="sr-only"
                                onChange={handleSelecionarFoto}
                            />

                            {fotoPreview && foto ? (
                                <div className="flex flex-col gap-3 rounded-xl border border-neutral-200 bg-neutral-50 p-4">
                                    <div className="flex h-64 w-full items-center justify-center overflow-hidden rounded-lg bg-white">
                                        <img
                                            src={fotoPreview}
                                            alt="Prévia da foto do item encontrado"
                                            className="mt-0 block max-h-64 w-full rounded-none object-contain"
                                        />
                                    </div>

                                    <div className="flex items-center justify-between gap-2 text-xs text-neutral-600">
                                        <span className="truncate font-medium text-neutral-800">
                                            {foto.name}
                                        </span>
                                        <span className="shrink-0">
                                            {formatarTamanhoArquivo(foto.size)}
                                        </span>
                                    </div>

                                    <div className="flex flex-wrap gap-2">
                                        <Button
                                            type="button"
                                            size="sm"
                                            className="flex-1 rounded-lg bg-primary font-semibold text-primary-foreground hover:bg-primary/90"
                                            onClick={() => fileInputRef.current?.click()}
                                        >
                                            <RefreshCw className="mr-1.5 size-3.5" />
                                            Trocar imagem
                                        </Button>

                                        <Button
                                            type="button"
                                            size="sm"
                                            className="rounded-lg bg-red-600 font-semibold text-white! hover:bg-red-700"
                                            style={{ color: "#ffffff" }}
                                            onClick={handleRemoverFoto}
                                        >
                                            <Trash2 className="mr-1.5 size-3.5" />
                                            Remover
                                        </Button>
                                    </div>
                                </div>
                            ) : (
                                <label
                                    htmlFor="photo"
                                    className="flex min-h-64 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-neutral-300 bg-neutral-100 p-6 text-center transition hover:border-neutral-400 hover:bg-neutral-200/70"
                                >
                                    <ImagePlus className="size-9 text-amber-500" />
                                    <span className="text-sm font-medium text-neutral-800">
                                        Clique para selecionar uma imagem
                                    </span>
                                    <span className="text-xs text-neutral-500">
                                        JPG, JPEG, PNG ou WEBP • Máximo 5 MB
                                    </span>
                                </label>
                            )}

                            {erroFoto && (
                                <div
                                    role="alert"
                                    className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs font-medium text-red-700"
                                >
                                    <AlertCircle className="mt-0.5 size-4 shrink-0" />
                                    <span>{erroFoto}</span>
                                </div>
                            )}
                        </div>

                        <div className="mt-auto flex justify-end gap-3">
                            <Link to="/">
                                <Button
                                    type="button"
                                    className="bg-neutral-200 font-semibold text-neutral-900 hover:bg-neutral-300"
                                >
                                    Cancelar
                                </Button>
                            </Link>

                            <Button
                                type="submit"
                                disabled={enviando || Boolean(erroFoto)}
                                className="bg-primary font-semibold text-primary-foreground hover:bg-primary/90"
                            >
                                {enviando ? "Postando..." : "Postar"}
                            </Button>
                        </div>
                    </div>
                </form>
            </section>
        </div>
    )
}