import { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Changelog | ComManage',
  description: 'Historique des versions et nouveautés de ComManage',
};

const versions = [
  {
    version: 'v2.1.0',
    date: 'Novembre 2026',
    type: 'major',
    changes: [
      'Calendrier unifié avec glisser-déposer natif',
      'Support Reels & Carrousels Instagram',
      'IA : génération de légendes optimisées',
      'Webhooks temps réel pour commentaires',
      'Export PDF rapports mensuels',
    ],
  },
  {
    version: 'v2.0.0',
    date: 'Septembre 2026',
    type: 'major',
    changes: [
      'Refonte complète UI (Tailwind + Radix)',
      'Mode découverte sans config Meta',
      'CRM prospects intégré (groupes, commentaires)',
      'Automatisations : règles conditionnelles',
      'Protection avancée de vos accès et identifiants',
    ],
  },
  {
    version: 'v1.5.3',
    date: 'Juin 2026',
    type: 'patch',
    changes: [
      'Correction publiaction story Instagram',
      'Amélioration gestion rate limits Meta',
      'Fix timezone calendrier',
    ],
  },
  {
    version: 'v1.5.0',
    date: 'Mars 2026',
    type: 'minor',
    changes: [
      'Analytics cross-plateformes',
      'Top publications par engagement',
      'Rapports automatisés hebdo/mensuel',
    ],
  },
  {
    version: 'v1.0.0',
    date: 'Janvier 2026',
    type: 'major',
    changes: [
      'Lancement public ComManage',
      'Gestion Pages Facebook',
      'Comptes Instagram Business/Creator',
      'Planification publications',
      'Dashboard temps réel',
    ],
  },
];

export default function ChangelogPage() {
  return (
    <main className="min-h-screen bg-background">
      <section className="max-w-3xl mx-auto px-6 py-20">
        <header className="mb-12 text-center">
          <h1 className="text-4xl font-bold text-foreground mb-4">Changelog</h1>
          <p className="text-muted-foreground">Toutes les nouveautés, améliorations et corrections</p>
        </header>

        <div className="space-y-8">
          {versions.map((v) => (
            <article key={v.version} className="bg-card rounded-lg border p-6">
              <div className="flex items-baseline gap-4 mb-4">
                <span className="text-2xl font-bold">{v.version}</span>
                <span className="text-muted-foreground">{v.date}</span>
                <span className={`ml-auto text-xs px-2 py-1 rounded ${
                  v.type === 'major' ? 'bg-purple-100 text-purple-800' :
                  v.type === 'minor' ? 'bg-blue-100 text-blue-800' :
                  'bg-green-100 text-green-800'
                }`}>
                  {v.type === 'major' ? 'Majeur' : v.type === 'minor' ? 'Mineur' : 'Correctif'}
                </span>
              </div>
              <ul className="space-y-2 text-muted-foreground">
                {v.changes.map((c, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="text-primary">→</span>
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        <footer className="mt-12 text-center text-sm text-muted-foreground">
          <p><Link href="/" className="hover:underline">← Retour à l'accueil</Link></p>
        </footer>
      </section>
    </main>
  );
}