'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(ScrollTrigger, useGSAP)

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

export default function HomePage() {
  const pageRef = useRef<HTMLDivElement>(null)
  const [featuredPhotos, setFeaturedPhotos] = useState<Photo[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetch(
      'https://media.alexragastudio.com/images/portfolio/portfolio.json?t=' + Date.now(),
      {
        cache: 'no-store',
      }
    )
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

        setFeaturedPhotos(flattenedPhotos.slice(0, 3))
        setLoading(false)
      })
      .catch((err) => {
        console.error('Fallo cargando fotos:', err)
        setError(String(err.message || err))
        setLoading(false)
      })
  }, [])

  useGSAP(
    () => {
      gsap.from('.hero-reveal', {
        opacity: 0,
        y: 40,
        duration: 1.1,
        stagger: 0.12,
        ease: 'power3.out',
      })

      gsap.utils.toArray<HTMLElement>('.scroll-block').forEach((block, index) => {
        gsap.fromTo(
          block,
          { opacity: 0, y: 80, scale: 0.96 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 1,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: block,
              start: 'top 82%',
            },
            delay: index * 0.03,
          }
        )
      })

      gsap.utils.toArray<HTMLElement>('.photo-card').forEach((card, index) => {
        gsap.fromTo(
          card,
          { y: 120, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 1.1,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: card,
              start: 'top 88%',
            },
            delay: index * 0.08,
          }
        )
      })
    },
    { scope: pageRef, dependencies: [featuredPhotos] }
  )

  const firstPhoto = featuredPhotos[0]
  const secondaryPhotos = useMemo(() => featuredPhotos.slice(1), [featuredPhotos])

  return (
    <div ref={pageRef} className="bg-neutral-950 text-white">
      <section className="border-b border-white/10">
        <div className="mx-auto max-w-7xl px-6 py-24 md:px-10 md:py-32">
          <p className="hero-reveal mb-6 text-xs uppercase tracking-[0.35em] text-white/50">
            Alex Raga Studio
          </p>

          <div className="grid gap-12 md:grid-cols-[1.4fr_0.8fr] md:items-end">
            <div>
              <h1 className="hero-reveal max-w-5xl text-5xl font-semibold leading-none tracking-[-0.04em] md:text-7xl lg:text-[8rem]">
                Fotografía pensada para verse grande, sentirse viva y venderse como obra.
              </h1>

              <p className="hero-reveal mt-8 max-w-xl text-base leading-7 text-white/65 md:text-lg">
                Portfolio visual, colecciones seleccionadas y prints preparados para una experiencia
                premium.
              </p>
            </div>

            <div className="hero-reveal flex flex-col gap-4 md:items-start">
              <Link
                href="/portfolio"
                className="rounded-full bg-white px-6 py-3 text-sm font-medium text-black transition hover:scale-[1.02]"
              >
                Ver portfolio
              </Link>

              <Link
                href="/prints"
                className="rounded-full border border-white/20 px-6 py-3 text-sm font-medium text-white transition hover:bg-white hover:text-black"
              >
                Comprar prints
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="scroll-block">
        <div className="mx-auto max-w-7xl px-6 py-24 md:px-10">
          <div className="mb-10 flex items-end justify-between gap-6">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-white/40">Selected Works</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-[-0.03em] md:text-5xl">
                Bloques visuales con protagonismo real de imagen
              </h2>
            </div>

            <p className="hidden max-w-sm text-sm leading-6 text-white/50 md:block">
              Una selección corta funciona mejor que una galería infinita cuando quieres impacto y venta.
            </p>
          </div>

          {loading ? (
            <p className="text-white/50">Cargando imágenes...</p>
          ) : error ? (
            <p className="break-all text-red-400">{error}</p>
          ) : featuredPhotos.length === 0 ? (
            <p className="text-white/50">Todavía no hay fotos destacadas.</p>
          ) : (
            <div className="grid gap-6 md:grid-cols-12">
              {firstPhoto && (
                <div className="photo-card group overflow-hidden rounded-[2rem] border border-white/10 bg-white/5 md:col-span-7">
                  <div className="aspect-[4/5] overflow-hidden bg-white/5">
                    <img
                      src={firstPhoto.image}
                      alt={firstPhoto.title}
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                    />
                  </div>

                  <div className="p-6">
                    <p className="text-xs uppercase tracking-[0.3em] text-white/40">
                      {firstPhoto.category || 'Featured Print'}
                    </p>
                    <h3 className="mt-2 text-2xl font-medium">{firstPhoto.title}</h3>
                  </div>
                </div>
              )}

              <div className="grid gap-6 md:col-span-5">
                {secondaryPhotos.map((photo) => (
                  <div
                    key={photo.id}
                    className="photo-card group overflow-hidden rounded-[2rem] border border-white/10 bg-white/5"
                  >
                    <div className="aspect-[4/3] overflow-hidden bg-white/5">
                      <img
                        src={photo.image}
                        alt={photo.title}
                        className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                      />
                    </div>

                    <div className="p-6">
                      <p className="text-xs uppercase tracking-[0.3em] text-white/40">
                        {photo.category || 'Selected Work'}
                      </p>
                      <h3 className="mt-2 text-xl font-medium">{photo.title}</h3>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="scroll-block border-y border-white/10">
        <div className="mx-auto grid max-w-7xl gap-8 px-6 py-24 md:grid-cols-3 md:px-10">
          <div className="rounded-[2rem] bg-white px-8 py-10 text-black">
            <p className="text-xs uppercase tracking-[0.3em] text-black/50">Print Shop</p>
            <h3 className="mt-4 text-3xl font-semibold tracking-[-0.03em]">
              Ediciones para pared, colección o regalo.
            </h3>
          </div>

          <div className="rounded-[2rem] border border-white/10 bg-white/5 p-8">
            <p className="text-sm text-white/50">Colecciones curadas</p>
            <p className="mt-4 text-2xl font-medium">Paisaje, editorial y fine art.</p>
          </div>

          <div className="rounded-[2rem] border border-white/10 bg-white/5 p-8">
            <p className="text-sm text-white/50">Compra clara</p>
            <p className="mt-4 text-2xl font-medium">Menos opciones, más foco, mejor conversión.</p>
          </div>
        </div>
      </section>

      <section className="scroll-block">
        <div className="mx-auto max-w-7xl px-6 py-24 md:px-10">
          <div className="rounded-[2.5rem] border border-white/10 bg-white/5 p-8 md:p-14">
            <p className="text-xs uppercase tracking-[0.3em] text-white/40">About</p>
            <div className="mt-6 grid gap-8 md:grid-cols-[1.1fr_0.9fr]">
              <h2 className="text-3xl font-semibold tracking-[-0.03em] md:text-5xl">
                Una web pensada para que la imagen sea la marca.
              </h2>

              <div>
                <p className="text-base leading-7 text-white/65">
                  Alex Raga Studio nace para mostrar fotografía con una presentación más editorial,
                  más limpia y más enfocada en la compra de obra.
                </p>

                <Link
                  href="/contacto"
                  className="mt-8 inline-flex rounded-full border border-white/20 px-6 py-3 text-sm font-medium transition hover:bg-white hover:text-black"
                >
                  Contactar
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
