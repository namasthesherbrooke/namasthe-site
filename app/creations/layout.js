const title = 'Menu Secret VIP | Café NamasThé';
const description =
  'Découvrez le Menu Secret VIP du Café NamasThé : accès exclusif réservé à nos membres pour créer et commander des recettes inédites à Sherbrooke.';
const url = 'https://cafenamasthesherbrooke.ca/creations';
const image = 'https://cafenamasthesherbrooke.ca/og/creations.jpg';

export const metadata = {
  title: 'Menu Secret VIP',
  description,
  alternates: { canonical: '/creations' },
  openGraph: {
    title,
    description,
    url,
    siteName: 'Café NamasThé',
    images: [
      {
        url: image,
        width: 1200,
        height: 630,
        alt: 'Créations exclusives du Menu VIP au Café NamasThé',
      },
    ],
    locale: 'fr_CA',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
    images: [image],
  },
};

export default function Layout({ children }) {
  return children;
}
