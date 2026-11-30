import React from "react"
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
  const { user } = useAuth()

  const stateItem = (location.state as { item?: Item } | null)?.item ?? null
  const [item, setItem] = React.useState<Item | null>(stateItem)
  const [loading, setLoading] = React.useState(!stateItem && Boolean(id))
  const [confirmReturnOpen, setConfirmReturnOpen] = React.useState(false)
  const [confirmDeleteOpen, setConfirmDeleteOpen] = React.useState(false)
  const [submitting, setSubmitting] = React.useState(false)
  const [deleting, setDeleting] = React.useState(false)

  React.useEffect(() => {
    if (stateItem) {
      setItem(stateItem)
      setLoading(false)
      return
    }

    if (!id) return

    const controller = new AbortController()

    async function buscarItem() {
      setLoading(true)
      try {
        const { data } = await api.get<Item>(`/v1/items/${id}`, {
          signal: controller.signal,
        })
        setItem(data)
      } catch (err) {
        if (!controller.signal.aborted) {
          console.error(err)
          setItem(null)
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    void buscarItem()

    return () => controller.abort()
  }, [id, stateItem])

  async function confirmarDevolucao() {
    if (!item) return

    try {
      setSubmitting(true)
      const { data } = await api.patch<Item>(`/v1/items/${item.idItem}`, {
        status: "recuperado",
      })
      setItem(data)
      setConfirmReturnOpen(false)
    } catch (err) {
      console.error(err)
      alert("Não foi possível marcar o item como devolvido. Tente novamente.")
    } finally {
      setSubmitting(false)
    }
  }

  async function confirmarExclusao() {
    if (!item) return

    try {
      setDeleting(true)
      await api.delete(`/v1/items/${item.idItem}`)
      setConfirmDeleteOpen(false)
      navigate("/", { replace: true })
    } catch (err) {
      console.error(err)
      alert("Não foi possível excluir o anúncio. Tente novamente.")
    } finally {
      setDeleting(false)
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#FFF0D8] px-4 py-12 text-center">
        Carregando informações do item...
      </main>
    )
  }

  if (!item) {
    return (
      <main className="min-h-screen bg-[#FFF0D8] px-4 py-12">
        <div className="mx-auto max-w-2xl rounded-2xl bg-white p-8 text-center shadow-sm">
          <PackageSearch className="mx-auto mb-4 size-12 text-muted-foreground" />

          <h1 className="mb-2 text-2xl font-bold">Item não encontrado</h1>

          <p className="mb-6 text-muted-foreground">
            Não foi possível carregar as informações deste item. Volte à página
            inicial e tente novamente.
          </p>

          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-5 py-3 font-semibold text-white no-underline transition-colors hover:bg-violet-700"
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
    <main className="min-h-screen bg-[#FFF0D8] px-4 py-8 md:px-8">
      <div className="mx-auto max-w-6xl">
        <Link
          to="/"
          className="mb-6 inline-flex items-center gap-2 font-medium text-violet-700 no-underline hover:text-violet-900"
        >
          <ArrowLeft className="size-5" />
          Voltar para a página inicial
        </Link>

        <div className="grid items-start gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          {/* Foto do item */}
          <section className="self-start overflow-hidden rounded-2xl bg-white shadow-sm">
            {item.foto ? (
              <img
                src={item.foto}
                alt={item.nome}
                className="mt-0 block h-auto max-h-[600px] w-full rounded-none object-contain"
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
            <section className="rounded-2xl bg-white p-6 shadow-sm">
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

              <h1 className="mb-5 text-3xl font-bold text-neutral-900">
                {item.nome}
              </h1>

              {isDevolvido && (
                <div className="mb-5 rounded-xl bg-slate-100 px-4 py-3 text-sm text-slate-700">
                  Este caso foi encerrado e o item já foi marcado como
                  devolvido.
                </div>
              )}

              <div className="mb-5 space-y-3 text-sm text-muted-foreground">
                <div className="flex items-center gap-3">
                  <MapPin className="size-5 shrink-0 text-violet-600" />
                  <span>{item.local?.trim() || "Local não informado"}</span>
                </div>

                <div className="flex items-center gap-3">
                  <CalendarDays className="size-5 shrink-0 text-violet-600" />
                  <span>{formatarData(item.dataOcorrencia)}</span>
                </div>
              </div>

              <div className="border-t pt-5">
                <h2 className="mb-3 text-lg font-semibold text-neutral-900">
                  Descrição
                </h2>

                <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-muted-foreground">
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
                    className="h-11 w-full rounded-xl bg-red-600 text-sm font-semibold !text-white shadow-xs hover:bg-red-700"
                    disabled={submitting || deleting}
                    onClick={() => setConfirmDeleteOpen(true)}
                  >
                    <Trash2 className="mr-2 size-4" />
                    Excluir anúncio
                  </Button>
                </div>
              )}
            </section>

            {/* Informações de quem cadastrou */}
            <section className="rounded-2xl bg-white p-6 shadow-sm">
              <h2 className="mb-5 text-lg font-semibold text-neutral-900">
                Cadastrado por
              </h2>

              <div className="mb-5 flex items-center gap-3">
                {item.criadorFoto ? (
                  <img
                    src={item.criadorFoto}
                    alt={item.criadorNome}
                    className="size-12 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex size-12 items-center justify-center rounded-full bg-violet-100 text-violet-700">
                    <UserRound className="size-6" />
                  </div>
                )}

                <span className="font-semibold text-neutral-900">
                  {item.criadorNome}
                </span>
              </div>

              <div className="space-y-4 text-sm">
                <a
                  href={`mailto:${item.criadorEmail}`}
                  className="flex items-center gap-3 break-all text-violet-700 no-underline hover:underline"
                >
                  <Mail className="size-5 shrink-0" />
                  {item.criadorEmail}
                </a>

                {item.criadorTelefone && (
                  <a
                    href={`tel:${item.criadorTelefone}`}
                    className="flex items-center gap-3 text-violet-700 no-underline hover:underline"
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
                    className={`inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold text-white no-underline shadow-xs transition-colors ${
                      linkContato.isWhatsApp
                        ? "bg-emerald-600 hover:bg-emerald-700"
                        : "bg-violet-600 hover:bg-violet-700"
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
              onClick={() => void confirmarDevolucao()}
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
            <DialogTitle>Excluir anúncio?</DialogTitle>
            <DialogDescription>
              Tem certeza de que deseja excluir permanentemente o anúncio{" "}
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
              onClick={() => void confirmarExclusao()}
            >
              {deleting ? "Excluindo..." : "Confirmar exclusão"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  )
}