import { useLocation } from "react-router";

export default function Footer() {
  const { pathname } = useLocation();

  if (pathname === "/login") {
    return null;
  }

  return (
    <footer className="bg-primary self-stretch px-6 py-8">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 sm:flex-row">
        <a href="/" className="text-2xl font-bold text-primary-foreground">
          USPerdi
        </a>

        <div className="flex flex-col items-center gap-2 sm:items-end">
          <h2 className="font-semibold text-primary-foreground">
            Mapa do site
          </h2>

          <nav className="flex gap-4 text-sm text-primary-foreground">
            <a href="/" className="hover:underline">
              Início
            </a>
            <a href="#recentes" className="hover:underline">
              Recentes
            </a>
          </nav>
        </div>
      </div>

      <p className="mt-6 text-center text-xs text-primary-foreground">
        © 2026 USPerdi — Achados e Perdidos
      </p>
    </footer>
  );
}