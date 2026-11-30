import { useEffect, useState } from "react"
import { Link } from "react-router"
import { CheckCircle2, PackageSearch, Plus, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import ItemCard from "@/components/shared/item-card"
import type { Item, PageResponse } from "@/types/item"
import api from "@/lib/axios"

type FiltroVitrine = "todos" | "encontrado" | "perdido"

export default function Home() {
  const [achados, setAchados] = useState<Item[]>([])
  const [perdidos, setPerdidos] = useState<Item[]>([])
  const [filtro, setFiltro] = useState<FiltroVitrine>("todos")
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadCount, setReloadCount] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    async function carregarItens() {
      setIsLoading(true)
      setError(null)

      try {
        const [resAchados, resPerdidos] = await Promise.all([
          api.get<PageResponse<Item>>("/v1/items/busca/status", {
            signal: controller.signal,
            params: { status: "encontrado", page: 0, size: 12 },
          }),
          api.get<PageResponse<Item>>("/v1/items/busca/status", {
            signal: controller.signal,
            params: { status: "perdido", page: 0, size: 12 },
          }),
        ])

        setAchados(resAchados.data.content)
        setPerdidos(resPerdidos.data.content)
      } catch (requestError) {
        if (controller.signal.aborted) return

        setError(
          "Não foi possível carregar os itens. Verifique sua conexão e tente novamente."
        )
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false)
        }
      }
    }

    void carregarItens()
    return () => controller.abort()
  }, [reloadCount])

  function renderGrid(lista: Item[], mensagemVazia: string) {
    if (isLoading) {
      return (
        <div
          className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6"
          aria-label="Carregando itens"
        >
          {Array.from({ length: 6 }, (_, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-2xl border bg-card"
            >
              <div className="aspect-square animate-pulse bg-muted" />
              <div className="space-y-3 p-4">
                <div className="h-5 w-2/3 animate-pulse rounded bg-muted" />
                <div className="h-10 animate-pulse rounded bg-muted" />
                <div className="h-4 w-1/2 animate-pulse rounded bg-muted" />
              </div>
            </div>
          ))}
        </div>
      )
    }

    if (lista.length === 0) {
      return (
        <div className="rounded-2xl border border-dashed border-neutral-300 bg-white/60 p-10 text-center">
          <PackageSearch className="mx-auto mb-2 size-8 text-muted-foreground" />
          <p className="mt-0 text-sm text-muted-foreground">{mensagemVazia}</p>
        </div>
      )
    }

    return (
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
        {lista.map((item) => (
          <ItemCard key={item.idItem} item={item} />
        ))}
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-10">
      {/* Hero azul */}
      <section className="relative overflow-hidden rounded-3xl bg-[#1B5EA8] px-6 py-14 text-white shadow-md sm:px-12 sm:py-18">
        <div className="relative mx-auto flex max-w-2xl flex-col items-center text-center">
          <h1 className="mt-0 text-3xl font-bold tracking-tight text-white sm:text-5xl">
            Perdeu ou encontrou algo no campus?
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-relaxed text-blue-50/90 sm:text-base">
            Publique objetos encontrados ou avise sobre itens perdidos para
            facilitar a devolução rápida entre estudantes e servidores da USP.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <Link
              to="/cadastro/encontrado"
              className="inline-flex h-11 min-w-42 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground no-underline shadow-sm transition-colors hover:bg-primary/90"
            >
              <CheckCircle2 className="size-4" />
              Achei um item
            </Link>

            <Link
              to="/cadastro/perdido"
              className="inline-flex h-11 min-w-42 items-center justify-center gap-2 rounded-xl bg-white px-6 text-sm font-semibold text-neutral-900 no-underline shadow-sm transition-colors hover:bg-neutral-100"
            >
              <Search className="size-4" />
              Perdi um item
            </Link>
          </div>
        </div>
      </section>

      {/* Barra de filtro rápido */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="mt-0 text-xl font-bold text-neutral-900">
            Publicações ativas
          </h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Todos os campi • Itens já devolvidos são ocultados automaticamente
          </p>
        </div>

        <div className="inline-flex rounded-full border border-black/10 bg-white/80 p-1 shadow-2xs">
          <button
            type="button"
            onClick={() => setFiltro("todos")}
            className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
              filtro === "todos"
                ? "bg-neutral-900 text-white"
                : "text-neutral-600 hover:text-neutral-900"
            }`}
          >
            Todos ({achados.length + perdidos.length})
          </button>
          <button
            type="button"
            onClick={() => setFiltro("encontrado")}
            className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
              filtro === "encontrado"
                ? "bg-emerald-600 text-white"
                : "text-neutral-600 hover:text-neutral-900"
            }`}
          >
            Achados ({achados.length})
          </button>
          <button
            type="button"
            onClick={() => setFiltro("perdido")}
            className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
              filtro === "perdido"
                ? "bg-rose-600 text-white"
                : "text-neutral-600 hover:text-neutral-900"
            }`}
          >
            Perdidos ({perdidos.length})
          </button>
        </div>
      </div>

      {error ? (
        <div
          role="alert"
          className="rounded-2xl border border-destructive/30 bg-white p-8 text-center shadow-xs"
        >
          <p className="mt-0 mb-4 text-sm text-destructive">{error}</p>
          <Button onClick={() => setReloadCount((count) => count + 1)}>
            Tentar novamente
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-10">
          {(filtro === "todos" || filtro === "encontrado") && (
            <section aria-labelledby="itens-achados-titulo">
              <div className="mb-5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="inline-block size-2.5 rounded-full bg-emerald-500" />
                  <h3
                    id="itens-achados-titulo"
                    className="mt-0 text-lg font-semibold text-neutral-900"
                  >
                    Itens Achados ({achados.length})
                  </h3>
                </div>

                <Link
                  to="/cadastro/encontrado"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 no-underline hover:underline"
                >
                  <Plus className="size-3.5" />
                  Publicar achado
                </Link>
              </div>

              {renderGrid(
                achados,
                "Nenhum item achado aguardando dono no momento."
              )}
            </section>
          )}

          {(filtro === "todos" || filtro === "perdido") && (
            <section aria-labelledby="itens-perdidos-titulo" className="pb-4">
              <div className="mb-5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="inline-block size-2.5 rounded-full bg-rose-500" />
                  <h3
                    id="itens-perdidos-titulo"
                    className="mt-0 text-lg font-semibold text-neutral-900"
                  >
                    Itens Perdidos ({perdidos.length})
                  </h3>
                </div>

                <Link
                  to="/cadastro/perdido"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 no-underline hover:underline"
                >
                  <Plus className="size-3.5" />
                  Publicar perdido
                </Link>
              </div>

              {renderGrid(
                perdidos,
                "Nenhum item perdido cadastrado no momento."
              )}
            </section>
          )}
        </div>
      )}
    </div>
  )
}