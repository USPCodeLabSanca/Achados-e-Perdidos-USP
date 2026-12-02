import { useQuery } from "@tanstack/react-query"
import { Link, useSearchParams } from "react-router"
import {
  ChevronLeft,
  MapPin,
  PackageSearch,
  RotateCcw,
  Search,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import ItemCard from "@/components/shared/item-card"
import type { Item, PageResponse } from "@/types/item"
import { campi, selectCampi } from "@/lib/utils"
import api from "@/lib/axios"

type FiltroStatus = "todos" | "encontrado" | "perdido"
type Ordenacao = "recentes" | "antigos"

const campusOptions = selectCampi.map((c) =>
  c.value === null ? { ...c, label: "Todos os campi" } : c
)

const statusOptions: { label: string; value: FiltroStatus }[] = [
  { label: "Todos os itens", value: "todos" },
  { label: "Achados", value: "encontrado" },
  { label: "Perdidos", value: "perdido" },
]

const sortOptions: { label: string; value: Ordenacao }[] = [
  { label: "Mais recentes", value: "recentes" },
  { label: "Mais antigos", value: "antigos" },
]

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams()

  const nome = (searchParams.get("nome") ?? "").trim()
  const local = (searchParams.get("local") ?? "").trim()
  const campus = searchParams.get("campus")
  const tipo = searchParams.get("tipo")
  const status = (searchParams.get("status") as FiltroStatus) || "todos"
  const ordem = (searchParams.get("ordem") as Ordenacao) || "recentes"

  function updateParam(key: string, value: string | null) {
    const next = new URLSearchParams(searchParams)
    if (value?.trim()) {
      next.set(key, value.trim())
    } else {
      next.delete(key)
    }
    setSearchParams(next, { replace: true })
  }

  const { data: items = [], isLoading, isError, refetch } = useQuery({
    queryKey: ["items", "search", { nome, local, campus }],
    queryFn: async ({ signal }) => {
      const endpoint = nome
        ? "/v1/items/busca/nome"
        : local || campus
          ? "/v1/items"
          : "/v1/items/recentes"

      const params = nome
        ? { nome, ...(campus && { campus }), page: 0, size: 50 }
        : local
          ? { local, page: 0, size: 50 }
          : campus
            ? { campus, page: 0, size: 50 }
            : { page: 0, size: 30 }

      const { data: page } = await api.get<PageResponse<Item>>(endpoint, {
        signal,
        params,
      })

      const localLower = local.toLowerCase()
      return page.content.filter(
        (item) =>
          item.status !== "recuperado" &&
          (!campus || item.campus === campus) &&
          (!nome || !localLower || (item.local ?? "").toLowerCase().includes(localLower))
      )
    },
  })

  const categories = Array.from(
    items.reduce((map, item) => map.set(item.tipo, (map.get(item.tipo) ?? 0) + 1), new Map<string, number>())
  ).sort((a, b) => b[1] - a[1])

  const filtered = items.filter(
    (item) => (status === "todos" || item.status === status) && (!tipo || item.tipo === tipo)
  )
  const filteredItems = ordem === "antigos" ? [...filtered].reverse() : filtered

  const campusLabel = campus ? (campi[campus] ?? campus) : null
  const heading =
    nome && campusLabel
      ? `"${nome}" em ${campusLabel}`
      : nome
        ? `"${nome}"`
        : campusLabel
          ? `Itens em ${campusLabel}`
          : "Todos os itens"

  const temFiltro = Boolean(nome || local || campus || tipo || status !== "todos")

  return (
    <div className="flex w-full flex-col gap-5 py-2">
      <div>
        <Link
          to="/"
          className="inline-flex items-center gap-1 text-sm font-medium text-muted-foreground no-underline hover:text-foreground"
        >
          <ChevronLeft className="size-4" />
          Início
        </Link>
      </div>

      <div className="grid w-full items-start gap-8 lg:grid-cols-[300px_1fr]">
        {/* Sidebar de filtros */}
        <aside className="flex flex-col gap-6 rounded-2xl border border-border/60 bg-card p-5 shadow-2xs">
          {/* Categorias */}
          <div className="flex flex-col gap-2">
            <h3 className="mt-0 text-sm font-semibold">Categoria</h3>
            <div className="flex flex-col gap-1">
              <Button
                type="button"
                variant={!tipo ? "default" : "ghost"}
                onClick={() => updateParam("tipo", null)}
                className="w-full justify-between"
              >
                <span>Todas</span>
                <span className="text-xs">({items.length})</span>
              </Button>

              {categories.map(([cat, count]) => (
                <Button
                  key={cat}
                  type="button"
                  variant={tipo === cat ? "default" : "ghost"}
                  onClick={() => updateParam("tipo", tipo === cat ? null : cat)}
                  className="w-full justify-between"
                >
                  <span className="truncate">{cat}</span>
                  <span className="text-xs">({count})</span>
                </Button>
              ))}
            </div>
          </div>

          {/* Campus */}
          <div className="flex flex-col gap-2 border-t pt-4">
            <h3 className="mt-0 text-sm font-semibold">Campus</h3>
            <Select
              items={campusOptions}
              value={campus}
              onValueChange={(val) => updateParam("campus", val)}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {campusOptions.map((c) => (
                    <SelectItem key={c.value} value={c.value}>
                      {c.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          {/* Local */}
          <form
            key={local}
            onSubmit={(e) => {
              e.preventDefault()
              const val = new FormData(e.currentTarget).get("local")
              updateParam("local", typeof val === "string" ? val : null)
            }}
            className="flex flex-col gap-2 border-t pt-4"
          >
            <h3 className="mt-0 text-sm font-semibold">Local</h3>
            <div className="flex items-center gap-2">
              <div className="relative flex flex-1 items-center">
                <MapPin className="pointer-events-none absolute left-2.5 size-4 text-muted-foreground" />
                <Input
                  name="local"
                  defaultValue={local}
                  placeholder="Ex.: ICMC, Bandejão"
                  aria-label="Filtrar por local"
                  className="pl-8"
                />
              </div>
              <Button type="submit" size="icon" aria-label="Pesquisar local">
                <Search className="size-4" />
              </Button>
            </div>
          </form>

          {/* Situação */}
          <div className="flex flex-col gap-2 border-t pt-4">
            <h3 className="mt-0 text-sm font-semibold">Situação</h3>
            <div className="flex flex-wrap gap-1.5">
              {statusOptions.map((opt) => (
                <Button
                  key={opt.value}
                  type="button"
                  size="sm"
                  variant={status === opt.value ? "default" : "outline"}
                  onClick={() =>
                    updateParam("status", opt.value === "todos" ? null : opt.value)
                  }
                  className="rounded-full"
                >
                  {opt.label}
                </Button>
              ))}
            </div>
          </div>

          {/* Ordenar por */}
          <div className="flex flex-col gap-2 border-t pt-4">
            <h3 className="mt-0 text-sm font-semibold">Ordenar por</h3>
            <div className="flex flex-wrap gap-1.5">
              {sortOptions.map((opt) => (
                <Button
                  key={opt.value}
                  type="button"
                  size="sm"
                  variant={ordem === opt.value ? "default" : "outline"}
                  onClick={() =>
                    updateParam("ordem", opt.value === "recentes" ? null : opt.value)
                  }
                  className="rounded-full"
                >
                  {opt.label}
                </Button>
              ))}
            </div>
          </div>

          {temFiltro && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setSearchParams({}, { replace: true })}
              className="w-full"
            >
              <RotateCcw className="mr-1.5 size-3.5" />
              Limpar filtros
            </Button>
          )}
        </aside>

        {/* Resultados à direita */}
        <section className="flex min-w-0 flex-col gap-5">
          <div>
            <h1 className="mt-0 text-2xl font-bold">{heading}</h1>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {isLoading
                ? "Buscando..."
                : `${filteredItems.length} ${
                    filteredItems.length === 1 ? "resultado" : "resultados"
                  }`}
            </p>
          </div>

          {isError ? (
            <div
              role="alert"
              className="rounded-2xl border border-destructive/30 bg-card p-8 text-center"
            >
              <p className="mt-0 mb-4 text-sm text-destructive">
                Não foi possível carregar os resultados. Tente novamente.
              </p>
              <Button onClick={() => void refetch()}>Tentar novamente</Button>
            </div>
          ) : isLoading ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
              {Array.from({ length: 10 }, (_, idx) => (
                <div
                  key={idx}
                  className="overflow-hidden rounded-2xl border bg-card"
                >
                  <div className="aspect-square animate-pulse bg-muted" />
                  <div className="space-y-2.5 p-3">
                    <div className="h-4 w-2/3 animate-pulse rounded bg-muted" />
                    <div className="h-4 w-1/2 animate-pulse rounded bg-muted" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-neutral-300 bg-card/60 p-12 text-center">
              <PackageSearch className="mx-auto mb-3 size-10 text-muted-foreground" />
              <h2 className="mt-0 text-lg font-semibold">
                Nenhum item encontrado
              </h2>
              <p className="mt-1 mb-4 text-sm text-muted-foreground">
                Tente ajustar os filtros ou buscar por outro termo.
              </p>
              {temFiltro && (
                <Button onClick={() => setSearchParams({}, { replace: true })}>
                  Limpar filtros
                </Button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
              {filteredItems.map((item) => (
                <ItemCard key={item.idItem} item={item} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
