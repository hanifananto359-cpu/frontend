import React, { useState, useEffect } from "react";
import "../../styles/admin-dashboard.css"; 

export default function AdminDashboard() {
  const [dateState, setDateState] = useState(new Date());

  useEffect(() => {
    // Timer update setiap detik
    const timer = setInterval(() => setDateState(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Format Jam (00.00.00)
  const time = dateState.toLocaleTimeString('id-ID', {
    hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false
  }).replace(/:/g, '.');

  // Format Tanggal (Minggu, 11 Januari 2026)
  const date = dateState.toLocaleDateString('id-ID', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  });

  return (
    <div className="standby-wrapper">
      
      {/* 1. JAM DIGITAL NEON */}
      <div className="clock-section animate-fade-down">
        <h1 className="neon-clock">{time}</h1>
        <p className="neon-date">{date}</p>
      </div>

      {/* 2. VISUAL TV MELAYANG */}
      <div className="visual-section">
        <div className="tv-container">
          {/* Gambar Smart TV Flat */}
          <img 
            src="https://cdn-icons-png.flaticon.com/512/6005/6005721.png" 
            alt="Smart TV Display" 
            className="floating-tv"
          />
          {/* Efek Cahaya Lantai */}
          <div className="floor-glow"></div>
        </div>
      </div>

      {/* 3. INFO & STATUS */}
      <div className="info-section animate-fade-up">
        <h2 className="company-title">ELECTRONIC SERVICE CENTER</h2>
        <p className="company-desc">
          Melayani Perbaikan TV LED, LCD, Smart TV & Elektronik.
          <br />
          <span className="sub-desc">Teknisi Profesional • Sparepart Original • Bergaransi</span>
        </p>
        
        <div className="status-badge">
          <span className="blink-dot"></span> SYSTEM ONLINE
        </div>
      </div>

    </div>
  );
}