import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "../../styles/admin-orders.css"; 

export default function AdminPesanan() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // --- URL API ---
  const API_URL = import.meta.env.VITE_API_BASE_URL || "https://api.hanif.informatika24b1.com";

  useEffect(() => {
    fetchOrders();
  }, []);

  // Helper Header Token
  const getAuthHeader = () => {
    const token = localStorage.getItem("token");
    if (!token) {
        // Jangan redirect paksa di sini biar gak loop
        return null;
    }
    return { Authorization: `Bearer ${token}` };
  };

  const fetchOrders = async () => {
    const headers = getAuthHeader();
    if (!headers) return;

    try {
      const response = await axios.get(`${API_URL}/api/orders`, { headers });
      setOrders(response.data);
      setLoading(false);
    } catch (error) {
      console.error("Gagal ambil data admin:", error);
      if (error.response?.status === 401) {
          navigate("/"); 
      }
      setLoading(false);
    }
  };

  const updateStatus = async (id, newStatus) => {
    const headers = getAuthHeader();
    if (!headers) return;

    try {
      await axios.put(`${API_URL}/api/orders/${id}`, { status: newStatus }, { headers });
      
      // Update tampilan langsung tanpa reload
      setOrders(orders.map(o => o.id === id ? { ...o, status: newStatus } : o));
      alert(`✅ Status berhasil diubah jadi ${newStatus}`);
    } catch (error) {
      alert("Gagal update status! Cek koneksi internet.");
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("⚠️ Yakin ingin menghapus pesanan ini secara permanen?")) {
      const headers = getAuthHeader();
      if (!headers) return;

      try {
        await axios.delete(`${API_URL}/api/orders/${id}`, { headers });
        setOrders(orders.filter(o => o.id !== id));
        alert("✅ Pesanan berhasil dihapus!");
      } catch (error) {
        console.error("Gagal hapus:", error);
        alert("❌ Gagal menghapus.");
      }
    }
  };

  // --- FITUR BARU: MEMECAH DATA PELANGGAN ---
  // Karena di database tersimpan: "Nama (08123) - Alamat"
  // Kita pecah supaya masuk ke kolom masing-masing
  const parseCustomerData = (fullString) => {
    if (!fullString) return { name: "Tanpa Nama", phone: "-", address: "-" };
    
    try {
      // Ambil No HP di dalam kurung (...)
      const phoneMatch = fullString.match(/\((.*?)\)/);
      const phone = phoneMatch ? phoneMatch[1] : "-";

      // Ambil Nama (sebelum tanda kurung)
      let name = fullString.split("(")[0].trim();
      
      // Ambil Alamat (setelah tanda strip -)
      let address = "-";
      if (fullString.includes("-")) {
        address = fullString.split("-")[1].trim();
      }

      return { name, phone, address };
    } catch (e) {
      return { name: fullString, phone: "-", address: "-" };
    }
  };

  return (
    <div className="admin-container">
      <div className="admin-header">
        <h1>🛠️ Admin Panel - Pesanan Masuk</h1>
        <p>Kelola dan bersihkan data pesanan di sini</p>
      </div>

      {loading ? (
        <div className="loader-admin"></div>
      ) : (
        <div className="admin-grid">
          {orders.length === 0 ? (
            <p style={{textAlign:"center", width:"100%", color:"#666"}}>Belum ada pesanan masuk.</p>
          ) : (
            orders.map((order) => {
              // 1. Ambil & Pecah Data Pelanggan
              const { name, phone, address } = parseCustomerData(order.customer_name);
              
              // 2. Ambil Data Barang & Harga
              const itemName = order.sparepart_name || "Item Unknown";
              const price = Number(order.total_price || 0);
              const status = order.status || "Pending";

              return (
                <div key={order.id} className="admin-card">
                  <div className="card-top">
                    <span className="order-id">ID: #{order.id}</span>
                    <span className={`badge ${status.toLowerCase()}`}>{status}</span>
                  </div>

                  {/* NAMA PELANGGAN (Sudah Rapih) */}
                  <h3 className="cust-name">{name}</h3>
                  
                  {/* DETAIL BARANG */}
                  <div className="item-box">
                    📺 <b>{itemName}</b> <small>(Qty: {order.quantity || 1})</small>
                  </div>
                  
                  {/* KONTAK & ALAMAT (Sudah Terisi) */}
                  <div className="cust-details">
                    <p>📞 {phone}</p>
                    <p>📍 {address}</p>
                    <p style={{fontSize:"12px", color:"#888", marginTop:"5px"}}>
                        📅 {new Date(order.created_at).toLocaleDateString("id-ID")}
                    </p>
                  </div>

                  <hr className="divider"/>

                  <div className="card-bottom">
                    <div className="price-section">
                      <p className="label">PENDAPATAN</p>
                      <p className="total-price">Rp {price.toLocaleString('id-ID')}</p>
                    </div>

                    <div className="action-section">
                      {/* DROPDOWN STATUS */}
                      <select 
                        className="status-select"
                        value={status} 
                        onChange={(e) => updateStatus(order.id, e.target.value)}
                      >
                        <option value="Pending">Pending</option>
                        <option value="Dikemas">Dikemas</option>
                        <option value="Dikirim">Dikirim</option>
                        <option value="Selesai">Selesai</option>
                        <option value="Batal">Batal</option>
                      </select>

                      {/* TOMBOL HAPUS */}
                      <button 
                        className="btn-delete" 
                        onClick={() => handleDelete(order.id)}
                        title="Hapus Pesanan"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}