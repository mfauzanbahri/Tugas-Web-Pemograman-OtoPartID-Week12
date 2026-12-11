function KartuToko({ toko }) {
  const { nama, pemilik, kota, telepon, email } = toko

  return (
    <article className="kartu-toko">
      <h3>{nama}</h3>
      <p className="toko-pemilik">Pemilik: {pemilik}</p>
      <dl className="toko-info">
        <div>
          <dt>Kota</dt>
          <dd>{kota}</dd>
        </div>
        <div>
          <dt>Telepon</dt>
          <dd>{telepon}</dd>
        </div>
        <div>
          <dt>Email</dt>
          <dd>{email}</dd>
        </div>
      </dl>
    </article>
  )
}

export default KartuToko
