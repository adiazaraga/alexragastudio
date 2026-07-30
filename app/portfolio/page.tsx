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

type PortfolioObject = {
  albums?: Album[];
};

const PORTFOLIO_JSON_URL =
  'https://media.alexragastudio.com/data/photos.json';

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

        const data = await res.json();

        let parsedAlbums: Album[] = [];

        if (Array.isArray(data)) {
          parsedAlbums = Array.isArray(data[0]?.albums) ? data[0].albums : [];
        } else if (data && typeof data === 'object') {
          parsedAlbums = Array.isArray(data.albums) ? data.albums : [];
        }

        if (!cancelled) {
          setAlbums(parsedAlbums);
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
    return <p>Cargando portfolio...</p>;
  }

  if (error) {
    return <p>Error: {error}</p>;
  }

  return (
    <section>
      <div style={{ marginBottom: 24 }}>
        <p style={{ marginBottom: 8 }}>Portfolio</p>
        <h2 style={{ margin: 0 }}>Galería</h2>
        <p>
          {albums.length} álbumes · {totalPhotos} fotos
        </p>
      </div>

      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 32 }}>
        <button onClick={() => setActiveAlbum('all')}>Todo</button>
        {albums.map((album) => (
          <button key={album.album} onClick={() => setActiveAlbum(album.album)}>
            {album.albumTitle}
          </button>
        ))}
      </div>

      {filteredAlbums.length === 0 ? (
        <p>No hay fotos disponibles.</p>
      ) : (
        filteredAlbums.map((album) => (
          <section key={album.album} style={{ marginBottom: 48 }}>
            <h3>{album.albumTitle}</h3>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                gap: 16,
              }}
            >
              {album.photos.map((photo) => (
                <figure key={photo.id} style={{ margin: 0 }}>
                  <img
                    src={photo.image}
                    alt={photo.title}
                    style={{
                      width: '100%',
                      aspectRatio: '4 / 3',
                      objectFit: 'cover',
                      display: 'block',
                      borderRadius: 12,
                    }}
                  />
                  <figcaption style={{ marginTop: 8 }}>
                    <strong>{photo.title}</strong>
                    {photo.price ? ` · ${photo.price}` : ''}
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        ))
      )}
    </section>
  );
}
