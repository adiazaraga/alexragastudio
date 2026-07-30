'use client'

import { useEffect, useMemo, useState } from 'react'

type Photo = {
  id: string
  title: string
  image: string
  price?: string
  category?: string
  description?: string
}

type AlbumPhoto = {
  id: string
  title: string
  image: string
  price?: string
}

type Album = {
  album: string
  albumTitle: string
  photos: AlbumPhoto[]
}

type PortfolioResponse =
  | {
      albums?: Album[]
    }
  | {
      albums?: Album[]
    }[]

export default function PortfolioPage() {
  const [photos, setPhotos] = useState<Photo[]>([])
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetch('https://media.alexragastudio.com/data/photos.json?t=' + Date.now(), {
      cache: 'no-store',
    })
      .then(async (res) => {
        if (!res.ok) {
          throw new Error(`HTTP ${res.status} - ${res.statusText}`)
        }

        const text = await res.text()

        try {
          return JSON.parse(text)
        } catch {
          throw new Error(`JSON inválido: ${text.slice(0, 200)}`)
        }
      })
      .then((data: PortfolioResponse) => {
        let albums: Album[] = []

        if (Array.isArray(data)) {
          albums = Array.isArray(data[0]?.albums) ? data[0].albums : []
        } else if (data && typeof data === 'object') {
          albums = Array.isArray(data.albums) ? data.albums : []
        }

        const flattenedPhotos: Photo[] = albums.flatMap((album) =>
          album.photos.map((photo) => ({
            id: photo.id,
            title: photo.title,
            image: photo.image,
            price: photo.price,
            category: album.albumTitle,
            description: `Fotografía perteneciente al álbum ${album.albumTitle}.`,
          }))
        )

        setPhotos(flattenedPhotos)
        setLoading(false)
      })
      .catch((err) => {
        console.error('Fallo cargando fotos:', err)
        setError(String(err.message || err))
        setLoading(false)
      })
  }, [])

  const totalPhotos = useMemo(() => photos.length, [photos])

  if (loading) {
    return (
      <main className="min-h-screen bg-neutral-950 text-white">
        <div className="mx-auto max-w-7xl px-6 py-20 md:px-10">
          <p className="text-white/60">Cargando portfolio...</p>
        </div>
      </main>
    )
  }

  if (error) {
    return (
      <main className="min-h-screen bg-neutral-950 text-white">
        <div className="mx-auto max-w-7xl px-6 py-20 md:px-10">
          <p className="break-all text-red-400">{error}</p>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-neutral-950 text-white">
      <section className="border-b border-white/10">
        <div className="mx-auto max-w-7xl px-6 py-20 md:px-10 md:py-24">
          <p className="text-xs uppercase tracking-[0.35em] text-white/40">
            Portfolio
          </p>
          <h1 className="mt-4 max-w-4xl text-5xl font-semibold leading-none tracking-[-0.04em] md:text-7xl">
            Fotografía seleccionada
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-7 text-white/60 md:text-lg">
            Una selección visual de imágenes disponibles en gran formato.
          </p>
          <p className="mt-6 text-sm text-white/40">
            {totalPhotos} fotos disponibles
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-14 md:px-10 md:py-20">
        {photos.length === 0 ? (
          <p className="text-white/50">Todavía no hay fotos en el portfolio.</p>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {photos.map((photo) => (
              <button
                key={photo.id}
                onClick={() => setSelectedPhoto(photo)}
                className="group overflow-hidden rounded-[2rem] border border-white/10 bg-white/5 text-left transition hover:border-white/20"
              >
                <div className="aspect-[4/5] overflow-hidden bg-white/5">
                  <img
                    src={photo.image}
                    alt={photo.title}
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                    loading="lazy"
                  />
                </div>

                <div className="p-5">
                  <p className="text-xs uppercase tracking-[0.3em] text-white/40">
                    {photo.category || 'Print'}
                  </p>
                  <h2 className="mt-2 text-lg font-medium">{photo.title}</h2>
                  {photo.price && (
                    <p className="mt-2 text-sm text-white/60">{photo.price}</p>
                  )}
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      {selectedPhoto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4">
          <div className="relative max-h-[95vh] w-full max-w-6xl overflow-auto rounded-[2rem] border border-white/10 bg-neutral-950 shadow-2xl">
            <button
              onClick={() => setSelectedPhoto(null)}
              className="absolute right-4 top-4 z-10 rounded-full border border-white/20 bg-black/50 px-4 py-2 text-sm text-white transition hover:bg-white hover:text-black"
            >
              Cerrar
            </button>

            <div className="grid md:grid-cols-[1.25fr_0.75fr]">
              <div className="bg-black">
                <img
                  src={selectedPhoto.image}
                  alt={selectedPhoto.title}
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="flex flex-col justify-between p-8 md:p-10">
                <div>
                  <p className="text-xs uppercase tracking-[0.3em] text-white/40">
                    {selectedPhoto.category || 'Print'}
                  </p>

                  <h2 className="mt-4 text-3xl font-semibold tracking-[-0.03em] md:text-4xl">
                    {selectedPhoto.title}
                  </h2>

                  {selectedPhoto.description && (
                    <p className="mt-6 text-base leading-7 text-white/60">
                      {selectedPhoto.description}
                    </p>
                  )}
                </div>

                {selectedPhoto.price && (
                  <div className="mt-10 border-t border-white/10 pt-6">
                    <p className="mb-4 text-2xl font-medium">
                      {selectedPhoto.price}
                    </p>

                    <button className="w-full rounded-full bg-white px-6 py-4 text-sm font-medium text-black transition hover:scale-[1.01]">
                      Comprar
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
