import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom"; // Tambahkan ini
import "../../styles/admin-service.css";

export default function AdminService() {
  const navigate = useNavigate();
  
  // --- PERBAIKAN 1: Definisikan URL API ---
  const API_URL = import.meta.env.VITE_API_BASE_URL || "https://api.hanif.informatika24b1.com";

  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  // --- STATE UNTUK MODAL EDIT ---
  const [showModal, setShowModal] = useState(false);
  const [editData, setEditData] = useState({
    id: null,
    customer_name: "", 
    device_name: "",   
    status: "Pending",
    price: 0,
    sparepart_name: "" 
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

  // 1. FETCH DATA
  const fetchServices = async () => {
    const headers = getAuthHeader();
    if (!headers) return;

    setLoading(true);
    try {
      // --- PERBAIKAN 2: Gunakan URL Hosting & Token ---
      const response = await axios.get(`${API_URL}/api/services`, { headers });
      
      // Urutkan data dari yang paling baru
      const sortedData = response.data.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      setServices(sortedData);
    } catch (error) {
      console.error("Gagal mengambil data:", error);
      if (error.response?.status === 401) {
          navigate("/"); // Redirect jika unauthorized
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  // 2. KLIK TOMBOL EDIT
  const handleEditClick = (item) => {
    setEditData({
      id: item.id,
      customer_name: item.customer_name,
      device_name: item.device_name,
      status: item.status,
      price: item.price || 0,
      sparepart_name: item.sparepart_name || "" 
    });
    setShowModal(true);
  };

  // 3. SIMPAN PERUBAHAN
  const handleSaveChanges = async () => {
    const headers = getAuthHeader();
    if (!headers) return;

    try {
      await axios.put(`${API_URL}/api/services/${editData.id}`, {
        status: editData.status,
        price: editData.price,
        sparepart_name: editData.sparepart_name
      }, { headers });

      alert("✅ Data Berhasil Disimpan!");
      setShowModal(false); 
      fetchServices();    
    } catch (error) {
      console.error(error);
      alert("❌ Gagal menyimpan. Cek koneksi internet.");
    }
  };

  // 4. HAPUS DATA
  const handleDelete = async (id) => {
    if (window.confirm("Yakin ingin menghapus data ini?")) {
      const headers = getAuthHeader();
      if (!headers) return;

      try {
        await axios.delete(`${API_URL}/api/services/${id}`, { headers });
        fetchServices();
      } catch (error) {
        alert("Gagal menghapus data. Pastikan Anda Admin.");
      }
    }
  };

  // Helper untuk warna label status
  const getStatusLabel = (status) => {
    switch (status) {
      case "Selesai": return <span className="badge success">Selesai</span>;
      case "Proses": return <span className="badge processing">Sedang Dikerjakan</span>;
      case "Dibatalkan": return <span className="badge danger">Dibatalkan</span>;
      default: return <span className="badge warning">Pending</span>;
    }
  };

  return (
    <div className="admin-container">
      <div className="header">
        <h1>🛠️ Panel Admin Service</h1>
        <p>Kelola data pelanggan, update status, dan input sparepart.</p>
      </div>

      {loading ? (
        <p>⏳ Sedang memuat data...</p>
      ) : (
        <div className="table-responsive">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Tanggal</th>
                <th>Pelanggan</th>
                <th>Perangkat & Keluhan</th>
                <th>Info Perbaikan (Admin)</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {services.map((item) => (
                <tr key={item.id}>
                  <td>{new Date(item.created_at).toLocaleDateString("id-ID")}</td>
                  <td>
                    <strong>{item.customer_name}</strong>
                    <br />
                    <small>{item.phone_number}</small>
                  </td>
                  <td>
                    <span className="device-tag">{item.device_name}</span>
                    <br />
                    <small style={{ color: "red" }}>"{item.complaint}"</small>
                  </td>
                  
                  {/* KOLOM SPAREPART & HARGA */}
                  <td>
                    <div>🛠️ {item.sparepart_name ? item.sparepart_name : "-"}</div>
                    <div style={{ fontWeight: "bold", color: "#4cc9f0", marginTop: "5px" }}>
                      💰 Rp {Number(item.price).toLocaleString("id-ID")}
                    </div>
                  </td>

                  <td>{getStatusLabel(item.status)}</td>
                  
                  <td>
                    <button className="btn-edit" onClick={() => handleEditClick(item)}>✏️ Edit</button>
                    <button className="btn-delete" onClick={() => handleDelete(item.id)}>🗑️</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* --- MODAL EDIT POPUP --- */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Update Service</h3>
              <button className="close-btn" onClick={() => setShowModal(false)}>&times;</button>
            </div>
            
            <div className="modal-body">
              <p><strong>Pelanggan:</strong> {editData.customer_name}</p>
              <p><strong>Perangkat:</strong> {editData.device_name}</p>
              <hr />

              <div className="form-group">
                <label>Status:</label>
                <select
                  value={editData.status}
                  onChange={(e) => setEditData({ ...editData, status: e.target.value })}
                >
                  <option value="Pending">Pending</option>
                  <option value="Proses">Sedang Dikerjakan</option>
                  <option value="Selesai">✅ Selesai</option>
                  <option value="Dibatalkan">❌ Dibatalkan</option>
                </select>
              </div>

              {/* INPUT SPAREPART (PENTING) */}
              <div className="form-group">
                <label>Tindakan / Ganti Sparepart:</label>
                <input
                  type="text"
                  placeholder="Contoh: Ganti LCD, IC Power..."
                  value={editData.sparepart_name}
                  onChange={(e) => setEditData({ ...editData, sparepart_name: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Total Biaya (Rp):</label>
                <input
                  type="number"
                  value={editData.price}
                  onChange={(e) => setEditData({ ...editData, price: e.target.value })}
                />
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn-cancel" onClick={() => setShowModal(false)}>Batal</button>
              <button className="btn-save" onClick={handleSaveChanges}>💾 Simpan Perubahan</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}