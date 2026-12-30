const title = 'Connexion | Café NamasThé';
const description =
  'Connectez-vous à votre compte Club NamasThé pour suivre vos points fidélité, vos récompenses et vos commandes en ligne.';
const url = 'https://cafenamasthesherbrooke.ca/connexion';
const image = 'https://cafenamasthesherbrooke.ca/og/accueil.jpg';

export const metadata = {
  title: 'Connexion',
  description,
  alternates: { canonical: '/connexion' },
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
        alt: 'Connexion au Club Café NamasThé',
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
