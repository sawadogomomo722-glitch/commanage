import { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Blog & Conseils | ComManage',
  description: 'Articles, guides et bonnes pratiques pour réussir sur Facebook et Instagram',
};

const articles = [
  {
    slug: 'strategie-contenu-2026',
    title: 'Stratégie de contenu 2026 : ce qui fonctionne sur Meta',
    excerpt: 'Analyse des tendances Reels, carrousels et stories. Fréquence idéale, formats performants, et erreurs à éviter.',
    date: '15 nov. 2026',
    readTime: '8 min',
    category: 'Stratégie',
  },
  {
    slug: 'automatisation-commentaires',
    title: 'Automatiser la modération des commentaires sans perdre l\'humain',
    excerpt: 'Configurer des règles intelligentes pour filtrer le spam, répondre aux FAQ, et qualifier les prospects automatiquement.',
    date: '08 nov. 2026',
    readTime: '6 min',
    category: 'Automatisation',
  },
  {
    slug: 'analytics-cross-platform',
    title: 'Mesurer la performance cross-plateformes : le guide complet',
    excerpt: 'Unifier vos KPIs Facebook & Instagram. Quels indicateurs suivre, comment créer des rapports actionnables.',
    date: '01 nov. 2026',
    readTime: '10 min',
    category: 'Analytics',
  },
  {
    slug: 'rgpd-reseaux-sociaux',
    title: 'RGPD et réseaux sociaux : checklist conformité 2026',
    excerpt: 'Obligations pour les gestionnaires de pages : consentement, données prospects, droit à l\'oubli, registre des traitements.',
    date: '25 oct. 2026',
    readTime: '7 min',
    category: 'Légal',
  },
  {
    slug: 'calendrier-editorial-efficace',
    title: 'Créer un calendrier éditorial qui tient la route',
    excerpt: 'Méthode pas-à-pas : piliers de contenu, réutilisation cross-post, outils de planification, revue mensuelle.',
    date: '18 oct. 2026',
    readTime: '9 min',
    category: 'Organisation',
  },
  {
    slug: 'ia-generation-contenu',
    title: 'IA générative pour les réseaux sociaux : guide pratique',
    excerpt: 'Prompts efficaces, garde-fous marque, révision humaine, mesure ROI. Intégrer l\'IA sans perdre votre voix.',
    date: '10 oct. 2026',
    readTime: '12 min',
    category: 'IA',
  },
];

export default function BlogPage() {
  return (
    <main className="min-h-screen bg-background">
      <section className="max-w-7xl mx-auto px-6 py-20">
        <header className="mb-12 text-center max-w-3xl mx-auto">
          <h1 className="text-4xl font-bold text-foreground mb-4">Blog & Conseils</h1>
          <p className="text-muted-foreground text-lg">
            Guides pratiques, études de cas et bonnes pratiques pour développer votre présence sur Facebook et Instagram.
          </p>
        </header>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {articles.map((a) => (
            <article key={a.slug} className="bg-card rounded-lg border p-6 hover:shadow-lg transition-shadow flex flex-col">
              <div className="flex items-center gap-2 text-xs text-muted-foreground mb-3">
                <span className="px-2 py-1 bg-primary/10 text-primary rounded">{a.category}</span>
                <span>{a.date}</span>
                <span>·</span>
                <span>{a.readTime}</span>
              </div>
              <h2 className="text-xl font-semibold mb-2 line-clamp-2">{a.title}</h2>
              <p className="text-muted-foreground flex-1 mb-4">{a.excerpt}</p>
              <Link href={`/blog/${a.slug}`} className="text-primary font-medium hover:underline flex items-center gap-1">
                Lire l'article <span>→</span>
              </Link>
            </article>
          ))}
        </div>

        <div className="mt-12 text-center">
          <p className="text-muted-foreground mb-4">Vous voulez être notifié des nouveaux articles ?</p>
          <form className="flex flex-col sm:flex-row gap-3 justify-center max-w-md mx-auto">
            <input type="email" placeholder="votre@email.fr" className="flex-1 px-4 py-2 border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary" />
            <button className="px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity">S'abonner</button>
          </form>
        </div>

        <footer className="mt-12 text-center text-sm text-muted-foreground">
          <p><Link href="/" className="hover:underline">← Retour à l'accueil</Link></p>
        </footer>
      </section>
    </main>
  );
}