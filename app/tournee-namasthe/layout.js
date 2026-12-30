const title = 'Les Tournées NamasThé | Une pause gourmande entre collègues';
const description =
  "Organisez une tournée NamasThé dans votre milieu de travail et profitez d'offres découverte personnalisées pour votre équipe.";
const url = 'https://cafenamasthesherbrooke.ca/tournee-namasthe';
const image = 'https://cafenamasthesherbrooke.ca/og/tournee-namasthe.jpg';

export const metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: '/tournee-namasthe' },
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
        alt: 'Assortiment coloré de breuvages du Café NamasThé pour les tournées en entreprise',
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
