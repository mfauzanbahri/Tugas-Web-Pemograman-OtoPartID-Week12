import { memo } from 'react'
import BadgeKategori from './BadgeKategori'
import { formatRupiah } from '../utils/formatRupiah'

const KartuSparepart = memo(function KartuSparepart({
  sparepart,
  onUbah,
  onHapus,
}) {
  const { id, nama, merek, kategori, kendaraan, harga, toko, tersedia } =
    sparepart

  return (
    <article className="kartu">
      <div className="kartu-atas">
        <div>
          <h3>{nama}</h3>
          <p className="kartu-merek">{merek}</p>
        </div>
        <BadgeKategori kategori={kategori} />
      </div>

      <p className="kartu-kendaraan">Cocok untuk: {kendaraan}</p>

      <div className="kartu-harga">
        <span className="harga">{formatRupiah(harga)}</span>
        <span className="toko">{toko}</span>
      </div>

      <div className="kartu-bawah">
        <span className={tersedia ? 'stok stok-ada' : 'stok stok-habis'}>
          {tersedia ? 'Stok tersedia' : 'Stok habis'}
        </span>
        <div className="kartu-aksi">
          <button
            type="button"
            className="tombol-ubah"
            onClick={() => onUbah(sparepart)}
            aria-label={`Ubah ${nama} ${merek}`}
          >
            Ubah
          </button>
          <button
            type="button"
            className="tombol-hapus"
            onClick={() => onHapus(id)}
            aria-label={`Hapus ${nama} ${merek}`}
          >
            Hapus
          </button>
        </div>
      </div>
    </article>
  )
})

export default KartuSparepart
