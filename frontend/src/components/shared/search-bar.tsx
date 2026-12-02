import React from "react"
import { SearchIcon } from "lucide-react"
import { useLocation, useNavigate, useSearchParams } from "react-router"
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from "@/components/ui/input-group"
import { Separator } from "@/components/ui/separator"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { useAuth } from "@/contexts/auth-context"
import { cn, selectCampi } from "@/lib/utils"

export default function SearchBar({
    className,
    autoFocus,
    onSearch,
}: {
    className?: string
    autoFocus?: boolean
    onSearch?: () => void
}) {
    const navigate = useNavigate()
    const { pathname } = useLocation()
    const [searchParams] = useSearchParams()
    const { user } = useAuth()

    const isSearchPage = pathname === "/busca"
    const [query, setQuery] = React.useState(() =>
        isSearchPage ? (searchParams.get("nome") ?? "") : ""
    )
    const [campus, setCampus] = React.useState<string | null>(() =>
        isSearchPage ? searchParams.get("campus") : (user?.campus ?? null)
    )

    React.useEffect(() => {
        if (isSearchPage) {
            setQuery(searchParams.get("nome") ?? "")
            setCampus(searchParams.get("campus"))
        } else if (user?.campus) {
            setCampus((prev) => prev ?? user.campus)
        }
    }, [isSearchPage, searchParams, user?.campus])

    function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault()
        const params = new URLSearchParams()
        if (query.trim()) params.set("nome", query.trim())
        if (campus) params.set("campus", campus)
        const qs = params.toString()
        navigate(qs ? `/busca?${qs}` : "/busca")
        onSearch?.()
    }

    return (
        <form onSubmit={handleSubmit} className={cn("w-full max-w-md", className)}>
            <InputGroup className="rounded-full border-none bg-secondary px-2 py-4 text-secondary-foreground dark:bg-secondary">
                <InputGroupAddon>
                    <button
                        type="submit"
                        aria-label="Buscar"
                        className="flex cursor-pointer items-center text-inherit"
                    >
                        <SearchIcon className="size-4" />
                    </button>
                </InputGroupAddon>

                <InputGroupInput
                    placeholder="Buscar..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    autoFocus={autoFocus}
                />

                <InputGroupAddon align="inline-end" className="gap-2 pr-1">
                    <Separator orientation="vertical" />
                    <Select id="campus-1" items={selectCampi} onValueChange={setCampus} value={campus}>
                        <SelectTrigger className="h-6 border-0 bg-transparent! px-2 text-xs focus-visible:ring-0">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {selectCampi.map((c) => (
                                <SelectItem key={c.value} value={c.value}>
                                    {c.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </InputGroupAddon>
            </InputGroup>
        </form>
    )
}
