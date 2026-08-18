import { Suspense } from "react";
import LoginForm from "./LoginForm";

/**
 * The form reads ?next= via useSearchParams, which forces a client bailout —
 * Next needs the Suspense boundary here or the page cannot be prerendered.
 */
export default function LoginPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-stone-100 px-6">
      <Suspense
        fallback={
          <div className="h-[22rem] w-full max-w-sm animate-pulse rounded-xl border border-stone-200 bg-white" />
        }
      >
        <LoginForm />
      </Suspense>
    </main>
  );
}
