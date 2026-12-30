const title = 'Quiz Breuvage | Café NamasThé';
const description =
  'Faites notre quiz rapide pour découvrir le breuvage Café NamasThé idéal selon vos goûts et votre énergie du moment.';
const url = 'https://cafenamasthesherbrooke.ca/quiz';
const image = 'https://cafenamasthesherbrooke.ca/og/creations.jpg';

export const metadata = {
  title: 'Quiz Breuvage',
  description,
  alternates: { canonical: '/quiz' },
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
        alt: 'Trouvez votre breuvage idéal au Café NamasThé',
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
