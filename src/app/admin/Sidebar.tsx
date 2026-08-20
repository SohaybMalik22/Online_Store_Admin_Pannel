"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRouter } from "next/navigation";
import { useState } from "react";

const GROUPS: { label: string; items: { href: string; label: string }[] }[] = [
  {
    label: "Catalogue",
    items: [
      { href: "/admin/products", label: "Products" },
      { href: "/admin/categories", label: "Categories" },
    ],
  },
  {
    label: "Home page",
    items: [
      { href: "/admin/hero", label: "Carousel" },
      { href: "/admin/usps", label: "Why us" },
      { href: "/admin/testimonials", label: "Testimonials" },
    ],
  },
  {
    label: "Site",
    items: [
      { href: "/admin/pages", label: "Page copy" },
      { href: "/admin/settings", label: "Contact & socials" },
    ],
  },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const link = (href: string, label: string) => {
    const active = pathname === href || pathname.startsWith(`${href}/`);
    return (
      <Link
        key={href}
        href={href}
        aria-current={active ? "page" : undefined}
        className={`block rounded-md px-3 py-[0.4rem] text-[0.85rem] transition-colors ${
          active
            ? "bg-white/10 font-medium text-white"
            : "text-stone-400 hover:bg-white/5 hover:text-stone-100"
        }`}
      >
        {label}
      </Link>
    );
  };

  return (
    <aside className="flex w-full shrink-0 flex-col bg-stone-900 lg:h-dvh lg:w-60 lg:sticky lg:top-0">
      <div className="px-5 pb-4 pt-5">
        <Link href="/admin" className="block">
          <span className="block text-[0.95rem] font-semibold tracking-[0.16em] text-white">
            SONIA ZARI
          </span>
          <span className="mt-0.5 block text-[0.6rem] uppercase tracking-[0.2em] text-amber-500">
            Admin
          </span>
        </Link>
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto px-3 pb-4">
        <div>{link("/admin", "Overview")}</div>
        {GROUPS.map((g) => (
          <div key={g.label}>
            <p className="px-3 pb-1.5 text-[0.6rem] font-semibold uppercase tracking-[0.14em] text-stone-500">
              {g.label}
            </p>
            <div className="space-y-0.5">
              {g.items.map((i) => link(i.href, i.label))}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-white/10 p-3">
        <a
          href={process.env.NEXT_PUBLIC_STOREFRONT_URL || "http://localhost:3000"}
          target="_blank"
          rel="noreferrer"
          className="block rounded-md px-3 py-[0.4rem] text-[0.85rem] text-stone-400 transition-colors hover:bg-white/5 hover:text-stone-100"
        >
          View storefront ↗
        </a>
        <button
          type="button"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            await fetch("/api/auth/logout", { method: "POST" });
            router.replace("/login");
          }}
          className="mt-0.5 block w-full rounded-md px-3 py-[0.4rem] text-left text-[0.85rem] text-stone-400 transition-colors hover:bg-white/5 hover:text-stone-100 disabled:opacity-50"
        >
          {busy ? "Signing out…" : "Sign out"}
        </button>
      </div>
    </aside>
  );
}
