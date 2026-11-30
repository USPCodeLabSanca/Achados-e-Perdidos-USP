import React from "react"
import { Link } from "react-router"
import {
    CalendarDays,
    CheckCircle2,
    Mail,
    MapPin,
    PackageSearch,
    Trash2,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { useAuth } from "@/contexts/auth-context"
import ItemCard from "@/components/shared/item-card"
import api from "@/lib/axios"
import type { Item, PageResponse } from "@/types/item"
import { campi } from "@/lib/utils"

export default function MyProfile() {
    const { user, loading: loadingUser } = useAuth()

    const [items, setItems] = React.useState<Item[]>([])
    const [loadingItems, setLoadingItems] = React.useState(true)
    const [error, setError] = React.useState<string | null>(null)
    const [deletingId, setDeletingId] = React.useState<number | null>(null)
    const [returningId, setReturningId] = React.useState<number | null>(null)
    const [itemParaConfirmar, setItemParaConfirmar] =
        React.useState<Item | null>(null)
    const [itemParaExcluir, setItemParaExcluir] =
        React.useState<Item | null>(null)

    React.useEffect(() => {
        if (!user) {
            setLoadingItems(false)
            return
        }

        const controller = new AbortController()

        async function carregarItens() {
            setLoadingItems(true)
            setError(null)

            try {
                const response = await api.get<PageResponse<Item>>(
                    "/v1/items/busca/usuario",
                    {
                        params: {
                            email: user!.emailUsp,
                            page: 0,
                            size: 50,
                        },
                        signal: controller.signal,
                    }
                )

                setItems(response.data.content)
            } catch (err) {
                if (controller.signal.aborted) return

                console.error(err)
                setError("Não foi possível carregar seus anúncios.")
            } finally {
                if (!controller.signal.aborted) {
                    setLoadingItems(false)
                }
            }
        }

        void carregarItens()

        return () => controller.abort()
    }, [user])

    async function confirmarDevolucao() {
        if (!itemParaConfirmar) return

        try {
            setReturningId(itemParaConfirmar.idItem)

            const { data } = await api.patch<Item>(
                `/v1/items/${itemParaConfirmar.idItem}`,
                { status: "recuperado" }
            )

            setItems((itensAtuais) =>
                itensAtuais.map((i) => (i.idItem === data.idItem ? data : i))
            )
            setItemParaConfirmar(null)
        } catch (err) {
            console.error(err)
            alert(
                "Não foi possível marcar o item como devolvido. Tente novamente."
            )
        } finally {
            setReturningId(null)
        }
    }

    async function confirmarExclusao() {
        if (!itemParaExcluir) return

        try {
            setDeletingId(itemParaExcluir.idItem)

            await api.delete(`/v1/items/${itemParaExcluir.idItem}`)

            setItems((itensAtuais) =>
                itensAtuais.filter((i) => i.idItem !== itemParaExcluir.idItem)
            )
            setItemParaExcluir(null)
        } catch (err) {
            console.error(err)
            alert("Não foi possível excluir o anúncio. Tente novamente.")
        } finally {
            setDeletingId(null)
        }
    }

    if (loadingUser) {
        return <div className="py-10 text-center">Carregando perfil...</div>
    }

    if (!user) {
        return (
            <div className="flex flex-col items-center gap-4 py-16 text-center">
                <h2 className="mt-0 text-xl font-semibold">
                    Você não está conectado
                </h2>
                <p className="text-muted-foreground">
                    Entre na sua conta para acessar seus anúncios.
                </p>
                <Link to="/login">
                    <Button>Entrar</Button>
                </Link>
            </div>
        )
    }

    const itensEncontrados = items.filter(
        (item) => item.status === "encontrado"
    )

    const itensPerdidos = items.filter((item) => item.status === "perdido")

    const itensDevolvidos = items.filter(
        (item) => item.status === "recuperado"
    )

    function renderItems(lista: Item[], mensagemVazia: string) {
        if (loadingItems) {
            return (
                <p className="text-sm text-muted-foreground">
                    Carregando anúncios...
                </p>
            )
        }

        if (error) {
            return <p className="text-sm text-destructive">{error}</p>
        }

        if (lista.length === 0) {
            return (
                <div className="rounded-xl border border-dashed border-neutral-300 bg-white/50 p-8 text-center">
                    <PackageSearch className="mx-auto mb-2 size-8 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">
                        {mensagemVazia}
                    </p>
                </div>
            )
        }

        return (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {lista.map((item) => {
                    const isBusy =
                        deletingId === item.idItem ||
                        returningId === item.idItem

                    return (
                        <div key={item.idItem} className="flex flex-col gap-2">
                            <div className="flex-1">
                                <ItemCard item={item} />
                            </div>

                            <div className="flex flex-col gap-1.5 pt-1">
                                {item.status !== "recuperado" && (
                                    <Button
                                        type="button"
                                        size="sm"
                                        className="h-8 w-full rounded-lg bg-primary text-xs font-semibold text-primary-foreground shadow-xs hover:bg-primary/90"
                                        disabled={isBusy}
                                        onClick={() =>
                                            setItemParaConfirmar(item)
                                        }
                                    >
                                        <CheckCircle2 className="mr-1.5 size-3.5" />
                                        {returningId === item.idItem
                                            ? "Salvando..."
                                            : "Marcar como devolvido"}
                                    </Button>
                                )}

                                <Button
                                    type="button"
                                    size="sm"
                                    className="h-8 w-full rounded-lg bg-red-600 text-xs font-semibold text-white shadow-xs hover:bg-red-700"
                                    disabled={isBusy}
                                    onClick={() => setItemParaExcluir(item)}
                                >
                                    <Trash2 className="mr-1.5 size-3.5" />
                                    {deletingId === item.idItem
                                        ? "Excluindo..."
                                        : "Excluir anúncio"}
                                </Button>
                            </div>
                        </div>
                    )
                })}
            </div>
        )
    }

    return (
        <div className="flex flex-1 flex-col gap-10 bg-[#FFF0D8] px-4 py-8 md:px-8">
            {/* Informações do usuário */}
            <section className="mx-auto w-full max-w-6xl">
                <div className="flex flex-col gap-5 rounded-2xl bg-linear-to-r from-[#FFDD87] to-[#FFCA46] p-6 shadow-sm sm:flex-row sm:items-center">
                    {user.foto ? (
                        <img
                            src={user.foto}
                            alt={`Foto de ${user.nome}`}
                            className="size-24 shrink-0 rounded-full border-4 border-white object-cover"
                        />
                    ) : (
                        <div className="flex size-24 shrink-0 items-center justify-center rounded-full bg-white">
                            <span className="text-3xl font-semibold text-neutral-500">
                                {user.nome.charAt(0).toUpperCase()}
                            </span>
                        </div>
                    )}

                    <div className="flex flex-col gap-1.5">
                        <h1 className="mt-0 text-2xl font-bold text-neutral-900">
                            {user.nome}
                        </h1>

                        <div className="flex items-center gap-2 text-sm text-neutral-700">
                            <Mail className="size-4 shrink-0" />
                            <span>{user.emailUsp}</span>
                        </div>

                        <div className="flex items-center gap-2 text-sm text-neutral-700">
                            <MapPin className="size-4 shrink-0" />
                            <span>{campi[user.campus] || user.campus}</span>
                        </div>

                        <div className="flex items-center gap-2 text-sm text-neutral-700">
                            <CalendarDays className="size-4 shrink-0" />
                            <span>
                                Membro desde{" "}
                                {new Date(
                                    user.dataRegistro
                                ).toLocaleDateString("pt-BR")}
                            </span>
                        </div>
                    </div>
                </div>
            </section>

            {/* Anúncios encontrados */}
            <section className="mx-auto w-full max-w-6xl">
                <h2 className="mt-0 mb-5 text-xl font-semibold text-neutral-900">
                    Itens encontrados ({itensEncontrados.length})
                </h2>

                {renderItems(
                    itensEncontrados,
                    "Você ainda não cadastrou nenhum item encontrado."
                )}
            </section>

            {/* Anúncios perdidos */}
            <section className="mx-auto w-full max-w-6xl">
                <h2 className="mt-0 mb-5 text-xl font-semibold text-neutral-900">
                    Itens perdidos ({itensPerdidos.length})
                </h2>

                {renderItems(
                    itensPerdidos,
                    "Você ainda não cadastrou nenhum item perdido."
                )}
            </section>

            {/* Anúncios devolvidos */}
            <section className="mx-auto w-full max-w-6xl pb-4">
                <h2 className="mt-0 mb-5 text-xl font-semibold text-neutral-900">
                    Itens devolvidos ({itensDevolvidos.length})
                </h2>

                {renderItems(
                    itensDevolvidos,
                    "Nenhum item foi marcado como devolvido ainda."
                )}
            </section>

            {/* Modal de confirmação de devolução */}
            <Dialog
                modal={true}
                open={Boolean(itemParaConfirmar)}
                onOpenChange={(open) => {
                    if (!open && returningId === null) {
                        setItemParaConfirmar(null)
                    }
                }}
            >
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Marcar item como devolvido?</DialogTitle>
                        <DialogDescription>
                            Confirma que o item{" "}
                            <strong>"{itemParaConfirmar?.nome}"</strong> já foi
                            devolvido? Ele será sinalizado como concluído e
                            deixará de aparecer como pendente na listagem
                            principal.
                        </DialogDescription>
                    </DialogHeader>

                    <DialogFooter className="gap-2 sm:justify-end">
                        <Button
                            type="button"
                            variant="outline"
                            className="h-10 px-4 text-sm font-semibold"
                            disabled={returningId !== null}
                            onClick={() => setItemParaConfirmar(null)}
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="button"
                            className="h-10 bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
                            disabled={returningId !== null}
                            onClick={() => void confirmarDevolucao()}
                        >
                            {returningId !== null
                                ? "Salvando..."
                                : "Confirmar devolução"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Modal de confirmação de exclusão */}
            <Dialog
                modal={true}
                open={Boolean(itemParaExcluir)}
                onOpenChange={(open) => {
                    if (!open && deletingId === null) {
                        setItemParaExcluir(null)
                    }
                }}
            >
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Excluir anúncio?</DialogTitle>
                        <DialogDescription>
                            Tem certeza de que deseja excluir permanentemente o
                            anúncio <strong>"{itemParaExcluir?.nome}"</strong>?
                            Esta ação não pode ser desfeita.
                        </DialogDescription>
                    </DialogHeader>

                    <DialogFooter className="gap-2 sm:justify-end">
                        <Button
                            type="button"
                            variant="outline"
                            className="h-10 px-4 text-sm font-semibold"
                            disabled={deletingId !== null}
                            onClick={() => setItemParaExcluir(null)}
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            className="h-10 bg-red-600 px-4 text-sm font-semibold text-white! hover:bg-red-700"
                            style={{ color: "#ffffff" }}
                            disabled={deletingId !== null}
                            onClick={() => void confirmarExclusao()}
                        >
                            {deletingId !== null
                                ? "Excluindo..."
                                : "Confirmar exclusão"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}