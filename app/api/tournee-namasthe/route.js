import { NextResponse } from 'next/server.js';

const ALLOWED_DAYS = new Set([
  'Lundi',
  'Lundi — Journée privilégiée',
  'Mardi',
  'Mercredi',
  'Jeudi',
  'Vendredi',
]);
const ALLOWED_TIMES = new Set([
  'Matin (7h00 – 11h00)',
  'Midi (11h00 – 14h00)',
  'Après-midi (14h00 – 17h00)',
]);
const ALLOWED_PAYMENT = new Set([
  'Chaque participant paie son breuvage.',
  "L'employeur offre les breuvages.",
  "L'employeur contribue à une partie du coût.",
  'À déterminer.',
  '',
]);
const ALLOWED_OCCASION = new Set([
  'Découverte du Café NamasThé.',
  'Reconnaissance des employés.',
  "Activité d'équipe.",
  'Occasion spéciale.',
  'Simple pause gourmande entre collègues.',
  'Autre.',
  '',
]);
const ALLOWED_TRIED = new Set(['Oui', 'Non', 'Certains membres oui', '']);
const ALLOWED_SOCIAL = new Set([
  'Oui, avec plaisir!',
  'Peut-être, à discuter.',
  'Non.',
  '',
]);

const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT = 6;
const rateBuckets = new Map();

function checkSimpleRateLimit(req) {
  const fwd = req.headers.get('x-forwarded-for') || '';
  const ip = fwd.split(',')[0].trim() || req.headers.get('x-real-ip') || 'unknown';
  const now = Date.now();
  const recent = (rateBuckets.get(ip) || []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (recent.length >= RATE_LIMIT) {
    return false;
  }
  recent.push(now);
  rateBuckets.set(ip, recent);
  return true;
}

function cleanText(value, maxLen) {
  return String(value ?? '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLen);
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatDateFr(isoDate) {
  const cleaned = cleanText(isoDate, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(cleaned)) return 'Non précisée';
  const [year, month, day] = cleaned.split('-');
  return `${day}/${month}/${year}`;
}

export async function POST(req) {
  if (!checkSimpleRateLimit(req)) {
    return NextResponse.json(
      { error: 'Trop de demandes envoyées récemment. Veuillez réessayer plus tard.' },
      { status: 429 }
    );
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Requête invalide.' }, { status: 400 });
  }

  const orgName = cleanText(body?.orgName, 150);
  const contactName = cleanText(body?.contactName, 120);
  const phone = cleanText(body?.phone, 30);
  const email = cleanText(body?.email, 254).toLowerCase();
  const street1 = cleanText(body?.street1, 200);
  const street2 = cleanText(body?.street2, 150);
  const city = cleanText(body?.city, 100);
  const province = cleanText(body?.province || 'Québec', 80);
  const postal = cleanText(body?.postal, 20).toUpperCase();
  const teamSizeNum = Number(body?.teamSize);
  const estimatedOrdersNum = Number(body?.estimatedOrders);

  if (
    !orgName ||
    !contactName ||
    phone.length < 7 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    !street1 ||
    !city ||
    postal.length < 3 ||
    !Number.isFinite(teamSizeNum) ||
    teamSizeNum < 1 ||
    teamSizeNum > 10000 ||
    !Number.isFinite(estimatedOrdersNum) ||
    estimatedOrdersNum < 1 ||
    estimatedOrdersNum > 10000
  ) {
    return NextResponse.json(
      { error: 'Veuillez vérifier que tous les champs obligatoires sont correctement remplis.' },
      { status: 400 }
    );
  }

  const daysArr = Array.isArray(body?.days)
    ? body.days.filter((d) => ALLOWED_DAYS.has(d))
    : [];
  const timesArr = Array.isArray(body?.times)
    ? body.times.filter((t) => ALLOWED_TIMES.has(t))
    : [];
  const paymentOption = ALLOWED_PAYMENT.has(body?.paymentOption)
    ? body.paymentOption || 'Non précisé'
    : 'Non précisé';
  const occasion = ALLOWED_OCCASION.has(body?.occasion)
    ? body.occasion || 'Non précisée'
    : 'Non précisée';
  const preferredDate = formatDateFr(body?.preferredDate);
  const triedBefore = ALLOWED_TRIED.has(body?.triedBefore)
    ? body.triedBefore || 'Non précisé'
    : 'Non précisé';
  const socialCollaboration = ALLOWED_SOCIAL.has(body?.socialCollaboration)
    ? body.socialCollaboration || 'Non précisé'
    : 'Non précisé';

  const teamSize = String(Math.round(teamSizeNum));
  const estimatedOrders = String(Math.round(estimatedOrdersNum));
  const days = daysArr.length > 0 ? daysArr.join(', ') : 'Non précisé';
  const times = timesArr.length > 0 ? timesArr.join(', ') : 'Non précisé';
  const dietary = cleanText(body?.dietary, 500) || 'Aucune mentionnée';
  const notes = cleanText(body?.notes, 1500) || 'Aucune note supplémentaire';

  const fullAddress = `${street1}${street2 ? `, ${street2}` : ''}, ${city}, ${province} ${postal}`;

  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) {
    console.warn('BREVO_API_KEY non configurée pour /api/tournee-namasthe');
    return NextResponse.json(
      { error: 'Service courriel indisponible temporairement.' },
      { status: 503 }
    );
  }

  const rows = [
    ['Entreprise / Organisme', orgName],
    ['Nom du contact', contactName],
    ['Téléphone', phone],
    ['Courriel', email],
    ['Adresse complète', fullAddress],
    ['Nombre total de membres', `${teamSize} personnes`],
    ['Commandes de breuvages estimées', `${estimatedOrders} personnes`],
    ['Mode de paiement envisagé', paymentOption],
    ['Occasion', occasion],
    ['Date précise en tête', preferredDate],
    ['Journées préférées', days],
    ['Plages horaires', times],
    ['Ont déjà essayé le NamasThé', triedBefore],
    ['Partage / réseaux sociaux', socialCollaboration],
    ['Restrictions / allergies', dietary],
    ['Notes supplémentaires', notes],
  ];

  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 640px; margin: 0 auto; padding: 24px; border: 1px solid #F0E4DC; border-radius: 14px; background: #FFFFFF;">
      <div style="text-align: center; padding-bottom: 18px; border-bottom: 2px solid #FDF6F0;">
        <p style="margin: 0; font-size: 12px; letter-spacing: 1px; text-transform: uppercase; color: #2D5A3D; font-weight: bold;">Café NamasThé · Sherbrooke</p>
        <h2 style="margin: 8px 0 0 0; color: #B8003E;">🍵 Nouvelle demande de Tournée NamasThé</h2>
      </div>

      <p style="color: #5A4A42; font-size: 14px; margin: 18px 0;">
        Une équipe locale souhaite organiser une Tournée NamasThé. Vous pouvez répondre directement à ce courriel pour joindre <strong>${escapeHtml(contactName)}</strong>.
      </p>

      <table style="width: 100%; border-collapse: collapse; margin-top: 12px;">
        ${rows
          .map(
            ([label, val]) => `
            <tr>
              <td style="padding: 10px 12px; border-bottom: 1px solid #F3EAE4; color: #5A4A42; font-weight: bold; width: 42%; vertical-align: top; font-size: 13px;">
                ${escapeHtml(label)}
              </td>
              <td style="padding: 10px 12px; border-bottom: 1px solid #F3EAE4; color: #2C1810; font-size: 14px; white-space: pre-wrap;">
                ${escapeHtml(val)}
              </td>
            </tr>
          `
          )
          .join('')}
      </table>

      <p style="font-size: 12px; color: #8A7A72; text-align: center; margin-top: 24px;">
        Demande envoyée depuis cafenamasthesherbrooke.ca/tournee-namasthe
      </p>
    </div>
  `;

  try {
    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        'api-key': apiKey,
      },
      body: JSON.stringify({
        sender: { name: 'Café NamasThé', email: 'namasthesherbrooke@gmail.com' },
        to: [{ email: 'namasthesherbrooke@gmail.com', name: 'Café NamasThé' }],
        replyTo: { email, name: contactName },
        subject: `🍵 Demande de Tournée NamasThé — ${orgName} (~${estimatedOrders} breuvages)`,
        htmlContent,
      }),
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: "Impossible d'envoyer votre demande pour le moment. Veuillez réessayer." },
        { status: 502 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Erreur envoi demande tournée:', error);
    return NextResponse.json(
      { error: "Erreur serveur lors de l'envoi de votre demande." },
      { status: 500 }
    );
  }
}
