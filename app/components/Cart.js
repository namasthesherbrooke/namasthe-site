'use client';

import { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext';
import { supabase } from '@/lib/supabaseClient';
import DatePicker, { registerLocale } from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { fr } from 'date-fns/locale/fr';

registerLocale('fr', fr);

const OPENING_HOURS = {
  0: null, // Dimanche fermé
  1: null, // Lundi fermé
  2: { start: 7, end: 17 }, // Mardi
  3: { start: 7, end: 17 }, // Mercredi
  4: { start: 7, end: 17.5 }, // Jeudi
  5: { start: 7, end: 17.5 }, // Vendredi
  6: { start: 8.5, end: 17 }, // Samedi
};

const formatDate = (date) => {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

function getAvailableTimes(dateStr) {
  if (!dateStr) return [];
  const parts = dateStr.split('-');
  const dateObj = new Date(parts[0], parts[1] - 1, parts[2]);
  const hours = OPENING_HOURS[dateObj.getDay()];
  if (!hours) return [];

  const times = [];
  const todayDate = new Date();
  const isToday = formatDate(todayDate) === dateStr;
  let startHour = hours.start;

  if (isToday) {
    const minHour = todayDate.getHours() + (todayDate.getMinutes() + 15) / 60;
    if (minHour > startHour) {
      startHour = Math.ceil(minHour * 4) / 4;
    }
  }

  for (let h = startHour; h <= hours.end - 0.5; h += 0.25) {
    const hh = Math.floor(h);
    const mm = Math.round((h % 1) * 60);
    times.push(`${hh.toString().padStart(2, '0')}:${mm === 0 ? '00' : mm.toString().padStart(2, '0')}`);
  }
  return times;
}

function isBoutiqueItem(item) {
  if (item.source === 'boutique') return true;
  if (item.source === 'commande') return false;
  const n = (item.name || '').toLowerCase();
  return (
    n.includes('sachets de thé') ||
    n.includes('sachet de jus') ||
    n.includes('bulle de thé') ||
    n.includes('ensemble thé')
  );
}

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

export default function Cart() {
  const {
    cart,
    removeFromCart,
    updateQuantity,
    cartTotal,
    tpsAmount,
    tvqAmount,
    grandTotal,
    isCartOpen,
    setIsCartOpen,
    clearCart,
  } = useCart();

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [orderConfirmation, setOrderConfirmation] = useState(null);
  const [copiedInterac, setCopiedInterac] = useState(false);

  const [session, setSession] = useState(null);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [userPoints, setUserPoints] = useState(0);

  const [pickupType, setPickupType] = useState('Dès que possible');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      setSession(session);
      if (session) {
        setCustomerEmail(session.user.email || '');
        const { data } = await supabase
          .from('profiles')
          .select('prenom, nom, telephone, fidelite_points')
          .eq('id', session.user.id)
          .single();
        if (data) {
          setUserPoints(data.fidelite_points || 0);
          const fullName = [data.prenom, data.nom].filter(Boolean).join(' ');
          if (fullName) {
            setCustomerName(fullName);
          } else if (session.user.user_metadata?.prenom) {
            setCustomerName(session.user.user_metadata.prenom);
          }
          if (data.telephone) {
            setCustomerPhone(formatPhone(data.telephone));
          }
        } else if (session.user.user_metadata?.prenom) {
          setCustomerName(session.user.user_metadata.prenom);
        }
      }
    });
  }, []);

  if (!isCartOpen) return null;

  const boutiqueItems = cart.filter(isBoutiqueItem);
  const commandeItems = cart.filter((item) => !isBoutiqueItem(item));
  const hasBoutique = boutiqueItems.length > 0;
  const hasCommande = commandeItems.length > 0;

  const handleConfirmOrder = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    const trimmedName = customerName.trim();
    const phoneDigits = customerPhone.replace(/\D/g, '');
    const trimmedEmail = customerEmail.trim();

    if (!trimmedName) {
      setErrorMessage('Veuillez indiquer votre nom complet.');
      return;
    }

    if (phoneDigits.length < 7 && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMessage(
        'Veuillez indiquer votre numéro de téléphone et/ou une adresse courriel valide pour que nous puissions vous joindre.'
      );
      return;
    }

    if (hasCommande && pickupType === 'custom' && (!selectedDate || !selectedTime)) {
      setErrorMessage("Veuillez choisir la date et l'heure de préparation souhaitées.");
      return;
    }

    setSubmitting(true);
    try {
      const payloadItems = cart.map((item) => ({
        id: item.base_product_id || item.id,
        name: item.name,
        price: Number(item.price || 0),
        quantity: Number(item.quantity || 1),
        source: isBoutiqueItem(item) ? 'boutique' : 'commande',
      }));

      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: payloadItems,
          customerName: trimmedName,
          customerPhone: customerPhone.trim(),
          customerEmail: trimmedEmail,
          userId: session?.user?.id || null,
          pickupType: hasCommande ? pickupType : 'Précommande Boutique (~2 semaines)',
          selectedDate: hasCommande && pickupType === 'custom' ? selectedDate : '',
          selectedTime: hasCommande && pickupType === 'custom' ? selectedTime : '',
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        setErrorMessage(
          data.error || "Une erreur est survenue lors de l'envoi de votre commande."
        );
        return;
      }

      // Enregistrer dans l'historique local pour les commandes café
      if (hasCommande) {
        try {
          const existingHistory = JSON.parse(
            localStorage.getItem('namasthe_order_history') || '[]'
          );
          const newEntry = {
            id: data.orderNumber || `NAM-${Date.now()}`,
            date: new Date().toISOString(),
            total: grandTotal,
            items: commandeItems,
          };
          localStorage.setItem(
            'namasthe_order_history',
            JSON.stringify([newEntry, ...existingHistory].slice(0, 10))
          );
        } catch {
          // Ignorer erreur localStorage
        }
      }

      setOrderConfirmation({
        orderNumber: data.orderNumber,
        hasBoutique,
        hasCommande,
        total: data.grandTotal ?? grandTotal,
        boutiqueTotal: data.boutiqueGrandTotal ?? 0,
        commandeTotal: data.commandeGrandTotal ?? 0,
        pickupLabel: data.pickupLabel || pickupType,
      });

      clearCart();
    } catch {
      setErrorMessage('Erreur réseau. Veuillez vérifier votre connexion et réessayer.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyInterac = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText('namasthesherbrooke@hotmail.com').catch(() => {});
      setCopiedInterac(true);
      setTimeout(() => setCopiedInterac(false), 2000);
    }
  };

  const buttonLabel = submitting
    ? 'Envoi en cours...'
    : hasBoutique && hasCommande
    ? '✅ Confirmer (Sur place + Précommande)'
    : hasBoutique
    ? '📦 Confirmer ma précommande (Virement)'
    : '🏪 Payer sur place';

  return (
    <>
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          background: 'rgba(0,0,0,0.5)',
          zIndex: 999,
        }}
        onClick={() => setIsCartOpen(false)}
      />
      <div
        style={{
          position: 'fixed',
          top: 0,
          right: 0,
          width: '430px',
          maxWidth: '100%',
          height: '100%',
          background: 'white',
          zIndex: 1000,
          boxShadow: '-5px 0 15px rgba(0,0,0,0.1)',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <div
          style={{
            padding: '18px 20px',
            borderBottom: '1px solid #eaeaea',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <h2 style={{ margin: 0, color: '#2C1810', fontSize: '1.4rem' }}>Mon Panier</h2>
          <button
            onClick={() => {
              setIsCartOpen(false);
              if (orderConfirmation) setOrderConfirmation(null);
            }}
            style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer' }}
            aria-label="Fermer le panier"
          >
            ✕
          </button>
        </div>

        {/* Jauge de fidélité */}
        {session && !orderConfirmation && (
          <div
            style={{
              padding: '12px 20px',
              background: '#F8FBF8',
              borderBottom: '1px solid #eaeaea',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-end',
                marginBottom: '6px',
              }}
            >
              <span style={{ fontSize: '0.88rem', color: '#2E7D32', fontWeight: 'bold' }}>
                Vos points 🍵
              </span>
              <span style={{ fontSize: '0.82rem', color: '#666' }}>
                {userPoints} / 10 pour un breuvage gratuit
              </span>
            </div>
            <div
              style={{
                background: '#E0E0E0',
                borderRadius: '10px',
                height: '10px',
                width: '100%',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  background: 'linear-gradient(90deg, #4CAF50, #2E7D32)',
                  width: `${Math.min(userPoints * 10, 100)}%`,
                  height: '100%',
                  transition: 'width 1s ease-in-out',
                  borderRadius: '10px',
                }}
              />
            </div>
          </div>
        )}

        {/* ÉCRAN DE CONFIRMATION */}
        {orderConfirmation ? (
          <div
            style={{
              padding: '28px 22px',
              overflowY: 'auto',
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
              background: '#FAFAF8',
            }}
          >
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '3rem', marginBottom: '6px' }}>✅</div>
              <h2 style={{ color: '#2E7D32', margin: '0 0 6px', fontSize: '1.5rem' }}>
                {orderConfirmation.hasBoutique && !orderConfirmation.hasCommande
                  ? 'Précommande enregistrée !'
                  : 'Commande confirmée !'}
              </h2>
              <p style={{ margin: 0, color: '#5A4A42', fontSize: '0.95rem' }}>
                Numéro de référence : <strong>{orderConfirmation.orderNumber}</strong>
              </p>
            </div>

            {orderConfirmation.hasCommande && (
              <div
                style={{
                  background: '#E8F5E9',
                  border: '1px solid #A5D6A7',
                  borderRadius: '12px',
                  padding: '16px',
                  color: '#1B5E20',
                }}
              >
                <div style={{ fontWeight: 'bold', marginBottom: '6px', fontSize: '1rem' }}>
                  🏪 Paiement sur place
                </div>
                <p style={{ margin: '0 0 6px', fontSize: '0.9rem', lineHeight: 1.5, color: '#1B5E20' }}>
                  Votre commande café ({Number(orderConfirmation.commandeTotal).toFixed(2)} $ taxes
                  incluses) sera préparée : <strong>{orderConfirmation.pickupLabel}</strong>.
                </p>
                <p style={{ margin: 0, fontSize: '0.88rem', color: '#2E7D32' }}>
                  Récupérez-la et payez directement au comptoir au <strong>1086 rue King Ouest, Sherbrooke</strong>.
                </p>
              </div>
            )}

            {orderConfirmation.hasBoutique && (
              <div
                style={{
                  background: '#FFF4F7',
                  border: '1.5px solid rgba(184, 0, 62, 0.3)',
                  borderRadius: '12px',
                  padding: '16px',
                  color: '#2C1810',
                }}
              >
                <div
                  style={{
                    fontWeight: 'bold',
                    color: 'var(--crimson)',
                    marginBottom: '8px',
                    fontSize: '1rem',
                  }}
                >
                  📦 Précommande Boutique — Virement Interac
                </div>
                <p style={{ margin: '0 0 10px', fontSize: '0.9rem', lineHeight: 1.55 }}>
                  Veuillez envoyer un virement Interac de{' '}
                  <strong>{Number(orderConfirmation.boutiqueTotal).toFixed(2)} $</strong> (taxes
                  incluses) à :
                </p>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '8px',
                    background: 'white',
                    border: '1px solid #E5D5DC',
                    borderRadius: '8px',
                    padding: '10px 12px',
                    marginBottom: '10px',
                  }}
                >
                  <strong style={{ color: 'var(--crimson)', fontSize: '0.92rem', wordBreak: 'break-all' }}>
                    namasthesherbrooke@hotmail.com
                  </strong>
                  <button
                    type="button"
                    onClick={handleCopyInterac}
                    style={{
                      background: 'var(--crimson)',
                      color: 'white',
                      border: 'none',
                      borderRadius: '6px',
                      padding: '6px 10px',
                      fontSize: '0.78rem',
                      fontWeight: 'bold',
                      cursor: 'pointer',
                      flexShrink: 0,
                    }}
                  >
                    {copiedInterac ? 'Copié ✓' : 'Copier'}
                  </button>
                </div>
                <p style={{ margin: '0 0 6px', fontSize: '0.86rem', color: '#5A4A42', lineHeight: 1.5 }}>
                  Indiquez votre nom et le numéro <strong>{orderConfirmation.orderNumber}</strong>{' '}
                  dans le message du virement.
                </p>
                <p style={{ margin: 0, fontSize: '0.86rem', color: '#2C1810', fontWeight: 600 }}>
                  ⏱️ Votre commande sera reçue dans les 2 semaines suivantes — nous vous contacterons
                  dès son arrivée !
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                setOrderConfirmation(null);
                setIsCartOpen(false);
              }}
              style={{
                marginTop: 'auto',
                padding: '14px',
                background: '#2C1810',
                color: 'white',
                border: 'none',
                borderRadius: '10px',
                cursor: 'pointer',
                fontWeight: 'bold',
                fontSize: '1rem',
              }}
            >
              Fermer
            </button>
          </div>
        ) : (
          <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
            {/* ARTICLES DU PANIER */}
            <div style={{ padding: '18px 20px' }}>
              {cart.length === 0 ? (
                <p style={{ textAlign: 'center', color: '#666', marginTop: '50px' }}>
                  Votre panier est vide.
                </p>
              ) : (
                <>
                  {cart.map((item) => {
                    const itemBoutique = isBoutiqueItem(item);
                    return (
                      <div
                        key={item.id}
                        style={{
                          display: 'flex',
                          gap: '12px',
                          marginBottom: '16px',
                          paddingBottom: '16px',
                          borderBottom: '1px solid #f0f0f0',
                        }}
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          style={{
                            width: '68px',
                            height: '68px',
                            objectFit: 'cover',
                            borderRadius: '8px',
                            flexShrink: 0,
                          }}
                        />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <span
                            style={{
                              display: 'inline-block',
                              fontSize: '0.7rem',
                              fontWeight: 'bold',
                              padding: '2px 8px',
                              borderRadius: '12px',
                              marginBottom: '4px',
                              background: itemBoutique ? '#FCE4EC' : '#E8F5E9',
                              color: itemBoutique ? '#B8003E' : '#2E7D32',
                            }}
                          >
                            {itemBoutique ? '📦 Précommande Boutique' : '☕ Paiement sur place'}
                          </span>
                          <h4
                            style={{
                              margin: '0 0 4px 0',
                              color: '#2C1810',
                              fontSize: '0.95rem',
                              lineHeight: 1.35,
                            }}
                          >
                            {item.name}
                          </h4>
                          <p
                            style={{
                              margin: '0 0 8px 0',
                              color: 'var(--green-tropical)',
                              fontWeight: 'bold',
                              fontSize: '0.95rem',
                            }}
                          >
                            {Number(item.price).toFixed(2)} $
                          </p>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              style={{
                                padding: '2px 8px',
                                borderRadius: '4px',
                                border: '1px solid #ccc',
                                background: 'white',
                                cursor: 'pointer',
                              }}
                            >
                              -
                            </button>
                            <span>{item.quantity}</span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              style={{
                                padding: '2px 8px',
                                borderRadius: '4px',
                                border: '1px solid #ccc',
                                background: 'white',
                                cursor: 'pointer',
                              }}
                            >
                              +
                            </button>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.id)}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#D32F2F',
                            cursor: 'pointer',
                            height: 'fit-content',
                          }}
                          aria-label="Retirer l'article"
                        >
                          🗑️
                        </button>
                      </div>
                    );
                  })}
                </>
              )}
            </div>

            {/* FORMULAIRE DE VALIDATION */}
            {cart.length > 0 && (
              <form
                onSubmit={handleConfirmOrder}
                style={{
                  padding: '18px 20px 26px',
                  borderTop: '1px solid #eaeaea',
                  background: '#fafafa',
                  marginTop: 'auto',
                }}
              >
                {/* Rappel Précommande Boutique */}
                {hasBoutique && (
                  <div
                    style={{
                      marginBottom: '16px',
                      padding: '12px 14px',
                      borderRadius: '10px',
                      background: '#FFF4F7',
                      border: '1px solid rgba(184, 0, 62, 0.25)',
                      fontSize: '0.84rem',
                      color: '#2C1810',
                      lineHeight: 1.5,
                    }}
                  >
                    <strong style={{ color: 'var(--crimson)', display: 'block', marginBottom: '4px' }}>
                      📦 Précommande Boutique (délai ~2 semaines)
                    </strong>
                    Virement Interac demandé à{' '}
                    <strong>namasthesherbrooke@hotmail.com</strong>. Réception dans les 2 semaines
                    suivantes.
                  </div>
                )}

                {/* Sélecteur d'heure de préparation (Commandes café) */}
                {hasCommande && (
                  <div style={{ marginBottom: '16px' }}>
                    <label
                      style={{
                        display: 'block',
                        marginBottom: '6px',
                        color: '#2C1810',
                        fontWeight: 'bold',
                        fontSize: '0.9rem',
                      }}
                    >
                      Heure de préparation (paiement sur place) :
                    </label>
                    <select
                      value={pickupType}
                      onChange={(e) => {
                        setPickupType(e.target.value);
                        if (e.target.value === 'custom') {
                          setSelectedDate('');
                          setSelectedTime('');
                        }
                      }}
                      style={{
                        width: '100%',
                        padding: '10px',
                        borderRadius: '8px',
                        border: '1px solid #ccc',
                        backgroundColor: 'white',
                        fontSize: '0.95rem',
                        color: '#333',
                        marginBottom: pickupType === 'custom' ? '8px' : '0',
                      }}
                    >
                      <option value="Dès que possible">Dès que possible</option>
                      <option value="custom">Planifier une commande...</option>
                    </select>

                    {pickupType === 'custom' && (
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <DatePicker
                          selected={
                            selectedDate
                              ? new Date(
                                  selectedDate.split('-')[0],
                                  selectedDate.split('-')[1] - 1,
                                  selectedDate.split('-')[2]
                                )
                              : null
                          }
                          onChange={(date) => {
                            if (!date) {
                              setSelectedDate('');
                              setSelectedTime('');
                              return;
                            }
                            setSelectedDate(formatDate(date));
                            setSelectedTime('');
                          }}
                          minDate={new Date()}
                          maxDate={new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)}
                          filterDate={(date) => {
                            const hours = OPENING_HOURS[date.getDay()];
                            if (!hours) return false;
                            const today = new Date();
                            if (formatDate(date) === formatDate(today)) {
                              const nowHour =
                                today.getHours() + (today.getMinutes() + 15) / 60;
                              if (nowHour > hours.end - 0.5) return false;
                            }
                            return true;
                          }}
                          locale="fr"
                          dateFormat="d MMMM yyyy"
                          placeholderText="Choisir la date"
                          withPortal
                          customInput={
                            <input
                              style={{
                                width: '100%',
                                padding: '9px 10px',
                                borderRadius: '8px',
                                border: '1px solid #ccc',
                                backgroundColor: 'white',
                                fontSize: '0.92rem',
                                color: '#333',
                                boxSizing: 'border-box',
                                cursor: 'pointer',
                              }}
                            />
                          }
                        />

                        <select
                          value={selectedTime}
                          onChange={(e) => setSelectedTime(e.target.value)}
                          disabled={!selectedDate}
                          style={{
                            width: '135px',
                            padding: '9px 8px',
                            borderRadius: '8px',
                            border: '1px solid #ccc',
                            backgroundColor: selectedDate ? 'white' : '#f5f5f5',
                            fontSize: '0.92rem',
                            color: '#333',
                          }}
                        >
                          <option value="" disabled>
                            Heure
                          </option>
                          {getAvailableTimes(selectedDate).map((t) => (
                            <option key={t} value={t}>
                              {t}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>
                )}

                {/* Coordonnées pour joindre le client */}
                <div
                  style={{
                    marginBottom: '16px',
                    padding: '14px',
                    background: 'white',
                    border: '1px solid #e5e5e5',
                    borderRadius: '10px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px',
                  }}
                >
                  <div style={{ fontWeight: 'bold', fontSize: '0.9rem', color: '#2C1810' }}>
                    Vos coordonnées pour vous joindre :
                  </div>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Votre nom complet *"
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      borderRadius: '8px',
                      border: '1px solid #ccc',
                      fontSize: '0.92rem',
                      boxSizing: 'border-box',
                    }}
                  />
                  <input
                    type="tel"
                    maxLength={14}
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(formatPhone(e.target.value))}
                    placeholder="Numéro de téléphone (ex. : (819) 000-0000)"
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      borderRadius: '8px',
                      border: '1px solid #ccc',
                      fontSize: '0.92rem',
                      boxSizing: 'border-box',
                    }}
                  />
                  <input
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="Adresse courriel"
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      borderRadius: '8px',
                      border: '1px solid #ccc',
                      fontSize: '0.92rem',
                      boxSizing: 'border-box',
                    }}
                  />
                  <span style={{ fontSize: '0.76rem', color: '#666' }}>
                    Indiquez votre téléphone et/ou votre courriel (au moins un requis).
                  </span>
                </div>

                {/* Totaux */}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginBottom: '4px',
                    fontSize: '0.92rem',
                    color: '#666',
                  }}
                >
                  <span>Sous-total :</span>
                  <span>{cartTotal.toFixed(2)} $</span>
                </div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginBottom: '4px',
                    fontSize: '0.92rem',
                    color: '#666',
                  }}
                >
                  <span>TPS (5%) :</span>
                  <span>{tpsAmount.toFixed(2)} $</span>
                </div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginBottom: '10px',
                    fontSize: '0.92rem',
                    color: '#666',
                  }}
                >
                  <span>TVQ (9.975%) :</span>
                  <span>{tvqAmount.toFixed(2)} $</span>
                </div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginBottom: '16px',
                    fontSize: '1.15rem',
                    fontWeight: 'bold',
                    color: '#2C1810',
                  }}
                >
                  <span>Total :</span>
                  <span>{grandTotal.toFixed(2)} $</span>
                </div>

                {errorMessage && (
                  <div
                    style={{
                      marginBottom: '12px',
                      padding: '10px 12px',
                      borderRadius: '8px',
                      background: '#FEF2F2',
                      border: '1px solid #FCA5A5',
                      color: '#B91C1C',
                      fontSize: '0.84rem',
                    }}
                  >
                    {errorMessage}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  style={{
                    width: '100%',
                    padding: '15px',
                    background: hasBoutique && !hasCommande ? 'var(--crimson)' : '#2C1810',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '1.05rem',
                    fontWeight: 'bold',
                    cursor: submitting ? 'not-allowed' : 'pointer',
                    opacity: submitting ? 0.7 : 1,
                  }}
                >
                  {buttonLabel}
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </>
  );
}
