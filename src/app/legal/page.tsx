import { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Mentions légales | ComManage',
  description: 'Informations légales de la société éditrice de ComManage',
};

export default function LegalPage() {
  return (
    <main className="min-h-screen bg-background">
      <section className="max-w-3xl mx-auto px-6 py-20">
        <header className="mb-12 text-center">
          <h1 className="text-4xl font-bold text-foreground mb-4">Mentions légales</h1>
          <p className="text-muted-foreground">Conformément à la loi n°2004-575 du 21 juin 2004 (LCEN)</p>
        </header>

        <dl className="space-y-8">
          {[
            { title: 'Éditeur', content: 'ComManage SAS\nCapital : 10 000 €\nRCS Paris B 123 456 789\nTVA intracommunautaire : FR 12 123456789' },
            { title: 'Siège social', content: '10 Rue de la Paix, 75002 Paris, France' },
            { title: 'Directeur de la publication', content: 'Jean Dupont, Président' },
            { title: 'Contact', content: 'Email : legal@commanage.fr\nTéléphone : +33 1 23 45 67 89' },
            { title: 'Hébergeur', content: 'Vercel Inc.\n340 S Lemon Ave #4133, Walnut, CA 91789, USA' },
            { title: 'Délégué à la protection des données', content: 'Email : dpo@commanage.fr' },
            { title: 'Propriété intellectuelle', content: 'Tous droits réservés. Marque ComManage déposée à l\'INPI.' },
            { title: 'Loi applicable', content: 'Droit français. Juridiction : Tribunal de commerce de Paris.' },
          ].map((item, i) => (
            <div key={i} className="bg-card rounded-lg border p-6">
              <dt className="text-xl font-semibold mb-2">{item.title}</dt>
              <dd className="text-muted-foreground whitespace-pre-line leading-relaxed">{item.content}</dd>
            </div>
          ))}
        </dl>

        <footer className="mt-12 text-center text-sm text-muted-foreground">
          <p><Link href="/" className="hover:underline">← Retour à l'accueil</Link></p>
        </footer>
      </section>
    </main>
  );
}