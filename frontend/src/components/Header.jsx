function Header({ user, tampilAuth, onBukaAuth, onKeluar }) {
  return (
    <header className="header">
      <div className="header-isi">
        <div className="header-merek">
          <svg className="header-logo" viewBox="0 0 64 64" aria-hidden="true">
            <polygon points="32,6 55,19 55,45 32,58 9,45 9,19" fill="#D62828" />
            <circle cx="32" cy="32" r="10" fill="#1B1D21" />
          </svg>
          <div>
            <h1>OtoPartID</h1>
            <p>Katalog sparepart kendaraan, bandingkan harga sebelum belanja.</p>
          </div>
        </div>

        {user ? (
          <div className="header-user">
            <div className="header-user-info">
              <span className="header-user-nama">{user.nama}</span>
              <span className="header-user-email">{user.email}</span>
            </div>
            <button
              type="button"
              className="tombol-keluar"
              onClick={onKeluar}
            >
              Keluar
            </button>
          </div>
        ) : (
          <div className="header-user">
            <button
              type="button"
              className="tombol-keluar"
              onClick={onBukaAuth}
            >
              {tampilAuth ? 'Kembali ke katalog' : 'Masuk / Daftar'}
            </button>
          </div>
        )}
      </div>
    </header>
  )
}

export default Header
