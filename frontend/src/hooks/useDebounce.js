import { useEffect, useState } from 'react'

export function useDebounce(nilai, tundaMs = 300) {
  const [nilaiTertunda, setNilaiTertunda] = useState(nilai)

  useEffect(() => {
    const pengaturWaktu = setTimeout(() => {
      setNilaiTertunda(nilai)
    }, tundaMs)

    return () => clearTimeout(pengaturWaktu)
  }, [nilai, tundaMs])

  return nilaiTertunda
}
