import { activePipeline } from "@/lib/pipeline";
import { Card, PageHeader } from "@/components/ui";

function Check({
  ok,
  label,
  hint,
  fix,
}: {
  ok: boolean;
  label: string;
  hint: string;
  fix?: string;
}) {
  return (
    <li className="flex items-start gap-3 py-3">
      <span
        aria-hidden
        className={`mt-px grid h-5 w-5 shrink-0 place-items-center rounded-full text-[0.7rem] font-bold ${
          ok ? "bg-emerald-100 text-emerald-800" : "bg-gold-soft/50 text-[#7a5f12]"
        }`}
      >
        {ok ? "✓" : "!"}
      </span>
      <div className="min-w-0 text-sm">
        <p className="font-medium text-ink">
          {label}
          <span className="sr-only">{ok ? " — ready" : " — needs setting up"}</span>
        </p>
        {!ok && (
          <>
            <p className="mt-0.5 break-words text-ink-soft">{hint}</p>
            {fix && (
              <pre className="mt-1.5 overflow-x-auto rounded-md bg-ivory-deep px-2.5 py-1.5 text-[0.75rem] text-ink">
                {fix}
              </pre>
            )}
          </>
        )}
      </div>
    </li>
  );
}

export default function SetupPage() {
  const env = process.env;
  const mongoSet = Boolean(
    env.MONGODB_URI && !env.MONGODB_URI.includes("USER:PASSWORD"),
  );
  const cloudinarySet = Boolean(
    env.CLOUDINARY_CLOUD_NAME &&
      env.CLOUDINARY_CLOUD_NAME !== "TODO_fill_this_in" &&
      env.CLOUDINARY_API_KEY &&
      env.CLOUDINARY_API_SECRET,
  );
  const checks = [Boolean(env.ADMIN_PASSWORD_HASH), mongoSet, cloudinarySet];
  const outstanding = checks.filter((v) => !v).length;

  return (
    <>
      <PageHeader
        title="Setup"
        description={
          outstanding === 0
            ? "Everything is configured."
            : `${outstanding} thing${outstanding === 1 ? "" : "s"} still to configure in .env.local.`
        }
      />

      <Card title="Services">
        <ul className="divide-y divide-line/60">
          <Check
            ok={Boolean(env.ADMIN_PASSWORD_HASH)}
            label="Admin password"
            hint="No password is set, so nobody can sign in."
            fix={'npm run hash-password -- "your-password"'}
          />
          <Check
            ok={mongoSet}
            label="MongoDB Atlas"
            hint="Atlas → Connect → Drivers, then paste the string into MONGODB_URI."
            fix="npm run seed   # after setting the URI"
          />
          <Check
            ok={cloudinarySet}
            label="Cloudinary"
            hint="Photo uploads need all three values from Cloudinary → Settings → API Keys. Uploads return 503 until they are set."
            fix={
              "NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=…\nCLOUDINARY_CLOUD_NAME=…\nCLOUDINARY_API_KEY=…\nCLOUDINARY_API_SECRET=…"
            }
          />
          <Check
            ok={Boolean(env.REVALIDATE_SECRET)}
            label="Storefront revalidation"
            hint="Set REVALIDATE_SECRET here and the same value on the storefront, so saves refresh the public site immediately."
          />
        </ul>
      </Card>

      <div className="mt-5">
        <Card title="Image pipeline">
          <p className="text-sm text-ink-soft">
            Currently{" "}
            <span className="font-medium text-ink">{activePipeline()}</span>.
            {activePipeline() === "passthrough"
              ? " Photos upload to Cloudinary exactly as shot."
              : " Set to gemini, but the statue-generation step is not built yet — photos upload unchanged and the response says so."}
          </p>
          <p className="mt-2 text-sm text-ink-soft">
            Change it with <code className="rounded bg-ivory-deep px-1.5 py-0.5">IMAGE_PIPELINE</code>{" "}
            in <code className="rounded bg-ivory-deep px-1.5 py-0.5">.env.local</code>.
          </p>
        </Card>
      </div>
    </>
  );
}
