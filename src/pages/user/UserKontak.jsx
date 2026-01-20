import React from 'react';
import '../../styles/user-kontak.css'; 

export default function UserKontak() {
  return (
    <div className="contact-page">
      
      {/* NAVBAR BARU (Hanya Judul Service TV) */}
      <nav className="public-nav">
        {/* Teks ini akan beranimasi warna warni */}
        <h1 className="brand-title">⚡ SERVICE TV ⚡</h1>
      </nav>

      {/* HEADER */}
      <header className="contact-header">
        <h1>Hubungi Kami</h1>
        <p>Kami siap membantu memperbaiki TV Anda kapan saja.</p>
      </header>

      {/* KONTEN UTAMA */}
      <div className="contact-container">
        
        {/* KIRI: Info Kontak */}
        <div className="info-card">
          <div className="info-item">
            <div className="icon-box">📍</div>
            <div className="info-text">
              <h3>Alamat Bengkel</h3>
              <p>Jl. Slamet Riyadi No. 45<br/>Surakarta, Jawa Tengah</p>
            </div>
          </div>

          <div className="info-item">
            <div className="icon-box">📞</div>
            <div className="info-text">
              <h3>WhatsApp / Telepon</h3>
              <p>0838-3623-0746</p>
            </div>
          </div>

          <a href="https://wa.me/6283836230746" target="_blank" rel="noreferrer" className="btn-wa">
            💬 Chat via WhatsApp
          </a>
        </div>

        {/* KANAN: Peta Google Maps */}
        <div className="map-card">
          <iframe 
            title="Peta Lokasi"
            className="map-frame"
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3955.000000000000!2d110.8!3d-7.5!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zN8KwMzAnMDAuMCJTIDExMMKwNDgnMDAuMCJF!5e0!3m2!1sen!2sid!4v1600000000000!5m2!1sen!2sid0" 
            allowFullScreen="" 
            loading="lazy">
          </iframe>
        </div>

      </div>
    </div>
  );
}