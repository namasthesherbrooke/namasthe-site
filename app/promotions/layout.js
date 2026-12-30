const title = 'Promotions et Rabais | Café NamasThé';
const description =
  'Profitez de nos promotions en cours au Café NamasThé : spéciaux de la semaine, duos gourmands, rabais étudiants et rabais CIUSSS à Sherbrooke.';
const url = 'https://cafenamasthesherbrooke.ca/promotions';
const image = 'https://cafenamasthesherbrooke.ca/og/promotions.jpg';

export const metadata = {
  title: 'Promotions et Rabais',
  description,
  alternates: { canonical: '/promotions' },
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
        alt: 'Promotions et rabais sur nos breuvages au Café NamasThé',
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
