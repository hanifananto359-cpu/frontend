import React from "react";
import { Outlet, NavLink, useNavigate } from "react-router-dom";
import logo from "../assets/tv.jpg"; 
import "../styles/user-layout.css"; 

export default function UserLayout() {
  const navigate = useNavigate();

  const handleLogout = () => {
    if (window.confirm("Yakin ingin keluar?")) {
      localStorage.clear();
      navigate("/");
    }
  };

  return (
    <div className="app-wrapper">
      
      {/* === 1. SIDEBAR (Kiri) === */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <img src={logo} alt="Logo" />
          <div className="brand-info">
            <h3>TV SERVICE</h3>
            <small>Solution Center</small>
          </div>
        </div>

        <nav className="sidebar-nav">
          <p className="nav-label">MENU UTAMA</p>
          <NavLink to="/user/dashboard" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
            🏠 Dashboard
          </NavLink>
          <NavLink to="/user/service" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
            🔧 Ajukan Service
          </NavLink>
          <NavLink to="/user/sparepart" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
            🛒 Beli Sparepart
          </NavLink>

          <p className="nav-label">TRANSAKSI</p>
          <NavLink to="/user/riwayat" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
            📜 Riwayat
          </NavLink>
          <NavLink to="/user/cart" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
            🛍️ Keranjang
          </NavLink>

          <div className="nav-spacer"></div>
          <button onClick={handleLogout} className="nav-link btn-logout">🚪 Logout</button>
        </nav>
      </aside>

      {/* === 2. AREA KANAN (Wrapper Utama) === */}
      <div className="main-wrapper">
        
        {/* A. HEADER (Bagian Atas - Tidak akan menimpa konten) */}
        <header className="top-header">
          <h2>Selamat Datang</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
             <strong>User Panel</strong>
             <div style={{ width: 35, height: 35, background: '#e2e8f0', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>👤</div>
          </div>
        </header>

        {/* B. AREA SCROLL (Bagian Bawah - Outlet muncul disini) */}
        <div className="page-content-scroll">
          <Outlet />
        </div>

      </div>

    </div>
  );
}