import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate, useLocation } from "react-router-dom";

export default function UserCheckout() {
  const navigate = useNavigate();
  const location = useLocation();
  const API_BASE_URL = "https://api.hanif.informatika24b1.com/api"; 
  
  // --- PERBAIKAN 1: CEK LOCALSTORAGE ---
  // Coba ambil dari navigasi dulu, kalau tidak ada (karena refresh), ambil dari localStorage
  const savedItem = JSON.parse(localStorage.getItem("checkoutItem"));
  
  const initialItem = location.state?.item || savedItem || { 
      name: "Sparepart Umum", 
      price: 0, 
      qty: 1,
      image: "https://placehold.co/100x100?text=Kosong" 
  };
  
  // State jumlah barang (bisa diedit di checkout)
  const [qty, setQty] = useState(initialItem.qty || 1);
  const safePrice = Number(initialItem.price) || 0;
  
  // Total bayar dinamis berdasarkan qty yang diubah
  const totalBayar = safePrice * qty;

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    address: ""
  });

  const [loading, setLoading] = useState(false);

  // --- PERBAIKAN 2: AMBIL DATA USER OTOMATIS ---
  useEffect(() => {
    const fetchUserProfile = async () => {
        const token = localStorage.getItem('token');
        if (token) {
            try {
                // Endpoint ini biasanya ada di Sanctum (/api/user)
                const res = await axios.get(`${API_BASE_URL}/user`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setFormData(prev => ({
                    ...prev,
                    name: res.data.name || "",
                    // Jika ada kolom phone di tabel users, bisa diambil juga
                    phone: res.data.phone || "" 
                }));
            } catch (err) {
                console.log("Gagal load profil user", err);
            }
        }
    };
    fetchUserProfile();
  }, []);


  const handleOrder = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
        const token = localStorage.getItem('token');
        if (!token) {
            alert("Sesi habis, silakan login kembali.");
            navigate('/login');
            return;
        }

        const payload = {
            // 1. Data Pemesan
            name: formData.name,       
            phone: formData.phone,     
            address: formData.address, 
            
            // 2. Data Barang (Kirim langsung kuncinya)
            sparepart_name: initialItem.name,
            quantity: qty,          // Gunakan qty dari state (bisa diedit user)
            total_price: totalBayar, // Kirim Total Harga hasil perkalian
            
            // 3. Flag Checkout
            is_checkout: true 
        };

        console.log("Mengirim Data:", payload);

        await axios.post(`${API_BASE_URL}/orders`, payload, {
            headers: { Authorization: `Bearer ${token}` }
        });

        // Hapus simpanan temporary setelah berhasil
        localStorage.removeItem("checkoutItem");

        alert("✅ Pesanan Berhasil! Mohon tunggu konfirmasi admin.");
        navigate('/user/riwayat');

    } catch (error) {
        console.error("Gagal Order:", error);
        if (error.response) {
            alert(`Gagal: ${error.response.data.message || "Data tidak valid"}`);
        } else {
            alert("Gagal terhubung ke server.");
        }
    } finally {
        setLoading(false);
    }
  };

  return (
    <div style={{ padding: "20px", maxWidth: "900px", margin: "0 auto", fontFamily: "sans-serif" }}>
      <h2 style={{ borderLeft: "5px solid #2563eb", paddingLeft: "15px", color: "#1e293b" }}>
        🛒 Checkout Pembayaran
      </h2>

      <div style={{ display: "flex", gap: "30px", flexWrap: "wrap", marginTop: "30px" }}>
        
        {/* KOLOM KIRI: INPUT DATA */}
        <div style={{ flex: 1, minWidth: "300px" }}>
            <div style={{ background: "white", padding: "25px", borderRadius: "12px", boxShadow: "0 4px 6px -1px rgba(0,0,0,0.1)" }}>
                <h3 style={{ marginTop: 0, marginBottom: "20px", color: "#334155" }}>📍 Informasi Pengiriman</h3>
                <form onSubmit={handleOrder}>
                    <div style={{ marginBottom: "15px" }}>
                        <label style={{ display: "block", marginBottom: "8px", fontWeight: "600", color: "#475569" }}>Nama Penerima</label>
                        <input 
                            required
                            type="text" 
                            placeholder="Nama Lengkap"
                            value={formData.name}
                            onChange={(e) => setFormData({...formData, name: e.target.value})}
                            style={{ width: "100%", padding: "12px", borderRadius: "8px", border: "1px solid #cbd5e1", outline: "none" }}
                        />
                    </div>

                    <div style={{ marginBottom: "15px" }}>
                        <label style={{ display: "block", marginBottom: "8px", fontWeight: "600", color: "#475569" }}>Nomor WhatsApp</label>
                        <input 
                            required
                            type="number" 
                            placeholder="08xxxxxxxxxx"
                            value={formData.phone}
                            onChange={(e) => setFormData({...formData, phone: e.target.value})}
                            style={{ width: "100%", padding: "12px", borderRadius: "8px", border: "1px solid #cbd5e1", outline: "none" }}
                        />
                    </div>

                    <div style={{ marginBottom: "15px" }}>
                        <label style={{ display: "block", marginBottom: "8px", fontWeight: "600", color: "#475569" }}>Alamat Lengkap</label>
                        <textarea 
                            required
                            placeholder="Nama Jalan, RT/RW, Kelurahan, Kecamatan..."
                            rows="4"
                            value={formData.address}
                            onChange={(e) => setFormData({...formData, address: e.target.value})}
                            style={{ width: "100%", padding: "12px", borderRadius: "8px", border: "1px solid #cbd5e1", outline: "none", resize: "vertical" }}
                        ></textarea>
                    </div>
                </form>
            </div>
        </div>

        {/* KOLOM KANAN: RINGKASAN */}
        <div style={{ flex: "0 0 350px" }}>
            <div style={{ background: "white", padding: "25px", borderRadius: "12px", boxShadow: "0 4px 6px -1px rgba(0,0,0,0.1)", position: "sticky", top: "20px" }}>
                <h3 style={{ marginTop: 0, marginBottom: "20px", color: "#334155" }}>📦 Ringkasan Pesanan</h3>
                
                <div style={{ display: "flex", gap: "15px", marginBottom: "20px" }}>
                    <img 
                        src={initialItem.image} 
                        alt="Product" 
                        style={{ width: "70px", height: "70px", borderRadius: "8px", objectFit: "cover", border: "1px solid #e2e8f0" }}
                        onError={(e) => { e.target.src="https://placehold.co/100x100?text=No+Img"; }}
                    />
                    <div>
                        <div style={{ fontWeight: "bold", color: "#1e293b", marginBottom: "4px" }}>{initialItem.name}</div>
                        <div style={{ fontSize: "14px", color: "#64748b" }}>Harga Satuan: Rp {safePrice.toLocaleString("id-ID")}</div>
                    </div>
                </div>

                {/* Input Jumlah Beli */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "15px" }}>
                    <span style={{ fontWeight: "600", color: "#475569" }}>Jumlah:</span>
                    <input 
                        type="number" 
                        min="1" 
                        value={qty}
                        onChange={(e) => setQty(Math.max(1, parseInt(e.target.value) || 1))}
                        style={{ width: "60px", padding: "8px", textAlign: "center", borderRadius: "6px", border: "1px solid #cbd5e1" }}
                    />
                </div>

                <div style={{ borderTop: "2px dashed #e2e8f0", margin: "15px 0" }}></div>

                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "25px", fontSize: "18px", fontWeight: "bold", color: "#2563eb" }}>
                    <span>Total Bayar:</span>
                    <span>Rp {totalBayar.toLocaleString("id-ID")}</span>
                </div>

                <button 
                    onClick={handleOrder}
                    disabled={loading}
                    style={{ 
                        width: "100%", 
                        padding: "14px", 
                        background: loading ? "#94a3b8" : "#2563eb", 
                        color: "white", 
                        border: "none", 
                        borderRadius: "8px", 
                        fontSize: "16px", 
                        fontWeight: "600",
                        cursor: loading ? "not-allowed" : "pointer",
                        transition: "background 0.2s"
                    }}
                >
                    {loading ? "Sedang Memproses..." : "✅ Buat Pesanan"}
                </button>
                <p style={{fontSize: "12px", color: "#64748b", marginTop: "15px", textAlign: "center"}}>
                    Pastikan data alamat sudah benar sebelum memesan.
                </p>
            </div>
        </div>

      </div>
    </div>
  );
}