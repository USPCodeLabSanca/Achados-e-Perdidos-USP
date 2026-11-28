
import React from "react"
import { Link } from "react-router"
import { MapPin, Mail, CalendarDays, PackageSearch } from "lucide-react"
import { Button } from "@/components/ui/button"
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

    async function excluirItem(item: Item) {
        const confirmou = window.confirm(
            `Tem certeza de que deseja excluir o anúncio "${item.nome}"?`
        )

        if (!confirmou) return

        try {
            setDeletingId(item.idItem)

            await api.delete(`/v1/items/${item.idItem}`)

            setItems((itensAtuais) =>
                itensAtuais.filter((i) => i.idItem !== item.idItem)
            )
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
                <h2 className="text-xl font-semibold">Você não está conectado</h2>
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

    const itensPerdidos = items.filter(
        (item) => item.status === "perdido"
    )

    function renderItems(lista: Item[], mensagemVazia: string) {
        if (loadingItems) {
            return <p className="text-sm text-muted-foreground">Carregando anúncios...</p>
        }

        if (error) {
            return <p className="text-sm text-destructive">{error}</p>
        }

        if (lista.length === 0) {
            return (
                <div className="rounded-xl border border-dashed p-8 text-center">
                    <PackageSearch className="mx-auto mb-2 size-8 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">{mensagemVazia}</p>
                </div>
            )
        }

        return (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {lista.map((item) => (
                    <div key={item.idItem} className="flex flex-col gap-2">
                        <ItemCard item={item} />

                        <Button
                            type="button"
                            variant="ghost"
                            className="self-end text-red-600 hover:bg-red-50 hover:text-red-700"
                            disabled={deletingId === item.idItem}
                            onClick={() => excluirItem(item)}
                        >
                            {deletingId === item.idItem
                                ? "Excluindo..."
                                : "Excluir anúncio"}
                        </Button>
                    </div>
                ))}
            </div>
        )
    }

    return (
        <div className="flex flex-1 flex-col gap-10 bg-[#FFF0D8]">
            {/* Informações do usuário */}
            <section className="mx-auto w-full max-w-6xl">
                <div className="flex flex-col gap-5 rounded-2xl bg-linear-to-r from-[#FFDD87] to-[#FFCA46] p-6 sm:flex-row sm:items-center">
                    {user.foto ? (
                        <img
                            src={user.foto}
                            alt={`Foto de ${user.nome}`}
                            className="size-24 rounded-full border-4 border-white object-cover"
                        />
                    ) : (
                        <div className="flex size-24 items-center justify-center rounded-full bg-white">
                            <span className="text-3xl font-semibold text-neutral-500">
                                {user.nome.charAt(0).toUpperCase()}
                            </span>
                        </div>
                    )}

                    <div className="flex flex-col gap-2">
                        <h1 className="text-2xl font-bold">{user.nome}</h1>

                        <div className="flex items-center gap-2 text-sm text-neutral-700">
                            <Mail className="size-4" />
                            <span>{user.emailUsp}</span>
                        </div>

                        <div className="flex items-center gap-2 text-sm text-neutral-700">
                            <MapPin className="size-4" />
                            <span>{campi[user.campus] || user.campus}</span>
                        </div>

                        <div className="flex items-center gap-2 text-sm text-neutral-700">
                            <CalendarDays className="size-4" />
                            <span>
                                Membro desde{" "}
                                {new Date(user.dataRegistro).toLocaleDateString("pt-BR")}
                            </span>
                        </div>
                    </div>
                </div>
            </section>

            {/* Anúncios encontrados */}
            <section className="mx-auto w-full max-w-6xl">
                <h2 className="mb-5 text-xl font-semibold">
                    Itens encontrados ({itensEncontrados.length})
                </h2>

                {renderItems(
                    itensEncontrados,
                    "Você ainda não cadastrou nenhum item encontrado."
                )}
            </section>

            {/* Anúncios perdidos */}
            <section className="mx-auto w-full max-w-6xl">
                <h2 className="mb-5 text-xl font-semibold">
                    Itens perdidos ({itensPerdidos.length})
                </h2>

                {renderItems(
                    itensPerdidos,
                    "Você ainda não cadastrou nenhum item perdido."
                )}
            </section>
        </div>
    )
}
