function StubPage({ title, body }: { title: string; body: string }) {
  return (
    <div className="px-7 py-10">
      <h1 className="text-2xl font-semibold">{title}</h1>
      <p className="mt-2 max-w-xl text-text-muted">{body}</p>
    </div>
  );
}

export default function ChallengesPage() {
  return (
    <StubPage
      title="Challenges"
      body="Track Katipunero spin challenges, weekend reloads, and daily missions. Full challenge hub coming soon — the lounge home already shows active promos."
    />
  );
}
