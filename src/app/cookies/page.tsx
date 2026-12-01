import { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Gestion des cookies | ComManage',
  description: 'Politique de cookies et préférences de consentement',
};

const cookies = [
  { name: 'Nécessaires', required: true, items: [
    { name: 'sb-access-token', purpose: 'Session Supabase (auth)', duration: 'Session' },
    { name: 'sb-refresh-token', purpose: 'Renouvellement session', duration: '30 jours' },
  ]},
  { name: 'Fonctionnels', required: false, items: [
    { name: 'theme', purpose: 'Préférence thème clair/sombre', duration: '1 an' },
    { name: 'demo-mode', purpose: 'Mode découverte activé', duration: 'Session' },
  ]},
  { name: 'Analytics', required: false, items: [
    { name: '_ga', purpose: 'Google Analytics (anonymisé)', duration: '2 ans' },
    { name: '_ga_*', purpose: 'GA4 session tracking', duration: '2 ans' },
  ]},
  { name: 'Marketing', required: false, items: [
    { name: '_fbp', purpose: 'Meta Pixel (conversions)', duration: '3 mois' },
    { name: '_gcl_au', purpose: 'Google Ads conversion', duration: '3 mois' },
  ]},
];

export default function CookiesPage() {
  return (
    <main className="min-h-screen bg-background">
      <section className="max-w-3xl mx-auto px-6 py-20">
        <header className="mb-12 text-center">
          <h1 className="text-4xl font-bold text-foreground mb-4">Gestion des cookies</h1>
          <p className="text-muted-foreground">Dernière mise à jour : 30 novembre 2026</p>
        </header>

        <div className="bg-card rounded-lg border p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">Qu'est-ce qu'un cookie ?</h2>
          <p className="text-muted-foreground leading-relaxed">
            Les cookies sont de petits fichiers texte stockés sur votre appareil. Ils permettent au site de fonctionner correctement,
            d\'analyser l\'audience et de personnaliser votre expérience. Certains sont indispensables, d'autres nécessitent votre consentement.
          </p>
        </div>

        <div className="space-y-6">
          {cookies.map((cat) => (
            <div key={cat.name} className="bg-card rounded-lg border p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">{cat.name}</h3>
                <span className={`text-xs px-2 py-1 rounded ${cat.required ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-700'}`}>
                  {cat.required ? 'Requis' : 'Optionnel'}
                </span>
              </div>
              <dl className="space-y-3 text-sm">
                {cat.items.map((c) => (
                  <div key={c.name} className="flex flex-col sm:flex-row gap-2 text-muted-foreground">
                    <dt className="font-medium min-w-[150px]">{c.name}</dt>
                    <dd className="flex-1">{c.purpose}</dd>
                    <dd className="text-right whitespace-nowrap">{c.duration}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>

        <div className="mt-8 bg-card rounded-lg border p-6">
          <h3 className="text-lg font-semibold mb-4">Gérer vos préférences</h3>
          <p className="text-muted-foreground mb-4">
            Vous pouvez modifier votre consentement à tout moment via le bouton ci-dessous ou les paramètres de votre navigateur.
          </p>
          <button className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity">
            Ouvrir les préférences cookies
          </button>
        </div>

        <footer className="mt-12 text-center text-sm text-muted-foreground">
          <p><Link href="/privacy" className="text-primary hover:underline">Politique de confidentialité</Link> ·
          <Link href="/" className="hover:underline ml-2">← Retour à l'accueil</Link></p>
        </footer>
      </section>
    </main>
  );
}