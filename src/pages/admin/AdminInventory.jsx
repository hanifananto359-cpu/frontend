import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

// Sesuaikan path import CSS ini dengan struktur folder Anda
// import "../../styles/AdminInventory.css"; 
import "../../styles/admin-inventory.css"; 

export default function AdminInventory() {
  const navigate = useNavigate();
  // Menggunakan variable environment atau fallback ke URL hardcoded
  const API_URL = import.meta.env.VITE_API_BASE_URL || "https://api.hanif.informatika24b1.com";

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  
  // State Form
  const [formData, setFormData] = useState({
    id: null, name: "", brand: "Samsung", type: "LED", price: "", stock: "", description: "", image: null, image_preview: null 
  });

  // --- TOKEN AUTH ---
  const getHeaders = () => {
    const token = localStorage.getItem("token");
    if (!token) {
      alert("Sesi habis, silakan login ulang.");
      navigate("/");
      return null;
    }
    return { Authorization: `Bearer ${token}` };
  };

  // --- 1. LOAD DATA ---
  const fetchItems = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_URL}/api/spareparts`);
      setItems(res.data);
    } catch (err) {
      console.error("Gagal load data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchItems(); }, []);

  // --- 2. HAPUS DATA ---
  const handleDelete = async (id) => {
    if (!window.confirm("⚠️ Yakin hapus barang ini permanen?")) return;
    
    const headers = getHeaders();
    if (!headers) return;

    try {
      console.log(`Menghapus ID: ${id}...`);
      const response = await axios.delete(`${API_URL}/api/spareparts/${id}`, { headers });
      
      console.log("Delete Sukses:", response.data);
      setItems(items.filter(item => item.id !== id));
      alert("✅ Barang berhasil dihapus!");

    } catch (error) {
      console.error("Error Delete:", error);
      if (error.response) {
        if (error.response.status === 409 || error.response.status === 500) {
          alert(`⛔ TIDAK BISA DIHAPUS!\n\nAlasan: Barang ini sedang digunakan di data Pesanan.`);
        } else if (error.response.data && error.response.data.message) {
          alert(`❌ Gagal: ${error.response.data.message}`);
        } else {
          alert("❌ Gagal menghapus (Server Error).");
        }
      } else {
        alert("❌ Kesalahan koneksi internet.");
      }
    }
  };

  // --- 3. SUBMIT (TAMBAH / EDIT) ---
  const handleSubmit = async (e) => {
    e.preventDefault();
    const headers = getHeaders();
    if (!headers) return;

    const data = new FormData();
    data.append("name", formData.name);
    data.append("brand", formData.brand);
    data.append("type", formData.type);
    data.append("price", formData.price);
    data.append("stock", formData.stock);
    data.append("description", formData.description);
    // Hanya append image jika user memilih file baru
    if (formData.image instanceof File) {
      data.append("image", formData.image);
    }

    try {
      if (isEdit) {
        data.append("_method", "PUT"); // Trik agar Laravel membaca FormData sebagai PUT
        await axios.post(`${API_URL}/api/spareparts/${formData.id}`, data, { headers });
        alert("✅ Data diperbarui!");
      } else {
        await axios.post(`${API_URL}/api/spareparts`, data, { headers });
        alert("✅ Data ditambahkan!");
      }
      setShowModal(false);
      fetchItems();
    } catch (error) {
      console.error(error);
      alert("❌ Gagal menyimpan data. Pastikan semua field terisi.");
    }
  };

  // --- 4. FORM HELPER ---
  const openAdd = () => {
    setFormData({ id: null, name: "", brand: "Samsung", type: "LED", price: "", stock: "", description: "", image: null, image_preview: null });
    setIsEdit(false);
    setShowModal(true);
  };

  const openEdit = (item) => {
    setFormData({
      id: item.id,
      name: item.name,
      brand: item.brand,
      type: item.type,
      price: item.price,
      stock: item.stock,
      description: item.description || "",
      image: null,
      image_preview: item.image ? `${API_URL}/storage/${item.image}` : null
    });
    setIsEdit(true);
    setShowModal(true);
  };

  return (
    <div className="inventory-container">
      {/* HEADER */}
      <div className="header">
        <div>
          <h1>📦 Kelola Stok Sparepart</h1>
          <p>Manajemen barang, harga, dan stok (Admin Panel)</p>
        </div>
        <button className="btn-add" onClick={openAdd}>+ Tambah Barang</button>
      </div>

      {loading ? <p style={{color:'white'}}>⏳ Sedang memuat data...</p> : (
        <div className="items-grid">
          {items.map((item) => (
            <div className="item-card" key={item.id}>
              {/* --- PERBAIKAN GAMBAR DI SINI --- */}
              <img 
                // Gunakan placehold.co sebagai default jika tidak ada gambar
                src={item.image ? `${API_URL}/storage/${item.image}` : "https://placehold.co/300x200/1f2940/FFFFFF?text=No+Image"} 
                alt={item.name} 
                className="card-img"
                onError={(e) => {
                  // Mencegah looping error jika gambar fallback juga gagal
                  e.target.onerror = null; 
                  // Fallback ke gambar error yang berbeda
                  e.target.src = "https://placehold.co/300x200/dc3545/FFFFFF?text=Image+Error";
                }}
              />
              
              {/* Info */}
              <div className="card-info">
                <h3>{item.name}</h3>
                <div>
                  <span className="badge badge-brand">{item.brand}</span>
                  <span className="badge badge-stock">Stok: {item.stock}</span>
                </div>
                <p className="price">Rp {Number(item.price).toLocaleString("id-ID")}</p>
                
                <div className="action-buttons">
                  <button className="btn-edit" onClick={() => openEdit(item)}>✏️ Edit</button>
                  <button className="btn-delete" onClick={() => handleDelete(item.id)}>🗑️ Hapus</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MODAL FORM */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-box">
            <div className="modal-header">
              <h3>{isEdit ? "Edit Data" : "Tambah Baru"}</h3>
              <button className="close-btn" onClick={() => setShowModal(false)}>×</button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Nama Barang</label>
                <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="Contoh: LED TV 32 Inch" />
              </div>

              <div style={{display:'flex', gap:'10px'}}>
                <div className="form-group" style={{flex:1}}>
                  <label>Brand</label>
                  <select value={formData.brand} onChange={e => setFormData({...formData, brand: e.target.value})}>
                    <option>Samsung</option><option>LG</option><option>Sony</option><option>Sharp</option><option>Polytron</option><option>TCL</option>
                  </select>
                </div>
                <div className="form-group" style={{flex:1}}>
                  <label>Tipe</label>
                  <select value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})}>
                    <option>LED</option><option>LCD</option><option>SMART</option><option>Tabung</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Harga (Rp)</label>
                <input required type="number" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} />
              </div>

              <div className="form-group">
                <label>Stok</label>
                <input required type="number" value={formData.stock} onChange={e => setFormData({...formData, stock: e.target.value})} />
              </div>

              <div className="form-group">
                <label>Gambar Produk</label>
                <input type="file" onChange={(e) => {
                    const file = e.target.files[0];
                    if (file) setFormData({...formData, image: file, image_preview: URL.createObjectURL(file)});
                }} accept="image/*" />
                {formData.image_preview && (
                  <img src={formData.image_preview} alt="Preview" style={{width:'100%', marginTop:'10px', height:'150px', objectFit:'cover', borderRadius:'5px', border:'1px solid #4cceac'}} />
                )}
              </div>

              <div className="modal-actions">
                <button type="button" className="btn-cancel" onClick={() => setShowModal(false)}>Batal</button>
                <button type="submit" className="btn-save">Simpan Data</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}