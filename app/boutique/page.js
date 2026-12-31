'use client';

import { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext';

const BOUTIQUE_TEA_FLAVORS = [
  'Pêche (Thé vert)',
  'Ananas (Thé vert)',
  "Melon d'eau (Thé vert)",
  'Framboise (Thé vert)',
  'Fraise (Thé vert)',
  'Citron (Thé vert)',
  'Thé vert nature',
  'Thé noir Kenyan nature',
  'Mangue (Thé vert)',
  'Pomme-grenade (Thé vert)',
  'Thé noir classique nature',
  'Pêche (Thé noir)',
  'Bleuet (Thé vert)',
  'Bleuet (Thé noir)',
  'Earl Grey (Thé noir)',
];

const BOUTIQUE_JUICE_FLAVORS = [
  'Ananas',
  'Banane',
  'Bleuet',
  'Blue Blast',
  'Bonbon Arc-en-ciel',
  'Canneberge',
  'Cerise',
  'Cerise Sûre',
  'Fraise',
  'Framboise Bleue',
  'Framboise Rouge',
  'Fruit de la Passion',
  'Fruit du Dragon',
  'Gomme Balloune',
  'Kiwi',
  'Lime',
  'Limonade',
  'Litchi',
  'Mangue',
  "Melon d'eau",
  "Melon d'eau Surette",
  'Noix de Coco',
  'Orange',
  'Pêche',
  'Pêche Fuzzy',
  'Piña Colada',
  'Pomme Verte Sûre',
  'Pomme-Grenade',
  'Raisin',
  'Raisin Blanc',
  'Saveur Mystère (quantité limitée)',
  'Splash Surette',
  'Thé Glacé',
];

const BOUTIQUE_BUBBLE_FLAVORS_SUGAR_FREE = [
  'Barbe à Papa (Sans sucre — 500 g)',
  'Fraise (Sans sucre — 500 g)',
  'Framboise (Sans sucre — 500 g)',
  'Framboise Bleue (Sans sucre — 500 g)',
  'Mangue (Sans sucre — 500 g)',
];

const BOUTIQUE_BUBBLE_FLAVORS_WITH_SUGAR = [
  'Banane (Avec sucre — 500 g)',
  'Barbe à Papa (Avec sucre — 500 g)',
  'Bleuet (Avec sucre — 500 g)',
  'Café (Avec sucre — 500 g)',
  'Caramel (Avec sucre — 500 g)',
  'Cerise (Avec sucre — 500 g)',
  'Citron (Avec sucre — 500 g)',
  'Citrouille Épicée (Avec sucre — 500 g)',
  'Électro-choc (Avec sucre — 500 g)',
  'Framboise (Avec sucre — 500 g)',
  'Framboise Bleue (Avec sucre — 500 g)',
  'Fruit de la Passion (Avec sucre — 500 g)',
  'Fruit du Dragon (Avec sucre — 500 g)',
  'Goyave (Avec sucre — 500 g)',
  'Kiwi (Avec sucre — 500 g)',
  'Lime (Avec sucre — 500 g)',
  'Litchi (Avec sucre — 500 g)',
  'Mangue (Avec sucre — 500 g)',
  "Melon d'eau (Avec sucre — 500 g)",
  'Orange (Avec sucre — 500 g)',
  'Pêche (Avec sucre — 500 g)',
  'Piña Colada (Avec sucre — 500 g)',
  'Pomme Verte (Avec sucre — 500 g)',
  'Punch Tropical (Avec sucre — 500 g)',
];

const BOUTIQUE_BUBBLE_FLAVORS_MINI = [
  'MINI Bulles — Bleuet (Avec sucre — 1000 g)',
  'MINI Bulles — Fraise (Avec sucre — 1000 g)',
];

function getBoutiqueOptionConfigs(product, menuModifierLists) {
  const lowerName = (product.name || '').toLowerCase();

  // Ensemble Thé, Bulle, Jus x2
  if (lowerName.includes('ensemble')) {
    return [
      {
        key: 'bulle',
        label: 'Saveur de bulles éclatantes (Petit pot 500 g)',
        groups: [
          { label: '✨ Sans sucre (0 g) — Petit pot 500 g', options: BOUTIQUE_BUBBLE_FLAVORS_SUGAR_FREE },
          { label: '🍬 Avec sucre — Petit pot 500 g', options: BOUTIQUE_BUBBLE_FLAVORS_WITH_SUGAR },
          { label: '🫧 MINI bulles (Avec sucre) — 1000 g', options: BOUTIQUE_BUBBLE_FLAVORS_MINI },
        ],
      },
      {
        key: 'the',
        label: 'Saveur de sachet de thé sans sucre (20 portions)',
        options: BOUTIQUE_TEA_FLAVORS,
      },
      {
        key: 'jus_1',
        label: 'Sachet de jus sans sucre — 1er choix (64 portions)',
        options: BOUTIQUE_JUICE_FLAVORS,
      },
      {
        key: 'jus_2',
        label: 'Sachet de jus sans sucre — 2e choix (64 portions)',
        options: BOUTIQUE_JUICE_FLAVORS,
      },
    ];
  }

  // Pots de bulles (petits pots 500 g uniquement)
  if (lowerName.includes('bulle')) {
    return [
      {
        key: 'bulle',
        label: 'Saveur de bulles éclatantes (Petit pot 500 g)',
        groups: [
          { label: '✨ Sans sucre (0 g) — Petit pot 500 g', options: BOUTIQUE_BUBBLE_FLAVORS_SUGAR_FREE },
          { label: '🍬 Avec sucre — Petit pot 500 g', options: BOUTIQUE_BUBBLE_FLAVORS_WITH_SUGAR },
          { label: '🫧 MINI bulles (Avec sucre) — 1000 g', options: BOUTIQUE_BUBBLE_FLAVORS_MINI },
        ],
      },
    ];
  }

  // Sachet de jus sans sucre (Poudrélicieux)
  if (lowerName.includes('jus')) {
    return [
      {
        key: 'jus',
        label: 'Saveur du sachet de jus sans sucre (64 portions)',
        options: BOUTIQUE_JUICE_FLAVORS,
      },
    ];
  }

  // Sachets de thé (Waka)
  if (lowerName.includes('thé') || lowerName.includes('the')) {
    return [
      {
        key: 'the',
        label: 'Saveur du sachet de thé sans sucre (20 portions)',
        options: BOUTIQUE_TEA_FLAVORS,
      },
    ];
  }

  // Fallback éventuel pour tout autre article ajouté dans la boutique
  return (product.modifier_lists || [])
    .map((listId) => menuModifierLists.find((l) => l.id === listId))
    .filter((l) => l && l.modifiers && l.modifiers.length > 0)
    .map((l) => ({
      key: l.id,
      label: l.name,
      options: l.modifiers.filter((m) => !m.is_sold_out).map((m) => m.name),
    }));
}

function getDefaultOptionValue(config) {
  if (config.groups && config.groups.length > 0) {
    return config.groups[0].options[0] || '';
  }
  return (config.options && config.options[0]) || '';
}

export default function BoutiquePage() {
  const [menu, setMenu] = useState({ items: [], modifierLists: [], categories: [] });
  const [loading, setLoading] = useState(true);
  const [selectedVariations, setSelectedVariations] = useState({});
  const [selectedOptions, setSelectedOptions] = useState({});
  const [addedState, setAddedState] = useState({});
  const { addToCart } = useCart();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/menu', { cache: 'no-store' });
      const data = await res.json();
      if (data.success && data.menu) {
        setMenu(data.menu);
      }
    } catch (err) {
      console.error('Erreur de chargement de la boutique', err);
    }
    setLoading(false);
  };

  const allowedCategories = ['boutique namasthé'];
  const allowedCategoryIds = menu.categories
    ? menu.categories.filter((c) => allowedCategories.includes(c.name.toLowerCase().trim())).map((c) => c.id)
    : [];

  const filteredItems = menu.items
    ? menu.items.filter((item) => allowedCategoryIds.includes(item.category_id))
    : [];

  const handleVariationChange = (productId, variationId) => {
    setSelectedVariations((prev) => ({ ...prev, [productId]: variationId }));
  };

  const handleOptionChange = (productId, optionKey, value) => {
    setSelectedOptions((prev) => ({
      ...prev,
      [productId]: {
        ...(prev[productId] || {}),
        [optionKey]: value,
      },
    }));
  };

  const handleAddToCart = (product) => {
    const variationId =
      selectedVariations[product.id] ||
      (product.variations?.length > 0 ? product.variations[0].id : null);
    const variation =
      product.variations?.find((v) => v.id === variationId) || product.variations?.[0];

    const finalPrice = parseFloat(variation?.price || product.price || 0);
    const optionConfigs = getBoutiqueOptionConfigs(product, menu.modifierLists || []);
    const chosenLabels = optionConfigs
      .map((cfg) => {
        const val = selectedOptions[product.id]?.[cfg.key] || getDefaultOptionValue(cfg);
        if (!val) return null;
        if (cfg.key === 'jus_1') return `Jus 1 : ${val}`;
        if (cfg.key === 'jus_2') return `Jus 2 : ${val}`;
        return val;
      })
      .filter(Boolean);

    const extrasStr = chosenLabels.length > 0 ? ` (${chosenLabels.join(', ')})` : '';
    const variationLabel =
      variation &&
      variation.name !== 'Regular' &&
      variation.name !== 'Standard' &&
      variation.name !== 'Article de base'
        ? ` - ${variation.name}`
        : '';

    const cartItem = {
      id: `${product.id}-${variation?.id || 'base'}-${chosenLabels.join('|')}-${Date.now()}`,
      base_product_id: variation?.id || product.id,
      source: 'boutique',
      name: `${product.name}${variationLabel}${extrasStr}`,
      price: finalPrice,
      image: product.image_url || '/logo-new.png',
    };

    addToCart(cartItem);

    setAddedState((prev) => ({ ...prev, [product.id]: true }));
    setTimeout(() => {
      setAddedState((prev) => ({ ...prev, [product.id]: false }));
    }, 1500);

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (loading) {
    return (
      <div
        style={{
          padding: '100px 20px',
          textAlign: 'center',
          fontFamily: 'var(--font-serif)',
          fontSize: '1.5rem',
          color: 'var(--crimson)',
        }}
      >
        Chargement de la Boutique...
      </div>
    );
  }

  return (
    <div
      style={{
        background: '#fdfcfb',
        minHeight: '100vh',
        padding: '120px 20px 60px',
        fontFamily: 'var(--font-body)',
      }}
    >
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        {/* HERO GLOBAL */}
        <header style={{ textAlign: 'center', marginBottom: '48px' }}>
          <h1
            style={{
              fontFamily: 'var(--font-heading)',
              color: '#2C1810',
              fontSize: '3rem',
              marginBottom: '10px',
            }}
          >
            La boutique
          </h1>
          <p
            style={{
              color: '#5A4A42',
              fontSize: '1.2rem',
              maxWidth: '700px',
              margin: '0 auto 24px',
            }}
          >
            Retrouvez nos ingrédients pour reproduire l&apos;expérience NamasThé à la maison.
          </p>

          {/* Bannière Précommande / Virement Interac */}
          <div
            style={{
              maxWidth: '760px',
              margin: '0 auto',
              background: '#FFF8F3',
              border: '1.5px solid rgba(184, 0, 62, 0.22)',
              borderRadius: '16px',
              padding: '18px 24px',
              textAlign: 'left',
              boxShadow: '0 4px 12px rgba(0,0,0,0.04)',
            }}
          >
            <div
              style={{
                fontWeight: 'bold',
                color: 'var(--crimson)',
                fontSize: '1.05rem',
                marginBottom: '6px',
              }}
            >
              📦 Fonctionnement des précommandes Boutique
            </div>
            <p style={{ margin: '0 0 6px', color: '#2C1810', fontSize: '0.95rem', lineHeight: 1.55 }}>
              Les produits de la boutique sont offerts en <strong>précommande</strong>. Pour valider
              votre commande, un <strong>virement Interac</strong> est demandé à l&apos;adresse{' '}
              <strong style={{ color: 'var(--crimson)' }}>namasthesherbrooke@hotmail.com</strong>.
            </p>
            <p style={{ margin: 0, color: '#5A4A42', fontSize: '0.92rem', lineHeight: 1.55 }}>
              ⏱️ Les commandes sont reçues dans les <strong>2 semaines suivantes</strong>. Nous vous
              contacterons par téléphone ou courriel dès leur arrivée au café!
            </p>
          </div>
        </header>

        {/* LISTE DES PRODUITS */}
        <section
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
            gap: '30px',
          }}
        >
          {filteredItems.map((product) => {
            const optionConfigs = getBoutiqueOptionConfigs(product, menu.modifierLists || []);
            const isBulle = (product.name || '').toLowerCase().includes('bulle');
            const selectedVar =
              product.variations?.find((v) => v.id === selectedVariations[product.id]) ||
              product.variations?.[0];
            const displayPrice = parseFloat(selectedVar?.price || product.price || 0).toFixed(2);

            return (
              <div
                key={product.id}
                style={{
                  background: 'white',
                  borderRadius: '16px',
                  padding: '20px',
                  boxShadow: '0 4px 15px rgba(0,0,0,0.05)',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <div
                  style={{
                    position: 'relative',
                    width: '100%',
                    aspectRatio: '1',
                    marginBottom: '20px',
                    borderRadius: '12px',
                    overflow: 'hidden',
                    background: '#f5f5f5',
                  }}
                >
                  <img
                    src={product.image_url || '/logo-new.png'}
                    alt={product.name}
                    style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      top: 10,
                      left: 10,
                      background: 'var(--green-tropical)',
                      color: 'white',
                      padding: '4px 10px',
                      borderRadius: '20px',
                      fontSize: '0.75rem',
                      fontWeight: 'bold',
                    }}
                  >
                    Précommande · ~2 sem.
                  </div>
                  {product.is_sold_out && (
                    <div
                      style={{
                        position: 'absolute',
                        top: 10,
                        right: 10,
                        background: '#D32F2F',
                        color: 'white',
                        padding: '4px 12px',
                        borderRadius: '20px',
                        fontSize: '0.8rem',
                        fontWeight: 'bold',
                      }}
                    >
                      Épuisé
                    </div>
                  )}
                </div>

                <h3 style={{ fontSize: '1.4rem', color: '#2C1810', marginBottom: '8px' }}>
                  {product.name}
                </h3>
                <p style={{ color: '#666', fontSize: '0.9rem', marginBottom: '16px', flex: 1 }}>
                  {isBulle && !(product.name || '').toLowerCase().includes('ensemble')
                    ? 'Petit pot de 500 g de bulles éclatantes Popix — disponible en saveurs sans sucre (0 g) ou avec sucre.'
                    : product.description}
                </p>

                {product.variations && product.variations.length > 1 && (
                  <div style={{ marginBottom: '15px' }}>
                    <select
                      value={selectedVariations[product.id] || product.variations[0].id}
                      onChange={(e) => handleVariationChange(product.id, e.target.value)}
                      style={{
                        width: '100%',
                        padding: '10px',
                        borderRadius: '8px',
                        border: '1px solid #ddd',
                        fontFamily: 'inherit',
                        fontSize: '0.95rem',
                        color: '#2C1810',
                        background: 'white',
                      }}
                    >
                      {product.variations.map((v) => (
                        <option key={v.id} value={v.id} disabled={v.is_sold_out}>
                          {v.name} - {parseFloat(v.price).toFixed(2)}$
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {optionConfigs.map((cfg) => {
                  const currentVal =
                    selectedOptions[product.id]?.[cfg.key] || getDefaultOptionValue(cfg);
                  return (
                    <div key={cfg.key} style={{ marginBottom: '14px' }}>
                      <label
                        style={{
                          display: 'block',
                          fontSize: '0.86rem',
                          color: '#5A4A42',
                          marginBottom: '5px',
                          fontWeight: 'bold',
                        }}
                      >
                        {cfg.label}
                      </label>
                      <select
                        value={currentVal}
                        onChange={(e) => handleOptionChange(product.id, cfg.key, e.target.value)}
                        style={{
                          width: '100%',
                          padding: '10px',
                          borderRadius: '8px',
                          border: '1px solid #ddd',
                          fontFamily: 'inherit',
                          fontSize: '0.95rem',
                          color: '#2C1810',
                          background: 'white',
                        }}
                      >
                        {cfg.groups
                          ? cfg.groups.map((grp) => (
                              <optgroup key={grp.label} label={grp.label}>
                                {grp.options.map((opt) => (
                                  <option key={opt} value={opt}>
                                    {opt}
                                  </option>
                                ))}
                              </optgroup>
                            ))
                          : cfg.options.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                      </select>
                    </div>
                  );
                })}

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginTop: 'auto',
                    paddingTop: '10px',
                  }}
                >
                  <span
                    style={{
                      fontSize: '1.3rem',
                      fontWeight: 'bold',
                      color: 'var(--green-tropical)',
                    }}
                  >
                    {displayPrice} $
                  </span>

                  <button
                    onClick={() => handleAddToCart(product)}
                    disabled={product.is_sold_out}
                    style={{
                      background: addedState[product.id]
                        ? '#4CAF50'
                        : product.is_sold_out
                        ? '#ccc'
                        : 'var(--crimson)',
                      color: 'white',
                      border: 'none',
                      padding: '10px 20px',
                      borderRadius: '8px',
                      fontWeight: 'bold',
                      cursor: product.is_sold_out ? 'not-allowed' : 'pointer',
                      transition: 'all 0.3s ease',
                    }}
                  >
                    {addedState[product.id]
                      ? 'Ajouté ! ✓'
                      : product.is_sold_out
                      ? 'Indisponible'
                      : 'Précommander'}
                  </button>
                </div>
              </div>
            );
          })}
        </section>
      </div>
    </div>
  );
}
