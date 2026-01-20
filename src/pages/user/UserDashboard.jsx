import { useEffect, useState } from "react";
import "../../styles/dashboard-user.css"; 

// --- 1. IMPORT GAMBAR DARI FOLDER ASSETS ---
// Pastikan nama file di folder 'src/assets/brands/' sesuai dengan ini:
import samsungImg from "../../assets/brands/samsung.png";
import lgImg from "../../assets/brands/lg.png";
import sonyImg from "../../assets/brands/sony.jpg";
import toshibaImg from "../../assets/brands/toshiba.jpg";
import tclImg from "../../assets/brands/tcl.jpg";


export default function UserDashboard() {
  // State Waktu & Slide
  const [dateState, setDateState] = useState(new Date());
  const [currentSlide, setCurrentSlide] = useState(0);

  // DATA SLIDER HERO
  const slides = [
    {
      id: 1,
      image: "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?q=80&w=2070&auto=format&fit=crop", 
      title: "Service TV Terpercaya",
      desc: "Layar bergaris, mati total, atau suara hilang? Kami solusinya.",
    },
    {
      id: 2,
      image: "https://images.unsplash.com/photo-1550009158-9ebf69173e03?q=80&w=2101&auto=format&fit=crop", 
      title: "Sparepart Original",
      desc: "Menjamin kualitas perbaikan dengan komponen asli dan bergaransi.",
    },
    {
      id: 3,
      image:"https://images.unsplash.com/photo-1597424214711-2090b82163b0?auto=format&fit=crop&q=80&w=1000", 
      title: "Teknisi Profesional",
      desc: "Dikerjakan oleh tenaga ahli berpengalaman lebih dari 5 tahun.",
    }
  ];

  // --- 2. MASUKKAN VARIABEL GAMBAR KE DATA BRANDS ---
  const brands = [
    { name: "Samsung", logo: samsungImg },
    { name: "LG", logo: lgImg },
    { name: "Sony", logo: sonyImg },
    { name: "Toshiba", logo: toshibaImg },
    { name: "TCL", logo: tclImg },
  ];

  // DATA LAYANAN
  const services = [
    { icon: "📺", title: "Ganti Panel / Layar", desc: "LCD pecah, bergaris, tompel, atau blank." },
    { icon: "⚡", title: "Mati Total (Matot)", desc: "Perbaikan power supply & mainboard korslet." },
    { icon: "🔊", title: "Audio System", desc: "Suara hilang, sember, atau upgrade speaker." },
    { icon: "📡", title: "Program & Android", desc: "Flash ulang firmware & install Android TV." },
  ];

  // Timer Clock & Auto Slide
  useEffect(() => {
    const clockInterval = setInterval(() => setDateState(new Date()), 1000);
    const slideInterval = setInterval(() => {
      setCurrentSlide((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
    }, 5000);

    return () => {
      clearInterval(clockInterval);
      clearInterval(slideInterval);
    };
  }, [slides.length]);

  const dateStr = dateState.toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const timeStr = dateState.toLocaleTimeString("id-ID", { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="user-dashboard-light">
      
      {/* --- HEADER PUTIH --- */}
      <div className="light-header">
        <div className="header-brand">
          <h1 className="logo-text">SERVICE<span>TV</span></h1>
          <p className="logo-motto">Spesialis Service TV & Elektronik</p>
        </div>
        <div className="header-time-box">
          <p className="time-big">{timeStr}</p>
          <p className="date-small">{dateStr}</p>
        </div>
      </div>

      {/* --- HERO SLIDER --- */}
      <div className="hero-light-section animate-fade-in">
        {slides.map((slide, index) => (
          <div 
            key={slide.id} 
            className={`hero-slide ${index === currentSlide ? "active" : ""}`}
            style={{ backgroundImage: `url(${slide.image})` }}
          >
            {/* Overlay Gradient Hitam tipis agar tulisan terbaca */}
            <div className="slide-overlay-light">
              <div className="slide-content-center">
                <h2>{slide.title}</h2>
                <p>{slide.desc}</p>
              </div>
            </div>
          </div>
        ))}
        {/* Dots */}
        <div className="slider-dots">
          {slides.map((_, idx) => (
            <span key={idx} className={`dot ${idx === currentSlide ? 'active' : ''}`}></span>
          ))}
        </div>
      </div>

      {/* --- BRAND PARTNERS (LOGO MERK) --- */}
      <div className="brands-section animate-slide-up">
        <h3>Kami Melayani Service Merk:</h3>
        <div className="brands-grid">
          {brands.map((brand, idx) => (
            <div key={idx} className="brand-card" title={`Service TV ${brand.name}`}>
              {/* Gambar diambil dari variabel import */}
              <img src={brand.logo} alt={brand.name} className="brand-logo-img" />
            </div>
          ))}
        </div>
      </div>

      {/* --- LAYANAN KAMI --- */}
      <div className="services-light-section animate-slide-up">
        <div className="section-title">
          <h3>Layanan Unggulan</h3>
          <div className="underline"></div>
        </div>
        
        <div className="services-light-grid">
          {services.map((item, index) => (
            <div key={index} className="service-light-card">
              <div className="icon-circle">{item.icon}</div>
              <h4>{item.title}</h4>
              <p>{item.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* --- FOOTER KONTAK --- */}
      <div className="contact-light-banner">
        <div className="contact-info">
          <h3>Punya Masalah dengan TV Anda?</h3>
          <p>Jangan ragu konsultasikan kerusakan kepada kami. Gratis biaya pengecekan awal!</p>
        </div>
        <button className="btn-contact">
           📞 Hubungi WhatsApp
        </button>
      </div>

    </div>
  );
}