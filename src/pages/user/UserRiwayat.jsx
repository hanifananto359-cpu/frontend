import React, { useEffect, useState } from "react";
import axios from "axios";
import "../../styles/user-riwayat.css";

export default function UserRiwayat() {
  // === STATE MANAGEMENT ===
  const [activeTab, setActiveTab] = useState("service"); 
  const [services, setServices] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  // State Modal & Print
  const [showModal, setShowModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [printData, setPrintData] = useState(null);

  // === CONFIG URL API (PASTIKAN INI BENAR) ===
  const API_BASE_URL = "https://api.hanif.informatika24b1.com/api"; 

  // --- CONFIG TOKO ---
  const STORE_INFO = {
    name: "SERVICE TV PRO",
    address: "Jl. Slamet Riyadi No. 45, Surakarta",
    wa: "0838-3623-0746",
    rek: "BCA 8090-1234-5678 (A.N Admin)"
  };

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      // Jika token tidak ada, jangan panggil API
      if (!token) {
        console.warn("Token tidak ditemukan, user belum login.");
        setLoading(false);
        return;
      }

      const config = { headers: { Authorization: `Bearer ${token}` } };

      // 1. Ambil Data Service
      try {
        const resService = await axios.get(`${API_BASE_URL}/services`, config);
        if (Array.isArray(resService.data)) {
            setServices(resService.data.sort((a, b) => new Date(b.created_at) - new Date(a.created_at)));
        }
      } catch (err) {
        console.log("Belum ada data service atau error:", err.message);
      }

      // 2. Ambil Data Sparepart (Orders)
      try {
        const resOrder = await axios.get(`${API_BASE_URL}/orders`, config);
        if (Array.isArray(resOrder.data)) {
            setOrders(resOrder.data.sort((a, b) => new Date(b.created_at) - new Date(a.created_at)));
        }
      } catch (err) {
        console.log("Belum ada data orders atau error:", err.message);
      }

    } catch (err) {
      console.error("Gagal memuat data utama:", err);
    } finally {
      setLoading(false);
    }
  };

  // === HELPER: NORMALISASI DATA ===
   
  // 1. DATA SPAREPART
  const getOrderData = (item) => {
    let finalItemName = "Item Tidak Diketahui";
    let finalPrice = 0;
    let finalQty = 1;
    // Ganti link gambar error dengan placehold.co
    let imageSrc = "https://placehold.co/100x100?text=No+Img"; 

    if (item.items && item.items.length > 0) {
        const firstProduct = item.items[0];
        finalItemName = firstProduct.name || "Sparepart";
        if (firstProduct.brand) {
            finalItemName += ` ${firstProduct.brand}`;
        }
        finalPrice = Number(firstProduct.price || 0);
        finalQty = Number(firstProduct.qty || 1);
    } else {
        finalItemName = item.sparepart_name || "Sparepart";
        finalPrice = Number(item.total_price || item.price || 0);
        finalQty = Number(item.quantity || item.qty || 1);
    }

    return {
      id: item.id,
      itemName: finalItemName,
      buyerName: item.name || item.customer_name || "Pelanggan",
      qty: finalQty,
      price: finalPrice, 
      status: item.status || "Proses",
      date: item.created_at,
      image: imageSrc
    };
  };

  // 2. DATA SERVICE
  const getServiceData = (item) => {
    return {
      id: item.id,
      deviceName: item.device_name || "Perangkat TV",
      customerName: item.customer_name || "Pelanggan",
      complaint: item.complaint || "-",
      sparepart: item.sparepart_name || "-", 
      price: Number(item.price || 0),
      status: item.status || "Pending",
      date: item.created_at
    };
  };

  // === FILTER SEARCH ===
  const filteredData = activeTab === "service" 
    ? services.filter(item => {
        const s = getServiceData(item);
        return (
            (s.deviceName && s.deviceName.toLowerCase().includes(searchQuery.toLowerCase())) || 
            (s.customerName && s.customerName.toLowerCase().includes(searchQuery.toLowerCase()))
        );
      })
    : orders.filter(item => {
        const o = getOrderData(item);
        return (
            (o.itemName && o.itemName.toLowerCase().includes(searchQuery.toLowerCase())) ||
            (o.buyerName && o.buyerName.toLowerCase().includes(searchQuery.toLowerCase()))
        );
      });

  // === ACTIONS ===

  const openPaymentModal = (item) => {
    setSelectedItem(item);
    setShowModal(true);
  };

  const handleConfirmWA = () => {
    if (!selectedItem) return;
    const s = getServiceData(selectedItem);
    const message = `Halo Admin, konfirmasi pembayaran SERVICE TV.\n📝 Nama: ${s.customerName}\n📺 Perangkat: ${s.deviceName}\n🛠️ Perbaikan: ${s.sparepart}\n💰 Nominal: Rp ${s.price.toLocaleString('id-ID')}\nMohon diproses.`;
    
    window.open(`https://wa.me/6283836230746?text=${encodeURIComponent(message)}`, "_blank");
    setShowModal(false);
  };

  const handlePrintService = (item) => {
    setPrintData(item);
    setTimeout(() => { window.print(); }, 500);
  };

  const handleBayarSparepart = async (id) => {
    if(!window.confirm("Apakah Anda ingin melakukan pembayaran sekarang?")) return;

    try {
        const token = localStorage.getItem('token');
        // Menggunakan method PUT untuk update status, BUKAN POST
        await axios.put(`${API_BASE_URL}/sparepart-transactions/${id}/pay`, {}, {
            headers: { Authorization: `Bearer ${token}` }
        });
        
        alert("Pembayaran Berhasil! Status kini Lunas.");
        fetchData(); 
    } catch (error) {
        console.error("Gagal Bayar:", error);
        // Tampilkan pesan error jika ada respon dari server
        if (error.response) {
            alert(`Gagal: ${error.response.data.message || 'Server Error'}`);
        } else {
            alert("Gagal memproses pembayaran. Cek koneksi internet.");
        }
    }
  };

  const handleCetakStrukSparepart = (normalizedItem) => {
    const printWindow = window.open('', '', 'width=400,height=600');
    printWindow.document.write(`
        <html>
            <head>
                <title>Struk - ${STORE_INFO.name}</title>
                <style>
                    body { font-family: 'Courier New', monospace; text-align: center; padding: 10px; }
                    .container { border: 1px dashed #000; padding: 15px; }
                    h2 { font-size: 16px; margin-bottom: 5px; }
                    .line { border-bottom: 1px dashed #000; margin: 10px 0; }
                    .flex { display: flex; justify-content: space-between; font-size: 12px; }
                    .total { font-weight: bold; font-size: 14px; margin-top: 5px; }
                </style>
            </head>
            <body>
                <div class="container">
                    <h2>${STORE_INFO.name}</h2>
                    <p style="font-size:10px;">${STORE_INFO.address}</p>
                    <div class="line"></div>
                    <div class="flex"><span>Item:</span> <span>${normalizedItem.itemName}</span></div>
                    <div class="flex"><span>Qty:</span> <span>${normalizedItem.qty} pcs</span></div>
                    <div class="flex"><span>Tgl:</span> <span>${new Date().toLocaleDateString()}</span></div>
                    <div class="line"></div>
                    <div class="flex total">
                        <span>TOTAL:</span> 
                        <span>Rp ${normalizedItem.price.toLocaleString('id-ID')}</span>
                    </div>
                    <div class="line"></div>
                    <p>*** LUNAS ***</p>
                    <p style="font-size:10px;">Terima Kasih</p>
                </div>
                <script>
                    window.print();
                    window.onafterprint = function() { window.close(); }
                </script>
            </body>
        </html>
    `);
    printWindow.document.close();
  };

  const getStatusClass = (status) => status ? status.toLowerCase() : "default";

  return (
    <div className="riwayat-page">
      <div className="no-print">
        <div className="header-container">
          <h1>🛠️ Riwayat Transaksi</h1>
          <p className="subtitle">Pantau status Service TV & Pembelian Sparepart Anda.</p>
        </div>

        <div className="tabs-wrapper">
          <button className={`tab-btn ${activeTab === "service" ? "active" : ""}`} onClick={() => setActiveTab("service")}>
            🔧 Service TV
          </button>
          <button className={`tab-btn ${activeTab === "sparepart" ? "active" : ""}`} onClick={() => setActiveTab("sparepart")}>
            📦 Pembelian Sparepart
          </button>
        </div>

        <div className="search-wrapper">
          <input 
            type="text" 
            placeholder={activeTab === 'service' ? "🔍 Cari Service..." : "🔍 Cari Sparepart..."}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
        </div>

        {loading ? (
          <div className="empty-state">⏳ Sedang memuat data...</div>
        ) : (
          <div className="riwayat-grid">
            {filteredData.length > 0 ? (
              filteredData.map((item, index) => {
                let display = {};

                if (activeTab === 'service') {
                    const s = getServiceData(item);
                    let detailInfo = `Keluhan: "${s.complaint}"`;
                    if (s.sparepart && s.sparepart !== '-') {
                        detailInfo += ` | 🛠️ Tindakan: ${s.sparepart}`;
                    }
                    display = {
                        mainTitle: s.deviceName,
                        subTitle: `👤 ${s.customerName}`,
                        detailText: detailInfo,
                        price: s.price,
                        status: s.status,
                        date: s.date,
                        raw: s,
                        image: null 
                    };
                } else {
                    const o = getOrderData(item);
                    display = {
                        mainTitle: o.itemName,
                        subTitle: `👤 Pemesan: ${o.buyerName}`,
                        detailText: `Jumlah: ${o.qty} pcs`,
                        price: o.price,
                        status: o.status,
                        date: o.date,
                        raw: o,
                        image: o.image
                    };
                }

                return (
                  <div className="order-card" key={index}>
                    <div className="card-upper">
                      {/* Tampilkan Gambar jika ada (Hanya Sparepart) */}
                      {display.image && (
                          <img 
                            src={display.image} 
                            alt="Item" 
                            className="item-thumb" 
                            style={{width: '50px', height: '50px', borderRadius: '5px', marginRight: '10px', objectFit: 'cover'}} 
                          />
                      )}
                      
                      <div style={{flex: 1}}>
                        <h3 className="customer-name">{display.mainTitle}</h3>
                        <p className="product-name">{display.subTitle}</p> 
                      </div>
                      <span className={`status-badge ${getStatusClass(display.status)}`}>
                        {display.status}
                      </span>
                    </div>
                    
                    <div className="card-details">
                      <div className="detail-item">
                        <span>📅</span> 
                        <span>{new Date(display.date).toLocaleDateString('id-ID', {day: 'numeric', month: 'short', year: 'numeric'})}</span>
                      </div>
                      <div className="detail-item">
                        <span>📝</span> 
                        <span style={{fontStyle: 'italic', fontSize: '0.9rem'}}>{display.detailText}</span>
                      </div>
                    </div>

                    <div className="card-footer-action">
                      <div className="price-box">
                        <p className="label">Total Biaya</p>
                        <p className="price">
                          {(display.price > 0) 
                            ? `Rp ${display.price.toLocaleString('id-ID')}` 
                            : 'Menunggu Admin'}
                        </p>
                      </div>

                      <div className="action-buttons">
                        {activeTab === 'service' && (
                           <>
                             <button className="btn-print" onClick={() => handlePrintService(item)} title="Cetak Nota">🖨️</button>
                             {display.status === 'Selesai' && (
                                <button className="btn-pay-now" onClick={() => openPaymentModal(item)}>💳 Bayar (WA)</button>
                             )}
                           </>
                        )}
                        
                        {activeTab === 'sparepart' && (
                           <>
                              {display.status === 'Selesai' && (
                                  <button 
                                    className="btn-pay-now" 
                                    style={{backgroundColor: '#2563eb', color: 'white'}}
                                    onClick={() => handleBayarSparepart(item.id)}
                                  >
                                    💳 Bayar
                                  </button>
                              )}
                              {display.status === 'Lunas' && (
                                  <button 
                                    className="btn-print" 
                                    style={{width: '100%', borderRadius: '6px'}}
                                    onClick={() => handleCetakStrukSparepart(display.raw)}
                                  >
                                    🖨️ Cetak Struk
                                  </button>
                              )}
                           </>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="empty-state">
                <p>📭 Data tidak ditemukan.</p>
              </div>
            )}
          </div>
        )}
      </div>

      {showModal && selectedItem && (
        <div className="modal-overlay no-print">
          <div className="payment-modal">
            <div className="modal-header">
              <h2>💳 Konfirmasi Pembayaran</h2>
              <button className="close-btn" onClick={() => setShowModal(false)}>&times;</button>
            </div>
            <div className="modal-body">
              <p className="pay-instruction">Silakan transfer total tagihan:</p>
              <div className="total-display">
                Rp {(activeTab === 'service' ? getServiceData(selectedItem).price : getOrderData(selectedItem).price).toLocaleString('id-ID')}
              </div>
              <div className="bank-card">
                <div className="bank-logo">TRANSFER BANK</div>
                <div className="bank-details">
                  <p className="rek-number">{STORE_INFO.rek}</p>
                </div>
              </div>
              <button className="btn-confirm-wa" onClick={handleConfirmWA}>
                ✅ Konfirmasi via WhatsApp
              </button>
            </div>
          </div>
        </div>
      )}

      {printData && activeTab === 'service' && (
        <div id="printable-area" className="printable-invoice">
            <header className="invoice-header">
                <div className="header-left">
                    <h1 className="company-name">{STORE_INFO.name}</h1>
                    <p>{STORE_INFO.address}</p>
                    <p>WA: {STORE_INFO.wa}</p>
                </div>
                <div className="header-right">
                    <h2 className="invoice-title">INVOICE</h2>
                    <p><strong>Tgl:</strong> {new Date(printData.created_at).toLocaleDateString('id-ID')}</p>
                    <p><strong>Status:</strong> {printData.status.toUpperCase()}</p>
                </div>
            </header>
            <div className="divider"></div>
            <table className="items-table">
                <tbody>
                    <tr><td width="30%"><strong>Pelanggan</strong></td><td>: {printData.customer_name}</td></tr>
                    <tr><td><strong>Perangkat</strong></td><td>: {printData.device_name}</td></tr>
                    <tr><td><strong>Keluhan</strong></td><td>: {printData.complaint}</td></tr>
                    <tr><td><strong>Perbaikan/Part</strong></td><td>: {printData.sparepart_name || '-'}</td></tr>
                </tbody>
            </table>
            <div className="divider"></div>
            <div className="total-section">
                <div className="total-row">
                    <span>Total Biaya:</span>
                    <span className="total-amount">
                        {printData.price ? `Rp ${Number(printData.price).toLocaleString('id-ID')}` : "Menunggu Cek"}
                    </span>
                </div>
            </div>
            <footer className="invoice-footer">
                <div className="terms">
                    <h4>Catatan:</h4>
                    <ul>
                        <li>Garansi 1 Minggu untuk kerusakan yang sama.</li>
                    </ul>
                </div>
                <div className="signatures">
                    <div className="sig-box"><p>Admin,</p><div className="sig-space"></div></div>
                    <div className="sig-box"><p>Pelanggan,</p><div className="sig-space"></div></div>
                </div>
            </footer>
        </div>
      )}
    </div>
  );
}