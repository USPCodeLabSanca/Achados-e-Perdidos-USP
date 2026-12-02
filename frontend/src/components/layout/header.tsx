import React from "react";
import { ArrowLeft, Moon, SearchIcon, Sun } from "lucide-react";
import { Link, useLocation } from "react-router";
import { Button } from "@/components/ui/button";
import AccountButton from "../shared/account-button";
import SearchBar from "../shared/search-bar";
import { useTheme } from "../theme-provider";

export default function Header() {
    const { pathname } = useLocation();
    const { theme, setTheme } = useTheme();
    const [searchOpen, setSearchOpen] = React.useState(false);

    if (pathname === "/login") {
        return null;
    }

    const toggleTheme = () => {
        setTheme(theme === "dark" ? "light" : "dark");
    };

    return (
        <header className="relative z-50 m-4 self-stretch flex items-center justify-between rounded-4xl bg-primary px-8 py-3.5 text-primary-foreground drop-shadow-md">
            {searchOpen ? (
                <div
                    className="flex w-full items-center gap-2"
                    onBlur={(e) => {
                        const next = e.relatedTarget as HTMLElement | null;
                        if (
                            next &&
                            (e.currentTarget.contains(next) ||
                                next.closest('[data-slot="select-content"], [role="listbox"]'))
                        ) {
                            return;
                        }
                        if (document.querySelector('[data-slot="select-content"]')) {
                            return;
                        }
                        setSearchOpen(false);
                    }}
                >
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => setSearchOpen(false)}
                        aria-label="Voltar"
                        className="text-primary-foreground hover:bg-black/10 hover:text-primary-foreground dark:hover:bg-black/10"
                    >
                        <ArrowLeft className="size-5" />
                    </Button>
                    <SearchBar
                        className="max-w-none flex-1"
                        autoFocus
                        onSearch={() => setSearchOpen(false)}
                    />
                </div>
            ) : (
                <>
                    <div className="flex items-center gap-4">
                        <h1>
                            <Link to="/" className="text-inherit no-underline">
                                USPerdi
                            </Link>
                        </h1>
                        <div className="hidden sm:block">
                            <SearchBar />
                        </div>
                    </div>

                    <div className="flex items-center gap-2 sm:gap-3">
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => setSearchOpen(true)}
                            aria-label="Abrir busca"
                            className="text-primary-foreground hover:bg-black/10 hover:text-primary-foreground dark:hover:bg-black/10 sm:hidden"
                        >
                            <SearchIcon />
                        </Button>

                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={toggleTheme}
                            title="Alternar tema claro/escuro"
                            className="text-primary-foreground hover:bg-black/10 hover:text-primary-foreground dark:hover:bg-black/10"
                        >
                            {theme === "dark" ? (
                                <Sun />
                            ) : (
                                <Moon />
                            )}
                        </Button>
                        <AccountButton />
                    </div>
                </>
            )}
        </header>
    );
}
