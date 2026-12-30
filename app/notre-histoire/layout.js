const title = 'Notre Histoire | Café NamasThé';
const description =
  "Découvrez l'histoire du Café NamasThé à Sherbrooke, notre passion pour les breuvages gourmands et l'espace chaleureux que nous créons pour la communauté.";
const url = 'https://cafenamasthesherbrooke.ca/notre-histoire';
const image = 'https://cafenamasthesherbrooke.ca/og/notre-histoire.jpg';

export const metadata = {
  title: 'Notre Histoire',
  description,
  alternates: { canonical: '/notre-histoire' },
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
        alt: 'Intérieur chaleureux du Café NamasThé sur la rue King Ouest à Sherbrooke',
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
