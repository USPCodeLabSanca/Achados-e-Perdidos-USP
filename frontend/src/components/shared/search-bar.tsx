import { SearchIcon } from "lucide-react"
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
import React from "react"

export default function SearchBar({
    className,
    autoFocus,
}: {
    className?: string
    autoFocus?: boolean
}) {
    const { user } = useAuth()
    const [campus, setCampus] = React.useState<string | null>(user?.campus ?? null)

    React.useEffect(() => {
        if (user?.campus) {
            setCampus((prev) => prev ?? user.campus)
        }
    }, [user?.campus])
    return (
        <InputGroup
            className={cn(
                "max-w-md rounded-full border-none bg-secondary px-2 py-4 text-secondary-foreground dark:bg-secondary",
                className
            )}
        >
            <InputGroupAddon>
                <SearchIcon />
            </InputGroupAddon>

            <InputGroupInput placeholder="Buscar..." autoFocus={autoFocus} />

            <InputGroupAddon align="inline-end" className="gap-2 pr-1">
                <Separator orientation="vertical" />
                <Select id="campus-1" items={selectCampi} onValueChange={setCampus} value={campus}>
                    <SelectTrigger className="h-6 border-0 bg-transparent! px-2 text-xs focus-visible:ring-0">
                        <SelectValue/>
                    </SelectTrigger>
                    <SelectContent>
                        {selectCampi.map((campus) => (
                            <SelectItem key={campus.value} value={campus.value}>
                                {campus.label}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </InputGroupAddon>
        </InputGroup>
    )
}