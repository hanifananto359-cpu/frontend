import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "../styles/auth-modern.css"; // Pastikan path CSS benar

export default function Login() {
  const navigate = useNavigate();

  // --- 1. DEFINISI URL API HOSTING ---
  const API_URL = import.meta.env.VITE_API_BASE_URL || "https://api.hanif.informatika24b1.com"; 

  const [setting, setSetting] = useState({
    shop_name: "TV Service",
    phone_number: "",
    announcement: ""
  });

  // --- 2. AMBIL PENGATURAN TOKO (Nama, WA, Pengumuman) ---
  useEffect(() => {
    axios.get(`${API_URL}/api/settings`)
      .then((res) => {
        // Cek jika data ada
        if (res.data) {
          setSetting(res.data);
        }
      })
      .catch((err) => console.error("Gagal load setting:", err));
  }, []);

  // --- 3. PROSES LOGIN ---
  const submit = async (e) => {
    e.preventDefault();
    
    try {
      // Kirim Email & Password ke Server
      const res = await axios.post(`${API_URL}/api/auth/login`, {
        email: e.target.email.value,
        password: e.target.password.value,
      });

      // --- SIMPAN TOKEN & DATA USER ---
      localStorage.setItem("token", res.data.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.data.user));
      localStorage.setItem("role", res.data.data.user.role);

      alert(`Login berhasil! Selamat datang, ${res.data.data.user.name}`);

      // --- REDIRECT SESUAI ROLE ---
      if (res.data.data.user.role === "admin") {
        navigate("/admin/dashboard"); // Atau /admin/inventory /admin/customers tergantung rute utama Anda
      } else {
        navigate("/user/dashboard");
      }

    } catch (err) {
      console.error(err);
      // Tampilkan pesan error yang spesifik jika ada
      const errMsg = err.response?.data?.message || "Email atau password salah!";
      alert("Login Gagal: " + errMsg);
    }
  };

  return (
    <div className="auth-container">
        <div className="auth-card">
            
            {/* BAGIAN KIRI: LOGO & PENGUMUMAN */}
            <div className="auth-left">
                  <div className="auth-logo">
                    {/* Pastikan gambar tv.jpg ada di folder public */}
                    <img src="/tv.jpg" alt="Logo" onError={(e) => e.target.style.display='none'} />
                    <span>{setting.shop_name}</span>
                  </div>
                  
                  <h2>WELCOME BACK!</h2>
                  <p>Masuk untuk mengakses layanan kami.</p>
                  
                  {/* RUNNING TEXT PENGUMUMAN */}
                  {setting.announcement && (
                    <div style={{ marginTop: '20px', padding: '10px', backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: '8px' }}>
                      <marquee behavior="scroll" direction="left" style={{ color: '#fff', fontWeight: 'bold' }}>
                        📣 {setting.announcement}
                      </marquee>
                    </div>
                  )}
            </div>

            {/* BAGIAN KANAN: FORM LOGIN */}
            <div className="auth-right">
              <h2>SIGN IN</h2>
              <form className="auth-form" onSubmit={submit}>
                
                <div className="input-group">
                  <i className="fa fa-envelope"></i>
                  <input name="email" type="email" placeholder="Email" required />
                </div>
                
                <div className="input-group">
                  <i className="fa fa-lock"></i>
                  <input type="password" name="password" placeholder="Password" required />
                </div>
                
                <button type="submit">Login</button>
                
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px', marginTop: '15px' }}>
                    <a href="/register">Belum punya akun? Register</a>
                    
                    {/* TOMBOL HUBUNGI ADMIN WA */}
                    {setting.phone_number && (
                        <a 
                           href={`https://wa.me/${setting.phone_number}`} 
                           target="_blank" 
                           rel="noreferrer" 
                           style={{ fontSize: '0.9rem', color: '#25D366', fontWeight: 'bold', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '5px' }}
                        >
                            <i className="fa fa-whatsapp" style={{ fontSize: '1.2rem' }}></i> Hubungi Admin
                        </a>
                    )}
                </div>

              </form>
            </div>

        </div>
    </div>
  );
}