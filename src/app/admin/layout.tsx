import Link from "next/link";
import LogoutButton from "./LogoutButton";

/**
 * Applies to every /admin route. These pages read live database state, so
 * prerendering them at build time would serve stale (or empty) content.
 */
export const dynamic = "force-dynamic";

const NAV = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/hero", label: "Hero slides" },
  { href: "/admin/testimonials", label: "Testimonials" },
  { href: "/admin/usps", label: "Why us" },
  { href: "/admin/pages", label: "Page copy" },
  { href: "/admin/settings", label: "Settings" },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-dvh bg-stone-100 text-stone-900">
      <header className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3.5">
          <Link href="/admin" className="flex items-baseline gap-2">
            <span className="text-sm font-semibold tracking-[0.14em] text-stone-900">
              SONIA ZARI
            </span>
            <span className="text-[10px] uppercase tracking-[0.16em] text-amber-700">
              Admin
            </span>
          </Link>
          <LogoutButton />
        </div>
        <nav className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 pb-2">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className="whitespace-nowrap rounded-md px-3 py-1.5 text-sm text-stone-600 transition-colors hover:bg-stone-100 hover:text-stone-900"
            >
              {n.label}
            </Link>
          ))}
        </nav>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-8">{children}</main>
    </div>
  );
}
