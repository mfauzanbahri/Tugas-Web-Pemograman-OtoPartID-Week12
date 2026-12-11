import { useState } from 'react'
import { daftarAkun, masukAkun } from '../services/api'

function FormAuth({ pesanAwal = '', onLoginBerhasil }) {
  const [mode, setMode] = useState('login')
  const [nama, setNama] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [pesanError, setPesanError] = useState(pesanAwal)
  const [pesanSukses, setPesanSukses] = useState('')
  const [sedangMengirim, setSedangMengirim] = useState(false)

  const gantiMode = (modeBaru) => {
    setMode(modeBaru)
    setPesanError('')
    setPesanSukses('')
  }

  const kirimForm = async (e) => {
    e.preventDefault()
    setPesanError('')
    setPesanSukses('')

    if (mode === 'register' && nama.trim().length < 2) {
      setPesanError('Nama minimal 2 karakter.')
      return
    }
    if (!email.trim()) {
      setPesanError('Email wajib diisi.')
      return
    }
    if (password.length < 6) {
      setPesanError('Password minimal 6 karakter.')
      return
    }

    setSedangMengirim(true)
    try {
      if (mode === 'register') {
        const hasil = await daftarAkun({
          nama: nama.trim(),
          email: email.trim(),
          password,
        })
        setPesanSukses(
          hasil.pesan ?? 'Registrasi berhasil. Silakan masuk dengan akun Anda.',
        )
        setPassword('')
        setMode('login')
      } else {
        const hasil = await masukAkun({
          email: email.trim(),
          password,
        })
        onLoginBerhasil(hasil.accessToken, hasil.user)
      }
    } catch (error) {
      setPesanError(error.message)
    } finally {
      setSedangMengirim(false)
    }
  }

  return (
    <section className="auth-wrapper" aria-label="Autentikasi pengguna">
      <div className="auth-card">
        <div className="auth-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            className={mode === 'login' ? 'auth-tab aktif' : 'auth-tab'}
            onClick={() => gantiMode('login')}
          >
            Masuk
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'register'}
            className={mode === 'register' ? 'auth-tab aktif' : 'auth-tab'}
            onClick={() => gantiMode('register')}
          >
            Daftar
          </button>
        </div>

        <form className="auth-form" onSubmit={kirimForm}>
          <h2>
            {mode === 'login' ? 'Masuk ke OtoPartID' : 'Buat akun baru'}
          </h2>
          <p className="auth-sub">
            {mode === 'login'
              ? 'Masuk untuk mengakses dan mengelola katalog sparepart.'
              : 'Daftar untuk mulai mencatat dan membandingkan harga sparepart.'}
          </p>

          {mode === 'register' && (
            <label>
              Nama lengkap
              <input
                type="text"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                placeholder="Contoh: Muhammad Fauzan"
                autoComplete="name"
              />
            </label>
          )}

          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
              autoComplete="email"
            />
          </label>

          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimal 6 karakter"
              autoComplete={
                mode === 'login' ? 'current-password' : 'new-password'
              }
            />
          </label>

          {pesanSukses && (
            <p className="form-sukses" role="status">
              {pesanSukses}
            </p>
          )}

          {pesanError && (
            <p className="form-error" role="alert">
              {pesanError}
            </p>
          )}

          <button
            type="submit"
            className="tombol-tambah"
            disabled={sedangMengirim}
          >
            {sedangMengirim
              ? 'Memproses...'
              : mode === 'login'
                ? 'Masuk'
                : 'Daftar'}
          </button>
        </form>
      </div>
    </section>
  )
}

export default FormAuth
