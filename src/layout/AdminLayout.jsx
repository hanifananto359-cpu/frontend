import React from "react";
import { Outlet, NavLink } from "react-router-dom";
import "../styles/admin-layout.css"; // Pastikan nama file CSS sesuai dengan yang Anda simpan

export default function AdminLayout() {
  
  // Daftar Menu Wajib (Sesuai request sebelumnya)
  const menus = [
    { 
      path: "/admin/dashboard", 
      label: "Dashboard", 
      icon: "📊" 
    },
    { 
      path: "/admin/orders", 
      label: "Pesanan Sparepart", 
      icon: "🛠️",
    },
    { 
      path: "/admin/inventory", 
      label: "Kelola Barang", 
      icon: "📦" 
    },
    { 
      path: "/admin/customers", 
      label: "Data Service Pelanggan", 
      icon: "👥" 
    },
    { 
      path: "/admin/settings", 
      label: "Pengaturan", 
      icon: "⚙️" 
    },
  ];

  return (
    <div className="admin-app">

      {/* --- SIDEBAR --- */}
      <aside className="admin-sidebar">
        
        {/* Logo Toko */}
        <div className="sidebar-logo">
          <span>📺</span> Service Televisi
        </div>

        {/* Menu Navigasi */}
        <nav className="sidebar-menu">
          {menus.map((menu, index) => (
            <NavLink
              key={index}
              to={menu.path}
              className={({ isActive }) => 
                isActive ? "menu-item active" : "menu-item"
              }
            >
              <span style={{ fontSize: "18px" }}>{menu.icon}</span>
              <span>{menu.label}</span>
              
              {/* Jika ada badge notifikasi */}
              {menu.badge && <span className="badge">{menu.badge}</span>}
            </NavLink>
          ))}
        </nav>

        {/* Tombol Logout (Paling Bawah) */}
        <NavLink to="/" className="logout-btn">
          <span>🚪</span> Keluar
        </NavLink>
      </aside>

      {/* --- KONTEN UTAMA --- */}
      <main className="admin-content">
        {/* Halaman Dashboard/Orders akan muncul di sini */}
        <Outlet />
      </main>

    </div>
  );
}