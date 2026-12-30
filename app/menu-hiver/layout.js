const title = "Menu Saveurs d'hiver | Café NamasThé";
const description =
  "Découvrez les breuvages réconfortants et créations saisonnières des Saveurs d'hiver au Café NamasThé à Sherbrooke.";
const url = 'https://cafenamasthesherbrooke.ca/menu-hiver';
const image = 'https://cafenamasthesherbrooke.ca/og/menu-hiver.jpg';

export const metadata = {
  title: "Menu Saveurs d'hiver",
  description,
  alternates: { canonical: '/menu-hiver' },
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
        alt: "Menu Saveurs d'hiver du Café NamasThé à Sherbrooke",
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
