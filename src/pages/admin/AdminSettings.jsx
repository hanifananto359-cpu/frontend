import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom"; // Tambahkan ini
import "../../styles/admin-settings.css"; 

export default function AdminSettings() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  
  // --- PERBAIKAN 1: Definisikan URL API ---
  const API_URL = import.meta.env.VITE_API_BASE_URL || "https://api.hanif.informatika24b1.com";

  const [formData, setFormData] = useState({
    shop_name: "",
    phone_number: "",
    address: "",
    announcement: ""
  });

  // Helper untuk Header Token
  const getAuthHeader = () => {
    const token = localStorage.getItem("token");
    if (!token) {
        alert("Sesi berakhir. Silakan login kembali.");
        navigate("/");
        return null;
    }
    return { Authorization: `Bearer ${token}` };
  };

  // 1. Ambil Data Pengaturan Saat Ini
  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    // Untuk GET settings, kadang boleh publik, tapi kita amankan saja jika perlu
    // Jika endpoint ini publik di backend, header tidak masalah dikirim juga.
    try {
      const res = await axios.get(`${API_URL}/api/settings`);
      if (res.data) {
          setFormData(res.data);
      }
    } catch (error) {
      console.error("Gagal ambil setting", error);
      // Jangan redirect di sini agar user masih bisa lihat halaman walau kosong
    }
  };

  // 2. Handle Input Change
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // 3. Simpan Pengaturan
  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);

    const headers = getAuthHeader();
    if (!headers) {
        setLoading(false);
        return;
    }

    try {
      // --- PERBAIKAN 2: Gunakan URL Hosting & Token ---
      await axios.post(`${API_URL}/api/settings`, formData, { headers });
      alert("✅ Pengaturan Berhasil Disimpan!");
    } catch (error) {
      console.error(error);
      if (error.response?.status === 401) {
          alert("Sesi Anda habis. Silakan login ulang.");
          navigate("/");
      } else {
          alert("❌ Gagal menyimpan. Pastikan Anda Admin.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="settings-container">
      <div className="header">
        <h1>⚙️ Pengaturan Toko</h1>
        <p>Atur informasi toko, kontak WhatsApp, dan pengumuman aplikasi.</p>
      </div>

      <div className="settings-card">
        <form onSubmit={handleSave}>
          
          {/* NAMA TOKO */}
          <div className="form-group">
            <label>🏠 Nama Toko / Service Center</label>
            <input
              type="text"
              name="shop_name"
              value={formData.shop_name}
              onChange={handleChange}
              placeholder="Contoh: Abadi Service Cell"
              required
            />
          </div>

          {/* NO WHATSAPP */}
          <div className="form-group">
            <label>📱 Nomor WhatsApp Admin (62xxx)</label>
            <input
              type="text"
              name="phone_number"
              value={formData.phone_number}
              onChange={handleChange}
              placeholder="Contoh: 628123456789"
              required
            />
            <small style={{color: '#aaa'}}>*Gunakan format 628xxx agar link WA berfungsi.</small>
          </div>

          {/* ALAMAT */}
          <div className="form-group">
            <label>📍 Alamat Lengkap</label>
            <textarea
              name="address"
              rows="3"
              value={formData.address || ""}
              onChange={handleChange}
              placeholder="Alamat toko..."
            ></textarea>
          </div>

          {/* PENGUMUMAN */}
          <div className="form-group">
            <label>📢 Pengumuman (Running Text / Info)</label>
            <input
              type="text"
              name="announcement"
              value={formData.announcement || ""}
              onChange={handleChange}
              placeholder="Contoh: Libur setiap hari Jumat..."
            />
          </div>

          <hr className="divider" />

          <div className="form-actions">
            <button type="submit" className="btn-save-settings" disabled={loading}>
              {loading ? "Menyimpan..." : "💾 Simpan Pengaturan"}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}