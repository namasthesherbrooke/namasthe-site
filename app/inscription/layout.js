const title = 'Inscription au Club NamasThé | Café NamasThé';
const description =
  'Rejoignez gratuitement le Club NamasThé pour accumuler des points fidélité, accéder au Menu VIP et recevoir votre cadeau de fête à Sherbrooke.';
const url = 'https://cafenamasthesherbrooke.ca/inscription';
const image = 'https://cafenamasthesherbrooke.ca/og/accueil.jpg';

export const metadata = {
  title: 'Inscription au Club NamasThé',
  description,
  alternates: { canonical: '/inscription' },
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
        alt: 'Rejoignez le Club fidélité du Café NamasThé',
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
