import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { Link } from "react-router"
import {
  CheckCircle2,
  PackageSearch,
  Plus,
  Search,
} from "lucide-react"
import { Button, buttonVariants } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import ItemCard from "@/components/shared/item-card"
import type { Item, PageResponse } from "@/types/item"
import { cn } from "@/lib/utils"
import api from "@/lib/axios"

type FiltroVitrine = "todos" | "encontrado" | "perdido"

const CAMPI_FILTROS = [
  { value: "piracicaba", label: "Piracicaba", icon: "/campi/piracicaba.svg" },
  { value: "lorena", label: "Lorena", icon: "/campi/lorena.svg" },
  { value: "bauru", label: "Bauru", icon: "/campi/bauru.svg" },
  { value: "sp_butanta", label: "São Paulo", icon: "/campi/sao_paulo.svg" },
  { value: "pirassununga", label: "Pirassununga", icon: "/campi/pirassununga.svg" },
  { value: "sao_carlos", label: "São Carlos", icon: "/campi/sao_carlos.svg" },
  { value: "ribeirao_preto", label: "Ribeirão Preto", icon: "/campi/ribeirao_preto.svg" },
] as const

function Star({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 200 200"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    >
      <polygon points="100,2 117.3,46.7 157.6,20.7 145.3,67.1 193.2,69.7 156,100 193.2,130.3 145.3,132.9 157.6,179.3 117.3,153.3 100,198 82.7,153.3 42.4,179.3 54.7,132.9 6.8,130.3 44,100 6.8,69.7 54.7,67.1 42.4,20.7 82.7,46.7" fill="currentColor" />
    </svg>
  )
}

export default function Home() {
  const [filtro, setFiltro] = useState<FiltroVitrine>("todos")

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["items", "home"],
    queryFn: async ({ signal }) => {
      const [resAchados, resPerdidos] = await Promise.all([
        api.get<PageResponse<Item>>("/v1/items/busca/status", {
          signal,
          params: { status: "encontrado", page: 0, size: 14 },
        }),
        api.get<PageResponse<Item>>("/v1/items/busca/status", {
          signal,
          params: { status: "perdido", page: 0, size: 14 },
        }),
      ])

      return {
        achados: resAchados.data.content,
        perdidos: resPerdidos.data.content,
      }
    },
  })

  const achados = data?.achados ?? []
  const perdidos = data?.perdidos ?? []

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
    <div className="flex w-full flex-col gap-8 pt-[280px]">
      {/* Hero */}
      <section className="absolute top-0 left-0 right-0">
        <div className="relative flex h-96 flex-col items-center justify-center gap-4 overflow-hidden bg-sky-500 px-4">
          <Star className="absolute -bottom-14 -left-14 size-36 -rotate-6 text-[#FFB800] sm:-bottom-16 sm:-left-16 sm:size-60 md:size-68" />
          <Star className="absolute top-10 -right-14 size-36 rotate-12 text-[#4905FF] sm:top-6 sm:-right-20 sm:size-64 md:top-8 md:-right-20 md:size-72" />

          <div className="relative z-10 flex flex-col items-center justify-center gap-4">
            <h1 className="text-center text-4xl font-medium text-white sm:text-6xl">
              Perdeu ou encontrou algo no campus?
            </h1>

            <div className="flex flex-wrap items-center justify-center gap-3.5">
              <Link
                to="/cadastro?status=encontrado"
                className="inline-flex h-11 min-w-42 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground no-underline shadow-sm transition-colors hover:bg-primary/90"
              >
                <CheckCircle2 className="size-4" />
                Achei um item
              </Link>

              <Link
                to="/cadastro?status=perdido"
                className="inline-flex h-11 min-w-42 items-center justify-center gap-2 rounded-xl bg-white px-6 text-sm font-semibold text-neutral-900 no-underline shadow-sm transition-colors hover:bg-neutral-100"
              >
                <Search className="size-4" />
                Perdi um item
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Botões de filtro por campus */}
      <section
        aria-label="Filtrar por campus"
        className="mx-auto mt-6 flex flex-wrap justify-center w-full max-w-[1500px] gap-8"
      >
        {CAMPI_FILTROS.map((campus) => (
          <Link
            key={campus.value}
            to={`/busca?campus=${campus.value}`}
            className={cn(
              buttonVariants({ variant: "default" }),
              "w-42 flex h-auto flex-col items-center justify-center gap-2 rounded-2xl px-3 py-3.5 no-underline transition-all hover:-translate-y-0.5 hover:shadow-sm"
            )}
          >
            <img
              src={campus.icon}
              alt=""
              className="mt-0 h-11 w-auto object-contain rounded-none"
            />
            <span className="text-center text-xs font-medium">
              {campus.label}
            </span>
          </Link>
        ))}
      </section>

      {/* Cabeçalho e filtro por status */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="itens-recentes-titulo" className="mt-0 font-semibold">
            Itens recentes
          </h2>
          <span className="text-sm text-muted-foreground">Todos os campi</span>
        </div>

        <Tabs
          value={filtro}
          onValueChange={(value) => setFiltro(value as FiltroVitrine)}
        >
          <TabsList>
            <TabsTrigger value="todos">
              Todos ({achados.length + perdidos.length})
            </TabsTrigger>
            <TabsTrigger value="encontrado">
              Achados ({achados.length})
            </TabsTrigger>
            <TabsTrigger value="perdido">
              Perdidos ({perdidos.length})
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {isError ? (
        <div
          role="alert"
          className="rounded-2xl border border-destructive/30 bg-card p-8 text-center shadow-xs"
        >
          <p className="mt-0 mb-4 text-sm text-destructive">
            Não foi possível carregar os itens. Verifique sua conexão e tente novamente.
          </p>
          <Button onClick={() => void refetch()}>
            Tentar novamente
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
                    className="mt-0 text-lg font-semibold text-foreground"
                  >
                    Itens Achados ({achados.length})
                  </h3>
                </div>

                <Link
                  to="/cadastro?status=encontrado"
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
                    className="mt-0 text-lg font-semibold text-foreground"
                  >
                    Itens Perdidos ({perdidos.length})
                  </h3>
                </div>

                <Link
                  to="/cadastro?status=perdido"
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