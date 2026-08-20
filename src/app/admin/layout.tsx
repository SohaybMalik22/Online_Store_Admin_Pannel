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
      {/* No max-width: the sidebar already takes its share, and capping the
          rest left visible dead margins on wide screens. Editor pages constrain
          their own card stacks instead, since full-width text inputs are
          unpleasant to read. */}
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-5 lg:px-6">{children}</main>
    </div>
  );
}
