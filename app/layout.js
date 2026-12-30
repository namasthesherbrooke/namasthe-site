/**
 * layout.js — Layout racine du site Café Namasthé
 * 
 * Ce fichier définit la structure HTML globale partagée par toutes les pages :
 * - Import du CSS global (design system complet)
 * - Google Fonts (Playfair Display pour les titres, Inter pour le corps)
 * - Composants partagés : Header, Footer, ChatBubble, SignupPopup
 * - Métadonnées SEO du site
 * 
 * Chaque page sera rendue à l'intérieur du {children} de ce layout.
 */

import { Inter, Playfair_Display } from "next/font/google";
import { Analytics } from "@vercel/analytics/react";
import './globals.css';
import Header from './components/Header';
import Footer from './components/Footer';
import ChatBubble from './components/ChatBubble';
import SignupPopup from './components/SignupPopup';
import Cart from './components/Cart';
import IosInstallPrompt from './components/IosInstallPrompt';
import TabTitleChanger from './components/TabTitleChanger';
import FloatingOrderButton from './components/FloatingOrderButton';
import { CartProvider } from './context/CartContext';

/* Métadonnées SEO globales du site */
export const metadata = {
  metadataBase: new URL('https://cafenamasthesherbrooke.ca'),
  title: {
    template: '%s | Café NamasThé',
    default: 'Café NamasThé | Breuvages gourmands et café santé à Sherbrooke',
  },
  description:
    'Découvrez nos thés énergisants, shakes protéinés, bubble teas, matchas, cafés et breuvages gourmands dans un espace chaleureux à Sherbrooke.',
  keywords:
    'café namasthé, sherbrooke, thés énergisants, shakes protéinés, bubble tea, matcha, café santé, breuvages gourmands',
  manifest: '/manifest.json',
  alternates: {
    canonical: '/',
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'NamasThé',
  },
  openGraph: {
    title: 'Café NamasThé | Breuvages gourmands et café santé à Sherbrooke',
    description:
      'Découvrez nos thés énergisants, shakes protéinés, bubble teas, matchas, cafés et breuvages gourmands dans un espace chaleureux à Sherbrooke.',
    url: 'https://cafenamasthesherbrooke.ca',
    siteName: 'Café NamasThé',
    images: [
      {
        url: 'https://cafenamasthesherbrooke.ca/og/accueil.jpg',
        width: 1200,
        height: 630,
        alt: 'Breuvage gourmand au Café NamasThé à Sherbrooke',
      },
    ],
    locale: 'fr_CA',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Café NamasThé | Breuvages gourmands et café santé à Sherbrooke',
    description:
      'Découvrez nos thés énergisants, shakes protéinés, bubble teas, matchas, cafés et breuvages gourmands dans un espace chaleureux à Sherbrooke.',
    images: ['https://cafenamasthesherbrooke.ca/og/accueil.jpg'],
  },
};

export const viewport = {
  themeColor: '#2C1810',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({ children }) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CafeOrCoffeeShop',
    name: 'Café NamasThé',
    image: 'https://cafenamasthesherbrooke.ca/og/accueil.jpg',
    '@id': 'https://cafenamasthesherbrooke.ca',
    url: 'https://cafenamasthesherbrooke.ca',
    telephone: '819-123-4567',
    address: {
      '@type': 'PostalAddress',
      streetAddress: '1086 rue King Ouest',
      addressLocality: 'Sherbrooke',
      addressRegion: 'QC',
      postalCode: 'J1H 1S2',
      addressCountry: 'CA'
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: 45.3982,
      longitude: -71.9056
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        opens: '09:00',
        closes: '17:00'
      },
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Saturday', 'Sunday'],
        opens: '10:00',
        closes: '16:00'
      }
    ],
    priceRange: '$'
  };

  return (
    <html lang="fr">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body>
        <CartProvider>
          {/* Composants globaux présents sur toutes les pages */}
          <Header />

          {/* Tiroir du panier d'achat */}
          <Cart />

          {/* Contenu principal de la page courante */}
          <main>{children}</main>

          {/* Pied de page global */}
          <Footer />

          {/* Bulle de chat IA (bas droite, toujours visible) */}
          <ChatBubble />

          {/* Pop-up d'inscription (première visite uniquement) */}
          <SignupPopup />

          {/* Guide d'installation pour iOS */}
          <IosInstallPrompt />

          {/* Easter egg de l'onglet du navigateur */}
          <TabTitleChanger />

          {/* Bouton Commander Flottant (Mobile uniquement, masqué sur certaines pages) */}
          <FloatingOrderButton />
          
          <Analytics />
        </CartProvider>
      </body>
    </html>
  );
}
