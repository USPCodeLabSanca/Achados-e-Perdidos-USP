import React from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { Link, useNavigate, useParams, useSearchParams } from "react-router"
import { AlertCircle, ImagePlus, RefreshCw, Trash2 } from "lucide-react"
import { Button, buttonVariants } from "@/components/ui/button"
import { cn } from "cn"
import {
    Field,
    FieldError,
    FieldGroup,
    FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from "@/components/ui/input-group"
import { Separator } from "@/components/ui/separator"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { useAuth } from "@/contexts/auth-context"
import { selectCampi } from "@/lib/utils"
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

const FORMATOS_PERMITIDOS = ["image/jpeg", "image/jpg", "image/png", "image/webp"]
const EXTENSOES_PERMITIDAS = /\.(jpe?g|png|webp)$/i
const TAMANHO_MAXIMO_BYTES = 5 * 1024 * 1024 // 5 MB (mesmo limite do backend)

function formatarTamanhoArquivo(bytes: number) {
    if (bytes < 1024 * 1024) {
        return `${(bytes / 1024).toFixed(0)} KB`
    }
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

function parseStatus(raw: string | null | undefined): ItemReportStatus {
    return raw === "perdido" ? "perdido" : "encontrado"
}

export default function CreateItem() {
    const navigate = useNavigate()
    const queryClient = useQueryClient()
    const { user } = useAuth()
    const { status: routeStatus } = useParams()
    const [searchParams] = useSearchParams()
    const fileInputRef = React.useRef<HTMLInputElement | null>(null)
    const initialStatus = parseStatus(searchParams.get("status") ?? routeStatus)

    const [statusItem, setStatusItem] = React.useState<ItemReportStatus>(initialStatus)
    const [nome, setNome] = React.useState("")
    const [local, setLocal] = React.useState("")
    const [campus, setCampus] = React.useState<string | null>(user?.campus ?? null)
    const [data, setData] = React.useState("")
    const [descricao, setDescricao] = React.useState("")
    const [foto, setFoto] = React.useState<File | null>(null)
    const [fotoPreview, setFotoPreview] = React.useState<string | null>(null)
    const [erroFoto, setErroFoto] = React.useState<string | null>(null)
    const [tipo, setTipo] = React.useState<string | null>(null)
    const [errors, setErrors] = React.useState<{
        nome?: string
        local?: string
        data?: string
        tipo?: string
    }>({})

    const today = new Date().toISOString().split("T")[0]

    React.useEffect(() => {
        setStatusItem(parseStatus(searchParams.get("status") ?? routeStatus))
    }, [routeStatus, searchParams])

    React.useEffect(() => {
        if (user?.campus) {
            setCampus((prev) => prev ?? user.campus)
        }
    }, [user?.campus])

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

    const isEncontrado = statusItem === "encontrado"

    const createMutation = useMutation({
        mutationFn: async () => {
            const formData = new FormData()

            formData.append(
                "dados",
                new Blob(
                    [
                        JSON.stringify({
                            nome,
                            tipo,
                            local,
                            campus,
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
        },
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: ["items"] })
            toast.add({
                title: isEncontrado
                    ? "Item encontrado publicado!"
                    : "Item perdido publicado!",
                description: "Sua publicação já está disponível na página inicial.",
                type: "success",
            })
            navigate("/")
        },
        onError: (error) => {
            console.error(error)
            toast.add({
                title: "Erro ao publicar item",
                description: "Não foi possível salvar a publicação. Tente novamente.",
                type: "error",
            })
        },
    })

    const enviando = createMutation.isPending

    const onSubmit = (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault()
        const nextErrors: typeof errors = {}

        if (!nome.trim()) {
            nextErrors.nome = "Informe o nome do item."
        } else if (nome.trim().length > 100) {
            nextErrors.nome = "O nome deve ter no máximo 100 caracteres."
        }

        if (local.trim().length > 150) {
            nextErrors.local = "O local deve ter no máximo 150 caracteres."
        }

        if (data && data > today) {
            nextErrors.data = "A data da ocorrência não pode estar no futuro."
        }

        if (!tipo) {
            nextErrors.tipo = "Selecione a categoria do item."
        }

        setErrors(nextErrors)
        if (Object.keys(nextErrors).length === 0 && !erroFoto && !enviando) {
            createMutation.mutate()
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
                    <FieldGroup>
                        <Field>
                            <FieldLabel htmlFor="status-item">Situação:</FieldLabel>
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
                        </Field>

                        <Field data-invalid={Boolean(errors.nome)}>
                            <FieldLabel htmlFor="item">Item:</FieldLabel>
                            <Input
                                id="item"
                                name="item"
                                placeholder="Nome do item"
                                value={nome}
                                aria-invalid={Boolean(errors.nome)}
                                onChange={(e) => {
                                    setNome(e.target.value)
                                    if (errors.nome) setErrors((prev) => ({ ...prev, nome: undefined }))
                                }}
                            />
                            {errors.nome && <FieldError>{errors.nome}</FieldError>}
                        </Field>

                        <Field data-invalid={Boolean(errors.local)}>
                            <FieldLabel htmlFor="location">
                                {isEncontrado
                                    ? "Local onde encontrou:"
                                    : "Último local onde foi visto:"}
                            </FieldLabel>
                            <InputGroup>
                                <InputGroupAddon align="inline-start" className="gap-0">
                                    <Select
                                        id="campus-1"
                                        items={selectCampi}
                                        onValueChange={setCampus}
                                        value={campus}
                                    >
                                        <SelectTrigger className="h-6 border-0 bg-transparent! text-xs focus-visible:ring-0">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectGroup>
                                                {selectCampi.map((c) => (
                                                    <SelectItem key={c.value} value={c.value}>
                                                        {c.label}
                                                    </SelectItem>
                                                ))}
                                            </SelectGroup>
                                        </SelectContent>
                                    </Select>
                                    <Separator orientation="vertical" />
                                </InputGroupAddon>
                                <InputGroupInput
                                    id="location"
                                    name="location"
                                    placeholder="Local"
                                    value={local}
                                    aria-invalid={Boolean(errors.local)}
                                    onChange={(e) => {
                                        setLocal(e.target.value)
                                        if (errors.local) setErrors((prev) => ({ ...prev, local: undefined }))
                                    }}
                                />
                            </InputGroup>
                            {errors.local && <FieldError>{errors.local}</FieldError>}
                        </Field>

                        <Field data-invalid={Boolean(errors.data)}>
                            <FieldLabel htmlFor="date">
                                {isEncontrado
                                    ? "Data em que encontrou:"
                                    : "Data em que perdeu:"}
                            </FieldLabel>
                            <Input
                                id="date"
                                name="date"
                                type="date"
                                max={today}
                                value={data}
                                aria-invalid={Boolean(errors.data)}
                                onChange={(e) => {
                                    setData(e.target.value)
                                    if (errors.data) setErrors((prev) => ({ ...prev, data: undefined }))
                                }}
                            />
                            {errors.data && <FieldError>{errors.data}</FieldError>}
                        </Field>

                        <Field data-invalid={Boolean(errors.tipo)}>
                            <FieldLabel htmlFor="tipo-1">Categoria:</FieldLabel>
                            <Select
                                id="tipo-1"
                                items={tipos}
                                onValueChange={(val) => {
                                    setTipo(val)
                                    if (errors.tipo) setErrors((prev) => ({ ...prev, tipo: undefined }))
                                }}
                                value={tipo}
                            >
                                <SelectTrigger
                                    className="w-full max-w-48"
                                    aria-invalid={Boolean(errors.tipo)}
                                >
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
                            {errors.tipo && <FieldError>{errors.tipo}</FieldError>}
                        </Field>

                        <Field>
                            <FieldLabel htmlFor="description">Descrição:</FieldLabel>
                            <Textarea
                                id="description"
                                name="description"
                                value={descricao}
                                onChange={(e) => setDescricao(e.target.value)}
                                placeholder="Descreva o item..."
                                className="min-h-32 resize-y"
                            />
                        </Field>
                    </FieldGroup>

                    {/* Foto e botões */}
                    <div className="flex flex-col gap-6">
                        <Field>
                            <FieldLabel htmlFor="photo">Foto:</FieldLabel>

                            <input
                                ref={fileInputRef}
                                id="photo"
                                name="photo"
                                type="file"
                                accept="image/jpeg,image/jpg,image/png,image/webp"
                                className="sr-only"
                                onChange={handleSelecionarFoto}
                            />

                            {fotoPreview && foto ? (
                                <div className="flex flex-col gap-3 rounded-xl border border-neutral-200 bg-neutral-50 p-4">
                                    <div className="flex min-h-60 items-center justify-center overflow-hidden rounded-lg bg-white p-2">
                                        <img
                                            src={fotoPreview}
                                            alt={
                                                isEncontrado
                                                    ? "Prévia da foto do item encontrado"
                                                    : "Prévia da foto do item perdido"
                                            }
                                            className="mt-0 max-h-72 w-full rounded-none object-contain"
                                        />
                                    </div>

                                    <div className="flex items-center justify-between gap-2 text-xs text-neutral-600">
                                        <span className="truncate font-medium">{foto.name}</span>
                                        <span className="shrink-0">{formatarTamanhoArquivo(foto.size)}</span>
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
                        </Field>

                        <div className="mt-auto flex justify-end gap-3">
                            <Link
                                to="/"
                                className={cn(
                                    buttonVariants(),
                                    "bg-neutral-200 font-semibold text-neutral-900 no-underline hover:bg-neutral-300"
                                )}
                            >
                                Cancelar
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
