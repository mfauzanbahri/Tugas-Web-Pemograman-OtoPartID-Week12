import { useCallback, useEffect, useState } from 'react'
import KartuToko from './KartuToko'
import IndikatorLoading from './IndikatorLoading'
import PesanError from './PesanError'

// Endpoint mock API (JSONPlaceholder). Untuk simulasi error, ubah sementara
// jadi alamat yang salah, contoh: '.../userss', lalu kembalikan lagi.
const URL_TOKO = 'https://jsonplaceholder.typicode.com/users'

function TokoRekanan() {
  // status: 'loading' | 'success' | 'error'
  const [status, setStatus] = useState('loading')
  const [daftarToko, setDaftarToko] = useState([])
  const [pesanError, setPesanError] = useState('')

  // Fungsi utama pengambilan data (AJAX pakai fetch)
  const ambilTokoRekanan = useCallback(async (signal) => {
    setStatus('loading')
    setPesanError('')

    try {
      const respons = await fetch(URL_TOKO, { signal })

      // fetch tidak melempar error untuk status 404/500, jadi dicek manual
      if (!respons.ok) {
        throw new Error(`Server membalas dengan status ${respons.status}.`)
      }

      const data = await respons.json()

      // Sesuaikan bentuk data API dengan kebutuhan tampilan OtoPartID
      const hasil = data.map((u) => ({
        id: u.id,
        nama: u.company.name,
        pemilik: u.name,
        kota: u.address.city,
        telepon: u.phone,
        email: u.email,
      }))

      setDaftarToko(hasil)
      setStatus('success')
    } catch (error) {
      // Request yang sengaja dibatalkan (cleanup useEffect) bukan error
      if (error.name === 'AbortError') return

      if (error instanceof TypeError) {
        setPesanError('Tidak dapat terhubung ke server. Periksa koneksi internetmu.')
      } else {
        setPesanError(error.message)
      }
      setStatus('error')
    }
  }, [])

  // Ambil data otomatis saat component pertama kali tampil
  useEffect(() => {
    const pembatal = new AbortController()
    ambilTokoRekanan(pembatal.signal)
    return () => pembatal.abort()
  }, [ambilTokoRekanan])

  return (
    <section className="toko-rekanan">
      <h2>Toko rekanan</h2>

      {status === 'loading' && <IndikatorLoading teks="Memuat data toko rekanan..." />}

      {status === 'error' && (
        <PesanError
          judul="Data toko rekanan gagal dimuat"
          pesan={pesanError}
          onCobaLagi={() => ambilTokoRekanan()}
        />
      )}

      {status === 'success' &&
        (daftarToko.length === 0 ? (
          <p className="kosong">Belum ada data toko rekanan</p>
        ) : (
          <div className="toko-grid">
            {daftarToko.map((toko) => (
              <KartuToko key={toko.id} toko={toko} />
            ))}
          </div>
        ))}
    </section>
  )
}

export default TokoRekanan
