import Link from "next/link";

const links = [
  { href: "/", label: "Home" },
  { href: "/install", label: "Install" },
  { href: "/privacy", label: "Privacy" },
  { href: "/support", label: "Support" },
];

const GITHUB_URL = "https://github.com/chammyae24/panda-wrapped";

export function SiteFooter() {
  return (
    <footer className="border-t border-cream/20 bg-ink text-cream">
      <div className="mx-auto flex max-w-6xl flex-col gap-5 px-6 py-8 sm:flex-row sm:items-center sm:justify-between">
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-3 text-sm font-bold">
          {links.map(({ href, label }) => (
            <Link key={href} href={href} className="underline-offset-4 hover:text-lime hover:underline">
              {label}
            </Link>
          ))}
          <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className="underline-offset-4 hover:text-lime hover:underline">
            GitHub
          </a>
        </nav>
        <p className="text-sm text-cream/70">Not affiliated with Foodpanda or Delivery Hero.</p>
      </div>
    </footer>
  );
}

export default SiteFooter;
