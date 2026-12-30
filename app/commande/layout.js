const title = 'Commander en ligne | Café NamasThé';
const description =
  'Commandez en ligne vos thés énergisants, shakes protéinés, bubble teas, matchas, smoothies bols et cafés de spécialité au Café NamasThé à Sherbrooke.';
const url = 'https://cafenamasthesherbrooke.ca/commande';
const image = 'https://cafenamasthesherbrooke.ca/og/commande.jpg';

export const metadata = {
  title: 'Commander en ligne',
  description,
  alternates: { canonical: '/commande' },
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
        alt: 'Commandez vos breuvages en ligne au Café NamasThé',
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
