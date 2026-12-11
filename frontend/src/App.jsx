import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react'
import Header from './components/Header'
import FormAuth from './components/FormAuth'
import RingkasanSparepart from './components/RingkasanSparepart'
import FilterSparepart from './components/FilterSparepart'
import FormSparepart from './components/FormSparepart'
import DaftarSparepart from './components/DaftarSparepart'
import IndikatorLoading from './components/IndikatorLoading'
import { DATA_AWAL_SPAREPART } from './data/dataAwalSparepart'
import { useDebounce } from './hooks/useDebounce'
import { filterSparepart } from './utils/sparepartLogic'
import {
  ambilProfil,
  ambilSemuaSparepart,
  ambilToken,
  ambilUserTersimpan,
  hapusSesi,
  hapusSparepart,
  simpanSesi,
  tambahSparepart,
  ubahSparepart,
} from './services/api'
import './App.css'

const TokoRekanan = lazy(() => import('./components/TokoRekanan'))
const JUMLAH_PER_HALAMAN = 6

function App() {
  const [token, setToken] = useState(() => ambilToken())
  const [user, setUser] = useState(() => ambilUserTersimpan())
  const [tampilAuth, setTampilAuth] = useState(false)
  const [pesanSesi, setPesanSesi] = useState('')

  const [daftarSparepart, setDaftarSparepart] = useState(DATA_AWAL_SPAREPART)
  const [sparepartDiedit, setSparepartDiedit] = useState(null)
  const [pesanAksi, setPesanAksi] = useState('')

  // State pencarian, filter, dan pagination ("Muat lebih banyak")
  const [kataKunci, setKataKunci] = useState('')
  const [kategori, setKategori] = useState('Semua')
  const [hanyaTersedia, setHanyaTersedia] = useState(false)
  const [batasTampil, setBatasTampil] = useState(JUMLAH_PER_HALAMAN)

  // Optimisasi 1: Debounce input pencarian 300ms agar tidak memfilter tiap ketikan
  const kataKunciTertunda = useDebounce(kataKunci, 300)

  // Reset pagination ketika kriteria pencarian/filter berubah
  useEffect(() => {
    setBatasTampil(JUMLAH_PER_HALAMAN)
  }, [kataKunciTertunda, kategori, hanyaTersedia])

  const keluarAkun = useCallback((pesan = '') => {
    hapusSesi()
    setToken(null)
    setUser(null)
    setSparepartDiedit(null)
    setPesanAksi('')
    setPesanSesi(pesan)
  }, [])

  const handleLoginBerhasil = useCallback((accessToken, dataUser) => {
    simpanSesi(accessToken, dataUser)
    setToken(accessToken)
    setUser(dataUser)
    setTampilAuth(false)
    setPesanSesi('')
  }, [])

  // Muat data dari backend saat konfigurasi API aktif atau pengguna sudah login
  useEffect(() => {
    if (!token && !import.meta.env.VITE_API_URL) return
    let aktif = true
    async function muatKatalog() {
      try {
        const data = await ambilSemuaSparepart()
        if (aktif && Array.isArray(data) && data.length > 0) {
          setDaftarSparepart(data)
        }
      } catch {
        // Tetap tampilkan data awal katalog saat backend offline
      }
    }
    muatKatalog()
    return () => {
      aktif = false
    }
  }, [token])

  useEffect(() => {
    if (!token) return
    ambilProfil()
      .then((profil) => setUser(profil))
      .catch((error) => {
        if (error.status === 401) {
          keluarAkun('Sesi login telah berakhir. Silakan masuk kembali.')
        }
      })
  }, [token, keluarAkun])

  // Optimisasi 2: Memoize hasil filter dan potongan pagination agar tidak dihitung ulang
  const daftarTersaring = useMemo(
    () =>
      filterSparepart(daftarSparepart, {
        kataKunci: kataKunciTertunda,
        kategori,
        hanyaTersedia,
      }),
    [daftarSparepart, kataKunciTertunda, kategori, hanyaTersedia],
  )

  // Optimisasi 3: Pagination / Load More (render bertahap 6 kartu per tahap)
  const daftarTampil = useMemo(
    () => daftarTersaring.slice(0, batasTampil),
    [daftarTersaring, batasTampil],
  )

  const masihAda = daftarTampil.length < daftarTersaring.length

  const muatLebihBanyak = useCallback(() => {
    setBatasTampil((sebelumnya) => sebelumnya + JUMLAH_PER_HALAMAN)
  }, [])

  const mulaiEdit = useCallback((item) => {
    setSparepartDiedit(item)
  }, [])

  const batalEdit = useCallback(() => {
    setSparepartDiedit(null)
  }, [])

  const simpanSparepart = useCallback(
    async (data) => {
      setPesanAksi('')
      if (token) {
        try {
          if (sparepartDiedit) {
            const hasil = await ubahSparepart(sparepartDiedit.id, data)
            setDaftarSparepart((sebelumnya) =>
              sebelumnya.map((s) => (s.id === hasil.id ? hasil : s)),
            )
            setSparepartDiedit(null)
          } else {
            const hasil = await tambahSparepart(data)
            setDaftarSparepart((sebelumnya) => [hasil, ...sebelumnya])
          }
          return
        } catch (error) {
          if (error.status === 401) {
            keluarAkun('Sesi login telah berakhir. Silakan masuk kembali.')
            setTampilAuth(true)
            return
          }
          throw error
        }
      }

      if (sparepartDiedit) {
        setDaftarSparepart((sebelumnya) =>
          sebelumnya.map((s) =>
            s.id === sparepartDiedit.id ? { ...s, ...data } : s,
          ),
        )
        setSparepartDiedit(null)
      } else {
        setDaftarSparepart((sebelumnya) => {
          const idBaru =
            sebelumnya.reduce((maks, s) => Math.max(maks, s.id), 0) + 1
          return [{ id: idBaru, ...data }, ...sebelumnya]
        })
      }
    },
    [token, sparepartDiedit, keluarAkun],
  )

  const hapusDariDaftar = useCallback(
    async (id) => {
      setPesanAksi('')
      if (token) {
        try {
          await hapusSparepart(id)
        } catch (error) {
          if (error.status === 401) {
            keluarAkun('Sesi login telah berakhir. Silakan masuk kembali.')
            setTampilAuth(true)
            return
          }
          setPesanAksi(error.message)
          return
        }
      }
      setDaftarSparepart((sebelumnya) => sebelumnya.filter((s) => s.id !== id))
      setSparepartDiedit((sebelumnya) => (sebelumnya?.id === id ? null : sebelumnya))
    },
    [token, keluarAkun],
  )

  const toggleAuth = useCallback(() => {
    setTampilAuth((v) => !v)
  }, [])

  const handleKeluar = useCallback(() => {
    keluarAkun('')
  }, [keluarAkun])

  return (
    <div className="app">
      <Header
        user={token ? user : null}
        tampilAuth={tampilAuth}
        onBukaAuth={toggleAuth}
        onKeluar={handleKeluar}
      />

      <main className="konten">
        {tampilAuth && !token ? (
          <FormAuth
            pesanAwal={pesanSesi}
            onLoginBerhasil={handleLoginBerhasil}
          />
        ) : (
          <>
            <RingkasanSparepart daftar={daftarTersaring} />

            <FilterSparepart
              kataKunci={kataKunci}
              kategori={kategori}
              hanyaTersedia={hanyaTersedia}
              onUbahKataKunci={setKataKunci}
              onUbahKategori={setKategori}
              onUbahTersedia={setHanyaTersedia}
              jumlahHasil={daftarTersaring.length}
              totalSemua={daftarSparepart.length}
            />

            <div className="kolom">
              <FormSparepart
                dataEdit={sparepartDiedit}
                onSimpan={simpanSparepart}
                onBatal={batalEdit}
              />
              <div>
                {pesanAksi && (
                  <p className="form-error aksi-error" role="alert">
                    {pesanAksi}
                  </p>
                )}
                <DaftarSparepart
                  daftar={daftarTampil}
                  totalHasil={daftarTersaring.length}
                  masihAda={masihAda}
                  onMuatLebihBanyak={muatLebihBanyak}
                  onUbah={mulaiEdit}
                  onHapus={hapusDariDaftar}
                />
              </div>
            </div>

            <Suspense
              fallback={
                <IndikatorLoading teks="Menyiapkan daftar toko rekanan..." />
              }
            >
              <TokoRekanan />
            </Suspense>
          </>
        )}
      </main>

      <footer className="footer">
        Muhammad Fauzan Bahri · 103022400011 · SE4804 · Tugas Bab 12 Testing dan Optimisasi Performa
      </footer>
    </div>
  )
}

export default App
