'use client';

import { useState } from 'react';

const MONDAY_OPTION = 'Lundi — Journée privilégiée';
const OTHER_DAYS_OPTIONS = ['Mardi', 'Mercredi', 'Jeudi', 'Vendredi'];

const TIME_OPTIONS = [
  { value: 'Matin (7h00 – 11h00)', label: 'Matin', hours: '7h00 – 11h00' },
  { value: 'Midi (11h00 – 14h00)', label: 'Midi', hours: '11h00 – 14h00' },
  { value: 'Après-midi (14h00 – 17h00)', label: 'Après-midi', hours: '14h00 – 17h00' },
];

const PAYMENT_OPTIONS = [
  'Chaque participant paie son breuvage.',
  "L'employeur offre les breuvages.",
  "L'employeur contribue à une partie du coût.",
  'À déterminer.',
];

const OCCASION_OPTIONS = [
  'Découverte du Café NamasThé.',
  'Reconnaissance des employés.',
  "Activité d'équipe.",
  'Occasion spéciale.',
  'Simple pause gourmande entre collègues.',
  'Autre.',
];

const TRIED_OPTIONS = ['Oui', 'Non', 'Certains membres oui'];

const SOCIAL_COLLAB_OPTIONS = [
  'Oui, avec plaisir!',
  'Peut-être, à discuter.',
  'Non.',
];

const INITIAL_FORM = {
  orgName: '',
  contactName: '',
  phone: '',
  email: '',
  street1: '',
  street2: '',
  city: 'Sherbrooke',
  province: 'Québec',
  postal: '',
  teamSize: '',
  estimatedOrders: '',
  paymentOption: '',
  occasion: '',
  preferredDate: '',
  days: [],
  times: [],
  triedBefore: '',
  socialCollaboration: '',
  dietary: '',
  notes: '',
};

function formatPhone(raw) {
  const digits = raw.replace(/\D/g, '').slice(0, 10);
  if (digits.length > 6) {
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
  }
  if (digits.length > 3) {
    return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
  }
  if (digits.length > 0) {
    return `(${digits}`;
  }
  return '';
}

function formatDateFr(isoDate) {
  if (!isoDate) return '';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export default function TourneeNamasthePage() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [submittedData, setSubmittedData] = useState(null);

  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    if (name === 'phone') {
      setForm((prev) => ({ ...prev, phone: formatPhone(value) }));
      return;
    }
    if (name === 'postal') {
      setForm((prev) => ({ ...prev, postal: value.toUpperCase() }));
      return;
    }
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const toggleArrayValue = (field, value) => {
    setForm((prev) => {
      const exists = prev[field].includes(value);
      return {
        ...prev,
        [field]: exists ? prev[field].filter((item) => item !== value) : [...prev[field], value],
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (
      !form.orgName.trim() ||
      !form.contactName.trim() ||
      !form.phone.trim() ||
      !form.email.trim() ||
      !form.street1.trim() ||
      !form.city.trim() ||
      !form.postal.trim() ||
      !form.teamSize ||
      !form.estimatedOrders
    ) {
      setErrorMessage("Veuillez remplir tous les champs obligatoires marqués d'un astérisque (*).");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/tournee-namasthe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          teamSize: Number(form.teamSize),
          estimatedOrders: Number(form.estimatedOrders),
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setErrorMessage(
          data.error || "Une erreur est survenue lors de l'envoi. Veuillez réessayer."
        );
        return;
      }

      setSubmittedData({ ...form });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setErrorMessage("Impossible d'envoyer la demande pour le moment. Vérifiez votre connexion.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setForm(INITIAL_FORM);
    setSubmittedData(null);
    setErrorMessage('');
  };

  const isMondayChecked = form.days.includes(MONDAY_OPTION);

  return (
    <section
      className="section"
      id="tournee-namasthe"
      style={{
        background: 'linear-gradient(135deg, var(--cream) 0%, #F5E0D0 50%, #E8F0E0 100%)',
        maxWidth: '100%',
        padding: '48px 16px 80px',
      }}
    >
      <div className="tournee-card">
        {/* En-tête de la carte */}
        <header className="tournee-header">
          <div className="tournee-logo-wrap">
            <img src="/logo-v2.png" alt="Café Namasthé" className="tournee-logo" />
          </div>
          <div className="section-badge">💗 Pour les équipes locales</div>
          <h1>Demande de Tournée NamasThé</h1>
          <div className="tournee-intro-copy">
            <p className="tournee-intro-lead">Le NamasThé vient à votre rencontre! 💗</p>
            <p>
              Découvrez nos breuvages directement sur votre lieu de travail grâce à nos tournées
              destinées aux entreprises, écoles, cliniques, commerces, gyms et organismes de
              Sherbrooke et des environs.
            </p>
            <p>
              Chaque tournée est personnalisée selon le nombre de participants, votre emplacement et
              vos besoins. Profitez d&apos;offres découverte adaptées à votre équipe!
            </p>
            <p>
              La personne qui organise la tournée pourrait également bénéficier de son breuvage à
              prix réduit ou gratuitement, selon la commande.
            </p>
            <p>
              Remplissez notre formulaire sans engagement afin que nous puissions vous proposer une
              formule adaptée.
            </p>
          </div>
        </header>

        {submittedData ? (
          <div className="tournee-confirmation">
            <div className="tournee-check-icon">✅</div>
            <h2>Merci pour votre demande ! 💗</h2>
            <p>
              L&apos;équipe du Café NamasThé a bien reçu votre demande et communiquera avec vous
              très bientôt pour discuter de votre offre personnalisée, des tarifs et de nos
              disponibilités.
            </p>

            <div className="tournee-summary">
              <div className="tournee-summary-row">
                <span>Entreprise / Organisme</span>
                <strong>{submittedData.orgName}</strong>
              </div>
              <div className="tournee-summary-row">
                <span>Contact</span>
                <strong>
                  {submittedData.contactName} · {submittedData.phone}
                </strong>
              </div>
              <div className="tournee-summary-row">
                <span>Courriel</span>
                <strong>{submittedData.email}</strong>
              </div>
              <div className="tournee-summary-row">
                <span>Adresse</span>
                <strong>
                  {submittedData.street1}
                  {submittedData.street2 ? `, ${submittedData.street2}` : ''}, {submittedData.city},{' '}
                  {submittedData.province} {submittedData.postal}
                </strong>
              </div>
              <div className="tournee-summary-row">
                <span>Nombre total de membres</span>
                <strong>{submittedData.teamSize} personnes</strong>
              </div>
              <div className="tournee-summary-row">
                <span>Commandes estimées</span>
                <strong>{submittedData.estimatedOrders} breuvages</strong>
              </div>
              {submittedData.paymentOption && (
                <div className="tournee-summary-row">
                  <span>Mode de paiement envisagé</span>
                  <strong>{submittedData.paymentOption}</strong>
                </div>
              )}
              {submittedData.occasion && (
                <div className="tournee-summary-row">
                  <span>Occasion</span>
                  <strong>{submittedData.occasion}</strong>
                </div>
              )}
              {submittedData.preferredDate && (
                <div className="tournee-summary-row">
                  <span>Date précise en tête</span>
                  <strong>{formatDateFr(submittedData.preferredDate)}</strong>
                </div>
              )}
              <div className="tournee-summary-row">
                <span>Journées souhaitées</span>
                <strong>
                  {submittedData.days.length > 0 ? submittedData.days.join(', ') : 'Non précisé'}
                </strong>
              </div>
              <div className="tournee-summary-row">
                <span>Plages horaires</span>
                <strong>
                  {submittedData.times.length > 0 ? submittedData.times.join(', ') : 'Non précisé'}
                </strong>
              </div>
              {submittedData.triedBefore && (
                <div className="tournee-summary-row">
                  <span>Déjà essayé le NamasThé</span>
                  <strong>{submittedData.triedBefore}</strong>
                </div>
              )}
              {submittedData.socialCollaboration && (
                <div className="tournee-summary-row">
                  <span>Partage sur les réseaux sociaux</span>
                  <strong>{submittedData.socialCollaboration}</strong>
                </div>
              )}
              {submittedData.dietary && (
                <div className="tournee-summary-row">
                  <span>Restrictions / allergies</span>
                  <strong>{submittedData.dietary}</strong>
                </div>
              )}
              {submittedData.notes && (
                <div className="tournee-summary-row">
                  <span>Notes</span>
                  <strong>{submittedData.notes}</strong>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="btn btn-primary"
              style={{ marginTop: 24 }}
            >
              Faire une autre demande
            </button>
          </div>
        ) : (
          <form className="tournee-form" onSubmit={handleSubmit} noValidate>
            {/* Section 1 : Vos coordonnées */}
            <div className="tournee-section">
              <div className="tournee-section-head">
                <h2>Vos coordonnées</h2>
                <p>Pour que notre équipe puisse communiquer avec vous.</p>
              </div>

              <div className="form-grid">
                <div className="form-group full">
                  <label htmlFor="orgName">
                    Nom de l&apos;entreprise ou de l&apos;organisme{' '}
                    <span className="required-star">*</span>
                  </label>
                  <input
                    id="orgName"
                    name="orgName"
                    type="text"
                    required
                    value={form.orgName}
                    onChange={handleFieldChange}
                    placeholder="Ex. : Clinique santé King, École..., Gym..."
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="contactName">
                    Votre nom complet <span className="required-star">*</span>
                  </label>
                  <input
                    id="contactName"
                    name="contactName"
                    type="text"
                    required
                    value={form.contactName}
                    onChange={handleFieldChange}
                    placeholder="Ex. : Sophie Tremblay"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="phone">
                    Numéro de téléphone <span className="required-star">*</span>
                  </label>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    required
                    maxLength={14}
                    value={form.phone}
                    onChange={handleFieldChange}
                    placeholder="(819) 000-0000"
                  />
                  <span className="field-hint">
                    Il est possible qu&apos;on vous écrive par texto pour coordonner la date et
                    l&apos;heure.
                  </span>
                </div>

                <div className="form-group full">
                  <label htmlFor="email">
                    Adresse courriel <span className="required-star">*</span>
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    value={form.email}
                    onChange={handleFieldChange}
                    placeholder="prenom@entreprise.ca"
                  />
                </div>
              </div>
            </div>

            {/* Section 2 : Détails de la tournée et de la commande */}
            <div className="tournee-section">
              <div className="tournee-section-head">
                <h2>Détails de la Tournée NamasThé</h2>
                <p>Où, quand et comment souhaitez-vous organiser votre tournée ?</p>
              </div>

              <div className="form-grid">
                <div className="form-group full">
                  <label htmlFor="street1">
                    Adresse de l&apos;entreprise ou de l&apos;organisme{' '}
                    <span className="required-star">*</span>
                  </label>
                  <input
                    id="street1"
                    name="street1"
                    type="text"
                    required
                    value={form.street1}
                    onChange={handleFieldChange}
                    placeholder="Numéro et rue (ex. : 1086 rue King Ouest)"
                  />
                  <span className="field-hint">Adresse civique</span>
                </div>

                <div className="form-group full">
                  <input
                    id="street2"
                    name="street2"
                    type="text"
                    aria-label="Complément d'adresse"
                    value={form.street2}
                    onChange={handleFieldChange}
                    placeholder="Bureau, local, étage ou département (optionnel)"
                  />
                  <span className="field-hint">Complément d&apos;adresse</span>
                </div>

                <div className="form-group">
                  <input
                    id="city"
                    name="city"
                    type="text"
                    required
                    aria-label="Ville"
                    value={form.city}
                    onChange={handleFieldChange}
                    placeholder="Ville"
                  />
                  <span className="field-hint">Ville</span>
                </div>

                <div className="tournee-postal-row">
                  <div className="form-group">
                    <input
                      id="province"
                      name="province"
                      type="text"
                      aria-label="Province"
                      value={form.province}
                      onChange={handleFieldChange}
                      placeholder="Province"
                    />
                    <span className="field-hint">Province</span>
                  </div>
                  <div className="form-group">
                    <input
                      id="postal"
                      name="postal"
                      type="text"
                      required
                      aria-label="Code postal"
                      value={form.postal}
                      onChange={handleFieldChange}
                      placeholder="J1H 1S2"
                    />
                    <span className="field-hint">Code postal</span>
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="teamSize">
                    Combien de membres compte votre équipe ?{' '}
                    <span className="required-star">*</span>
                  </label>
                  <input
                    id="teamSize"
                    name="teamSize"
                    type="number"
                    min="1"
                    required
                    value={form.teamSize}
                    onChange={handleFieldChange}
                    placeholder="Ex. : 20"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="estimatedOrders">
                    Combien de personnes seraient susceptibles de commander un breuvage?{' '}
                    <span className="required-star">*</span>
                  </label>
                  <input
                    id="estimatedOrders"
                    name="estimatedOrders"
                    type="number"
                    min="1"
                    required
                    value={form.estimatedOrders}
                    onChange={handleFieldChange}
                    placeholder="Ex. : 12"
                  />
                </div>

                <div className="form-group full">
                  <label htmlFor="preferredDate">
                    Avez-vous une date précise en tête?{' '}
                    <span className="tournee-choices-sub">(facultatif)</span>
                  </label>
                  <input
                    id="preferredDate"
                    name="preferredDate"
                    type="date"
                    value={form.preferredDate}
                    onChange={handleFieldChange}
                  />
                </div>
              </div>

              {/* Journées préférées */}
              <div className="tournee-choices-group">
                <label className="tournee-choices-label">
                  Journées préférées pour la tournée{' '}
                  <span className="tournee-choices-sub">(plusieurs choix possibles)</span>
                </label>
                <p className="tournee-days-note">
                  Les tournées sont principalement organisées le lundi, ce qui nous permet de vous
                  offrir davantage de disponibilités. Les autres journées demeurent possibles, selon
                  notre horaire et les disponibilités du café.
                </p>

                {/* Lundi mis en valeur sans présélection */}
                <label
                  className={`tournee-choice-card tournee-monday-card ${
                    isMondayChecked ? 'selected' : ''
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={isMondayChecked}
                    onChange={() => toggleArrayValue('days', MONDAY_OPTION)}
                  />
                  <span className="tournee-monday-text">{MONDAY_OPTION}</span>
                  <span className="tournee-recommended-badge">Recommandé</span>
                </label>

                <div className="tournee-other-days-grid">
                  {OTHER_DAYS_OPTIONS.map((day) => {
                    const checked = form.days.includes(day);
                    return (
                      <label
                        key={day}
                        className={`tournee-choice-card ${checked ? 'selected' : ''}`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleArrayValue('days', day)}
                        />
                        <span>{day}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Plages horaires */}
              <div className="tournee-choices-group">
                <label className="tournee-choices-label">
                  Plage horaire préférée{' '}
                  <span className="tournee-choices-sub">(plusieurs choix possibles)</span>
                </label>
                <div className="tournee-times-grid">
                  {TIME_OPTIONS.map((slot) => {
                    const checked = form.times.includes(slot.value);
                    return (
                      <label
                        key={slot.value}
                        className={`tournee-choice-card ${checked ? 'selected' : ''}`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleArrayValue('times', slot.value)}
                        />
                        <div>
                          <div className="tournee-slot-title">{slot.label}</div>
                          <div className="tournee-slot-hours">{slot.hours}</div>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Paiement */}
              <div className="tournee-choices-group">
                <label className="tournee-choices-label">
                  Comment envisagez-vous le paiement?
                </label>
                <div className="tournee-two-col-grid">
                  {PAYMENT_OPTIONS.map((option) => {
                    const checked = form.paymentOption === option;
                    return (
                      <label
                        key={option}
                        className={`tournee-choice-card ${checked ? 'selected' : ''}`}
                      >
                        <input
                          type="radio"
                          name="paymentOption"
                          value={option}
                          checked={checked}
                          onChange={handleFieldChange}
                        />
                        <span>{option}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Occasion */}
              <div className="tournee-choices-group">
                <label className="tournee-choices-label">
                  Pour quelle occasion souhaitez-vous organiser une tournée?
                </label>
                <div className="tournee-two-col-grid">
                  {OCCASION_OPTIONS.map((option) => {
                    const checked = form.occasion === option;
                    return (
                      <label
                        key={option}
                        className={`tournee-choice-card ${checked ? 'selected' : ''}`}
                      >
                        <input
                          type="radio"
                          name="occasion"
                          value={option}
                          checked={checked}
                          onChange={handleFieldChange}
                        />
                        <span>{option}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Section 3 : Parlez-nous de votre équipe */}
            <div className="tournee-section">
              <div className="tournee-section-head">
                <h2>Parlez-nous de votre équipe !</h2>
                <p>Pour personnaliser votre expérience NamasThé.</p>
              </div>

              <div className="tournee-choices-group">
                <label className="tournee-choices-label">
                  Votre équipe a-t-elle déjà essayé le NamasThé ?
                </label>
                <div className="tournee-times-grid">
                  {TRIED_OPTIONS.map((option) => {
                    const checked = form.triedBefore === option;
                    return (
                      <label
                        key={option}
                        className={`tournee-choice-card ${checked ? 'selected' : ''}`}
                      >
                        <input
                          type="radio"
                          name="triedBefore"
                          value={option}
                          checked={checked}
                          onChange={handleFieldChange}
                        />
                        <span>{option}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="tournee-choices-group">
                <label className="tournee-choices-label">
                  Seriez-vous ouverts à partager une photo de votre équipe avec vos breuvages ou à
                  identifier le Café NamasThé sur vos réseaux sociaux?{' '}
                  <span className="tournee-choices-sub">(facultatif)</span>
                </label>
                <div className="tournee-times-grid">
                  {SOCIAL_COLLAB_OPTIONS.map((option) => {
                    const checked = form.socialCollaboration === option;
                    return (
                      <label
                        key={option}
                        className={`tournee-choice-card ${checked ? 'selected' : ''}`}
                      >
                        <input
                          type="radio"
                          name="socialCollaboration"
                          value={option}
                          checked={checked}
                          onChange={handleFieldChange}
                        />
                        <span>{option}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="form-grid" style={{ marginTop: 4 }}>
                <div className="form-group full">
                  <label htmlFor="dietary">
                    Y a-t-il des restrictions alimentaires ou allergies à savoir ?
                  </label>
                  <input
                    id="dietary"
                    name="dietary"
                    type="text"
                    value={form.dietary}
                    onChange={handleFieldChange}
                    placeholder="Ex. : options sans caféine, allergies, préférences particulières..."
                  />
                </div>

                <div className="form-group full">
                  <label htmlFor="notes">Autre chose que vous aimeriez nous partager ?</label>
                  <textarea
                    id="notes"
                    name="notes"
                    rows={3}
                    value={form.notes}
                    onChange={handleFieldChange}
                    placeholder="Ex. : semaine de reconnaissance du personnel, consignes de livraison, stationnement..."
                  />
                </div>
              </div>
            </div>

            {errorMessage && <div className="tournee-error">{errorMessage}</div>}

            <div className="tournee-footer-actions">
              <p className="tournee-disclaimer">
                Votre demande est sans engagement. Nous communiquerons avec vous par texto ou par
                courriel pour discuter de votre offre personnalisée, des tarifs et de nos
                disponibilités. La date sera confirmée d&apos;un commun accord.
              </p>
              <button
                type="submit"
                disabled={isSubmitting}
                className="btn btn-primary tournee-submit-btn"
              >
                {isSubmitting ? 'Envoi en cours...' : 'Envoyer ma demande ✨'}
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
