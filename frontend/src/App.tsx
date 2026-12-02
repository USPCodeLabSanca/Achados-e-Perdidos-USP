import { Navigate, Outlet, Route, Routes } from "react-router"
import MainLayout from "@/components/layout/main-layout"
import Home from "./pages/home"
import Login from "./pages/login"
import SearchPage from "./pages/search"
import CreateItem from "./pages/create-item"
import ItemDetails from "./pages/item-details"
import MyProfile from "./pages/my-profile"
import { useAuth } from "@/contexts/auth-context"
import RegistrationModal from "@/components/shared/registration-modal"
import { Toaster } from "@/components/ui/toast"
import dayjs from 'dayjs';
import 'dayjs/locale/pt-br';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);
dayjs.locale('pt-br');

function RequireAuth() {
  const { user, loading, userNotFound, error } = useAuth()
  const hasJwt = Boolean(localStorage.getItem("jwt"))

  if (loading || (hasJwt && !user && !userNotFound && !error)) {
    return <div className="py-10 text-center">Carregando...</div>
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  return <Outlet />
}

export default function App() {
  const { userNotFound, loading } = useAuth()
  console.log(userNotFound, loading)
  return (
    <Toaster>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/busca" element={<SearchPage />} />
          <Route element={<RequireAuth />}>
            <Route path="/cadastro" element={<CreateItem />} />
            <Route path="/cadastro/:status" element={<CreateItem />} />
          </Route>
          <Route path="/item/:id" element={<ItemDetails />} />
          <Route path="/perfil" element={<MyProfile />} />
        </Route>
      </Routes>
      {!loading && userNotFound &&
        <RegistrationModal open={true} />
      }
    </Toaster>
  )
}
