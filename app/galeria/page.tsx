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

export default function GalleryPage() {
  const [albums, setAlbums] = useState<Album[]>([])
  const [selectedAlbum, setSelectedAlbum] = useState<string>('all')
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
        let parsedAlbums: Album[] = []

        if (Array.isArray(data)) {
          parsedAlbums = Array.isArray(data[0]?.albums) ? data[0].albums : []
        } else if (data && typeof data === 'object') {
          parsedAlbums = Array.isArray(data.albums) ? data.albums : []
        }

        setAlbums(parsedAlbums)
        setLoading(false)
      })
      .catch((err) => {
        console.error('Fallo cargando fotos:', err)
        setError(String(err.message || err))
        setLoading(false)
      })
  }, [])

  const allPhotos = useMemo<Photo[]>(() => {
    return albums.flatMap((album) =>
      album.photos.map((photo) => ({
        id: photo.id,
        title: photo.title,
        image: photo.image,
        price: photo.price,
        category: album.albumTitle,
        description: `Fotografía perteneciente al álbum ${album.albumTitle}.`,
      }))
    )
  }, [albums])

  const visiblePhotos = useMemo<Photo[]>(() => {
    if (selectedAlbum === 'all') return allPhotos

    const album = albums.find((item) => item.album === selectedAlbum)
    if (!album) return []

    return album.photos.map((photo) => ({
      id: photo.id,
      title: photo.title,
      image: photo.image,
      price: photo.price,
      category: album.albumTitle,
      description: `Fotografía perteneciente al álbum ${album.albumTitle}.`,
    }))
  }, [albums, allPhotos, selectedAlbum])

  const totalPhotos = useMemo(() => allPhotos.length, [allPhotos])

  const currentAlbumTitle = useMemo(() => {
    if (selectedAlbum === 'all') return 'Todos los álbumes'
    return albums.find((item) => item.album === selectedAlbum)?.albumTitle || 'Álbum'
  }, [albums, selectedAlbum])

  if (loading) {
    return (
      <main className="min-h-screen bg-neutral-950 text-white">
        <div className="mx-auto max-w-7xl px-6 py-20 md:px-10">
          <p className="text-white/60">Cargando galería...</p>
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
            Galería
          </p>
          <h1 className="mt-4 max-w-4xl text-5xl font-semibold leading-none tracking-[-0.04em] md:text-7xl">
            Todas las fotos
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-7 text-white/60 md:text-lg">
            Explora la colección completa por álbumes y abre cada imagen en gran formato.
          </p>
          <p className="mt-6 text-sm text-white/40">
            {albums.length} álbumes · {totalPhotos} fotos
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-10 px-6 py-14 md:grid-cols-[280px_minmax(0,1fr)] md:px-10 md:py-20">
        <aside className="h-fit rounded-[2rem] border border-white/10 bg-white/[0.03] p-4 md:sticky md:top-8">
          <p className="px-3 pb-3 text-xs uppercase tracking-[0.3em] text-white/35">
            Álbumes
          </p>

          <div className="space-y-2">
            <button
              onClick={() => setSelectedAlbum('all')}
              className={`w-full rounded-2xl px-4 py-3 text-left text-sm transition ${
                selectedAlbum === 'all'
                  ? 'bg-white text-black'
                  : 'bg-white/5 text-white/70 hover:bg-white/10 hover:text-white'
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <span>Todos</span>
                <span className="text-xs opacity-60">{totalPhotos}</span>
              </div>
            </button>

            {albums.map((album) => {
              const isActive = selectedAlbum === album.album

              return (
                <button
                  key={album.album}
                  onClick={() => setSelectedAlbum(album.album)}
                  className={`w-full rounded-2xl px-4 py-3 text-left text-sm transition ${
                    isActive
                      ? 'bg-white text-black'
                      : 'bg-white/5 text-white/70 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="truncate">{album.albumTitle}</span>
                    <span className="text-xs opacity-60">{album.photos.length}</span>
                  </div>
                </button>
              )
            })}
          </div>
        </aside>

        <div>
          <div className="mb-8 flex flex-col gap-3 border-b border-white/10 pb-6 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-white/35">
                Selección activa
              </p>
              <h2 className="mt-3 text-2xl font-semibold tracking-[-0.03em] md:text-4xl">
                {currentAlbumTitle}
              </h2>
            </div>

            <p className="text-sm text-white/40">
              {visiblePhotos.length} foto{visiblePhotos.length === 1 ? '' : 's'}
            </p>
          </div>

          {visiblePhotos.length === 0 ? (
            <p className="text-white/50">Todavía no hay fotos en este álbum.</p>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {visiblePhotos.map((photo) => (
                <button
                  key={`${photo.category}-${photo.id}`}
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
                    <h3 className="mt-2 text-lg font-medium">{photo.title}</h3>
                    {photo.price && (
                      <p className="mt-2 text-sm text-white/60">{photo.price}</p>
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {selectedPhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
          onClick={() => setSelectedPhoto(null)}
        >
          <div
            className="relative max-h-[95vh] w-full max-w-6xl overflow-auto rounded-[2rem] border border-white/10 bg-neutral-950 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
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
