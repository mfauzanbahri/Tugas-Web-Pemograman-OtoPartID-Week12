export const KATEGORI_SPAREPART = [
  'Mesin',
  'Rem',
  'Kelistrikan',
  'Oli & Cairan',
  'Filter',
  'Ban & Velg',
  'Lainnya',
]

/**
 * Validasi input form tambah/ubah sparepart.
 * - Seharusnya: mengembalikan { valid: true, pesan: '', data } jika semua field valid.
 * - Tidak seharusnya: meloloskan teks kosong, nama < 3 karakter, kategori di luar daftar,
 *   harga <= 0 / desimal / bukan angka, atau mengubah objek form asal.
 */
export function validasiFormSparepart(form) {
  if (!form || typeof form !== 'object') {
    return { valid: false, pesan: 'Data form tidak valid.' }
  }

  const nama = String(form.nama ?? '').trim()
  const merek = String(form.merek ?? '').trim()
  const kategori = String(form.kategori ?? '').trim()
  const kendaraan = String(form.kendaraan ?? '').trim()
  const toko = String(form.toko ?? '').trim()

  if (!nama || !merek || !kendaraan || !toko) {
    return {
      valid: false,
      pesan: 'Nama, merek, kendaraan, dan toko wajib diisi.',
    }
  }

  if (nama.length < 3 || nama.length > 100) {
    return {
      valid: false,
      pesan: 'Nama sparepart harus 3 sampai 100 karakter.',
    }
  }

  if (!KATEGORI_SPAREPART.includes(kategori)) {
    return {
      valid: false,
      pesan: 'Kategori sparepart tidak valid.',
    }
  }

  const hargaMentah =
    typeof form.harga === 'string' ? form.harga.trim() : form.harga
  const harga = hargaMentah === '' ? NaN : Number(hargaMentah)

  if (!Number.isInteger(harga) || harga <= 0) {
    return {
      valid: false,
      pesan: 'Harga harus berupa bilangan bulat lebih dari 0.',
    }
  }

  return {
    valid: true,
    pesan: '',
    data: {
      nama,
      merek,
      kategori,
      kendaraan,
      harga,
      toko,
      tersedia: form.tersedia ?? true,
    },
  }
}

/**
 * Menghitung ringkasan statistik dari daftar sparepart.
 * - Seharusnya: mengembalikan total, harga termurah, harga rata-rata (bulat),
 *   dan jumlah kategori unik secara akurat.
 * - Tidak seharusnya: crash atau mengembalikan NaN / Infinity saat daftar kosong
 *   atau bukan array.
 */
export function hitungRingkasanSparepart(daftar) {
  if (!Array.isArray(daftar) || daftar.length === 0) {
    return {
      total: 0,
      termurah: 0,
      rataRata: 0,
      jumlahKategori: 0,
    }
  }

  const hargaValid = daftar
    .map((item) => Number(item?.harga))
    .filter((harga) => Number.isFinite(harga) && harga > 0)

  const total = daftar.length
  const termurah = hargaValid.length > 0 ? Math.min(...hargaValid) : 0
  const rataRata =
    hargaValid.length > 0
      ? Math.round(
          hargaValid.reduce((acc, h) => acc + h, 0) / hargaValid.length,
        )
      : 0

  const kategoriUnik = new Set(
    daftar
      .map((item) => String(item?.kategori ?? '').trim())
      .filter((k) => k.length > 0),
  )

  return {
    total,
    termurah,
    rataRata,
    jumlahKategori: kategoriUnik.size,
  }
}

/**
 * Menyaring daftar sparepart berdasarkan kata kunci, kategori, dan status stok.
 * - Seharusnya: pencocokan kata kunci bersifat case-insensitive pada nama, merek,
 *   kendaraan, dan toko serta mengembalikan array baru tanpa memutasi input.
 * - Tidak seharusnya: crash jika daftar bukan array/kosong, gagal saat ada spasi
 *   berlebih, atau memutasi array asal.
 */
export function filterSparepart(
  daftar,
  { kataKunci = '', kategori = 'Semua', hanyaTersedia = false } = {},
) {
  if (!Array.isArray(daftar)) {
    return []
  }

  const kunci = String(kataKunci ?? '')
    .trim()
    .toLowerCase()
  const kategoriDipilih = String(kategori ?? 'Semua').trim()

  return daftar.filter((item) => {
    if (!item || typeof item !== 'object') return false

    if (
      kategoriDipilih &&
      kategoriDipilih !== 'Semua' &&
      item.kategori !== kategoriDipilih
    ) {
      return false
    }

    if (hanyaTersedia && !item.tersedia) {
      return false
    }

    if (!kunci) return true

    const bidangDicari = [item.nama, item.merek, item.kendaraan, item.toko]
      .map((teks) => String(teks ?? '').toLowerCase())
      .join(' ')

    return bidangDicari.includes(kunci)
  })
}
