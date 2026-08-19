function StubPage({ title, body }: { title: string; body: string }) {
  return (
    <div className="px-7 py-10">
      <h1 className="text-2xl font-semibold">{title}</h1>
      <p className="mt-2 max-w-xl text-text-muted">{body}</p>
    </div>
  );
}

export default function VipPage() {
  return (
    <StubPage
      title="VIP"
      body="Your VIP Silver tier earns 3.5% rakeback on eligible play. Tier progression and exclusive packs will live here."
    />
  );
}
