import axios from "axios";

export default function ServiceForm() {

  const submit = async (e) => {
    e.preventDefault();

    const data = {
      nama: e.target.nama.value,
      televisi: e.target.televisi.value,
      kerusakan: e.target.kerusakan.value,
    };

    await axios.post(
      "http://127.0.0.1:8000/api/services",
      data
    );

    alert("Data servis berhasil dikirim");
    e.target.reset();
  };

  return (
    <form onSubmit={submit}>
      <input name="nama" placeholder="Nama Pelanggan" />
      <input name="televisi" placeholder="Merk TV" />
      <textarea name="kerusakan" placeholder="Kerusakan TV"></textarea>
      <button type="submit">Kirim</button>
    </form>
  );
}
