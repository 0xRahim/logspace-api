'use client';

export default function TopicsPage() {
  const topics = ['Technology', 'Design', 'Programming', 'AI', 'WebDev', 'NextJS', 'Tailwind', 'SQLite'];

  return (
    <div className="max-w-4xl mx-auto py-8">
      <h1 className="text-3xl font-bold mb-8 text-center">Browse by Topics</h1>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {topics.map(topic => (
          <div key={topic} className="p-6 bg-card border border-border rounded-xl text-center hover:border-primary transition-colors cursor-pointer group">
            <h3 className="font-bold group-hover:text-primary">#{topic}</h3>
            <p className="text-xs text-muted-foreground mt-2">12 posts</p>
          </div>
        ))}
      </div>
    </div>
  );
}
