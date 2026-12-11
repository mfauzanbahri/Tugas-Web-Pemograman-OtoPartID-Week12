// Semua pemanggilan ke backend NestJS dikumpulkan di sini
const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000'

const KUNCI_TOKEN = 'otopartid_access_token'
const KUNCI_USER = 'otopartid_user'

export function ambilToken() {
  return localStorage.getItem(KUNCI_TOKEN)
}

export function ambilUserTersimpan() {
  const mentah = localStorage.getItem(KUNCI_USER)
  if (!mentah) return null
  try {
    return JSON.parse(mentah)
  } catch {
    return null
  }
}

export function simpanSesi(accessToken, user) {
  localStorage.setItem(KUNCI_TOKEN, accessToken)
  localStorage.setItem(KUNCI_USER, JSON.stringify(user))
}

export function hapusSesi() {
  localStorage.removeItem(KUNCI_TOKEN)
  localStorage.removeItem(KUNCI_USER)
}

async function kirimRequest(path, opsi = {}, perluAuth = false) {
  const headers = {
    'Content-Type': 'application/json',
    ...(opsi.headers ?? {}),
  }

  if (perluAuth) {
    const token = ambilToken()
    if (token) {
      headers.Authorization = `Bearer ${token}`
    }
  }

  let respons
  try {
    respons = await fetch(`${BASE_URL}${path}`, {
      ...opsi,
      headers,
    })
  } catch {
    throw new Error(
      'Tidak dapat terhubung ke backend. Pastikan server NestJS sudah berjalan.',
    )
  }

  if (!respons.ok) {
    const isi = await respons.json().catch(() => null)
    const pesan = Array.isArray(isi?.message)
      ? isi.message.join(', ')
      : isi?.message

    let pesanAkhir = pesan ?? `Server membalas dengan status ${respons.status}.`
    if (respons.status === 429) {
      pesanAkhir =
        'Terlalu banyak percobaan. Silakan tunggu 1 menit lalu coba lagi.'
    }

    const error = new Error(pesanAkhir)
    error.status = respons.status
    throw error
  }

  return respons.json()
}

// ---------- Autentikasi ----------
export const daftarAkun = (data) =>
  kirimRequest('/auth/register', { method: 'POST', body: JSON.stringify(data) })

export const masukAkun = (data) =>
  kirimRequest('/auth/login', { method: 'POST', body: JSON.stringify(data) })

export const ambilProfil = () => kirimRequest('/auth/profile', {}, true)

// ---------- Sparepart ----------
export const ambilSemuaSparepart = () => kirimRequest('/spareparts', {}, false)

export const tambahSparepart = (data) =>
  kirimRequest(
    '/spareparts',
    { method: 'POST', body: JSON.stringify(data) },
    true,
  )

export const ubahSparepart = (id, data) =>
  kirimRequest(
    `/spareparts/${id}`,
    { method: 'PATCH', body: JSON.stringify(data) },
    true,
  )

export const hapusSparepart = (id) =>
  kirimRequest(`/spareparts/${id}`, { method: 'DELETE' }, true)
