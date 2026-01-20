import { useEffect, useState } from "react";
import axios from "axios";
import "../../styles/user-riwayat-beli.css";

export default function UserRiwayatBeli() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  
  // State Modal & Print
  const [showModal, setShowModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [printData, setPrintData] = useState(null);

  // Config Toko
  const STORE_INFO = {
    name: "SERVICE TV PRO",
    wa: "0812-3456-7890",
    rek: "BCA 8090-1234-5678 (A.N Admin)"
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      // Pastikan Controller Laravel menggunakan ->with('items')
      const response = await axios.get("http://127.0.0.1:8000/api/orders");
      // Urutkan dari yang terbaru
      const sorted = response.data.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      setOrders(sorted);
    } catch (error) {
      console.error("Gagal ambil data order:", error);
    } finally {
      setLoading(false);
    }
  };

  // Filter Search (Invoice / Nama Barang)
  const filteredOrders = orders.filter((item) => 
    item.invoice_number?.toLowerCase().includes(search.toLowerCase()) ||
    (item.items && item.items.some(prod => prod.product_name.toLowerCase().includes(search.toLowerCase())))
  );

  // --- LOGIC TOMBOL ---
  const handlePrint = (item) => {
    setPrintData(item);
    setTimeout(() => window.print(), 500);
  };

  const handlePay = (item) => {
    setSelectedOrder(item);
    setShowModal(true);
  };

  const handleConfirmWA = () => {
    if (!selectedOrder) return;
    const msg = `Halo Admin, saya mau konfirmasi pembayaran SPAREPART.\n` +
                `🧾 No Invoice: ${selectedOrder.invoice_number}\n` +
                `💰 Total: Rp ${Number(selectedOrder.total_price).toLocaleString('id-ID')}\n` +
                `Mohon diproses.`;
    window.open(`https://wa.me/${STORE_INFO.wa.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(msg)}`, "_blank");
  };

  return (
    <div className="riwayat-beli-page">
      
      {/* TAMPILAN WEB (HIDDEN SAAT PRINT) */}
      <div className="no-print">
        <div className="header-section">
          <h1>📦 Riwayat Belanja</h1>
          <p>Daftar pembelian sparepart dan aksesoris Anda.</p>
        </div>

        {/* Search Bar */}
        <div className="search-box">
          <input 
            type="text" 
            placeholder="Cari No Invoice atau Nama Barang..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {loading ? (
          <div className="loading-spinner"></div>
        ) : (
          <div className="orders-grid">
            {filteredOrders.length > 0 ? filteredOrders.map((item) => (
              <div className="card-order" key={item.id}>
                
                {/* Header Card */}
                <div className="card-top">
                  <div>
                    <h3 className="invoice-no">#{item.invoice_number || `INV-${item.id}`}</h3>
                    <span className="date-text">{new Date(item.created_at).toLocaleDateString('id-ID')}</span>
                  </div>
                  <span className={`status-pill ${item.status.toLowerCase()}`}>{item.status}</span>
                </div>

                {/* List Barang (Max 3) */}
                <div className="items-preview">
                  {item.items && item.items.map((prod, i) => (
                    <div key={i} className="item-row">
                      <span>• {prod.product_name}</span>
                      <span className="qty">x{prod.quantity}</span>
                    </div>
                  ))}
                  {!item.items && <p>Detail item tidak tersedia.</p>}
                </div>

                {/* Footer Card */}
                <div className="card-bottom">
                  <div className="total-sect">
                    <small>Total Bayar</small>
                    <div className="price">Rp {Number(item.total_price).toLocaleString('id-ID')}</div>
                  </div>
                  <div className="btn-group">
                    <button className="btn-icon" onClick={() => handlePrint(item)} title="Cetak Invoice">🖨️</button>
                    <button className="btn-pay" onClick={() => handlePay(item)}>Bayar</button>
                  </div>
                </div>

              </div>
            )) : (
              <p className="empty-msg">Belum ada riwayat pembelian.</p>
            )}
          </div>
        )}
      </div>

      {/* === MODAL PEMBAYARAN === */}
      {showModal && selectedOrder && (
        <div className="modal-overlay no-print">
          <div className="modal-content">
            <div className="modal-head">
              <h2>Pembayaran</h2>
              <button onClick={() => setShowModal(false)}>&times;</button>
            </div>
            <div className="modal-body">
              <p>Total Tagihan:</p>
              <div className="big-price">Rp {Number(selectedOrder.total_price).toLocaleString('id-ID')}</div>
              <div className="rek-box">
                <span>Transfer Bank BCA</span>
                <strong>{STORE_INFO.rek}</strong>
              </div>
              <button className="wa-btn" onClick={handleConfirmWA}>✅ Konfirmasi WhatsApp</button>
            </div>
          </div>
        </div>
      )}

      {/* === TEMPLATE PRINT INVOICE === */}
      {printData && (
        <div className="printable-area">
          <div className="inv-header">
            <h1>{STORE_INFO.name}</h1>
            <div className="inv-meta">
              <h2>INVOICE</h2>
              <p>No: {printData.invoice_number}</p>
              <p>Tgl: {new Date(printData.created_at).toLocaleDateString()}</p>
            </div>
          </div>
          
          <table className="inv-table">
            <thead>
              <tr>
                <th>Nama Barang</th>
                <th style={{textAlign:'center'}}>Qty</th>
                <th style={{textAlign:'right'}}>Harga</th>
                <th style={{textAlign:'right'}}>Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {printData.items && printData.items.map((prod, i) => (
                <tr key={i}>
                  <td>{prod.product_name}</td>
                  <td style={{textAlign:'center'}}>{prod.quantity}</td>
                  <td style={{textAlign:'right'}}>{Number(prod.price).toLocaleString('id-ID')}</td>
                  <td style={{textAlign:'right'}}>{Number(prod.price * prod.quantity).toLocaleString('id-ID')}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan="3" style={{textAlign:'right', fontWeight:'bold'}}>TOTAL BAYAR</td>
                <td style={{textAlign:'right', fontWeight:'bold', fontSize:'1.2rem'}}>
                  Rp {Number(printData.total_price).toLocaleString('id-ID')}
                </td>
              </tr>
            </tfoot>
          </table>

          <div className="inv-footer">
            <p>Terima kasih sudah berbelanja di {STORE_INFO.name}</p>
          </div>
        </div>
      )}
    </div>
  );
}