import React from "react"
import { Link, useNavigate, useParams, useSearchParams } from "react-router"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import api from "@/lib/axios"

type ItemReportStatus = "encontrado" | "perdido"

const statusOptions = [
    { label: "Item Encontrado (Achei)", value: "encontrado" },
    { label: "Item Perdido (Perdi)", value: "perdido" },
]

const tipos = [
    { label: "Selecione o tipo", value: null },
    { label: "Acessórios", value: "Acessórios" },
    { label: "Chaves", value: "Chaves" },
    { label: "Documentos", value: "Documentos" },
    { label: "Eletrônicos", value: "Eletrônicos" },
    { label: "Garrafas e Copos", value: "Garrafas e Copos" },
    { label: "Material Acadêmico", value: "Material Acadêmico" },
    { label: "Mochilas e Bolsas", value: "Mochilas e Bolsas" },
    { label: "Vestuário", value: "Vestuário" },
    { label: "Outros", value: "Outros" },
]

function parseStatus(raw: string | null | undefined): ItemReportStatus {
    return raw === "perdido" ? "perdido" : "encontrado"
}

export default function CreateItem() {
    const navigate = useNavigate()
    const { status: routeStatus } = useParams()
    const [searchParams] = useSearchParams()
    const initialStatus = parseStatus(searchParams.get("status") ?? routeStatus)

    const [statusItem, setStatusItem] = React.useState<ItemReportStatus>(initialStatus)
    const [nome, setNome] = React.useState("")
    const [local, setLocal] = React.useState("")
    const [data, setData] = React.useState("")
    const [descricao, setDescricao] = React.useState("")
    const [foto, setFoto] = React.useState<File | null>(null)
    const [fotoPreview, setFotoPreview] = React.useState<string | null>(null)
    const [tipo, setTipo] = React.useState<string | null>(null)

    React.useEffect(() => {
        setStatusItem(parseStatus(searchParams.get("status") ?? routeStatus))
    }, [routeStatus, searchParams])

    React.useEffect(() => {
        if (!foto) {
            setFotoPreview(null)
            return
        }

        const url = URL.createObjectURL(foto)
        setFotoPreview(url)

        return () => URL.revokeObjectURL(url)
    }, [foto])

    const isEncontrado = statusItem === "encontrado"

    const onSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault()
        try {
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

            const endpoint = isEncontrado ? "/v1/items/found" : "/v1/items/lost"
            await api.post(endpoint, formData)
            navigate("/")
        } catch (error) {
            console.error(error)
        }
    }

    return (
        <div className="flex flex-1 flex-col">
            {/* Formulário */}
            <section className="mx-auto w-full max-w-6xl px-4 py-8">
                <h2 className="mt-0 mb-3 font-semibold">
                    {isEncontrado
                        ? "Relatar um Item Encontrado:"
                        : "Relatar um Item Perdido:"}
                </h2>

                <form
                    onSubmit={onSubmit}
                    className="grid gap-10 rounded-md bg-card p-6 md:grid-cols-2 md:p-10"
                >
                    {/* Campos de texto */}
                    <div className="flex flex-col gap-6">
                        <div className="flex flex-col gap-2">
                            <label htmlFor="status-item" className="text-sm">
                                Situação:
                            </label>
                            <Select
                                id="status-item"
                                items={statusOptions}
                                value={statusItem}
                                onValueChange={(val) => {
                                    if (val === "encontrado" || val === "perdido") {
                                        setStatusItem(val)
                                    }
                                }}
                            >
                                <SelectTrigger className="w-full max-w-60">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectGroup>
                                        {statusOptions.map((opt) => (
                                            <SelectItem key={opt.value} value={opt.value}>
                                                {opt.label}
                                            </SelectItem>
                                        ))}
                                    </SelectGroup>
                                </SelectContent>
                            </Select>
                        </div>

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
                            />
                        </div>

                        <div className="flex flex-col gap-2">
                            <label htmlFor="location" className="text-sm">
                                {isEncontrado
                                    ? "Local onde encontrou:"
                                    : "Último local onde foi visto:"}
                            </label>
                            <Input
                                id="location"
                                name="location"
                                placeholder="Local"
                                value={local}
                                onChange={(e) => setLocal(e.target.value)}
                            />
                        </div>

                        <div className="flex flex-col gap-2">
                            <label htmlFor="date" className="text-sm">
                                {isEncontrado
                                    ? "Data em que encontrou:"
                                    : "Data em que perdeu:"}
                            </label>
                            <Input
                                id="date"
                                name="date"
                                type="date"
                                value={data}
                                onChange={(e) => setData(e.target.value)}
                            />
                        </div>

                        <div className="flex flex-col gap-2">
                            <label htmlFor="tipo-1" className="text-sm">
                                Categoria:
                            </label>
                            <Select
                                id="tipo-1"
                                items={tipos}
                                onValueChange={setTipo}
                                value={tipo}
                            >
                                <SelectTrigger className="w-full max-w-48">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectGroup>
                                        {tipos.map((t) => (
                                            <SelectItem key={t.value} value={t.value}>
                                                {t.label}
                                            </SelectItem>
                                        ))}
                                    </SelectGroup>
                                </SelectContent>
                            </Select>
                        </div>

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

                    {/* Foto e botões */}
                    <div className="flex flex-col gap-6">
                        <div className="flex flex-col gap-2">
                            <label htmlFor="photo" className="text-sm">
                                Foto:
                            </label>

                            <label
                                htmlFor="photo"
                                className="flex min-h-64 cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-md bg-neutral-200 p-3 text-center transition hover:bg-neutral-300"
                            >
                                {fotoPreview ? (
                                    <>
                                        <img
                                            src={fotoPreview}
                                            alt={
                                                isEncontrado
                                                    ? "Prévia da foto do item encontrado"
                                                    : "Prévia da foto do item perdido"
                                            }
                                            className="max-h-80 w-full object-contain"
                                        />
                                        <span className="text-sm font-medium text-neutral-800">
                                            Clique para trocar a imagem
                                        </span>
                                    </>
                                ) : (
                                    <>
                                        <span className="text-3xl text-amber-400">★</span>
                                        <span className="text-sm text-neutral-800">
                                            Adicionar imagem
                                        </span>
                                    </>
                                )}

                                <input
                                    id="photo"
                                    name="photo"
                                    type="file"
                                    accept="image/*"
                                    className="sr-only"
                                    onChange={(e) => {
                                        if (e.target.files && e.target.files.length > 0) {
                                            setFoto(e.target.files[0])
                                        }
                                    }}
                                />
                            </label>
                        </div>

                        <div className="mt-auto flex justify-end gap-3">
                            <Link to="/">
                                <Button type="button" variant="ghost">
                                    Cancelar
                                </Button>
                            </Link>

                            <Button type="submit">Postar</Button>
                        </div>
                    </div>
                </form>
            </section>
        </div>
    )
}
