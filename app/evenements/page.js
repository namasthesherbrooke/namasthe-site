'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';

const UPCOMING_EVENTS = [
  {
    endDate: '2026-11-28T23:59:59-05:00',
    dateLabel: 'Samedi 28 novembre — 11h00',
    title: 'Décoration de biscuits',
    location: 'Le Café NamasThé · Sherbrooke',
    price: "Gratuit avec l'achat d'un breuvage",
    priceType: 'free',
    url: 'https://www.facebook.com/events/1452141266879529/',
  },
  {
    endDate: '2026-12-04T23:59:59-05:00',
    dateLabel: 'Vendredi 4 décembre — 17h30',
    title: '🔮 Soirée Café Tarot au NamasThé',
    location: 'Le Café NamasThé · Sherbrooke',
    price: 'Contribution volontaire (don suggéré 15–20 $)',
    priceType: 'paid',
    url: 'https://www.facebook.com/events/1828961261675258/',
  },
  {
    endDate: '2026-12-05T23:59:59-05:00',
    dateLabel: 'Samedi 5 décembre — 10h00',
    title: 'Une Napkin, Milles Idées ! — Crée ton ensemble de sous-verres',
    location: 'Le Café NamasThé · Sherbrooke (avec Les Merveilles de Vickie)',
    price: '25 $ / personne (matériel inclus)',
    priceType: 'paid',
    url: 'https://www.facebook.com/events/1471740901684813/',
  },
  {
    endDate: '2026-12-11T23:59:59-05:00',
    dateLabel: 'Vendredi 11 décembre — 10h00',
    title: 'Ghislaine, Artiste peintre',
    location: 'Le Café NamasThé · Sherbrooke',
    price: 'Entrée libre (rencontre & découverte)',
    priceType: 'free',
    url: 'https://www.facebook.com/events/1646091109823320/',
  },
  {
    endDate: '2026-12-11T23:59:59-05:00',
    dateLabel: 'Vendredi 11 décembre — 16h00 à 20h00',
    title: '🎄🍪 Décoration de biscuits de Noël au NamasThé !',
    location: 'Le Café NamasThé · Sherbrooke',
    price: "Gratuit avec l'achat d'un breuvage",
    priceType: 'free',
    url: 'https://www.facebook.com/events/2744037879386358/',
  },
  {
    endDate: '2026-12-12T23:59:59-05:00',
    dateLabel: 'Samedi 12 décembre — 10h00',
    title: 'Un souvenir précieux, transformé en bijou unique',
    location: 'Le Café NamasThé · Sherbrooke',
    price: 'Entrée libre (rencontre & découverte)',
    priceType: 'free',
    url: 'https://www.facebook.com/events/1162897079410500/',
  },
  {
    endDate: '2026-12-18T23:59:59-05:00',
    dateLabel: 'Vendredi 18 décembre — 10h00 à 14h00',
    title: '🎄 Magasinage de Noël avec La Maison Rose & Co',
    location: 'Le Café NamasThé · Sherbrooke',
    price: 'Entrée libre',
    priceType: 'free',
    url: 'https://www.facebook.com/events/1487907273231569/',
  },
  {
    endDate: '2026-12-18T23:59:59-05:00',
    dateLabel: 'Vendredi 18 décembre — 18h00',
    title: '🔮 Atelier de création de bouteilles magiques avec Feu Vert',
    location: 'Le Café NamasThé · Sherbrooke',
    price: '38 $ / personne (breuvage & matériel inclus)',
    priceType: 'paid',
    url: 'https://www.facebook.com/events/1676798967362366/',
  },
  {
    endDate: '2026-12-29T23:59:59-05:00',
    dateLabel: 'Mardi 29 décembre — 13h00',
    title: '🌙 Rencontre astrologique avec Marie-No.Astro au Café NamasThé',
    location: 'Le Café NamasThé · Sherbrooke',
    price: 'Tarif à venir (sur inscription)',
    priceType: 'info',
    url: 'https://www.facebook.com/events/1772692757140295/',
  },
  {
    endDate: '2026-12-30T23:59:59-05:00',
    dateLabel: 'Mercredi 30 décembre — 14h00 à 16h00',
    title: "✨ Méditation, bilan 2026 et intentions 2027 avec La P'tite Bohème",
    location: 'Le Café NamasThé · Sherbrooke',
    price: '35 $ / personne (breuvage inclus)',
    priceType: 'paid',
    url: 'https://www.facebook.com/events/2673794053061445/',
  },
  {
    endDate: '2027-01-08T23:59:59-05:00',
    dateLabel: 'Vendredi 8 janvier 2027 — 18h00 à 20h00',
    title: '🌸 Club Féminin au Café NamasThé',
    location: '1086 Rue King Ouest, Sherbrooke',
    price: "Gratuit (achat d'un breuvage obligatoire)",
    priceType: 'free',
    url: 'https://www.facebook.com/events/1888928512290291/',
  },
  {
    endDate: '2027-01-09T23:59:59-05:00',
    dateLabel: 'Samedi 9 janvier 2027 — 13h00',
    title: "📚 Blind Date with a Book | Rencontre à l'aveugle avec un livre",
    location: 'Le Café NamasThé · Sherbrooke',
    price: '40 $ / personne (breuvage & matériel inclus)',
    priceType: 'paid',
    url: 'https://www.facebook.com/events/1118511257756329/',
  },
  {
    endDate: '2027-01-22T23:59:59-05:00',
    dateLabel: 'Vendredi 22 janvier 2027 — 18h00',
    title: '📚 Crée tes signets | Atelier créatif avec Maison Signet',
    location: 'Le Café NamasThé · Sherbrooke',
    price: '28 $ + taxes / personne (breuvage inclus)',
    priceType: 'paid',
    url: 'https://www.facebook.com/events/2335236123714428/',
  },
  {
    endDate: '2027-01-23T23:59:59-05:00',
    dateLabel: 'Samedi 23 janvier 2027 — 10h00',
    title: 'À la découverte de The Wild Veil | Art organique et créations mystiques',
    location: '1086 Rue King Ouest, Sherbrooke',
    price: 'Entrée libre, sans réservation',
    priceType: 'free',
    url: 'https://www.facebook.com/events/1133535526197389/',
  },
  {
    endDate: '2027-01-30T23:59:59-05:00',
    dateLabel: 'Samedi 30 janvier 2027 — 10h00',
    title: 'À la découverte de Les Bois de Coco | Créations personnalisées',
    location: 'Le Café NamasThé · Sherbrooke',
    price: 'Entrée gratuite, sans réservation',
    priceType: 'free',
    url: 'https://www.facebook.com/events/1687920436376862/',
  },
];

export default function EvenementsPage() {
  const [visibleEvents, setVisibleEvents] = useState(UPCOMING_EVENTS);

  // Masquer automatiquement les événements déjà passés
  useEffect(() => {
    const now = new Date();
    setVisibleEvents(UPCOMING_EVENTS.filter((evt) => new Date(evt.endDate) >= now));
  }, []);

  /* États du formulaire (provenant de reserver-nous) */
  const [formData, setFormData] = useState({
    nom: '',
    email: '',
    type: '',
    invites: '',
    projet: '',
  });
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await fetch("https://formsubmit.co/ajax/namasthesherbrooke@gmail.com", {
        method: "POST",
        headers: { 
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        },
        body: JSON.stringify({
            Nom: formData.nom,
            Email: formData.email,
            "Type d'événement": formData.type,
            "Nombre d'invités": formData.invites,
            Projet: formData.projet,
            _subject: `Nouvelle demande de devis : ${formData.nom}`,
            _template: "table"
        })
      });
      setSubmitted(true);
    } catch (error) {
      console.error('Erreur lors de l\'envoi :', error);
      alert("Une erreur est survenue lors de l'envoi. Veuillez nous contacter directement.");
    }
  };

  return (
    <>
      {/* ========================================
          HERO — Titre centré avec icône
          ======================================== */}
      <section className="section" id="evenements-hero" style={{ textAlign: 'center', paddingBottom: 40 }}>
        <h1>Transformez vos moments spéciaux en expériences inoubliables.</h1>
        <p style={{ maxWidth: 700, margin: '16px auto 0', fontSize: '1.2rem', lineHeight: '1.6', color: 'var(--text-dark)' }}>
          Que ce soit pour souder votre équipe, célébrer un moment unique ou lancer un projet, le Café Namasthé vous offre bien plus qu'un espace : nous créons une atmosphère zen, tropicale et sur-mesure. Fini les événements ennuyeux, place à la couleur et à l'énergie.
        </p>

        <div style={{ marginTop: '32px' }}>
          <a 
            href="#reserver-hero"
            style={{
              display: 'inline-block',
              background: 'var(--green-tropical)',
              color: 'var(--white)',
              padding: '12px 24px',
              borderRadius: '50px',
              textDecoration: 'none',
              fontWeight: 'bold',
              boxShadow: '0 4px 10px rgba(0,0,0,0.1)'
            }}
          >
            Créons votre événement de rêve
          </a>
        </div>
      </section>

      {/* ========================================
          CONTENU : Événements à venir (en haut de la page)
          ======================================== */}
      <section className="section" style={{ textAlign: 'center', maxWidth: 900, margin: '0 auto', paddingTop: 20, paddingBottom: 80 }}>
        <h2 style={{ fontSize: '2.2rem', color: 'var(--text-dark)', marginBottom: '10px' }}>📅 Événements à venir</h2>
        <p style={{ fontSize: '1.05rem', color: 'var(--text-medium)', marginBottom: '28px' }}>
          Cliquez sur un événement pour voir tous les détails et confirmer votre présence sur Facebook.
        </p>

        {visibleEvents.length > 0 ? (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: '20px',
            textAlign: 'left',
            marginBottom: '32px'
          }}>
            {visibleEvents.map((evt, idx) => (
              <a
                key={idx}
                href={evt.url}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  background: '#FFFFFF',
                  padding: '22px',
                  borderRadius: '16px',
                  borderTop: '4px solid var(--crimson)',
                  boxShadow: 'var(--shadow-sm)',
                  textDecoration: 'none',
                  transition: 'transform 0.2s, box-shadow 0.2s'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-4px)';
                  e.currentTarget.style.boxShadow = 'var(--shadow-md)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = 'var(--shadow-sm)';
                }}
              >
                <div>
                  <span style={{
                    display: 'inline-block',
                    color: 'var(--green-tropical)',
                    fontWeight: 'bold',
                    fontSize: '0.92rem',
                    marginBottom: '8px'
                  }}>
                    {evt.dateLabel}
                  </span>
                  <h3 style={{
                    fontSize: '1.15rem',
                    color: 'var(--text-dark)',
                    fontWeight: '700',
                    margin: '0 0 10px 0',
                    lineHeight: '1.35'
                  }}>
                    {evt.title}
                  </h3>
                  <p style={{
                    fontSize: '0.92rem',
                    color: 'var(--text-medium)',
                    margin: '0 0 12px 0'
                  }}>
                    📍 {evt.location}
                  </p>
                  {evt.price && (
                    <div style={{
                      display: 'inline-block',
                      padding: '6px 12px',
                      borderRadius: '10px',
                      fontSize: '0.88rem',
                      fontWeight: '700',
                      marginBottom: '16px',
                      background: evt.priceType === 'free'
                        ? '#E8F5E9'
                        : evt.priceType === 'paid'
                        ? '#FCE4EC'
                        : '#F3EFEA',
                      color: evt.priceType === 'free'
                        ? '#2E7D32'
                        : evt.priceType === 'paid'
                        ? '#8B002E'
                        : '#5A4A42'
                    }}>
                      🎟️ {evt.price}
                    </div>
                  )}
                </div>
                <span style={{
                  fontSize: '0.9rem',
                  fontWeight: 'bold',
                  color: '#1877F2'
                }}>
                  Voir sur Facebook →
                </span>
              </a>
            ))}
          </div>
        ) : (
          <div style={{ textAlign: 'center', background: 'var(--bg-light)', padding: '32px 24px', borderRadius: '16px', marginBottom: '28px', boxShadow: 'var(--shadow-sm)' }}>
            <p style={{ fontSize: '1.15rem', color: 'var(--text-dark)', fontWeight: '600', marginBottom: '8px' }}>
              De nouveaux événements arrivent bientôt ! ✨
            </p>
            <p style={{ fontSize: '0.98rem', color: 'var(--text-medium)', margin: 0 }}>
              Consultez notre page Facebook pour les toutes dernières annonces.
            </p>
          </div>
        )}

        <div style={{ marginBottom: '48px' }}>
          <a
            href="https://www.facebook.com/namasthesherbrooke/events"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'inline-block',
              background: '#1877F2',
              color: '#FFFFFF',
              padding: '13px 28px',
              borderRadius: '30px',
              textDecoration: 'none',
              fontWeight: 'bold',
              fontSize: '1rem',
              boxShadow: '0 4px 12px rgba(24, 119, 242, 0.25)'
            }}
          >
            📅 Voir tous nos événements et mises à jour sur Facebook
          </a>
        </div>

        <div style={{ 
          position: 'relative', 
          width: '100%', 
          maxWidth: '760px',
          margin: '0 auto',
          aspectRatio: '4/3',
          borderRadius: '16px', 
          overflow: 'hidden',
          boxShadow: 'var(--shadow-md)'
        }} className="event-img-container">
          <Image 
            src="/images/evenement_placeholder.jpg" 
            alt="Groupe de discussion autour de breuvages Namasthé" 
            fill 
            className="zoom-on-hover"
            style={{ objectFit: 'cover' }} 
            priority
          />
        </div>
      </section>

      {/* ========================================
          SECTION NOUVELLE : GALERIE DES ÉVÉNEMENTS
          ======================================== */}
      <section className="section" id="galerie-evenements" style={{ background: '#Fdfcfb', paddingTop: '60px', paddingBottom: '60px' }}>
        <div className="section-header" style={{ marginBottom: '40px', textAlign: 'center' }}>
          <h2 style={{ color: '#2C1810', fontSize: '2.5rem' }}>Nos réalisations passées</h2>
          <p style={{ color: '#5A4A42', maxWidth: '600px', margin: '0 auto', fontSize: '1.1rem' }}>
            Revivez en images les meilleurs moments de nos événements précédents. De beaux souvenirs de la communauté Namasthé !
          </p>
        </div>

        {/* Grille de la galerie (Placeholders temporaires) */}
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', 
          gap: '16px', 
          maxWidth: '1200px', 
          margin: '0 auto', 
          padding: '0 24px' 
        }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <h3 style={{ fontSize: '1.1rem', color: 'var(--text-dark)', margin: 0, textAlign: 'center' }}>Soirée privée MNP</h3>
            <div style={{ background: '#Eae4d8', borderRadius: '12px', overflow: 'hidden', aspectRatio: '1/1', position: 'relative' }}>
              <video 
                src="/images/historique-evenements/Soiree_privee_MNP.mp4" 
                loop 
                muted 
                playsInline 
                controls
                onMouseEnter={(e) => e.target.play()}
                onMouseLeave={(e) => e.target.pause()}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <h3 style={{ fontSize: '1.1rem', color: 'var(--text-dark)', margin: 0, textAlign: 'center' }}>Soirée Placettes J-C</h3>
            <div style={{ background: '#Eae4d8', borderRadius: '12px', overflow: 'hidden', aspectRatio: '1/1', position: 'relative' }}>
              <video 
                src="/images/historique-evenements/Soiree_Placettes_JC_Bresses.mp4" 
                loop 
                muted 
                playsInline 
                controls
                onMouseEnter={(e) => e.target.play()}
                onMouseLeave={(e) => e.target.pause()}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <h3 style={{ fontSize: '1.1rem', color: 'var(--text-dark)', margin: 0, textAlign: 'center' }}>Lancement de Livre</h3>
            <div style={{ background: '#Eae4d8', borderRadius: '12px', overflow: 'hidden', aspectRatio: '1/1', position: 'relative' }}>
              <video 
                src="/images/historique-evenements/Lancement_livre_2_oiseaux_rares.mp4" 
                loop 
                muted 
                playsInline 
                controls
                onMouseEnter={(e) => e.target.play()}
                onMouseLeave={(e) => e.target.pause()}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <h3 style={{ fontSize: '1.1rem', color: 'var(--text-dark)', margin: 0, textAlign: 'center' }}>Compétition Équestre</h3>
            <div style={{ background: '#Eae4d8', borderRadius: '12px', overflow: 'hidden', aspectRatio: '1/1', position: 'relative' }}>
              <img 
                src="/images/historique-evenements/CEPWE_Fin_de_semaine_equestre.jpeg" 
                alt="CEPWE Fin de semaine équestre" 
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* ========================================
          HERO SPLIT — Titre + Image (Depuis Réservez-nous)
          ======================================== */}
      <section className="split-hero" id="reserver-hero" style={{ background: 'linear-gradient(135deg, var(--cream) 0%, #F5E0D0 100%)' }}>
        <div>
          {/* Badge de service */}
          <div className="section-badge">✨ Services Exclusifs</div>

          <h1 style={{ color: 'var(--crimson)', fontSize: 'clamp(2rem, 4vw, 3rem)' }}>
            Créez l&apos;événement parfait.
          </h1>

          <p style={{ marginTop: 16, marginBottom: 28 }}>
            Confiez-nous l&apos;organisation de vos événements d'entreprise ou privés. 
            Une expérience rafraîchissante, conçue spécialement pour éblouir vos invités 
            et faire de ce moment une réussite inoubliable.
          </p>

          {/* Boutons d'action */}
          <div className="btn-group" style={{ justifyContent: 'flex-start' }}>
            <a href="#formulaire" className="btn btn-primary" id="btn-devis">
              Obtenir un devis gratuit en 24h
            </a>
            <a href="#cal-booking" className="btn btn-outline" id="btn-menu">
              Réserver maintenant
            </a>
          </div>
        </div>

        {/* Image décorative */}
        <div className="split-hero-image">
          <img 
            src="/evenement-parfait.jpg" 
            alt="Nos boissons rafraîchissantes"
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              minHeight: 300,
            }}
          />
        </div>
      </section>

      {/* ========================================
          FORMULAIRE DE DEMANDE
          ======================================== */}
      <section className="section" id="formulaire" style={{ background: 'linear-gradient(135deg, #F5E0D0 0%, #E8F0E0 100%)', padding: '80px 24px' }}>
        {submitted ? (
          /* Message de confirmation après soumission */
          <div className="form-section" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '3rem', marginBottom: 16 }}>✅</div>
            <h2>Demande envoyée !</h2>
            <p>Notre équipe vous recontactera sous 24h. Merci pour votre confiance !</p>
            <button className="btn btn-primary" onClick={() => setSubmitted(false)} style={{ marginTop: 20 }}>
              Nouvelle demande
            </button>
          </div>
        ) : (
          /* Formulaire de contact */
          <form className="form-section" onSubmit={handleSubmit} id="reservation-form">
            <div style={{ textAlign: 'center', fontSize: '2rem', marginBottom: 8 }}>📋</div>
            <h2>Demander un devis</h2>
            <p>
              Dites-nous-en plus sur votre projet, notre équipe vous recontactera sous 24h.
            </p>

            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="nom">Nom / Entreprise</label>
                <input type="text" id="nom" name="nom" placeholder="Votre nom" value={formData.nom} onChange={handleChange} required />
              </div>

              <div className="form-group">
                <label htmlFor="email">Email</label>
                <input type="email" id="email" name="email" placeholder="contact@exemple.com" value={formData.email} onChange={handleChange} required />
              </div>

              <div className="form-group">
                <label htmlFor="type">Type d&apos;événement</label>
                <select id="type" name="type" value={formData.type} onChange={handleChange} required>
                  <option value="">Sélectionnez...</option>
                  <option value="corporatif">Événement corporatif</option>
                  <option value="prive">Événement privé</option>
                  <option value="mariage">Mariage</option>
                  <option value="team-building">Team building</option>
                  <option value="autre">Autre</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="invites">Nombre d&apos;invités estimé</label>
                <input type="number" id="invites" name="invites" placeholder="Ex: 20" value={formData.invites} onChange={handleChange} />
              </div>

              <div className="form-group full">
                <label htmlFor="projet">Votre projet en quelques mots</label>
                <textarea id="projet" name="projet" placeholder="Décrivez l'ambiance souhaitée, les restrictions alimentaires, etc." value={formData.projet} onChange={handleChange} />
              </div>
            </div>

            <button type="submit" className="btn btn-primary form-submit" id="btn-submit-reservation">
              Envoyer la demande ▶
            </button>
          </form>
        )}
      </section>

      {/* ========================================
          RÉSERVATION (Intégration Cal.com)
          ======================================== */}
      <section className="section" id="cal-booking" style={{ background: '#Fdfcfb', padding: '80px 24px', borderTop: '1px solid rgba(0,0,0,0.05)' }}>
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '16px' }}>📅</div>
          <h2 style={{ fontSize: '2.5rem', color: 'var(--text-dark)' }}>Prendre rendez-vous</h2>
          <p style={{ fontSize: '1.1rem', color: 'var(--text-medium)', maxWidth: '600px', margin: '0 auto' }}>
            Vous préférez en discuter directement avec nous ? Choisissez le moment qui vous convient.
          </p>
        </div>

        <div style={{ 
          maxWidth: '1060px', 
          margin: '0 auto', 
          background: 'var(--white)', 
          borderRadius: '24px', 
          overflow: 'hidden', 
          boxShadow: 'var(--shadow-xl)',
          minHeight: '750px'
        }}>
          <iframe
            src="https://cal.com/cafenamasthe"
            width="100%"
            height="100%"
            frameBorder="0"
            title="Prise de rendez-vous Cal.com"
            style={{ minHeight: '750px', border: 'none' }}
          ></iframe>
        </div>
      </section>
    </>
  );
}
