export type Photo = {
  id: string
  title: string
  image: string
  price: string
}

export const photos: Photo[] = [
  {
    id: '1',
    title: 'Zurich',
    image: 'https://alexragastudio.com/images/portfolio/1.jpg',
    price: '120 €',
  },
  {
    id: '2',
    title: 'Lake View',
    image: 'https://alexragastudio.com/images/portfolio/2.jpg',
    price: '95 €',
  },
  {
    id: '3',
    title: 'Night Street',
    image: 'https://alexragastudio.com/images/portfolio/3.jpg',
    price: '110 €',
  },
]
