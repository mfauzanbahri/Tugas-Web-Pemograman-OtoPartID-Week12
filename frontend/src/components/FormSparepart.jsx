import { useEffect, useState } from 'react'
import {
  KATEGORI_SPAREPART,
  validasiFormSparepart,
} from '../utils/sparepartLogic'

const formAwal = {
  nama: '',
  merek: '',
  kategori: 'Mesin',
  kendaraan: '',
  harga: '',
  toko: '',
  tersedia: true,
}

function FormSparepart({ dataEdit, onSimpan, onBatal }) {
  const [form, setForm] = useState(formAwal)
  const [pesanError, setPesanError] = useState('')
  const [sedangMengirim, setSedangMengirim] = useState(false)

  useEffect(() => {
    if (dataEdit) {
      setForm({
        nama: dataEdit.nama,
        merek: dataEdit.merek,
        kategori: dataEdit.kategori,
        kendaraan: dataEdit.kendaraan,
        harga: String(dataEdit.harga),
        toko: dataEdit.toko,
        tersedia: dataEdit.tersedia,
      })
    } else {
      setForm(formAwal)
    }
    setPesanError('')
  }, [dataEdit])

  const ubahInput = (e) => {
    const { name, value, type, checked } = e.target
    setForm((sebelumnya) => ({
      ...sebelumnya,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const kirimForm = async (e) => {
    e.preventDefault()

    const hasilValidasi = validasiFormSparepart(form)
    if (!hasilValidasi.valid) {
      setPesanError(hasilValidasi.pesan)
      return
    }

    setSedangMengirim(true)
    setPesanError('')
    try {
      await onSimpan(hasilValidasi.data)
      if (!dataEdit) setForm(formAwal)
    } catch (error) {
      setPesanError(error.message)
    } finally {
      setSedangMengirim(false)
    }
  }

  return (
    <form className="form" onSubmit={kirimForm}>
      <h2>{dataEdit ? 'Ubah sparepart' : 'Tambah sparepart'}</h2>

      <label>
        Nama sparepart
        <input
          type="text"
          name="nama"
          value={form.nama}
          onChange={ubahInput}
          placeholder="Contoh: Kampas Rem Belakang"
        />
      </label>

      <label>
        Merek
        <input
          type="text"
          name="merek"
          value={form.merek}
          onChange={ubahInput}
          placeholder="Contoh: Federal"
        />
      </label>

      <label>
        Kategori
        <select name="kategori" value={form.kategori} onChange={ubahInput}>
          {KATEGORI_SPAREPART.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </label>

      <label>
        Kendaraan yang cocok
        <input
          type="text"
          name="kendaraan"
          value={form.kendaraan}
          onChange={ubahInput}
          placeholder="Contoh: Yamaha NMAX"
        />
      </label>

      <label>
        Harga (Rp)
        <input
          type="number"
          name="harga"
          min="0"
          value={form.harga}
          onChange={ubahInput}
          placeholder="Contoh: 75000"
        />
      </label>

      <label>
        Nama toko
        <input
          type="text"
          name="toko"
          value={form.toko}
          onChange={ubahInput}
          placeholder="Contoh: Toko Motor Sejahtera"
        />
      </label>

      <label className="label-centang">
        <input
          type="checkbox"
          name="tersedia"
          checked={form.tersedia}
          onChange={ubahInput}
        />
        Stok tersedia
      </label>

      {pesanError && (
        <p className="form-error" role="alert">
          {pesanError}
        </p>
      )}

      <div className="form-tombol">
        <button
          type="submit"
          className="tombol-tambah"
          disabled={sedangMengirim}
        >
          {sedangMengirim
            ? 'Menyimpan...'
            : dataEdit
              ? 'Simpan perubahan'
              : 'Tambah'}
        </button>
        {dataEdit && (
          <button type="button" className="tombol-batal" onClick={onBatal}>
            Batal
          </button>
        )}
      </div>
    </form>
  )
}

export default FormSparepart
