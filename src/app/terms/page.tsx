import { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Conditions d\'utilisation | ComManage',
  description: 'Conditions générales d\'utilisation de la plateforme ComManage',
};

const sections = [
  {
    id: 'acceptance',
    title: 'Acceptation des conditions',
    content: 'En accédant à ComManage, vous acceptez ces conditions. Si vous n\'êtes pas d\'accord, n\'utilisez pas le service.',
  },
  {
    id: 'service',
    title: 'Description du service',
    content: 'ComManage est une plateforme SaaS pour gérer Pages Facebook et comptes Instagram : planification, publication, analytics, IA, CRM prospects, automatisations.',
  },
  {
    id: 'accounts',
    title: 'Comptes utilisateur',
    content: 'Vous êtes responsable de la confidentialité de vos identifiants. Un compte par personne. Comptes inactifs 12+ mois peuvent être supprimés.',
  },
  {
    id: 'subscriptions',
    title: 'Abonnements & Facturation',
    content: 'Plans mensuels/annuels. Renouvellement auto sauf résiliation. Remboursements selon politique en vigueur. Prix modifiables avec préavis 30 jours.',
  },
  {
    id: 'usage',
    title: 'Utilisation autorisée',
    content: 'Usage légal uniquement. Interdit : spam, contenu illégal, contournement des limites techniques, revente non autorisée.',
  },
  {
    id: 'ip',
    title: 'Propriété intellectuelle',
    content: 'ComManage conserve tous droits sur la plateforme. Vous conservez vos contenus. Licence limitée pour fournir le service.',
  },
  {
    id: 'termination',
    title: 'Résiliation',
    content: 'Résiliation possible à tout moment. Accès maintenu jusqu\'à fin de période payée. Données purgées sous 30 jours post-résiliation.',
  },
  {
    id: 'liability',
    title: 'Limitation de responsabilité',
    content: 'Service fourni "tel quel". Pas de garantie de disponibilité 100%. Responsabilité limitée au montant payé 12 derniers mois.',
  },
  {
    id: 'changes',
    title: 'Modifications',
    content: 'Conditions modifiables avec préavis 30 jours. Usage continu = acceptation. Version datée archivée.',
  },
  {
    id: 'law',
    title: 'Droit applicable',
    content: 'Droit français. Tribunaux de Paris compétents. Version française fait foi.',
  },
];

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-background">
      <section className="max-w-3xl mx-auto px-6 py-20">
        <header className="mb-12 text-center">
          <h1 className="text-4xl font-bold text-foreground mb-4">Conditions d'utilisation</h1>
          <p className="text-muted-foreground">Dernière mise à jour : 30 novembre 2026</p>
        </header>

        <nav className="mb-8 p-4 bg-card rounded-lg border sticky top-6">
          <ul className="flex flex-wrap gap-4 justify-center text-sm">
            {sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="text-muted-foreground hover:text-primary transition-colors">
                  {s.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <dl className="space-y-8">
          {sections.map((s) => (
            <div key={s.id} id={s.id} className="bg-card rounded-lg border p-6">
              <dt className="text-xl font-semibold mb-2">{s.title}</dt>
              <dd className="text-muted-foreground leading-relaxed">{s.content}</dd>
            </div>
          ))}
        </dl>

        <footer className="mt-12 text-center text-sm text-muted-foreground">
          <p>Questions ? <Link href="/contact" className="text-primary hover:underline">Contactez-nous</Link></p>
          <p className="mt-2"><Link href="/" className="hover:underline">← Retour à l'accueil</Link></p>
        </footer>
      </section>
    </main>
  );
}