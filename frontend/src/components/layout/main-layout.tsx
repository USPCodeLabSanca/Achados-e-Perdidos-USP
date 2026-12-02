import Header from "./header"
import Footer from "./footer"
import { Outlet } from "react-router"

/* Layout das páginas "principais" (com header e footer padrão) */

export default function MainLayout() {
  return (
    <div className="flex items-center min-h-dvh flex-col bg-background">
      <Header />
      <main className="flex w-full max-w-[2160px] flex-1 flex-col px-4 py-6 sm:px-8 typeset">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}