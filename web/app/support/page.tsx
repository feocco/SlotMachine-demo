function StubPage({ title, body }: { title: string; body: string }) {
  return (
    <div className="px-7 py-10">
      <h1 className="text-2xl font-semibold">{title}</h1>
      <p className="mt-2 max-w-xl text-text-muted">{body}</p>
    </div>
  );
}

export default function SupportPage() {
  return (
    <StubPage
      title="Support"
      body="Responsible gaming tools, account help, and sweepstakes eligibility questions. Use the lounge chat Support tab for quick answers in this demo."
    />
  );
}
