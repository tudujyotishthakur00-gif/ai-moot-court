import { MootCard } from '@components/moots/MootCard';

// Mock data for moot court cases. In a real app, this would come from a database or API.
const moots = [
  {
    id: 'street-vendors-act',
    title: 'Street Vendors Act Challenge',
    description:
      'Examining the constitutional validity of the Street Vendors Act, 2014, focusing on the right to livelihood under Article 21.',
    articles: ['Article 14', 'Article 19(1)(g)', 'Article 21'],
    difficulty: 'Intermediate',
  },
  {
    id: 'data-privacy-bill',
    title: 'Data Privacy & State Surveillance',
    description:
      'A challenge to a new data protection bill that grants the state broad surveillance powers, testing the boundaries of the right to privacy.',
    articles: ['Article 14', 'Article 19', 'Article 21'],
    difficulty: 'Advanced',
  },
  {
    id: 'sedition-law-validity',
    title: 'Sedition Law Under Article 19',
    description:
      'Analyzing the constitutionality of Section 124A of the Indian Penal Code (Sedition) in light of contemporary free speech interpretations.',
    articles: ['Article 19(1)(a)', 'Article 19(2)'],
    difficulty: 'Advanced',
  },
];

export default function MootsPage() {
  return (
    <div className="space-y-12">
      <header className="space-y-2">
        <h1 className="text-4xl font-bold text-white">Select a Moot</h1>
        <p className="text-lg text-[#8a86a0]">
          Choose a case to begin your oral arguments. Each case tests different aspects of constitutional law.
        </p>
      </header>
      <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
        {moots.map((moot) => (
          <MootCard key={moot.id} {...moot} />
        ))}
      </div>
    </div>
  );
}