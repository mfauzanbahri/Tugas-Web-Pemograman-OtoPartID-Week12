function IndikatorLoading({ teks }) {
  return (
    <div className="loading" role="status">
      <span className="spinner" aria-hidden="true"></span>
      <p>{teks}</p>
    </div>
  )
}

export default IndikatorLoading
