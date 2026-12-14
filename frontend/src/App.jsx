import { Route, Routes } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import ProtectedRoute from "./auth/ProtectedRoute.jsx";
import ProdusePage from "./pages/ProdusePage.jsx";
import ProdusDetaliuPage from "./pages/ProdusDetaliuPage.jsx";
import DesprePage from "./pages/DesprePage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import ShopPage from "./pages/ShopPage.jsx";
import ShopDetaliuPage from "./pages/ShopDetaliuPage.jsx";
import CosPage from "./pages/CosPage.jsx";
import ComenziPage from "./pages/ComenziPage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        {/* Publice: magazinul (doar citire), coșul, Despre, autentificarea */}
        <Route path="/shop" element={<ShopPage />} />
        <Route path="/shop/:id" element={<ShopDetaliuPage />} />
        <Route path="/cos" element={<CosPage />} />
        <Route path="/despre" element={<DesprePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Private: anunțurile vânzătorului autentificat și comenzile lui */}
        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<ProdusePage />} />
          <Route path="/produse/:id" element={<ProdusDetaliuPage />} />
          <Route path="/comenzi" element={<ComenziPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
