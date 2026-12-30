const title = 'Événements & Bar à breuvages | Café NamasThé';
const description =
  'Découvrez les événements à venir au Café NamasThé et notre service de bar à breuvages pour vos rassemblements privés ou corporatifs à Sherbrooke.';
const url = 'https://cafenamasthesherbrooke.ca/evenements';
const image = 'https://cafenamasthesherbrooke.ca/og/evenements.jpg';

export const metadata = {
  title: 'Événements & Bar à breuvages',
  description,
  alternates: { canonical: '/evenements' },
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
        alt: 'Événements et service de bar à breuvages du Café NamasThé à Sherbrooke',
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
