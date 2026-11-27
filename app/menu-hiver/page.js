"use client";

import React, { useEffect } from 'react';
import Link from 'next/link';

export default function MenuHiver() {
  // Animation au défilement
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('fade-in-visible');
        }
      });
    }, { threshold: 0.1 });

    const hiddenElements = document.querySelectorAll('.fade-in-hidden');
    hiddenElements.forEach(el => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  const winterDrinks = [
    {
      name: "Chaï Pain d'Épices",
      category: "Chaï Latté • Chaud ou glacé",
      emoji: "🍪",
      color: "#8B002E",
      desc: "Les épices chaudes et réconfortantes du chaï mariées aux notes gourmandes du pain d'épices. Doux, parfumé et sans sucre ajouté."
    },
    {
      name: "Latté Lait de Poule Praliné",
      category: "Café Latté • Chaud ou glacé",
      emoji: "☕",
      color: "#A01441",
      desc: "Un latté onctueux inspiré du classique lait de poule des Fêtes, rehaussé d'une touche pralinée irrésistible et sans sucre ajouté."
    },
    {
      name: "Matcha Biscuit de Noël",
      category: "Matcha Latté • Chaud ou glacé",
      emoji: "🎄",
      color: "#2E7D32",
      desc: "Un matcha velouté aux arômes festifs de biscuit de Noël fraîchement sorti du four — doux, crémeux et sans sucre ajouté."
    },
    {
      name: "Méga Thé Canneberge-Orange Givrée",
      category: "Méga Thé Énergisant",
      emoji: "⚡",
      color: "#C62828",
      desc: "Un coup de fraîcheur hivernal fruité et vivifiant qui marie la canneberge acidulée et l'orange givrée, toujours sans sucre ajouté."
    },
    {
      name: "Shake Chocolat Blanc Menthe Poivrée",
      category: "Shake Protéiné",
      emoji: "❄️",
      color: "#6D1B3B",
      desc: "L'alliance classique et gourmande du chocolat blanc onctueux et de la menthe poivrée rafraîchissante, sans sucre ajouté."
    }
  ];

  return (
    <div style={{ backgroundColor: '#FFF9FA', minHeight: '100vh', color: '#2C1810', paddingBottom: '80px' }}>
      
      {/* Hero Hiver */}
      <section style={{ 
        background: 'linear-gradient(135deg, rgba(139, 0, 46, 0.9) 0%, rgba(184, 0, 62, 0.85) 100%), url("/images/menu-hiver.jpg")',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundBlendMode: 'overlay',
        padding: '90px 20px 75px', 
        textAlign: 'center', 
        color: '#FFF' 
      }}>
        <div style={{ maxWidth: '820px', margin: '0 auto' }} className="fade-in-hidden">
          <div style={{
            display: 'inline-block',
            background: 'rgba(255, 255, 255, 0.2)',
            border: '1px solid rgba(255, 255, 255, 0.45)',
            padding: '6px 18px',
            borderRadius: '30px',
            fontSize: '0.9rem',
            fontWeight: 'bold',
            letterSpacing: '1px',
            marginBottom: '18px'
          }}>
            POUR UN TEMPS LIMITÉ • SANS SUCRE AJOUTÉ ♡
          </div>
          <h1 style={{ fontSize: 'clamp(2.4rem, 6vw, 4rem)', fontFamily: 'var(--font-serif)', marginBottom: '16px', lineHeight: '1.2', textShadow: '2px 2px 6px rgba(0,0,0,0.3)' }}>
            ❄️ Saveurs d’hiver au Café NamasThé
          </h1>
          <p style={{ fontSize: '1.15rem', lineHeight: '1.6', fontWeight: '500', textShadow: '1px 1px 3px rgba(0,0,0,0.35)' }}>
            Pain d'épices, lait de poule praliné, biscuit de Noël, canneberge-orange givrée et chocolat blanc menthe poivrée : découvrez nos 5 créations hivernales sans sucre ajouté !
          </p>
        </div>
      </section>

      {/* Visuel Affiche + Liste des 5 créations */}
      <section style={{ maxWidth: '1050px', margin: '-35px auto 0', padding: '0 20px', position: 'relative', zIndex: 10 }}>
        <div className="fade-in-hidden" style={{
          background: 'white',
          borderRadius: '22px',
          boxShadow: '0 12px 35px rgba(139, 0, 46, 0.1)',
          padding: '24px',
          marginBottom: '40px'
        }}>
          <img
            src="/images/menu-hiver.jpg"
            alt="Saveurs d'hiver au Café NamasThé — Sans sucre ajouté"
            style={{ width: '100%', height: 'auto', borderRadius: '14px', display: 'block' }}
          />
        </div>

        <div className="fade-in-hidden" style={{
          background: 'white',
          borderRadius: '22px',
          boxShadow: '0 10px 30px rgba(0,0,0,0.06)',
          padding: 'clamp(24px, 4vw, 42px)',
          borderTop: '6px solid #8B002E'
        }}>
          <h2 style={{ color: '#8B002E', fontSize: 'clamp(1.6rem, 3.5vw, 2.1rem)', marginBottom: '10px', fontFamily: 'var(--font-serif)', textAlign: 'center' }}>
            Nos 5 créations hivernales
          </h2>
          <p style={{ textAlign: 'center', color: '#5A4A42', marginBottom: '32px', fontSize: '1.05rem' }}>
            Toutes préparées <strong>sans sucre ajouté</strong> — disponibles pour emporter, sur place ou en livraison.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(270px, 1fr))', gap: '24px' }}>
            {winterDrinks.map((drink, idx) => (
              <div
                key={idx}
                style={{
                  background: '#FFF5F7',
                  padding: '24px',
                  borderRadius: '16px',
                  borderLeft: `5px solid ${drink.color}`,
                  transition: 'transform 0.2s',
                  cursor: 'default'
                }}
                onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-4px)'}
                onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
              >
                <div style={{ fontSize: '0.82rem', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.6px', color: drink.color, marginBottom: '8px' }}>
                  {drink.emoji} {drink.category}
                </div>
                <h3 style={{ fontSize: '1.28rem', color: '#2C1810', marginBottom: '10px' }}>
                  {drink.name}
                </h3>
                <p style={{ color: '#5A4A42', lineHeight: '1.55', margin: 0 }}>
                  {drink.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Conclusion & CTA */}
      <section className="fade-in-hidden" style={{ textAlign: 'center', padding: '50px 20px 20px', maxWidth: '800px', margin: '0 auto' }}>
        <h2 style={{ fontSize: '2.1rem', color: '#8B002E', fontFamily: 'var(--font-serif)', marginBottom: '14px' }}>
          ❄️ Quel sera votre favori cet hiver ?
        </h2>
        <p style={{ fontSize: '1.1rem', color: '#5A4A42', marginBottom: '28px', lineHeight: '1.6' }}>
          Passez au Café NamasThé ou commandez en ligne pour emporter, sur place ou en livraison via Uber Eats et DoorDash.<br />
          <em>Disponibles pour un temps limité.</em>
        </p>

        <Link
          href="/commande"
          className="btn"
          style={{
            background: '#8B002E',
            color: '#FFF',
            padding: '16px 36px',
            borderRadius: '40px',
            fontSize: '1.15rem',
            fontWeight: 'bold',
            textDecoration: 'none',
            display: 'inline-block',
            boxShadow: '0 6px 18px rgba(139, 0, 46, 0.3)',
            transition: 'transform 0.2s'
          }}
          onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
          onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
        >
          Commander en ligne
        </Link>
      </section>

    </div>
  );
}
