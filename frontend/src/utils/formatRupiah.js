export function formatRupiah(angka) {
  const nilai = Number(angka)
  if (!Number.isFinite(nilai) || nilai < 0) {
    return 'Rp0'
  }
  return 'Rp' + Math.round(nilai).toLocaleString('id-ID')
}
