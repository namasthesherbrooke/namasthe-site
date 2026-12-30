const title = 'Menu complet | Café NamasThé';
const description =
  'Explorez notre menu complet de thés énergisants, shakes protéinés, bubble teas, matchas, cafés de spécialité et smoothies bols à Sherbrooke.';
const url = 'https://cafenamasthesherbrooke.ca/produits';
const image = 'https://cafenamasthesherbrooke.ca/og/menu.jpg';

export const metadata = {
  title: 'Menu complet',
  description,
  alternates: { canonical: '/produits' },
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
        alt: 'Sélection de thés énergisants, matchas glacés et bubble teas du Café NamasThé',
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
