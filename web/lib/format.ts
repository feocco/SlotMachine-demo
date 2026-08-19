export function formatGc(value: number): string {
  return `${Math.floor(value).toLocaleString("en-US")} GC`;
}

export function formatDc(value: number): string {
  return `${value.toFixed(2)} DC`;
}

export function greetingName(displayName: string | undefined): string {
  const hour = new Date().getHours();
  const period =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  return `${period}, ${displayName ?? "Guest"}`;
}
