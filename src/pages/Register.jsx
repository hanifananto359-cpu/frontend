import axios from "axios";
import "../styles/auth-modern.css";
import { useNavigate, Link } from "react-router-dom";
import { FaUser, FaEnvelope, FaLock } from "react-icons/fa"; // FaTv saya hapus kalau tidak dipakai, atau biarkan jika error

export default function Register() {
  const navigate = useNavigate();

  // --- PERBAIKAN DI SINI ---
  // Menggunakan URL Hosting secara otomatis
  const API_URL = import.meta.env.VITE_API_BASE_URL || "https://api.hanif.informatika24b1.com";

  const submit = async (e) => {
    e.preventDefault();

    try {
      // Menggunakan Backticks (`) bukan tanda kutip biasa (")
      await axios.post(`${API_URL}/api/auth/register`, {
        name: e.target.name.value,
        email: e.target.email.value,
        password: e.target.password.value,
        password_confirmation: e.target.password.value,
      });

      alert("Register berhasil");
      navigate("/");
    } catch (err) {
      alert("Register gagal");
      // Menampilkan pesan error yang lebih jelas dari backend Laravel
      console.error("Error Detail:", err.response?.data);
      
      // Opsional: Tampilkan error spesifik dari Laravel ke user
      if (err.response?.data?.message) {
          alert(`Gagal: ${err.response.data.message}`);
      }
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">

        {/* ===== LEFT ===== */}
        <div className="auth-left">
          <div className="auth-logo">
            <img src="/tv.jpg" alt="TV Service Logo" />
            <span>Service TV</span>
          </div>

          <h2>WELCOME!</h2>
          <p>
            Daftarkan akun untuk mengakses layanan Service Televisi
          </p>
        </div>

        {/* ===== RIGHT ===== */}
        <div className="auth-right">
          <h3>REGISTER</h3>

          <form onSubmit={submit}>
            <div className="input-group">
              <FaUser />
              <input
                type="text"
                name="name"
                placeholder="Nama Lengkap"
                required
              />
            </div>

            <div className="input-group">
              <FaEnvelope />
              <input
                type="email"
                name="email"
                placeholder="Email"
                required
              />
            </div>

            <div className="input-group">
              <FaLock />
              <input
                type="password"
                name="password"
                placeholder="Password"
                required
              />
            </div>

            <button className="btn-primary" type="submit">
              Daftar
            </button>
          </form>

          <p className="switch-auth">
            Sudah punya akun? <Link to="/">Login</Link>
          </p>
        </div>

      </div>
    </div>
  );
}