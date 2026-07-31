'use client'

import { useEffect, useMemo, useState } from 'react'

type Photo = {
  id: string
  title: string
  image: string
  price?: string
  category?: string
  description?: string
  createdAt?: string
  location?: string
  photoType?: string
}

type AlbumPhoto = {
  id: string
  title: string
  image: string
  price?: string
  createdAt?: string
  location?: string
  photoType?: string
}

type NormalizedAlbumPhoto = {
  id: string
  title: string
  image: string
  price?: string
  createdAt?: string
  location: string
  photoType: string
}

type Album = {
  id?: string
  album?: string
  albumTitle: string
  photos: AlbumPhoto[]
}

type NormalizedAlbum = {
  album: string
  albumTitle: string
  photos: NormalizedAlbumPhoto[]
}

type PortfolioResponse =
  | {
      albums?: Album[]
    }
  | {
      albums?: Album[]
    }[]

function normalizeAlbum(album: Album): NormalizedAlbum {
  const normalizedId =
    album.album ||
    album.id ||
    album.albumTitle
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')

  return {
    album: normalizedId,
    albumTitle: album.albumTitle,
    photos: Array.isArray(album.photos)
      ? album.photos.map((photo) => ({
          id: photo.id,
          title: photo.title,
          image: photo.image,
          price: photo.price,
          createdAt: photo.createdAt,
          location: photo.location?.trim() || '',
          photoType: photo.photoType?.trim() || '',
        }))
      : [],
  }
}

export default function GalleryPage() {
  const [albums, setAlbums] = useState<NormalizedAlbum[]>([])
  const [selectedAlbum, setSelectedAlbum] = useState<string>('all')
  const [selectedLocation, setSelectedLocation] = useState<string>('all')
  const [selectedPhotoType, setSelectedPhotoType] = useState<string>('all')
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetch('https://media.alexragastudio.com/portfolio/photos.json?t=' + Date.now(), {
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

        const normalizedAlbums = parsedAlbums.map(normalizeAlbum)

        setAlbums(normalizedAlbums)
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
        createdAt: photo.createdAt,
        location: photo.location,
        photoType: photo.photoType,
        category: album.albumTitle,
        description: `Fotografía perteneciente al álbum ${album.albumTitle}.`,
      }))
    )
  }, [albums])

  const locations = useMemo<string[]>(() => {
    return Array.from(
      new Set(
        allPhotos
          .map((photo) => photo.location?.trim())
          .filter((value): value is string => Boolean(value))
      )
    ).sort((a, b) => a.localeCompare(b, 'es'))
  }, [allPhotos])

  const photoTypes = useMemo<string[]>(() => {
    return Array.from(
      new Set(
        allPhotos
          .map((photo) => photo.photoType?.trim())
          .filter((value): value is string => Boolean(value))
      )
    ).sort((a, b) => a.localeCompare(b, 'es'))
  }, [allPhotos])

  const selectedAlbumData = useMemo(() => {
    if (selectedAlbum === 'all') return null
    return albums.find((item) => item.album === selectedAlbum) || null
  }, [albums, selectedAlbum])

  const visiblePhotos = useMemo<Photo[]>(() => {
    return allPhotos.filter((photo) => {
      const matchesAlbum =
        selectedAlbum === 'all' ||
        photo.category === selectedAlbumData?.albumTitle

      const matchesLocation =
        selectedLocation === 'all' || photo.location === selectedLocation

      const matchesPhotoType =
        selectedPhotoType === 'all' || photo.photoType === selectedPhotoType

      return matchesAlbum && matchesLocation && matchesPhotoType
    })
  }, [
    allPhotos,
    selectedAlbum,
    selectedAlbumData,
    selectedLocation,
    selectedPhotoType,
  ])

  const totalPhotos = useMemo(() => allPhotos.length, [allPhotos])

  const currentAlbumTitle = useMemo(() => {
    if (selectedAlbum === 'all') return 'Todos los álbumes'
    return selectedAlbumData?.albumTitle || 'Álbum'
  }, [selectedAlbum, selectedAlbumData])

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
            Explora la colección completa por álbumes, localización y tipo de foto.
          </p>
          <p className="mt-6 text-sm text-white/40">
            {albums.length} álbumes · {totalPhotos} fotos
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-10 px-6 py-14 md:grid-cols-[280px_minmax(0,1fr)] md:px-10 md:py-20">
        <aside className="h-fit rounded-[2rem] border border-white/10 bg-white/[0.03] p-4 md:sticky md:top-8">
          <div className="space-y-8">
            <div>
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
            </div>

            <div>
              <p className="px-3 pb-3 text-xs uppercase tracking-[0.3em] text-white/35">
                Localización
              </p>

              <div className="space-y-2">
                <button
                  onClick={() => setSelectedLocation('all')}
                  className={`w-full rounded-2xl px-4 py-3 text-left text-sm transition ${
                    selectedLocation === 'all'
                      ? 'bg-white text-black'
                      : 'bg-white/5 text-white/70 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  Todas
                </button>

                {locations.map((location) => (
                  <button
                    key={location}
                    onClick={() => setSelectedLocation(location)}
                    className={`w-full rounded-2xl px-4 py-3 text-left text-sm transition ${
                      selectedLocation === location
                        ? 'bg-white text-black'
                        : 'bg-white/5 text-white/70 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <span className="truncate">{location}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="px-3 pb-3 text-xs uppercase tracking-[0.3em] text-white/35">
                Tipo de foto
              </p>

              <div className="space-y-2">
                <button
                  onClick={() => setSelectedPhotoType('all')}
                  className={`w-full rounded-2xl px-4 py-3 text-left text-sm transition ${
                    selectedPhotoType === 'all'
                      ? 'bg-white text-black'
                      : 'bg-white/5 text-white/70 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  Todos
                </button>

                {photoTypes.map((photoType) => (
                  <button
                    key={photoType}
                    onClick={() => setSelectedPhotoType(photoType)}
                    className={`w-full rounded-2xl px-4 py-3 text-left text-sm transition ${
                      selectedPhotoType === photoType
                        ? 'bg-white text-black'
                        : 'bg-white/5 text-white/70 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <span className="truncate">{photoType}</span>
                  </button>
                ))}
              </div>
            </div>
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
              <p className="mt-2 text-sm text-white/45">
                {selectedLocation === 'all'
                  ? 'Todas las localizaciones'
                  : selectedLocation}
                {' · '}
                {selectedPhotoType === 'all'
                  ? 'Todos los tipos'
                  : selectedPhotoType}
              </p>
            </div>

            <p className="text-sm text-white/40">
              {visiblePhotos.length} foto{visiblePhotos.length === 1 ? '' : 's'}
            </p>
          </div>

          {visiblePhotos.length === 0 ? (
            <p className="text-white/50">
              No hay fotos con esta combinación de filtros.
            </p>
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
                      {photo.category || 'Álbum'}
                    </p>
                    <h3 className="mt-2 text-lg font-medium">{photo.title}</h3>
                    <p className="mt-2 text-sm text-white/50">
                      {photo.location || 'Sin localización'} · {photo.photoType || 'Sin tipo'}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {selectedPhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
          onClick={() => setSelectedPhoto(null)}
        >
          <div
            className="relative w-full max-w-6xl overflow-hidden rounded-[2rem] border border-white/10 bg-neutral-950 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSelectedPhoto(null)}
              className="absolute right-4 top-4 z-10 rounded-full border border-white/20 bg-black/50 px-4 py-2 text-sm text-white transition hover:bg-white hover:text-black"
            >
              Cerrar
            </button>

            <div className="relative bg-black">
              <img
                src={selectedPhoto.image}
                alt={selectedPhoto.title}
                className="max-h-[90vh] w-full object-contain"
              />

              <div className="pointer-events-none absolute bottom-5 left-5">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/45 px-4 py-2 text-sm text-white/85 backdrop-blur-sm">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    className="h-4 w-4"
                  >
                    <path d="M12 21s-6-4.35-6-10a6 6 0 1 1 12 0c0 5.65-6 10-6 10Z" />
                    <circle cx="12" cy="11" r="2.5" />
                  </svg>

                  <span>{selectedPhoto.location || 'Sin localización'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
