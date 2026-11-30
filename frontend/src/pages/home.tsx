import { useEffect, useState } from "react"
import { Link } from "react-router"
import {
  CheckCircle2,
  MapPin,
  PackageSearch,
  Plus,
  RotateCcw,
  Search,
  X,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import ItemCard from "@/components/shared/item-card"
import type { Item, PageResponse } from "@/types/item"
import api from "@/lib/axios"

type FiltroVitrine = "todos" | "encontrado" | "perdido"

export default function Home() {
  const [buscaNome, setBuscaNome] = useState("")
  const [buscaLocal, setBuscaLocal] = useState("")
  const [debouncedNome, setDebouncedNome] = useState("")
  const [debouncedLocal, setDebouncedLocal] = useState("")

  const [achados, setAchados] = useState<Item[]>([])
  const [perdidos, setPerdidos] = useState<Item[]>([])
  const [filtro, setFiltro] = useState<FiltroVitrine>("todos")
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadCount, setReloadCount] = useState(0)

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedNome(buscaNome.trim())
      setDebouncedLocal(buscaLocal.trim())
    }, 300)

    return () => window.clearTimeout(timer)
  }, [buscaNome, buscaLocal])

  function limparFiltros() {
    setBuscaNome("")
    setBuscaLocal("")
    setDebouncedNome("")
    setDebouncedLocal("")
    setFiltro("todos")
  }

  useEffect(() => {
    const controller = new AbortController()

    async function carregarItens() {
      setIsLoading(true)
      setError(null)

      try {
        if (debouncedNome) {
          const response = await api.get<PageResponse<Item>>(
            "/v1/items/busca/nome",
            {
              signal: controller.signal,
              params: { nome: debouncedNome, page: 0, size: 50 },
            }
          )

          let resultados = response.data.content.filter(
            (item) => item.status !== "recuperado"
          )

          if (debouncedLocal) {
            const termoLocal = debouncedLocal.toLowerCase()
            resultados = resultados.filter((item) =>
              (item.local ?? "").toLowerCase().includes(termoLocal)
            )
          }

          setAchados(
            resultados.filter((item) => item.status === "encontrado")
          )
          setPerdidos(resultados.filter((item) => item.status === "perdido"))
          return
        }

        if (debouncedLocal) {
          const response = await api.get<PageResponse<Item>>("/v1/items", {
            signal: controller.signal,
            params: { local: debouncedLocal, page: 0, size: 50 },
          })

          const resultados = response.data.content.filter(
            (item) => item.status !== "recuperado"
          )

          setAchados(
            resultados.filter((item) => item.status === "encontrado")
          )
          setPerdidos(resultados.filter((item) => item.status === "perdido"))
          return
        }

        if (filtro === "encontrado") {
          const resAchados = await api.get<PageResponse<Item>>(
            "/v1/items/busca/status",
            {
              signal: controller.signal,
              params: { status: "encontrado", page: 0, size: 28 },
            }
          )
          setAchados(resAchados.data.content)
          setPerdidos([])
          return
        }

        if (filtro === "perdido") {
          const resPerdidos = await api.get<PageResponse<Item>>(
            "/v1/items/busca/status",
            {
              signal: controller.signal,
              params: { status: "perdido", page: 0, size: 28 },
            }
          )
          setAchados([])
          setPerdidos(resPerdidos.data.content)
          return
        }

        const [resAchados, resPerdidos] = await Promise.all([
          api.get<PageResponse<Item>>("/v1/items/busca/status", {
            signal: controller.signal,
            params: { status: "encontrado", page: 0, size: 14 },
          }),
          api.get<PageResponse<Item>>("/v1/items/busca/status", {
            signal: controller.signal,
            params: { status: "perdido", page: 0, size: 14 },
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
  }, [debouncedNome, debouncedLocal, filtro, reloadCount])

  const temFiltroAtivo =
    Boolean(buscaNome) || Boolean(buscaLocal) || filtro !== "todos"

  const nenhumResultadoGeral =
    !isLoading && !error && achados.length === 0 && perdidos.length === 0

  function renderGrid(lista: Item[], mensagemVazia: string) {
    if (isLoading) {
      return (
        <div
          className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-7"
          aria-label="Carregando itens"
        >
          {Array.from({ length: 7 }, (_, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-2xl border bg-card"
            >
              <div className="aspect-square animate-pulse bg-muted" />
              <div className="space-y-2.5 p-3">
                <div className="h-4 w-2/3 animate-pulse rounded bg-muted" />
                <div className="h-8 animate-pulse rounded bg-muted" />
                <div className="h-3.5 w-1/2 animate-pulse rounded bg-muted" />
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
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-7">
        {lista.map((item) => (
          <ItemCard key={item.idItem} item={item} />
        ))}
      </div>
    )
  }

  return (
    <div className="flex w-full flex-col gap-8">
      {/* Hero azul */}
      <section className="relative w-full overflow-hidden rounded-3xl bg-[#1B5EA8] px-6 py-14 text-white shadow-md sm:px-12 sm:py-18">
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

      {/* Painel unificado de busca e filtros na mesma largura do Hero */}
      <section
        aria-label="Busca e filtros da listagem"
        className="flex w-full flex-col gap-4 rounded-2xl border border-black/5 bg-white/85 p-4 shadow-2xs sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="mt-0 text-xl font-bold text-neutral-900">
              Publicações ativas
            </h2>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Busque pelo nome ou filtre por status e local
            </p>
          </div>

          <div className="inline-flex rounded-full border border-black/10 bg-[#FFF0D8]/70 p-1">
            <button
              type="button"
              onClick={() => setFiltro("todos")}
              className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                filtro === "todos"
                  ? "bg-neutral-900 text-white"
                  : "text-neutral-700 hover:text-neutral-900"
              }`}
            >
              Todos
            </button>
            <button
              type="button"
              onClick={() => setFiltro("encontrado")}
              className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                filtro === "encontrado"
                  ? "bg-emerald-600 text-white"
                  : "text-neutral-700 hover:text-neutral-900"
              }`}
            >
              Achados
            </button>
            <button
              type="button"
              onClick={() => setFiltro("perdido")}
              className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                filtro === "perdido"
                  ? "bg-rose-600 text-white"
                  : "text-neutral-700 hover:text-neutral-900"
              }`}
            >
              Perdidos
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-[1.5fr_1fr_auto]">
          {/* Busca por nome */}
          <div className="relative flex items-center">
            <Search className="pointer-events-none absolute left-3.5 size-4 text-muted-foreground" />
            <input
              type="text"
              value={buscaNome}
              onChange={(e) => setBuscaNome(e.target.value)}
              placeholder="Buscar item pelo nome (ex.: garrafa, carregador, chave)..."
              aria-label="Buscar item pelo nome"
              className="h-10 w-full rounded-xl border border-black/10 bg-white pr-9 pl-10 text-sm text-neutral-900 outline-none transition-colors placeholder:text-muted-foreground focus:border-[#1B5EA8]"
            />
            {buscaNome && (
              <button
                type="button"
                onClick={() => setBuscaNome("")}
                aria-label="Limpar busca por nome"
                className="absolute right-3 cursor-pointer text-muted-foreground hover:text-neutral-900"
              >
                <X className="size-4" />
              </button>
            )}
          </div>

          {/* Filtro por local */}
          <div className="relative flex items-center">
            <MapPin className="pointer-events-none absolute left-3.5 size-4 text-muted-foreground" />
            <input
              type="text"
              list="locais-sugeridos"
              value={buscaLocal}
              onChange={(e) => setBuscaLocal(e.target.value)}
              placeholder="Filtrar por local (ex.: ICMC, Bandejão)..."
              aria-label="Filtrar por local"
              className="h-10 w-full rounded-xl border border-black/10 bg-white pr-9 pl-10 text-sm text-neutral-900 outline-none transition-colors placeholder:text-muted-foreground focus:border-[#1B5EA8]"
            />
            <datalist id="locais-sugeridos">
              <option value="ICMC" />
              <option value="EESC" />
              <option value="Bandejão" />
              <option value="Biblioteca" />
              <option value="IFSC" />
              <option value="IQSC" />
              <option value="Poli" />
              <option value="FEA" />
            </datalist>
            {buscaLocal && (
              <button
                type="button"
                onClick={() => setBuscaLocal("")}
                aria-label="Limpar filtro por local"
                className="absolute right-3 cursor-pointer text-muted-foreground hover:text-neutral-900"
              >
                <X className="size-4" />
              </button>
            )}
          </div>

          {/* Botão fixo de limpar filtros */}
          <Button
            type="button"
            disabled={!temFiltroAtivo}
            onClick={limparFiltros}
            className="h-10 rounded-xl bg-neutral-200 px-4 text-sm font-semibold text-neutral-900 hover:bg-neutral-300 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RotateCcw className="mr-1.5 size-4" />
            Limpar filtros
          </Button>
        </div>
      </section>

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
      ) : nenhumResultadoGeral ? (
        <div className="rounded-2xl border border-dashed border-neutral-300 bg-white/70 p-12 text-center">
          <PackageSearch className="mx-auto mb-3 size-10 text-muted-foreground" />
          <h3 className="mt-0 text-lg font-semibold text-neutral-900">
            Nenhum item encontrado
          </h3>
          <p className="mt-1 mb-5 text-sm text-muted-foreground">
            Não encontramos publicações para os filtros selecionados. Tente outro
            termo ou limpe os filtros ativos.
          </p>
          <Button
            type="button"
            disabled={!temFiltroAtivo}
            onClick={limparFiltros}
            className="rounded-xl bg-primary font-semibold text-primary-foreground hover:bg-primary/90"
          >
            Limpar filtros
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-8">
          {(filtro === "todos" || filtro === "encontrado") && (
            <section aria-labelledby="itens-achados-titulo">
              <div className="mb-4 flex items-center justify-between gap-3">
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
                "Nenhum item achado corresponde aos filtros aplicados."
              )}
            </section>
          )}

          {(filtro === "todos" || filtro === "perdido") && (
            <section aria-labelledby="itens-perdidos-titulo" className="pb-4">
              <div className="mb-4 flex items-center justify-between gap-3">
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
                "Nenhum item perdido corresponde aos filtros aplicados."
              )}
            </section>
          )}
        </div>
      )}
    </div>
  )
}