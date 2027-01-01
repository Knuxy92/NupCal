export default function PennoraLoading() {
  return (
    <main className="app pennora-page" aria-busy="true" aria-label="กำลังโหลด">
      <div className="money-skeleton money-skeleton--title" />
      <div className="money-skeleton money-skeleton--card" />
      <div className="money-skeleton money-skeleton--row" />
    </main>
  );
}
