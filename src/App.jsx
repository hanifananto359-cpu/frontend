import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "./pages/login";
import Register from "./pages/Register";

import UserLayout from "./layout/UserLayout";
import UserDashboard from "./pages/user/UserDashboard";
import UserService from "./pages/user/UserService";
import UserSparepart from "./pages/user/UserSparepart";
import UserCart from "./pages/user/UserCart";
import UserCheckout from "./pages/user/UserCheckout";
import UserRiwayat from "./pages/user/UserRiwayat";
import UserKontak from './pages/user/UserKontak';
import UserRiwayatBeli from "./pages/user/UserRiwayatBeli";

import AdminLayout from "./layout/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminOrders from "./pages/admin/AdminOrders";
import AdminInventory from './pages/admin/AdminInventory';
import AdminForm from "./pages/admin/AdminForm";
import AdminServiceOrders from "./pages/admin/AdminServiceOrders";  
import AdminSettings from "./pages/admin/AdminSettings";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>

        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* USER LAYOUT */}
        <Route path="/user" element={<UserLayout />}>
          <Route path="dashboard" element={<UserDashboard />} />
          <Route path="service" element={<UserService />} />
          <Route path="sparepart" element={<UserSparepart />} />
          <Route path="cart" element={<UserCart />} />
          <Route path="checkout" element={<UserCheckout />} />
          <Route path="riwayat" element={<UserRiwayat />} />
          <Route path="contact" element={<UserKontak />} />
          <Route path="riwayat-beli" element={<UserRiwayatBeli />} />

        </Route>

        {/* ADMIN */}
        <Route path="/admin" element={<AdminLayout />}>
   <Route path="dashboard" element={<AdminDashboard />} />
   <Route path="orders" element={<AdminOrders/>}/>
   <Route path="inventory" element={<AdminInventory />} />
   <Route path="/admin/add-product" element={<AdminForm />} />
   <Route path="customers" element={<AdminServiceOrders />} />
   <Route path="settings" element={<AdminSettings />} />
</Route>
      </Routes>
    </BrowserRouter>
  );
}
