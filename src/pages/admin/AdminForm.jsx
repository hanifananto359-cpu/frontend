import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "../../styles/admin-form.css";

export default function AdminForm() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  // --- PERBAIKAN 1: Definisikan URL API ---
  const API_URL = import.meta.env.VITE_API_BASE_URL || "https://api.hanif.informatika24b1.com";

  // State untuk Data Teks
  const [name, setName] = useState("");
  const [brand, setBrand] = useState("Samsung");
  const [type, setTvType] = useState("LED");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [description, setDescription] = useState("");

  // State KHUSUS untuk File Gambar
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState(null); // Untuk menampilkan preview gambar

  // Handle saat user memilih file dari komputer
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      // Buat preview gambar agar user bisa lihat sebelum upload
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    // 1. Validasi
    if (price < 0 || stock < 0) {
      alert("Harga dan Stok tidak boleh minus!");
      setIsLoading(false);
      return;
    }

    // --- PERBAIKAN 2: Ambil Token Admin ---
    const token = localStorage.getItem("token");
    if (!token) {
        alert("Sesi login berakhir. Silakan login ulang.");
        navigate("/");
        return;
    }

    // 2. BUNGKUS DATA KE DALAM "FormData" (Wajib untuk upload file)
    const formData = new FormData();
    formData.append("name", name);
    formData.append("brand", brand);
    formData.append("type", type);
    formData.append("price", price);
    formData.append("stock", stock);
    formData.append("description", description);
    
    // Masukkan file gambar jika ada
    if (imageFile) {
      formData.append("image", imageFile); 
    }

    try {
      // 3. Kirim ke URL Hosting dengan Token & Multipart Header
      await axios.post(`${API_URL}/api/spareparts`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${token}` // Wajib untuk akses Admin
        },
      });

      alert("✅ Barang dan Gambar berhasil diupload!");
      navigate("/admin/inventory");
    } catch (error) {
      console.error("Gagal upload:", error);
      
      const msg = error.response?.data?.message || "Gagal upload barang.";
      
      if (error.response?.status === 401) {
          alert("Sesi Anda habis. Silakan login kembali.");
          navigate("/");
      } else {
          alert(`❌ Error: ${msg}`);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="admin-form-page">
      <div className="admin-form-card">
        <button className="admin-btn-back" onClick={() => navigate(-1)}>
          ← Batal & Kembali
        </button>
        
        <div className="admin-form-header">
          <h2>Form Tambah Barang</h2>
          <p>Upload gambar dari komputer Anda.</p>
        </div>

        <form onSubmit={handleSubmit}>
          
          {/* NAMA BARANG */}
          <div className="admin-form-group">
            <label className="admin-form-label">Nama Sparepart</label>
            <input 
              type="text" 
              className="admin-form-input" 
              placeholder="Contoh: Panel LED LG 32 Inch"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required 
            />
          </div>

          {/* BRAND & TYPE */}
          <div style={{display: 'flex', gap: '20px'}}>
            <div className="admin-form-group" style={{flex:1}}>
              <label className="admin-form-label">Merk</label>
              <select className="admin-form-select" value={brand} onChange={(e) => setBrand(e.target.value)}>
                <option value="Samsung">Samsung</option>
                <option value="LG">LG</option>
                <option value="Sony">Sony</option>
                <option value="TCL">TCL</option>
              </select>
            </div>
            <div className="admin-form-group" style={{flex:1}}>
              <label className="admin-form-label">Tipe</label>
              <select className="admin-form-select" value={type} onChange={(e) => setTvType(e.target.value)}>
                <option value="LED">LED</option>
                <option value="LCD">LCD</option>
                <option value="SMART">Smart TV</option>
              </select>
            </div>
          </div>

          {/* HARGA & STOK */}
          <div style={{display: 'flex', gap: '20px'}}>
            <div className="admin-form-group" style={{flex:1}}>
              <label className="admin-form-label">Harga (Rp)</label>
              <input 
                type="number" 
                className="admin-form-input" 
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                required 
              />
            </div>
            <div className="admin-form-group" style={{flex:1}}>
              <label className="admin-form-label">Stok</label>
              <input 
                type="number" 
                className="admin-form-input" 
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                required 
              />
            </div>
          </div>

          {/* DESKRIPSI */}
          <div className="admin-form-group">
            <label className="admin-form-label">Deskripsi</label>
            <textarea 
              className="admin-form-textarea" 
              rows="3"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            ></textarea>
          </div>

           {/* --- INPUT FILE GAMBAR (BARU) --- */}
           <div className="admin-form-group">
            <label className="admin-form-label">Upload Gambar</label>
            
            {/* Input Type File */}
            <input 
              type="file" 
              accept="image/*"
              className="admin-form-input"
              style={{padding: '10px'}} 
              onChange={handleFileChange}
            />
            
            <small style={{color: '#64748b', display:'block', marginTop:'5px'}}>
              Format: JPG, PNG, JPEG. Max 2MB.
            </small>

            {/* Preview Gambar jika sudah dipilih */}
            {preview && (
              <div style={{marginTop: '15px', textAlign: 'center', background: '#0f172a', padding: '10px', borderRadius: '8px'}}>
                <p style={{fontSize: '0.8rem', color:'#94a3b8', marginBottom:'5px'}}>Preview:</p>
                <img src={preview} alt="Preview" style={{maxHeight: '150px', maxWidth: '100%', borderRadius: '5px'}} />
              </div>
            )}
          </div>

          <button type="submit" className="admin-btn-submit" disabled={isLoading}>
            {isLoading ? "Mengupload..." : "Simpan Data"}
          </button>

        </form>
      </div>
    </div>
  );
}