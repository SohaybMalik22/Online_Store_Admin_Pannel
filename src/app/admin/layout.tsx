import Sidebar from "./Sidebar";

/**
 * Applies to every /admin route. These pages read live database state, so
 * prerendering them at build time would serve stale (or empty) content.
 */
export const dynamic = "force-dynamic";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-dvh bg-stone-100 text-stone-900 lg:flex">
      <Sidebar />
      <main className="min-w-0 flex-1 px-6 py-7 lg:px-9">
        <div className="mx-auto max-w-4xl">{children}</div>
      </main>
    </div>
  );
}
