import "../styles/data-services.css";

export default function ServiceData() {
  return (
    <div className="service-container">
      <div className="service-card">
        <h2>📺 Data Service Televisi</h2>

        <table className="service-table">
          <thead>
            <tr>
              <th>No</th>
              <th>Nama Pelanggan</th>
              <th>Jenis TV</th>
              <th>Kerusakan</th>
              <th>Status</th>
              <th>Aksi</th>
            </tr>
          </thead>

          <tbody>
            <tr>
              <td>1</td>
              <td>Budi</td>
              <td>LED Samsung</td>
              <td>Tidak Nyala</td>
              <td>
                <span className="status proses">Proses</span>
              </td>
              <td>
                <button className="btn-detail">Detail</button>
              </td>
            </tr>

            <tr>
              <td>2</td>
              <td>Siti</td>
              <td>LCD LG</td>
              <td>Gambar Gelap</td>
              <td>
                <span className="status selesai">Selesai</span>
              </td>
              <td>
                <button className="btn-detail">Detail</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
