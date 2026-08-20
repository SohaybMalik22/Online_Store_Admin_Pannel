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
    <div className="min-h-dvh bg-ivory-deep text-ink lg:flex">
      <Sidebar />
      <main className="min-w-0 flex-1 px-5 py-7 sm:px-7 xl:px-10">
        {/* Wide enough for the dashboard's tables and card grids. Editor pages
            constrain their own card stacks, since full-width text inputs are
            unpleasant to read. */}
        <div className="mx-auto max-w-[1500px]">{children}</div>
      </main>
    </div>
  );
}
