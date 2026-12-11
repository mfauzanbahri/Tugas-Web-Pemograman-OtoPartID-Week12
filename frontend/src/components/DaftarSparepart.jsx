import { memo } from 'react'
import KartuSparepart from './KartuSparepart'

const DaftarSparepart = memo(function DaftarSparepart({
  daftar,
  totalHasil,
  masihAda,
  onMuatLebihBanyak,
  onUbah,
  onHapus,
}) {
  return (
    <section className="daftar">
      <h2>Katalog sparepart</h2>

      {daftar.length === 0 ? (
        <p className="kosong">Tidak ada sparepart yang sesuai dengan filter.</p>
      ) : (
        <>
          <div className="daftar-grid">
            {daftar.map((sparepart) => (
              <KartuSparepart
                key={sparepart.id}
                sparepart={sparepart}
                onUbah={onUbah}
                onHapus={onHapus}
              />
            ))}
          </div>

          <div className="pagination-bar">
            <p className="pagination-info">
              Ditampilkan {daftar.length} dari {totalHasil} hasil
            </p>
            {masihAda && (
              <button
                type="button"
                className="tombol-muat"
                onClick={onMuatLebihBanyak}
              >
                Muat lebih banyak
              </button>
            )}
          </div>
        </>
      )}
    </section>
  )
})

export default DaftarSparepart
