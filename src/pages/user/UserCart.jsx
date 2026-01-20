import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../../styles/user-cart.css";

export default function UserCart() {
  const [cart, setCart] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    setCart(JSON.parse(localStorage.getItem("cart")) || []);
  }, []);

  const updateCart = (newCart) => {
    setCart(newCart);
    localStorage.setItem("cart", JSON.stringify(newCart));
  };

  const plus = (id) => {
    updateCart(cart.map(i => i.id === id ? { ...i, qty: i.qty + 1 } : i));
  };

  const minus = (id) => {
    updateCart(cart.map(i => 
      i.id === id && i.qty > 1 ? { ...i, qty: i.qty - 1 } : i
    ));
  };

  const remove = (id) => {
    if(window.confirm("Yakin ingin menghapus item ini?")) {
        updateCart(cart.filter(i => i.id !== id));
    }
  };

  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);

  return (
    <div className="cart-page">
      <div className="cart-header">
        <h1>🛒 Keranjang Belanja</h1>
        {cart.length > 0 && <p>Periksa item Anda sebelum checkout.</p>}
      </div>

      {cart.length === 0 ? (
        <div className="empty-cart">
          <h2>Keranjang Kosong 😔</h2>
          <p>Belum ada item yang ditambahkan.</p>
        </div>
      ) : (
        <div className="cart-layout">
          
          {/* === KOLOM KIRI: DAFTAR BARANG === */}
          <div className="cart-items-container">
            {cart.map((item) => (
              <div className="cart-card" key={item.id}>
                {/* Gambar (dengan fallback jika error) */}
                <img 
                  src={item.img} 
                  alt={item.name} 
                  className="item-image"
                  onError={(e) => { e.target.src = "https://via.placeholder.com/100?text=No+Img" }} 
                />
                
                <div className="item-details">
                  <h3 className="item-name">{item.name}</h3>
                  <p className="item-price">Rp {item.price.toLocaleString('id-ID')}</p>
                </div>

                {/* Kontrol Jumlah Yang Jelas */}
                <div className="qty-control">
                  <button className="btn-qty" onClick={() => minus(item.id)}>-</button>
                  <span className="qty-display">{item.qty}</span>
                  <button className="btn-qty" onClick={() => plus(item.id)}>+</button>
                </div>

                <button className="btn-delete" onClick={() => remove(item.id)}>
                  Hapus
                </button>
              </div>
            ))}
          </div>

          {/* === KOLOM KANAN: RINGKASAN TOTAL === */}
          <div className="cart-summary">
            <h3 className="summary-title">Ringkasan Pesanan</h3>
            
            <div className="summary-row">
              <span>Total Item</span>
              <span>{cart.reduce((acc, curr) => acc + curr.qty, 0)} pcs</span>
            </div>

            <div className="summary-row total">
              <span>Total Bayar</span>
              <span>Rp {total.toLocaleString('id-ID')}</span>
            </div>

            <button className="btn-checkout" onClick={() => navigate("/user/checkout")}>
              💳 Checkout Sekarang
            </button>
          </div>

        </div>
      )}
    </div>
  );
}