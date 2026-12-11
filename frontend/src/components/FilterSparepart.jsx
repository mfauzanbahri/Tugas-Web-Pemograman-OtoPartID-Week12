import { KATEGORI_SPAREPART } from '../utils/sparepartLogic'

function FilterSparepart({
  kataKunci,
  kategori,
  hanyaTersedia,
  onUbahKataKunci,
  onUbahKategori,
  onUbahTersedia,
  jumlahHasil,
  totalSemua,
}) {
  return (
    <section className="filter-bar" aria-label="Pencarian dan filter sparepart">
      <div className="filter-kontrol">
        <label className="filter-cari">
          <span>Cari sparepart</span>
          <input
            type="search"
            value={kataKunci}
            onChange={(e) => onUbahKataKunci(e.target.value)}
            placeholder="Cari nama, merek, kendaraan, atau toko..."
          />
        </label>

        <label className="filter-kategori">
          <span>Kategori</span>
          <select
            value={kategori}
            onChange={(e) => onUbahKategori(e.target.value)}
          >
            <option value="Semua">Semua kategori</option>
            {KATEGORI_SPAREPART.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>

        <label className="filter-stok">
          <input
            type="checkbox"
            checked={hanyaTersedia}
            onChange={(e) => onUbahTersedia(e.target.checked)}
          />
          <span>Stok tersedia saja</span>
        </label>
      </div>

      <p className="filter-info">
        Menampilkan <strong>{jumlahHasil}</strong> dari{' '}
        <strong>{totalSemua}</strong> sparepart
      </p>
    </section>
  )
}

export default FilterSparepart
