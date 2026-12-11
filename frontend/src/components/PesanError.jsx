function PesanError({ judul = 'Data gagal dimuat', pesan, onCobaLagi }) {
  return (
    <div className="error-box" role="alert">
      <p className="error-judul">{judul}</p>
      <p className="error-pesan">{pesan}</p>
      {/* Tombol ini hanya muncul saat kondisi error */}
      <button type="button" className="tombol-coba" onClick={onCobaLagi}>
        Coba Lagi
      </button>
    </div>
  )
}

export default PesanError
