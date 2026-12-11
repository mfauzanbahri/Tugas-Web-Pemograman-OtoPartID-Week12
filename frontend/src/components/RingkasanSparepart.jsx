import { memo, useMemo } from 'react'
import { formatRupiah } from '../utils/formatRupiah'
import { hitungRingkasanSparepart } from '../utils/sparepartLogic'

const RingkasanSparepart = memo(function RingkasanSparepart({ daftar }) {
  const { total, termurah, rataRata, jumlahKategori } = useMemo(
    () => hitungRingkasanSparepart(daftar),
    [daftar],
  )

  const item = [
    { label: 'Total sparepart', nilai: total },
    { label: 'Harga termurah', nilai: total > 0 ? formatRupiah(termurah) : '-' },
    { label: 'Harga rata-rata', nilai: total > 0 ? formatRupiah(rataRata) : '-' },
    { label: 'Jumlah kategori', nilai: jumlahKategori },
  ]

  return (
    <section className="ringkasan" aria-label="Ringkasan sparepart">
      {item.map((i) => (
        <div key={i.label} className="ringkasan-item">
          <span className="ringkasan-nilai">{i.nilai}</span>
          <span className="ringkasan-label">{i.label}</span>
        </div>
      ))}
    </section>
  )
})

export default RingkasanSparepart
