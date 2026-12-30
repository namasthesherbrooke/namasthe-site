import Link from 'next/link';

export const metadata = {
  title: 'Admin - Café Namasthé',
  description: 'Portail de gestion du Café Namasthé',
};

export default function AdminDashboard() {
  return (
    <div>
      <h1 style={{ fontFamily: 'var(--font-heading)', color: '#1E293B', fontSize: '2.5rem', marginBottom: '10px' }}>
        Tableau de bord
      </h1>
      <p style={{ color: '#64748B', fontSize: '1.1rem', marginBottom: '40px' }}>
        Bienvenue dans le centre de commande de Namasthé.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
        <div style={{ background: 'white', padding: '30px', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', border: '1px solid #E2E8F0' }}>
          <h3 style={{ fontSize: '1.2rem', color: '#334155', marginBottom: '10px' }}>⭐️ Club, Menu &amp; Fêtes</h3>
          <p style={{ color: '#64748B', marginBottom: '20px' }}>Gérez les points de fidélité, les produits du menu et les cadeaux d&apos;anniversaire.</p>
          <Link href="/admin/dashboard" style={{ display: 'inline-block', background: '#B8003E', color: 'white', padding: '8px 16px', borderRadius: '6px', textDecoration: 'none', fontWeight: 'bold' }}>
            Ouvrir la gestion →
          </Link>
        </div>

        <div style={{ background: 'white', padding: '30px', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', border: '1px solid #E2E8F0' }}>
          <h3 style={{ fontSize: '1.2rem', color: '#334155', marginBottom: '10px' }}>🧾 Historique des ventes</h3>
          <p style={{ color: '#64748B', marginBottom: '20px' }}>Consultez et suivez toutes les commandes en ligne en temps réel.</p>
          <Link href="/admin/historique-ventes" style={{ display: 'inline-block', background: '#F59E0B', color: 'white', padding: '8px 16px', borderRadius: '6px', textDecoration: 'none', fontWeight: 'bold' }}>
            Voir les ventes →
          </Link>
        </div>

        <div style={{ background: 'white', padding: '30px', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', border: '1px solid #E2E8F0' }}>
          <h3 style={{ fontSize: '1.2rem', color: '#334155', marginBottom: '10px' }}>📈 Statistiques</h3>
          <p style={{ color: '#64748B', marginBottom: '20px' }}>Suivez les inscriptions, les visites et les récompenses du Club Namasthé.</p>
          <Link href="/admin/statistiques" style={{ display: 'inline-block', background: '#38BDF8', color: 'white', padding: '8px 16px', borderRadius: '6px', textDecoration: 'none', fontWeight: 'bold' }}>
            Voir les statistiques →
          </Link>
        </div>
      </div>
    </div>
  );
}
