'use client';

import { useEffect, useMemo, useState } from 'react';

type Photo = {
  id: string;
  title: string;
  image: string;
  price?: string;
};

type Album = {
  album: string;
  albumTitle: string;
  photos: Photo[];
};

type PortfolioResponse = {
  albums: Album[];
};

const PORTFOLIO_JSON_URL =
  'https://media.alexragastudio.com/images/portfolio/portfolio.json';

export default function PortfolioGallery() {
  const [albums, setAlbums] = useState<Album[]>([]);
  const [activeAlbum, setActiveAlbum] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    let cancelled = false;

    async function loadPortfolio() {
      try {
        setLoading(true);
        setError('');

        const res = await fetch(`${PORTFOLIO_JSON_URL}?t=${Date.now()}`, {
          cache: 'no-store',
        });

        if (!res.ok) {
          throw new Error(`Error cargando portfolio.json (${res.status})`);
        }

        const data: PortfolioResponse = await res.json();

        if (!cancelled) {
          setAlbums(Array.isArray(data.albums) ? data.albums : []);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Error desconocido');
          setAlbums([]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadPortfolio();

    return () => {
      cancelled = true;
    };
  }, []);

  const filteredAlbums = useMemo(() => {
    if (activeAlbum === 'all') return albums;
    return albums.filter((album) => album.album === activeAlbum);
  }, [albums, activeAlbum]);

  const totalPhotos = useMemo(() => {
    return albums.reduce((acc, album) => acc + album.photos.length, 0);
  }, [albums]);

  if (loading) {
    return (
      <section className="portfolio-gallery">
        <div className="portfolio-gallery__inner">
          <p>Cargando portfolio...</p>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="portfolio-gallery">
        <div className="portfolio-gallery__inner">
          <p>Error: {error}</p>
        </div>
      </section>
    );
  }

  return (
    <section className="portfolio-gallery">
      <div className="portfolio-gallery__inner">
        <header className="portfolio-gallery__header">
          <div>
            <p className="portfolio-gallery__eyebrow">Portfolio</p>
            <h2>Galería</h2>
            <p className="portfolio-gallery__meta">
              {albums.length} álbumes · {totalPhotos} fotos
            </p>
          </div>

          <div className="portfolio-gallery__filters">
            <button
              type="button"
              className={activeAlbum === 'all' ? 'is-active' : ''}
              onClick={() => setActiveAlbum('all')}
            >
              Todo
            </button>

            {albums.map((album) => (
              <button
                key={album.album}
                type="button"
                className={activeAlbum === album.album ? 'is-active' : ''}
                onClick={() => setActiveAlbum(album.album)}
              >
                {album.albumTitle}
              </button>
            ))}
          </div>
        </header>

        {filteredAlbums.length === 0 ? (
          <p>No hay fotos disponibles.</p>
        ) : (
          <div className="portfolio-gallery__albums">
            {filteredAlbums.map((album) => (
              <article key={album.album} className="portfolio-gallery__album">
                <div className="portfolio-gallery__album-header">
                  <h3>{album.albumTitle}</h3>
                  <span>{album.photos.length} fotos</span>
                </div>

                <div className="portfolio-gallery__grid">
                  {album.photos.map((photo) => (
                    <figure key={photo.id} className="portfolio-gallery__card">
                      <img
                        src={photo.image}
                        alt={photo.title}
                        loading="lazy"
                        width={1200}
                        height={900}
                        onError={(e) => {
                          e.currentTarget.style.opacity = '0.25';
                        }}
                      />
                      <figcaption className="portfolio-gallery__caption">
                        <div>
                          <strong>{photo.title}</strong>
                        </div>
                        {photo.price ? <span>{photo.price}</span> : null}
                      </figcaption>
                    </figure>
                  ))}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      <style jsx>{`
        .portfolio-gallery {
          padding: 64px 20px;
          background: #f8f6f2;
          color: #1f1f1f;
        }

        .portfolio-gallery__inner {
          max-width: 1200px;
          margin: 0 auto;
        }

        .portfolio-gallery__header {
          display: flex;
          flex-direction: column;
          gap: 24px;
          margin-bottom: 40px;
        }

        .portfolio-gallery__eyebrow {
          margin: 0 0 8px;
          font-size: 12px;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: #6b6b6b;
        }

        .portfolio-gallery__header h2 {
          margin: 0;
          font-size: clamp(32px, 4vw, 52px);
          line-height: 1;
        }

        .portfolio-gallery__meta {
          margin: 12px 0 0;
          color: #666;
        }

        .portfolio-gallery__filters {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
        }

        .portfolio-gallery__filters button {
          border: 1px solid #d7d1c7;
          background: white;
          color: #1f1f1f;
          border-radius: 999px;
          padding: 10px 16px;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .portfolio-gallery__filters button.is-active {
          background: #1f1f1f;
          color: white;
          border-color: #1f1f1f;
        }

        .portfolio-gallery__albums {
          display: flex;
          flex-direction: column;
          gap: 56px;
        }

        .portfolio-gallery__album-header {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
          gap: 16px;
          margin-bottom: 20px;
        }

        .portfolio-gallery__album-header h3 {
          margin: 0;
          font-size: 28px;
        }

        .portfolio-gallery__album-header span {
          color: #666;
          font-size: 14px;
        }

        .portfolio-gallery__grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
          gap: 20px;
        }

        .portfolio-gallery__card {
          margin: 0;
          background: white;
          border: 1px solid #e5dfd5;
          border-radius: 18px;
          overflow: hidden;
        }

        .portfolio-gallery__card img {
          width: 100%;
          aspect-ratio: 4 / 3;
          object-fit: cover;
          display: block;
          background: #ece7df;
        }

        .portfolio-gallery__caption {
          display: flex;
          justify-content: space-between;
          gap: 12px;
          padding: 14px 16px;
          font-size: 14px;
        }

        .portfolio-gallery__caption span {
          color: #666;
          white-space: nowrap;
        }

        @media (max-width: 768px) {
          .portfolio-gallery {
            padding: 40px 16px;
          }

          .portfolio-gallery__album-header {
            flex-direction: column;
            align-items: flex-start;
          }
        }
      `}</style>
    </section>
  );
}
