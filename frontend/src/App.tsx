import { Route, Routes } from "react-router"
import MainLayout from "./layouts/main-layout"
import Home from "./pages/home"
import Login from "./pages/login"
import FoundItem from "./pages/found-item"
import LostItem from "./pages/lost-item"
import ItemDetails from "./pages/item-details"
import MyProfile from "./pages/my-profile"
import { useAuth } from "@/contexts/auth-context"
import RegistrationModal from "@/components/shared/registration-modal"
import dayjs from 'dayjs';
import 'dayjs/locale/pt-br';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);
dayjs.locale('pt-br');

export default function App() {
  const { userNotFound, loading } = useAuth()
  console.log(userNotFound, loading)
  return (
    <>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/cadastro/encontrado" element={<FoundItem />} />
          <Route path="/cadastro/perdido" element={<LostItem />} />
          <Route path="/item/:id" element={<ItemDetails />} />
          <Route path="/perfil" element={<MyProfile />} />
        </Route>
      </Routes>
      {!loading && userNotFound &&
        <RegistrationModal open={true} />
      }
    </>
  )
}
