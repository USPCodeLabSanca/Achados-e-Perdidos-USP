import React from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
    ArrowLeft,
    CalendarDays,
    CheckCircle2,
    Mail,
    MapPin,
    MessageCircle,
    PackageSearch,
    Phone,
    Trash2,
    UserRound,
} from "lucide-react"
import { Link, useLocation, useNavigate, useParams } from "react-router"
import { Button, buttonVariants } from "@/components/ui/button"
import { cn } from "cn"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { useAuth } from "@/contexts/auth-context"
import { campi } from "@/lib/utils"
import api from "@/lib/axios"
import type { Item } from "@/types/item"

const statusLabels: Record<Item["status"], string> = {
    perdido: "Perdido",
    encontrado: "Achado",
    recuperado: "Devolvido",
}

const statusStyles: Record<Item["status"], string> = {
    perdido: "bg-rose-100 text-rose-800",
    encontrado: "bg-emerald-100 text-emerald-800",
    recuperado: "bg-slate-800 text-white",
}

function formatarData(data: string | null) {
    if (!data) return "Data não informada"

    const dataFormatada = new Date(
        data.length === 10 ? `${data}T00:00:00` : data
    )

    if (Number.isNaN(dataFormatada.getTime())) return data

    return dataFormatada.toLocaleDateString("pt-BR")
}

function gerarLinkContato(item: Item) {
    const primeiroNome = item.criadorNome?.trim().split(/\s+/)[0] || "olá"
    const mensagem =
        item.status === "encontrado"
            ? `Olá, ${primeiroNome}! Vi no USPerdi que você encontrou o item "${item.nome}". Podemos conversar sobre a devolução?`
            : item.status === "perdido"
                ? `Olá, ${primeiroNome}! Vi no USPerdi sua publicação sobre o item perdido "${item.nome}". Gostaria de entrar em contato!`
                : `Olá, ${primeiroNome}! Vi sua publicação sobre "${item.nome}" no USPerdi.`

    const digitosTelefone = (item.criadorTelefone ?? "").replace(/\D/g, "")

    if (digitosTelefone.length >= 10) {
        const numeroComDdi =
            digitosTelefone.startsWith("55") && digitosTelefone.length >= 12
                ? digitosTelefone
                : `55${digitosTelefone}`

        return {
            href: `https://wa.me/${numeroComDdi}?text=${encodeURIComponent(mensagem)}`,
            isWhatsApp: true,
        }
    }

    const assunto = `[USPerdi] Contato sobre: ${item.nome}`
    return {
        href: `mailto:${item.criadorEmail}?subject=${encodeURIComponent(assunto)}&body=${encodeURIComponent(mensagem)}`,
        isWhatsApp: false,
    }
}

export default function ItemDetails() {
    const { id } = useParams()
    const location = useLocation()
    const navigate = useNavigate()
    const queryClient = useQueryClient()
    const { user } = useAuth()

    const stateItem = (location.state as { item?: Item } | null)?.item ?? null
    const [confirmReturnOpen, setConfirmReturnOpen] = React.useState(false)
    const [confirmDeleteOpen, setConfirmDeleteOpen] = React.useState(false)

    const { data: item = null, isLoading: loading } = useQuery<Item | null>({
        queryKey: ["items", "detail", id],
        enabled: Boolean(id),
        initialData: stateItem ?? undefined,
        queryFn: async ({ signal }) => {
            const { data } = await api.get<Item>(`/v1/items/${id}`, { signal })
            return data
        },
    })

    const returnMutation = useMutation({
        mutationFn: async (idItem: number) => {
            const { data } = await api.patch<Item>(`/v1/items/${idItem}`, {
                status: "recuperado",
            })
            return data
        },
        onSuccess: (data) => {
            queryClient.setQueryData(["items", "detail", id], data)
            void queryClient.invalidateQueries({ queryKey: ["items"] })
            setConfirmReturnOpen(false)
        },
        onError: (err) => {
            console.error(err)
            alert("Não foi possível marcar o item como devolvido. Tente novamente.")
        },
    })

    const deleteMutation = useMutation({
        mutationFn: async (idItem: number) => {
            await api.delete(`/v1/items/${idItem}`)
        },
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: ["items"] })
            setConfirmDeleteOpen(false)
            navigate("/", { replace: true })
        },
        onError: (err) => {
            console.error(err)
            alert("Não foi possível excluir o item. Tente novamente.")
        },
    })

    const submitting = returnMutation.isPending
    const deleting = deleteMutation.isPending

    if (loading) {
        return (
            <main className="min-h-screen bg-background px-4 py-12 text-center">
                Carregando informações do item...
            </main>
        )
    }

    if (!item) {
        return (
            <main className="min-h-screen bg-background px-4 py-12">
                <div className="mx-auto max-w-2xl rounded-2xl bg-card p-8 text-center text-card-foreground shadow-sm">
                    <PackageSearch className="mx-auto mb-4 size-12 text-muted-foreground" />

                    <h1 className="mb-2 text-2xl font-bold">Item não encontrado</h1>

                    <p className="mb-6 text-muted-foreground">
                        Não foi possível carregar as informações deste item. Volte à página
                        inicial e tente novamente.
                    </p>

                    <Link
                        to="/"
                        className={cn(buttonVariants(), "no-underline")}
                    >
                        <ArrowLeft className="size-4" />
                        Voltar para a página inicial
                    </Link>
                </div>
            </main>
        )
    }

    const isAutor = Boolean(user && user.emailUsp === item.criadorEmail)
    const isDevolvido = item.status === "recuperado"
    const linkContato = gerarLinkContato(item)

    return (
        <main className="min-h-screen bg-background py-8 md:px-8">
            <div className="mx-auto max-w-6xl">
                <Link
                    to="/"
                    className={cn(buttonVariants(), "mb-6 p-4 no-underline")}
                >
                    <ArrowLeft className="size-4" />
                    Voltar para a página inicial
                </Link>

                <div className="grid items-start gap-6 lg:grid-cols-[1.2fr_0.8fr]">
                    {/* Foto do item */}
                    <section className="self-start overflow-hidden rounded-2xl bg-card shadow-sm">
                        {item.foto ? (
                            <img
                                src={item.foto}
                                alt={item.nome}
                                className="mt-0 block w-full aspect-square rounded-none object-cover"
                            />
                        ) : (
                            <div className="flex min-h-80 flex-col items-center justify-center gap-3 bg-muted text-muted-foreground">
                                <PackageSearch className="size-16" />
                                <span>Sem foto disponível</span>
                            </div>
                        )}
                    </section>

                    {/* Informações do item */}
                    <div className="flex flex-col gap-6">
                        <section className="rounded-2xl bg-card p-6 text-card-foreground shadow-sm">
                            <div className="mb-4 flex flex-wrap items-center gap-2">
                                <span
                                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold ${statusStyles[item.status]}`}
                                >
                                    {isDevolvido && <CheckCircle2 className="size-4" />}
                                    {statusLabels[item.status]}
                                </span>

                                <span className="rounded-full bg-violet-100 px-3 py-1 text-sm font-medium text-violet-800">
                                    {item.tipo}
                                </span>
                            </div>

                            <h1 className="mb-5 text-3xl font-bold text-card-foreground">
                                {item.nome}
                            </h1>

                            {isDevolvido && (
                                <div className="mb-5 rounded-xl bg-muted px-4 py-3 text-sm text-muted-foreground">
                                    Este caso foi encerrado e o item já foi marcado como
                                    devolvido.
                                </div>
                            )}

                            <div className="mb-5 space-y-3 text-sm text-muted-foreground">
                                <div className="flex items-center gap-3">
                                    <MapPin className="size-5 shrink-0 text-card-foreground" />
                                    <span>
                                        {item.campus ? `${campi[item.campus] ?? item.campus} - ` : ""}
                                        {item.local?.trim() || "Local não informado"}
                                    </span>
                                </div>

                                <div className="flex items-center gap-3">
                                    <CalendarDays className="size-5 shrink-0 text-card-foreground" />
                                    <span>{formatarData(item.dataOcorrencia)}</span>
                                </div>
                            </div>

                            <div className="border-t pt-5">
                                <h2 className="mt-0 text-lg font-semibold text-card-foreground">
                                    Descrição
                                </h2>

                                <p className="whitespace-pre-wrap wrap-break-word text-sm leading-relaxed text-muted-foreground">
                                    {item.descricao?.trim() || "Nenhuma descrição foi informada."}
                                </p>
                            </div>

                            {isAutor && (
                                <div className="mt-6 flex flex-col gap-3 border-t pt-5">
                                    {!isDevolvido && (
                                        <Button
                                            type="button"
                                            className="h-11 w-full rounded-xl bg-primary text-sm font-semibold text-primary-foreground shadow-xs hover:bg-primary/90"
                                            disabled={submitting || deleting}
                                            onClick={() => setConfirmReturnOpen(true)}
                                        >
                                            <CheckCircle2 className="mr-2 size-4" />
                                            Marcar item como devolvido
                                        </Button>
                                    )}

                                    <Button
                                        type="button"
                                        variant="destructive"
                                        className="h-11 w-full rounded-xl bg-destructive text-sm font-semibold text-white shadow-xs hover:bg-destructive/90"
                                        disabled={submitting || deleting}
                                        onClick={() => setConfirmDeleteOpen(true)}
                                    >
                                        <Trash2 className="mr-2 size-4" />
                                        Excluir item
                                    </Button>
                                </div>
                            )}
                        </section>

                        {/* Informações de quem cadastrou */}
                        <section className="rounded-2xl bg-card p-6 text-card-foreground shadow-sm">
                            <h2 className="mt-0 text-lg font-semibold text-card-foreground">
                                Cadastrado por
                            </h2>

                            <div className="mb-5 flex items-center gap-3">
                                {item.criadorFoto ? (
                                    <img
                                        src={item.criadorFoto}
                                        alt={item.criadorNome}
                                        className="size-12 rounded-full object-cover mt-0"
                                    />
                                ) : (
                                    <div className="flex size-12 items-center justify-center rounded-full bg-primary/15 text-primary-foreground">
                                        <UserRound className="size-6" />
                                    </div>
                                )}
                                <div>
                                    <span className="font-semibold text-card-foreground">
                                        {item.criadorNome}
                                    </span>
                                </div>
                            </div>

                            <div className="space-y-4 text-sm">
                                <a
                                    href={`mailto:${item.criadorEmail}`}
                                    className="flex items-center gap-3 break-all text-card-foreground no-underline hover:underline"
                                >
                                    <Mail className="size-5 shrink-0" />
                                    {item.criadorEmail}
                                </a>

                                {item.criadorTelefone && (
                                    <a
                                        href={`tel:${item.criadorTelefone}`}
                                        className="flex items-center gap-3 text-card-foreground no-underline hover:underline"
                                    >
                                        <Phone className="size-5 shrink-0" />
                                        {item.criadorTelefone}
                                    </a>
                                )}
                            </div>

                            {!isAutor && (
                                <div className="mt-6 border-t pt-5">
                                    <a
                                        href={linkContato.href}
                                        target={linkContato.isWhatsApp ? "_blank" : undefined}
                                        rel={
                                            linkContato.isWhatsApp ? "noopener noreferrer" : undefined
                                        }
                                        className={`inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold no-underline shadow-xs transition-colors ${linkContato.isWhatsApp
                                            ? "bg-emerald-600 text-white hover:bg-emerald-700"
                                            : "bg-primary text-primary-foreground hover:bg-primary/90"
                                            }`}
                                    >
                                        {linkContato.isWhatsApp ? (
                                            <>
                                                <MessageCircle className="size-4" />
                                                Entrar em contato via WhatsApp
                                            </>
                                        ) : (
                                            <>
                                                <Mail className="size-4" />
                                                Entrar em contato por e-mail
                                            </>
                                        )}
                                    </a>
                                </div>
                            )}
                        </section>
                    </div>
                </div>
            </div>

            {/* Modal de confirmação de devolução */}
            <Dialog
                modal={true}
                open={confirmReturnOpen}
                onOpenChange={(open) => {
                    if (!open && !submitting) {
                        setConfirmReturnOpen(false)
                    }
                }}
            >
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Marcar item como devolvido?</DialogTitle>
                        <DialogDescription>
                            Confirma que o item <strong>"{item.nome}"</strong> já foi
                            devolvido? Ele será sinalizado como concluído e deixará de
                            aparecer como pendente na listagem principal.
                        </DialogDescription>
                    </DialogHeader>

                    <DialogFooter className="gap-2 sm:justify-end">
                        <Button
                            type="button"
                            variant="outline"
                            className="h-10 px-4 text-sm font-semibold"
                            disabled={submitting}
                            onClick={() => setConfirmReturnOpen(false)}
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="button"
                            className="h-10 bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
                            disabled={submitting}
                            onClick={() => returnMutation.mutate(item.idItem)}
                        >
                            {submitting ? "Salvando..." : "Confirmar devolução"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Modal de confirmação de exclusão */}
            <Dialog
                modal={true}
                open={confirmDeleteOpen}
                onOpenChange={(open) => {
                    if (!open && !deleting) {
                        setConfirmDeleteOpen(false)
                    }
                }}
            >
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Excluir item?</DialogTitle>
                        <DialogDescription>
                            Tem certeza de que deseja excluir permanentemente o item{" "}
                            <strong>"{item.nome}"</strong>? Esta ação não pode ser desfeita.
                        </DialogDescription>
                    </DialogHeader>

                    <DialogFooter className="gap-2 sm:justify-end">
                        <Button
                            type="button"
                            variant="outline"
                            className="h-10 px-4 text-sm font-semibold"
                            disabled={deleting}
                            onClick={() => setConfirmDeleteOpen(false)}
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            className="h-10 bg-red-600 px-4 text-sm font-semibold text-white! hover:bg-red-700"
                            style={{ color: "#ffffff" }}
                            disabled={deleting}
                            onClick={() => deleteMutation.mutate(item.idItem)}
                        >
                            {deleting ? "Excluindo..." : "Confirmar exclusão"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </main>
    )
}