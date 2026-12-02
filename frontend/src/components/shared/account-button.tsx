import { Button, buttonVariants } from "@/components/ui/button"
import { cn } from "cn"
import {
    Popover,
    PopoverContent,
    PopoverDescription,
    PopoverHeader,
    PopoverTitle,
    PopoverTrigger,
} from "@/components/ui/popover"
import { useAuth } from "@/contexts/auth-context";
import { useNavigate } from "react-router";
import { campi } from "@/lib/utils";
import { Link } from "react-router"

export default function AccountButton() {
    const navigate = useNavigate();
    const { user, refreshUser } = useAuth();
    const onLogout = () => {
        localStorage.removeItem("jwt");
        refreshUser();
    }
    return (
        user ? (
            <Popover>
                <PopoverTrigger render={
                    <Button variant="secondary" className="overflow-hidden rounded-full p-0" size="icon-lg">
                        {user.foto ? (
                            <img src={user.foto} alt="Avatar" className="size-full object-cover" />
                        ) : (
                            <span className="text-sm font-semibold">
                                {user.nome.charAt(0).toUpperCase()}
                            </span>
                        )}
                    </Button>
                } />
                <PopoverContent align="start">
                    <PopoverHeader>
                        <PopoverTitle>{user.nome}</PopoverTitle>
                        <PopoverDescription>
                            {user.emailUsp} - {campi[user.campus]}
                        </PopoverDescription>
                    </PopoverHeader>
                    <div>
                        <Link
                            to="/perfil"
                            className={cn(buttonVariants({ variant: "ghost" }), "w-full justify-start no-underline")}
                        >
                            Meu perfil
                        </Link>
                        <Button onClick={onLogout} variant={"ghost"} className="w-full justify-start no-underline">
                            Sair
                        </Button>
                    </div>
                </PopoverContent>

            </Popover>

        ) :
            <Button onClick={() => { navigate("/login") }} variant="secondary">
                Entrar
            </Button>
    )
}