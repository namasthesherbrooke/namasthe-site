import { NextResponse, after } from 'next/server.js';
import { createClient } from '@supabase/supabase-js';

const TPS_RATE = 0.05;
const TVQ_RATE = 0.09975;

const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT = 10;
const rateBuckets = new Map();

function checkSimpleRateLimit(req) {
  const fwd = req.headers.get('x-forwarded-for') || '';
  const ip = fwd.split(',')[0].trim() || req.headers.get('x-real-ip') || 'unknown';
  const now = Date.now();
  const recent = (rateBuckets.get(ip) || []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (recent.length >= RATE_LIMIT) return false;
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

function isBoutiqueItem(item) {
  if (item?.source === 'boutique') return true;
  if (item?.source === 'commande') return false;
  const n = String(item?.name || '').toLowerCase();
  return (
    n.includes('sachets de thé') ||
    n.includes('sachet de jus') ||
    n.includes('bulle de thé') ||
    n.includes('ensemble thé')
  );
}

function computeTotals(items) {
  const subtotal = items.reduce(
    (sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 1),
    0
  );
  const tps = subtotal * TPS_RATE;
  const tvq = subtotal * TVQ_RATE;
  const grandTotal = subtotal + tps + tvq;
  return { subtotal, tps, tvq, grandTotal };
}

export async function POST(req) {
  if (!checkSimpleRateLimit(req)) {
    return NextResponse.json(
      { success: false, error: 'Trop de commandes envoyées récemment. Veuillez réessayer.' },
      { status: 429 }
    );
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ success: false, error: 'Requête invalide.' }, { status: 400 });
  }

  const rawItems = Array.isArray(body?.items) ? body.items : [];
  if (rawItems.length === 0 || rawItems.length > 50) {
    return NextResponse.json({ success: false, error: 'Votre panier est vide.' }, { status: 400 });
  }

  const customerName = cleanText(body?.customerName, 120);
  const customerPhone = cleanText(body?.customerPhone, 30);
  const customerEmail = cleanText(body?.customerEmail, 254).toLowerCase();
  const userId = cleanText(body?.userId, 64) || null;

  const hasValidPhone = customerPhone.replace(/\D/g, '').length >= 7;
  const hasValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail);

  if (!customerName || (!hasValidPhone && !hasValidEmail)) {
    return NextResponse.json(
      {
        success: false,
        error:
          'Veuillez indiquer votre nom ainsi que votre numéro de téléphone et/ou votre adresse courriel.',
      },
      { status: 400 }
    );
  }

  const items = rawItems.map((item) => ({
    id: cleanText(item?.id, 120),
    name: cleanText(item?.name, 300),
    price: Math.max(0, Number(item?.price) || 0),
    quantity: Math.min(99, Math.max(1, Math.round(Number(item?.quantity) || 1))),
    source: isBoutiqueItem(item) ? 'boutique' : 'commande',
  }));

  const boutiqueItems = items.filter((i) => i.source === 'boutique');
  const commandeItems = items.filter((i) => i.source === 'commande');
  const hasBoutique = boutiqueItems.length > 0;
  const hasCommande = commandeItems.length > 0;

  const allTotals = computeTotals(items);
  const boutiqueTotals = computeTotals(boutiqueItems);
  const commandeTotals = computeTotals(commandeItems);

  const pickupType = cleanText(body?.pickupType, 80) || 'Dès que possible';
  const selectedDate = cleanText(body?.selectedDate, 20);
  const selectedTime = cleanText(body?.selectedTime, 20);
  const pickupLabel =
    hasCommande && pickupType === 'custom' && selectedDate && selectedTime
      ? `${selectedDate} à ${selectedTime}`
      : hasCommande
      ? 'Dès que possible'
      : 'Précommande Boutique (~2 semaines)';

  const prefix = hasBoutique && !hasCommande ? 'BOU' : 'NAM';
  const orderNumber = `${prefix}-${Math.floor(10000 + Math.random() * 90000)}`;

  // 1. Envoi du courriel de notification via Brevo
  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) {
    console.warn('BREVO_API_KEY non configurée pour /api/checkout');
    return NextResponse.json(
      { success: false, error: 'Service courriel indisponible temporairement.' },
      { status: 503 }
    );
  }

  const renderItemsTable = (sectionTitle, list, totals) => `
    <div style="margin: 18px 0; padding: 16px; background: #FDF6F0; border-radius: 10px; border: 1px solid #F0E4DC;">
      <h3 style="margin: 0 0 12px; color: #2C1810; font-size: 15px;">${escapeHtml(sectionTitle)}</h3>
      <table style="width: 100%; border-collapse: collapse;">
        ${list
          .map(
            (item) => `
            <tr>
              <td style="padding: 8px 0; border-bottom: 1px solid #EFE5DD; color: #2C1810; font-size: 14px;">
                <strong>${item.quantity}x</strong> ${escapeHtml(item.name)}
              </td>
              <td style="padding: 8px 0; border-bottom: 1px solid #EFE5DD; color: #5A4A42; text-align: right; white-space: nowrap; font-size: 14px;">
                ${(item.price * item.quantity).toFixed(2)} $
              </td>
            </tr>
          `
          )
          .join('')}
        <tr>
          <td style="padding: 8px 0 2px; color: #5A4A42; font-size: 13px;">Sous-total :</td>
          <td style="padding: 8px 0 2px; color: #5A4A42; text-align: right; font-size: 13px;">${totals.subtotal.toFixed(2)} $</td>
        </tr>
        <tr>
          <td style="padding: 2px 0; color: #5A4A42; font-size: 13px;">TPS (5%) :</td>
          <td style="padding: 2px 0; color: #5A4A42; text-align: right; font-size: 13px;">${totals.tps.toFixed(2)} $</td>
        </tr>
        <tr>
          <td style="padding: 2px 0; color: #5A4A42; font-size: 13px;">TVQ (9.975%) :</td>
          <td style="padding: 2px 0; color: #5A4A42; text-align: right; font-size: 13px;">${totals.tvq.toFixed(2)} $</td>
        </tr>
        <tr>
          <td style="padding: 8px 0 0; font-weight: bold; color: #2C1810; font-size: 15px;">Total taxes incluses :</td>
          <td style="padding: 8px 0 0; font-weight: bold; color: #2D5A3D; text-align: right; font-size: 15px;">${totals.grandTotal.toFixed(2)} $</td>
        </tr>
      </table>
    </div>
  `;

  const subject =
    hasBoutique && hasCommande
      ? `☕📦 Commande Sur Place + Précommande Boutique ${orderNumber} — ${customerName} (${allTotals.grandTotal.toFixed(2)} $)`
      : hasBoutique
      ? `📦 Précommande Boutique ${orderNumber} — ${customerName} (${boutiqueTotals.grandTotal.toFixed(2)} $)`
      : `☕ Commande Sur Place ${orderNumber} — ${customerName} (${commandeTotals.grandTotal.toFixed(2)} $)`;

  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 640px; margin: 0 auto; padding: 24px; border: 1px solid #F0E4DC; border-radius: 14px; background: #FFFFFF;">
      <div style="text-align: center; padding-bottom: 16px; border-bottom: 2px solid #FDF6F0;">
        <p style="margin: 0; font-size: 12px; letter-spacing: 1px; text-transform: uppercase; color: #2D5A3D; font-weight: bold;">Café NamasThé · Sherbrooke</p>
        <h2 style="margin: 8px 0 4px; color: #B8003E;">${escapeHtml(subject)}</h2>
        <p style="margin: 0; font-size: 13px; color: #5A4A42;">Référence : <strong>${escapeHtml(orderNumber)}</strong></p>
      </div>

      <div style="margin: 18px 0; padding: 14px 16px; background: #F8FAFC; border-radius: 10px; border: 1px solid #E2E8F0;">
        <h3 style="margin: 0 0 8px; color: #1E293B; font-size: 14px;">👤 Coordonnées du client</h3>
        <p style="margin: 4px 0; font-size: 14px; color: #2C1810;"><strong>Nom :</strong> ${escapeHtml(customerName)}</p>
        <p style="margin: 4px 0; font-size: 14px; color: #2C1810;"><strong>Téléphone :</strong> ${
          hasValidPhone ? escapeHtml(customerPhone) : 'Non fourni'
        }</p>
        <p style="margin: 4px 0; font-size: 14px; color: #2C1810;"><strong>Courriel :</strong> ${
          hasValidEmail ? escapeHtml(customerEmail) : 'Non fourni'
        }</p>
      </div>

      ${
        hasCommande
          ? `
        <div style="margin: 14px 0; padding: 12px 16px; background: #E8F5E9; border-left: 4px solid #2D5A3D; border-radius: 6px;">
          <strong style="color: #1B5E20;">🏪 Paiement sur place</strong><br />
          <span style="font-size: 13px; color: #1B5E20;">Heure de préparation souhaitée : <strong>${escapeHtml(pickupLabel)}</strong></span>
        </div>
        ${renderItemsTable('☕ Articles à préparer (Paiement sur place)', commandeItems, commandeTotals)}
      `
          : ''
      }

      ${
        hasBoutique
          ? `
        <div style="margin: 14px 0; padding: 12px 16px; background: #FFF0F5; border-left: 4px solid #B8003E; border-radius: 6px;">
          <strong style="color: #B8003E;">📦 Précommande Boutique — Virement Interac</strong><br />
          <span style="font-size: 13px; color: #2C1810;">
            Virement demandé à <strong>namasthesherbrooke@hotmail.com</strong> (${boutiqueTotals.grandTotal.toFixed(2)} $).<br />
            Délai indiqué au client : <strong>réception dans les 2 semaines suivantes</strong>.
          </span>
        </div>
        ${renderItemsTable('📦 Articles Boutique en précommande', boutiqueItems, boutiqueTotals)}
      `
          : ''
      }

      <p style="font-size: 12px; color: #8A7A72; text-align: center; margin-top: 20px;">
        Envoyé automatiquement depuis cafenamasthesherbrooke.ca
      </p>
    </div>
  `;

  try {
    const brevoPayload = {
      sender: { name: 'Café NamasThé', email: 'namasthesherbrooke@gmail.com' },
      to: [{ email: 'namasthesherbrooke@gmail.com', name: 'Café NamasThé' }],
      subject,
      htmlContent,
    };
    if (hasValidEmail) {
      brevoPayload.replyTo = { email: customerEmail, name: customerName };
    }

    const brevoRes = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        'api-key': apiKey,
      },
      body: JSON.stringify(brevoPayload),
    });

    if (!brevoRes.ok) {
      console.error('Erreur Brevo checkout:', brevoRes.status);
      return NextResponse.json(
        { success: false, error: "Impossible d'envoyer votre commande pour le moment." },
        { status: 502 }
      );
    }
  } catch (err) {
    console.error('Exception Brevo checkout:', err);
    return NextResponse.json(
      { success: false, error: "Erreur réseau lors de l'envoi de votre commande." },
      { status: 500 }
    );
  }

  // 2. Pour les commandes café (sur place), enregistrer aussi dans Supabase orders (non bloquant)
  let supabaseAdmin = null;
  if (
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.SUPABASE_SERVICE_ROLE_KEY
  ) {
    supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY
    );
  }

  if (hasCommande && supabaseAdmin) {
    try {
      const contactSuffix = [
        hasValidPhone ? customerPhone : null,
        pickupLabel ? `Pour: ${pickupLabel}` : null,
      ]
        .filter(Boolean)
        .join(' | ');

      const { data: orderData, error: orderError } = await supabaseAdmin
        .from('orders')
        .insert({
          customer_name: `${customerName} (${contactSuffix} - Sur place)`,
          customer_email: hasValidEmail ? customerEmail : null,
          user_id: userId,
          order_number: orderNumber,
          total_amount: Number(commandeTotals.grandTotal.toFixed(2)),
          status: 'pending',
          clover_payment_id: 'PAIEMENT_SUR_PLACE',
        })
        .select()
        .single();

      if (!orderError && orderData) {
        const orderItems = commandeItems.map((item) => ({
          order_id: orderData.id,
          custom_instructions: `${item.name} - ${item.price.toFixed(2)}$`,
          quantity: item.quantity,
          item_total_price: Number((item.price * item.quantity).toFixed(2)),
        }));
        await supabaseAdmin.from('order_items').insert(orderItems);
      }
    } catch (dbErr) {
      console.error('Insertion non bloquante Supabase commande sur place:', dbErr);
    }
  }

  // 3. Alertes temps réel : Ntfy (téléphone/tablette) + Push Expo (App Barista)
  try {
    const alertPromises = [];

    // 3a. Notification Push Expo vers l'application Barista
    if (supabaseAdmin) {
      alertPromises.push(
        (async () => {
          const { data: usersData, error: usersErr } = await supabaseAdmin.auth.admin.listUsers();
          if (usersErr || !usersData?.users) return;
          const baristaUser = usersData.users.find(
            (u) => u.email === 'namasthesherbrooke@gmail.com'
          );
          const pushToken = baristaUser?.user_metadata?.push_token;
          if (!pushToken) return;

          const pushTitle =
            hasCommande && hasBoutique
              ? '☕📦 Nouvelle Commande + Précommande !'
              : hasBoutique
              ? '📦 Nouvelle Précommande Boutique !'
              : '☕ Nouvelle Commande (Sur place) !';

          const pushBody = hasCommande
            ? `${orderNumber} · ${customerName} (${allTotals.grandTotal.toFixed(2)} $) — ${pickupLabel}`
            : `${orderNumber} · ${customerName} (${boutiqueTotals.grandTotal.toFixed(2)} $) — Virement Interac attendu`;

          await fetch('https://exp.host/--/api/v2/push/send', {
            method: 'POST',
            headers: {
              Accept: 'application/json',
              'Accept-encoding': 'gzip, deflate',
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              to: pushToken,
              sound: 'default',
              title: pushTitle,
              body: pushBody,
              data: { orderNumber, hasCommande, hasBoutique },
            }),
          });
        })().catch((e) => console.error('[PUSH ERROR]', e))
      );
    }

    const sendRapidNtfyBurst = async (title, firstMessage, repeatPrefix, tags) => {
      // 1er ding immédiat avant la réponse client
      await fetch('https://ntfy.sh/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: 'namasthe_barista_commandes',
          title,
          message: firstMessage,
          priority: 5,
          tags,
        }),
      }).catch((e) => console.error('[NTFY BURST 1 ERROR]', e));

      // 4 dings suivants très rapprochés (toutes les 1,5 s) en arrière-plan via after()
      after(async () => {
        for (let i = 1; i < 5; i++) {
          await new Promise((resolve) => setTimeout(resolve, 1500));
          await fetch('https://ntfy.sh/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              topic: 'namasthe_barista_commandes',
              title,
              message: `${repeatPrefix} — Rappel ${i + 1}/5 !`,
              priority: 5,
              tags,
            }),
          }).catch((e) => console.error(`[NTFY BURST ${i + 1} ERROR]`, e));
        }
      });
    };

    // 3b. Alerte Ntfy 5 dings très rapprochés (toutes les 1,5 s) pour commande café (sur place)
    if (hasCommande) {
      const isPlanned = pickupType === 'custom' && selectedDate && selectedTime;
      const baseTitle = isPlanned
        ? 'COMMANDE PLANIFIÉE (SUR PLACE) 📅'
        : 'NOUVELLE COMMANDE (SUR PLACE) ☕';
      const firstMsg = isPlanned
        ? `Commande ${orderNumber} de ${customerName} (${commandeTotals.grandTotal.toFixed(2)} $) pour ${pickupLabel} — Paiement sur place !`
        : `Commande ${orderNumber} de ${customerName} (${commandeTotals.grandTotal.toFixed(2)} $) — Paiement sur place !`;

      alertPromises.push(
        sendRapidNtfyBurst(
          baseTitle,
          firstMsg,
          `Commande ${orderNumber} (${customerName})`,
          isPlanned ? ['calendar', 'bell'] : ['coffee', 'bell']
        )
      );
    }

    // 3c. Alerte Ntfy 5 dings très rapprochés (toutes les 1,5 s) pour précommande Boutique
    if (hasBoutique) {
      alertPromises.push(
        sendRapidNtfyBurst(
          'PRÉCOMMANDE BOUTIQUE 📦',
          `Précommande ${orderNumber} de ${customerName} (${boutiqueTotals.grandTotal.toFixed(2)} $) — Virement Interac attendu sur namasthesherbrooke@hotmail.com.`,
          `Précommande Boutique ${orderNumber} (${customerName})`,
          ['package', 'bell']
        )
      );
    }

    await Promise.allSettled(alertPromises);
  } catch (alertErr) {
    console.error('Erreur non bloquante alertes:', alertErr);
  }

  return NextResponse.json({
    success: true,
    orderNumber,
    pickupLabel,
    grandTotal: Number(allTotals.grandTotal.toFixed(2)),
    boutiqueGrandTotal: Number(boutiqueTotals.grandTotal.toFixed(2)),
    commandeGrandTotal: Number(commandeTotals.grandTotal.toFixed(2)),
  });
}
