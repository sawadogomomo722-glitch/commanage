import { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Politique de confidentialité | ComManage',
  description: 'Comment nous collectons, utilisons et protégeons vos données',
};

const sections = [
  {
    id: 'collection',
    title: 'Données collectées',
    content: 'Informations de compte (nom, email), vos accès réseaux sociaux (connexion officielle et sécurisée), analyses d\'usage, et contenus générés par IA que vous créez.',
  },
  {
    id: 'usage',
    title: 'Utilisation des données',
    content: 'Fournir planification, statistiques et fonctionnalités IA ; améliorer nos modèles (anonymisé) ; envoyer mises à jour produit (désinscription possible).',
  },
  {
    id: 'sharing',
    title: 'Partage des données',
    content: 'Nous ne vendons jamais vos données. Partagées uniquement avec : fournisseurs IA pour traitement ; sous-traitants (hébergement, email) ; obligations légales.',
  },
  {
    id: 'storage',
    title: 'Stockage & Sécurité',
    content: 'Protection maximale au repos et en transit. Vos accès stockés avec permissions restreintes. Infrastructure certifiée aux standards de sécurité les plus élevés.',
  },
  {
    id: 'retention',
    title: 'Conservation & Suppression',
    content: 'Comptes actifs : conservés tant qu\'actifs. Comptes supprimés : purgés sous 30 jours. Sauvegardes : 90 jours max. Demande de suppression à tout moment.',
  },
  {
    id: 'rights',
    title: 'Vos droits',
    content: 'Accès, rectification, portabilité, limitation, effacement. Retrait du consentement. Opposition au traitement. Contact : privacy@commanage.fr',
  },
];

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-background">
      <section className="max-w-3xl mx-auto px-6 py-20">
        <header className="mb-12 text-center">
          <h1 className="text-4xl font-bold text-foreground mb-4">Politique de confidentialité</h1>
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
          <p>Questions ? Email <Link href="mailto:privacy@commanage.fr" className="text-primary hover:underline">privacy@commanage.fr</Link></p>
          <p className="mt-2"><Link href="/" className="hover:underline">← Retour à l'accueil</Link></p>
        </footer>
      </section>
    </main>
  );
}