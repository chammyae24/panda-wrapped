const steps = [
  { n: "01", title: "Install the extension", body: "Add Panda Wrapped to Chrome or Edge." },
  { n: "02", title: "Log in to Foodpanda", body: "Open foodpanda.com.mm on your computer." },
  { n: "03", title: "Tap “Get my Wrapped”", body: "Your year in food plays instantly." },
];

export default function Home() {
  return (
    <main className="min-h-dvh overflow-hidden bg-gradient-to-br from-panda via-grape to-ink">
      <section className="mx-auto flex max-w-6xl flex-col gap-10 px-6 py-24 md:py-36">
        <p className="text-sm font-bold uppercase tracking-[0.3em] text-lime">
          Panda Wrapped · unofficial
        </p>
        <h1 className="font-display text-6xl leading-[0.9] md:text-[9rem]">
          Your year
          <br />
          in food.
        </h1>
        <p className="max-w-xl text-lg text-cream/80">
          Top restaurants, favourite dishes, late-night cravings — your Foodpanda
          history, Wrapped. Everything stays in your browser.
        </p>
        <ol className="mt-10 grid gap-4 md:grid-cols-3">
          {steps.map((s) => (
            <li key={s.n} className="rounded-3xl bg-cream/10 p-6 backdrop-blur">
              <span className="font-display text-4xl text-sun">{s.n}</span>
              <h2 className="mt-3 text-xl font-bold">{s.title}</h2>
              <p className="mt-1 text-cream/70">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>
      <footer className="px-6 pb-10 text-center text-xs text-cream/50">
        Not affiliated with Foodpanda or Delivery Hero.
      </footer>
    </main>
  );
}
