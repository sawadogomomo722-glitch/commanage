import { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Rejoindre l\'équipe | ComManage',
  description: 'Postes ouverts chez ComManage. Rejoignez-nous pour construire l\'avenir de la gestion sociale.',
};

const values = [
  { title: 'Produit d\'abord', desc: 'Nous construisons pour les utilisateurs, pas pour les investisseurs. Qualité > vitesse.' },
  { title: 'Transparence radicale', desc: 'Code open-source possible, salaires publics, décisions documentées. Pas de politique.' },
  { title: 'Apprentissage continu', desc: 'Budget formation illimité. Conférences, livres, certifications. On grandit ensemble.' },
  { title: 'Équilibre durable', desc: '4 jours/semaine optionnel. Async-first. Pas de réunions inutiles. Congés illimités (vraiment).' },
];

const openings = [
  {
    title: 'Senior Fullstack Engineer (React/Next.js)',
    type: 'CDI · Télétravail France · 65-85k€',
    desc: 'Architecturer et développer le cœur produit. Expertise Next.js, Supabase, TypeScript requise. Expérience SaaS B2B.',
  },
  {
    title: 'DevOps / Platform Engineer',
    type: 'CDI · Télétravail France · 60-80k€',
    desc: 'CI/CD, infra Vercel/AWS, monitoring, sécurité. Terraform, Kubernetes, GitHub Actions. On-call rotation légère.',
  },
  {
    title: 'Product Designer',
    type: 'CDI · Hybride Paris · 55-75k€',
    desc: 'Design system, UX recherche, prototypage. Figma expert. Sensibilité données & analytics. Portfolio requis.',
  },
  {
    title: 'Developer Advocate / Technical Writer',
    type: 'CDI · Télétravail France · 50-70k€',
    desc: 'Documentation, guides, SDK, communauté. Anglais courant. Expérience dev + communication technique.',
  },
];

const benefits = [
  '🏠 Télétravail total (France/EU)',
  '💰 Parts (BSPCE) pour tous',
  '📚 Budget formation 3k€/an',
  '🖥️ Matériel au choix (MacBook Pro M3, etc.)',
  '🏥 Mutuelle Alan 100% employeur',
  '🏖️ 30j congés + RTT + fermetures août/déc',
  '🍽️ Titres resto Swile 11€/jour',
  '🧠 Santé mentale : 6 séances/an offertes',
];

export default function CareersPage() {
  return (
    <main className="min-h-screen bg-background">
      <section className="max-w-7xl mx-auto px-6 py-20">
        <header className="mb-16 text-center max-w-3xl mx-auto">
          <h1 className="text-4xl font-bold text-foreground mb-4">Rejoindre l'équipe</h1>
          <p className="text-muted-foreground text-lg">
            Nous construisons l\'outil de référence pour les pros des réseaux sociaux. Petite équipe, grand impact.
          </p>
        </header>

        <section className="mb-16">
          <h2 className="text-2xl font-bold mb-8">Nos valeurs</h2>
          <div className="grid md:grid-cols-4 gap-6">
            {values.map((v, i) => (
              <div key={i} className="bg-card rounded-lg border p-6">
                <h3 className="font-semibold mb-2">{v.title}</h3>
                <p className="text-muted-foreground text-sm">{v.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mb-16">
          <h2 className="text-2xl font-bold mb-8">Postes ouverts</h2>
          <div className="space-y-4">
            {openings.map((o, i) => (
              <div key={i} className="bg-card rounded-lg border p-6 hover:shadow-lg transition-shadow">
                <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-4 mb-3">
                  <h3 className="text-xl font-semibold">{o.title}</h3>
                  <span className="text-sm text-muted-foreground whitespace-nowrap">{o.type}</span>
                </div>
                <p className="text-muted-foreground mb-4">{o.desc}</p>
                <Link href={`mailto:jobs@commanage.fr?subject=Candidature%20${encodeURIComponent(o.title)}`} className="text-primary font-medium hover:underline inline-flex items-center gap-1">
                  Postuler <span>→</span>
                </Link>
              </div>
            ))}
          </div>
        </section>

        <section className="mb-16">
          <h2 className="text-2xl font-bold mb-8">Pourquoi nous rejoindre ?</h2>
          <ul className="grid md:grid-cols-2 gap-3 max-w-2xl mx-auto">
            {benefits.map((b, i) => (
              <li key={i} className="flex items-center gap-2 text-muted-foreground">{b}</li>
            ))}
          </ul>
        </section>

        <section className="text-center">
          <h2 className="text-2xl font-bold mb-4">Pas de poste qui correspond ?</h2>
          <p className="text-muted-foreground mb-6 max-w-xl mx-auto">
            On est toujours à la recherche de talents. Envoyez-nous votre profil et ce que vous aimeriez faire.
          </p>
          <Link href="mailto:jobs@commanage.fr?subject=Candidature%20spontanée">
            <button className="px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity text-lg">
              Candidature spontanée
            </button>
          </Link>
        </section>

        <footer className="mt-12 text-center text-sm text-muted-foreground">
          <p><Link href="/" className="hover:underline">← Retour à l'accueil</Link></p>
        </footer>
      </section>
    </main>
  );
}