import AccountButton from "../shared/account-button";
import SearchBar from "../shared/search-bar";
import UsperdiLogo from "../shared/usperdi-logo";
import { useTheme } from "../theme-provider";
import { Link, useLocation } from "react-router";

export default function Header() {
    const { pathname } = useLocation();
    const { theme, setTheme } = useTheme();

    if (pathname === "/login") {
        return null;
    }

    const toggleTheme = () => {
        setTheme(theme === "dark" ? "light" : "dark");
    };

    return (
        <header className="z-50 sticky right-0 top-4 left-0 m-4 rounded-4xl flex items-center justify-between py-3.5 px-8 bg-primary text-primary-foreground drop-shadow-md">
            <div className="flex gap-4 items-center">
                <Link to="/" className="text-inherit no-underline">
                    <UsperdiLogo iconSize={24} />
                </Link>
                <SearchBar />
            </div>

            <div className="flex items-center gap-3">
                <button
                    type="button"
                    onClick={toggleTheme}
                    title="Alternar tema claro/escuro"
                    className="rounded-full p-2 text-primary-foreground/85 hover:bg-black/10 transition-colors cursor-pointer"
                >
                    {theme === "dark" ? (
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <circle cx="12" cy="12" r="4" />
                            <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
                        </svg>
                    ) : (
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
                        </svg>
                    )}
                </button>
                <AccountButton />
            </div>
        </header>
    );
}