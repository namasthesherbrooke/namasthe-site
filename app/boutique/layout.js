const title = 'Boutique & Cartes-cadeaux | Café NamasThé';
const description =
  'Découvrez la boutique en ligne du Café NamasThé : gourmandises, accessoires, thés, cafés et cartes-cadeaux à Sherbrooke.';
const url = 'https://cafenamasthesherbrooke.ca/boutique';
const image = 'https://cafenamasthesherbrooke.ca/og/boutique.jpg';

export const metadata = {
  title: 'Boutique & Cartes-cadeaux',
  description,
  alternates: { canonical: '/boutique' },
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
        alt: 'Gourmandises et boutique du Café NamasThé à Sherbrooke',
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
