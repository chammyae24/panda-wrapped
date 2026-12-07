import Link from "next/link";
import type { ReactNode } from "react";
import { SiteFooter } from "./SiteFooter";

export function GuidePage({
  title,
  intro,
  lang,
  children,
}: {
  title: string;
  intro: string;
  lang?: string;
  children: ReactNode;
}) {
  // Myanmar script stacks vowels and medials vertically, so it needs looser leading and no letter-spacing.
  const my = lang === "my";
  return (
    <div lang={lang} className="flex min-h-dvh flex-col bg-ink text-cream">
      <main className="mx-auto w-full max-w-6xl flex-1 px-6 pb-16 md:pb-24">
        <header className="border-b-4 border-panda pb-10 pt-8 md:pb-14">
          <Link href="/" className="text-sm font-bold uppercase tracking-[0.18em] text-lime hover:underline">
            Panda Wrapped
          </Link>
          <h1
            className={`mt-12 font-display font-extrabold md:mt-16 ${
              my ? "text-4xl leading-[1.5] sm:text-6xl" : "text-5xl leading-none tracking-tight sm:text-7xl"
            }`}
          >
            {title}
          </h1>
          <p className={`mt-4 max-w-2xl text-lg text-cream/80 ${my ? "leading-8" : ""}`}>{intro}</p>
        </header>
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}

export function GuideSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid gap-4 border-b border-cream/20 py-8 last:border-0 md:grid-cols-[1fr_2fr] md:gap-12 md:py-10">
      <h2 className="font-display text-2xl font-bold tracking-tight text-cream">{title}</h2>
      <div className="max-w-prose space-y-4 leading-7 text-cream/85 [&_a]:text-lime [&_a]:underline [&_a]:underline-offset-4 [&_li+li]:mt-2 [&_ol]:list-decimal [&_ol]:ps-6 [&_strong]:text-cream">
        {children}
      </div>
    </section>
  );
}
