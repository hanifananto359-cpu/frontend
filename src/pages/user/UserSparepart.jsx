import "../../styles/user-sparepart.css";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios"; 

export default function UserSparepart() {
  const navigate = useNavigate();

  // Definisikan URL Backend
  const API_URL = import.meta.env.VITE_API_BASE_URL || "https://api.hanif.informatika24b1.com";
  
  // State Data
  const [spareparts, setSpareparts] = useState([]);
  const [loading, setLoading] = useState(true);

  // State Filter
  const [brand, setBrand] = useState("Samsung");
  const [tvType, setTvType] = useState("LED");

  // Data Brand Static
  const brands = [
    { name: "Samsung", img: "/samsung.png" }, 
    { name: "LG", img: "/lg.png" },
    { name: "Sony", img: "/sony.jpg" },
    { name: "TCL", img: "/tcl.jpg" },
  ];

  // 1. AMBIL DATA DARI DATABASE
  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axios.get(`${API_URL}/api/spareparts`);
        setSpareparts(response.data); 
        setLoading(false);
      } catch (error) {
        console.error("Gagal mengambil data:", error);
        setLoading(false);
      }
    };
    fetchData();
  }, [API_URL]);

  // 2. FILTER DATA 
  const filteredItems = spareparts.filter((item) => {
    const matchBrand = item.brand?.toLowerCase() === brand.toLowerCase();
    const matchType = item.type 
        ? item.type.toLowerCase() === tvType.toLowerCase() 
        : true; 
    return matchBrand && matchType;
  });

  // 3. FUNGSI BELI (LANGSUNG CHECKOUT)
  // --- PERBAIKAN UTAMA DISINI ---
  const handleBuyNow = (item) => {
    // Susun URL Gambar yang valid
    const imageUrl = item.image 
        ? `${API_URL}/storage/${item.image}` 
        : "https://via.placeholder.com/300?text=No+Image";

    // Siapkan data objek untuk disimpan
    const itemToBuy = {
        id: item.id,       
        name: item.name,
        price: item.price,
        image: imageUrl,   
        qty: 1, // Default beli 1
    };

    // SIMPAN KE LOCALSTORAGE (Agar tidak hilang saat refresh)
    localStorage.setItem("checkoutItem", JSON.stringify(itemToBuy));
    
    // Pindah ke halaman checkout
    navigate("/user/checkout");
  };

  return (
    <div className="sparepart-page">
      {/* HEADER */}
      <div className="sparepart-header">
        <h1>🛒 Beli Sparepart</h1>
        <p>Pilih merk TV lalu sparepart yang dibutuhkan</p>
      </div>

      {/* BRAND SELECTOR */}
      <div className="brand-grid">
        {brands.map((b) => (
          <div
            key={b.name}
            className={`brand-card ${brand === b.name ? "active" : ""}`}
            onClick={() => setBrand(b.name)}
          >
            <img src={b.img} alt={b.name} onError={(e) => e.target.style.display='none'}/>
            <span>{b.name}</span>
          </div>
        ))}
      </div>

      {/* MAIN CONTENT */}
      <h2 className="sparepart-title">Sparepart {brand}</h2>

      {/* TV TYPE SELECTOR */}
      <div className="tv-type">
        <span>Pilih Tipe TV:</span>
        {["LED", "LCD", "SMART"].map((type) => (
          <button
            key={type}
            className={tvType === type ? "active" : ""}
            onClick={() => setTvType(type)}
          >
            {type}
          </button>
        ))}
      </div>

      {/* GRID BARANG (HASIL FILTER) */}
      {loading ? (
        <p style={{textAlign:"center"}}>Memuat data...</p>
      ) : (
        <div className="sparepart-grid">
          {filteredItems.length > 0 ? (
            filteredItems.map((item) => (
              <div className="sparepart-card" key={item.id}>
                
                {/* Gambar Produk */}
                <div className="img-wrapper" style={{height: '150px', display:'flex', alignItems:'center', justifyContent:'center', overflow:'hidden', marginBottom:'10px'}}>
                    <img 
                      src={item.image ? `${API_URL}/storage/${item.image}` : "https://via.placeholder.com/300?text=No+Image"} 
                      alt={item.name} 
                      className="product-img"
                      style={{maxHeight:'100%', maxWidth:'100%', objectFit:'contain'}}
                      onError={(e) => { 
                        e.target.onerror = null; 
                        e.target.src="https://via.placeholder.com/300?text=No+Image"; 
                      }}
                    />
                </div>
                
                <h3>{item.name}</h3>
                <p className="desc">{item.description || `Sparepart Original ${item.brand}`}</p>
                
                {/* Harga & Stok */}
                <div className="price-stock-row">
                  <span className="price">
                    Rp {Number(item.price).toLocaleString("id-ID")}
                  </span>
                  
                  {item.stock > 0 ? (
                    <span className="stock-badge available">Sisa: {item.stock}</span>
                  ) : (
                    <span className="stock-badge empty">Habis</span>
                  )}
                </div>

                {/* Tombol Beli - MENGGUNAKAN handleBuyNow */}
                <button
                  className={`btn-beli ${item.stock <= 0 ? "disabled" : ""}`}
                  onClick={() => handleBuyNow(item)}
                  disabled={item.stock <= 0}
                >
                  {item.stock > 0 ? "Beli Sekarang" : "Stok Habis"}
                </button>
              </div>
            ))
          ) : (
            <div className="empty-state">
              <p>Belum ada sparepart untuk kategori <strong>{brand} - {tvType}</strong>.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}