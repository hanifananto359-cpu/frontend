import { useEffect, useState } from "react";
import { getHistory } from "../../utils/cart";

export default function UserHistory() {
  const [history, setHistory] = useState([]);

  useEffect(() => {
    setHistory(getHistory());
  }, []);

  return (
    <div className="history-page">
      <h1>📜 Riwayat Pembelian</h1>

      {history.length === 0 ? (
        <p>Belum ada pembelian</p>
      ) : (
        history.map((item, i) => (
          <div className="history-card" key={i}>
            <img src={item.img} alt="" />
            <div>
              <h3>{item.name}</h3>
              <p>{item.brand} - {item.type}</p>
              <p>Qty: {item.qty}</p>
              <strong>
                Rp {item.total.toLocaleString("id-ID")}
              </strong>
              <span className="status pending">Menunggu Admin</span>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
