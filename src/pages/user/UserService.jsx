import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "../../styles/user-service.css"; 

export default function UserService() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  // URL API
  const API_URL = import.meta.env.VITE_API_BASE_URL || "https://api.hanif.informatika24b1.com";

  // State Form (SAYA TAMBAHKAN deviceName AGAR LENGKAP)
  const [form, setForm] = useState({
    name: "",
    phone: "",
    address: "",
    brand: "",       // Ini untuk device_brand (Merk)
    deviceName: "",  // Ini untuk device_name (Tipe/Model) -- BARU
    damageType: "Layar Mati", 
    description: ""  
  });

  // Cek Login
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      alert("Anda harus login terlebih dahulu.");
      navigate("/login");
    }
  }, [navigate]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("Token tidak ditemukan. Login ulang.");

      // --- BAGIAN PENTING: MENYUSUN DATA ---
      const payload = {
        customer_name: form.name,       
        phone_number: form.phone,
        address: form.address,
        
        // Sekarang kita kirim dua-duanya secara terpisah
        device_brand: form.brand,       // Masuk ke kolom device_brand
        device_name: form.deviceName,   // Masuk ke kolom device_name
        
        complaint: `[${form.damageType}] ${form.description}` 
      };

      console.log("Mengirim Data:", payload); 

      await axios.post(`${API_URL}/api/services`, payload, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        }
      });

      alert("✅ Permintaan Service Berhasil Dikirim!");
      navigate("/user/dashboard"); 

    } catch (error) {
      console.error("Gagal:", error);
      const pesan = error.response?.data?.message || "Terjadi kesalahan.";
      if (error.response?.status === 401) {
         alert("Sesi habis."); navigate("/login");
      } else {
         alert(`❌ Gagal: ${pesan}`);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animated-bg-page">
      <div className="glass-container">
        
        <div className="form-header">
          <button onClick={() => navigate(-1)} className="back-btn">⬅ Batal</button>
          <h2>🔧 Ajukan Service</h2>
        </div>

        <form onSubmit={handleSubmit} className="animated-form">
          
          {/* DATA DIRI */}
          <div className="input-group">
            <label className="group-label">Data Pelanggan</label>
            <input 
              name="name" 
              placeholder="Nama Lengkap" 
              value={form.name} onChange={handleChange} required 
            />
            <input 
              name="phone" 
              type="number" 
              placeholder="Nomor WhatsApp" 
              value={form.phone} onChange={handleChange} required 
            />
            <textarea 
              name="address" 
              placeholder="Alamat Lengkap" 
              value={form.address} onChange={handleChange} required rows="2"
            ></textarea>
          </div>

          <div className="divider"></div>

          {/* DATA PERANGKAT (SUDAH DIPISAH) */}
          <div className="input-group">
            <label className="group-label">Detail Perangkat</label>
            
            {/* Input 1: MERK (Brand) */}
            <input 
              name="brand" 
              placeholder="Merk (Contoh: Samsung, Sony, LG)" 
              value={form.brand}
              onChange={handleChange} 
              required 
            />

            {/* Input 2: TIPE (Device Name) - INI YANG BARU */}
            <input 
              name="deviceName" 
              placeholder="Tipe/Model (Contoh: TV LED 43 Inch)" 
              value={form.deviceName}
              onChange={handleChange} 
              required 
            />
            
            <div className="select-wrapper">
                <select name="damageType" value={form.damageType} onChange={handleChange}>
                <option value="Layar Mati">Layar Mati / Gelap</option>
                <option value="Suara Hilang">Ada Gambar Tidak Ada Suara</option>
                <option value="Mati Total">Mati Total</option>
                <option value="Layar Pecah">Layar Pecah / Bergaris</option>
                <option value="Lainnya">Masalah Lainnya</option>
                </select>
            </div>

            <textarea 
                name="description" 
                placeholder="Kronologi kerusakan..." 
                value={form.description}
                onChange={handleChange}
                required rows="3"
            ></textarea>
          </div>

          <button type="submit" className="submit-btn" disabled={loading}>
            {loading ? "Mengirim..." : "🚀 Kirim Service"}
          </button>

        </form>
      </div>
    </div>
  );
}