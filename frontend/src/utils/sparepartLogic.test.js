import { describe, expect, it } from 'vitest'
import {
  filterSparepart,
  hitungRingkasanSparepart,
  validasiFormSparepart,
} from './sparepartLogic'

describe('validasiFormSparepart', () => {
  it('meloloskan input form yang lengkap dan valid (happy path)', () => {
    // Arrange
    const form = {
      nama: '  Kampas Rem Belakang  ',
      merek: ' Federal ',
      kategori: 'Rem',
      kendaraan: 'Yamaha NMAX',
      harga: '65000',
      toko: 'Toko Motor Sejahtera',
      tersedia: true,
    }

    // Act
    const hasil = validasiFormSparepart(form)

    // Assert
    expect(hasil.valid).toBe(true)
    expect(hasil.pesan).toBe('')
    expect(hasil.data).toEqual({
      nama: 'Kampas Rem Belakang',
      merek: 'Federal',
      kategori: 'Rem',
      kendaraan: 'Yamaha NMAX',
      harga: 65000,
      toko: 'Toko Motor Sejahtera',
      tersedia: true,
    })
  })

  it('menolak jika ada field wajib yang kosong atau hanya spasi', () => {
    // Arrange
    const form = {
      nama: '   ',
      merek: 'NGK',
      kategori: 'Kelistrikan',
      kendaraan: 'Honda Beat',
      harga: '25000',
      toko: 'Toko Sinar',
    }

    // Act
    const hasil = validasiFormSparepart(form)

    // Assert
    expect(hasil.valid).toBe(false)
    expect(hasil.pesan).toMatch(/wajib diisi/i)
  })

  it('menolak jika nama sparepart kurang dari 3 karakter', () => {
    // Arrange
    const form = {
      nama: 'Ab',
      merek: 'Aspira',
      kategori: 'Rem',
      kendaraan: 'Honda Beat',
      harga: 45000,
      toko: 'Bengkel Maju',
    }

    // Act
    const hasil = validasiFormSparepart(form)

    // Assert
    expect(hasil.valid).toBe(false)
    expect(hasil.pesan).toMatch(/3 sampai 100 karakter/i)
  })

  it('menolak jika harga nol, negatif, atau desimal', () => {
    // Arrange
    const formNegatif = {
      nama: 'Oli Mesin Matic',
      merek: 'Federal',
      kategori: 'Oli & Cairan',
      kendaraan: 'Honda Vario',
      harga: -15000,
      toko: 'Agen Oli',
    }
    const formDesimal = { ...formNegatif, harga: 45000.5 }

    // Act
    const hasilNegatif = validasiFormSparepart(formNegatif)
    const hasilDesimal = validasiFormSparepart(formDesimal)

    // Assert
    expect(hasilNegatif.valid).toBe(false)
    expect(hasilDesimal.valid).toBe(false)
  })

  it('menolak kategori di luar daftar yang diizinkan', () => {
    // Arrange
    const form = {
      nama: 'Filter Udara',
      merek: 'Denso',
      kategori: 'Aksesoris Pesawat',
      kendaraan: 'Toyota Avanza',
      harga: 85000,
      toko: 'Auto Part Center',
    }

    // Act
    const hasil = validasiFormSparepart(form)

    // Assert
    expect(hasil.valid).toBe(false)
    expect(hasil.pesan).toMatch(/kategori/i)
  })
})

describe('hitungRingkasanSparepart', () => {
  it('menghitung total, harga termurah, rata-rata, dan jumlah kategori dengan benar (happy path)', () => {
    // Arrange
    const daftar = [
      { id: 1, harga: 40000, kategori: 'Rem' },
      { id: 2, harga: 20000, kategori: 'Kelistrikan' },
      { id: 3, harga: 60000, kategori: 'Rem' },
    ]

    // Act
    const ringkasan = hitungRingkasanSparepart(daftar)

    // Assert
    expect(ringkasan).toEqual({
      total: 3,
      termurah: 20000,
      rataRata: 40000,
      jumlahKategori: 2,
    })
  })

  it('mengembalikan semua nilai 0 saat daftar kosong (edge case)', () => {
    // Arrange
    const daftarKosong = []

    // Act
    const ringkasan = hitungRingkasanSparepart(daftarKosong)

    // Assert
    expect(ringkasan).toEqual({
      total: 0,
      termurah: 0,
      rataRata: 0,
      jumlahKategori: 0,
    })
  })

  it('menangani input bukan array dengan aman tanpa melempar error', () => {
    // Arrange
    const inputSalah = null

    // Act
    const ringkasan = hitungRingkasanSparepart(inputSalah)

    // Assert
    expect(ringkasan).toEqual({
      total: 0,
      termurah: 0,
      rataRata: 0,
      jumlahKategori: 0,
    })
  })

  it('membulatkan rata-rata ke bilangan bulat terdekat untuk 1 atau lebih item', () => {
    // Arrange
    const daftar = [
      { id: 1, harga: 10000, kategori: 'Filter' },
      { id: 2, harga: 10001, kategori: 'Filter' },
      { id: 3, harga: 10001, kategori: 'Mesin' },
    ]

    // Act
    const ringkasan = hitungRingkasanSparepart(daftar)

    // Assert
    expect(ringkasan.rataRata).toBe(10001)
    expect(ringkasan.termurah).toBe(10000)
    expect(ringkasan.jumlahKategori).toBe(2)
  })

  it('mengabaikan harga tidak valid (NaN/negatif) agar hasil tidak pernah NaN', () => {
    // Arrange
    const daftar = [
      { id: 1, harga: 'bukan-angka', kategori: 'Rem' },
      { id: 2, harga: -5000, kategori: 'Rem' },
      { id: 3, harga: 50000, kategori: 'Mesin' },
    ]

    // Act
    const ringkasan = hitungRingkasanSparepart(daftar)

    // Assert
    expect(ringkasan.total).toBe(3)
    expect(ringkasan.termurah).toBe(50000)
    expect(ringkasan.rataRata).toBe(50000)
    expect(Number.isNaN(ringkasan.rataRata)).toBe(false)
  })
})

describe('filterSparepart', () => {
  const sampel = [
    {
      id: 1,
      nama: 'Kampas Rem Depan',
      merek: 'Aspira',
      kategori: 'Rem',
      kendaraan: 'Honda Beat',
      toko: 'Bengkel Maju Jaya',
      tersedia: true,
    },
    {
      id: 2,
      nama: 'Busi Standar',
      merek: 'NGK',
      kategori: 'Kelistrikan',
      kendaraan: 'Yamaha NMAX',
      toko: 'Sinar Motor',
      tersedia: true,
    },
    {
      id: 3,
      nama: 'Filter Udara',
      merek: 'Denso',
      kategori: 'Filter',
      kendaraan: 'Toyota Avanza',
      toko: 'Auto Part Center',
      tersedia: false,
    },
  ]

  it('menyaring berdasarkan kata kunci tanpa peka huruf besar/kecil (happy path)', () => {
    // Arrange
    const kriteria = { kataKunci: '  nmax  ', kategori: 'Semua' }

    // Act
    const hasil = filterSparepart(sampel, kriteria)

    // Assert
    expect(hasil).toHaveLength(1)
    expect(hasil[0].nama).toBe('Busi Standar')
  })

  it('menyaring kombinasi kategori dan status stok tersedia', () => {
    // Arrange
    const kriteria = { kategori: 'Filter', hanyaTersedia: true }

    // Act
    const hasil = filterSparepart(sampel, kriteria)

    // Assert
    expect(hasil).toEqual([])
  })

  it('mengembalikan seluruh data saat kriteria kosong tanpa memutasi array asli', () => {
    // Arrange
    const salinanAwal = [...sampel]

    // Act
    const hasil = filterSparepart(sampel, {})

    // Assert
    expect(hasil).toHaveLength(3)
    expect(hasil).not.toBe(sampel)
    expect(sampel).toEqual(salinanAwal)
  })

  it('mengembalikan array kosong jika kata kunci tidak cocok dengan item mana pun', () => {
    // Arrange
    const kriteria = { kataKunci: 'knalpot-racing-tidak-ada' }

    // Act
    const hasil = filterSparepart(sampel, kriteria)

    // Assert
    expect(hasil).toEqual([])
  })

  it('menangani input daftar bukan array dengan aman (edge case)', () => {
    // Arrange
    const daftarSalah = undefined

    // Act
    const hasil = filterSparepart(daftarSalah, { kataKunci: 'rem' })

    // Assert
    expect(hasil).toEqual([])
  })
})
