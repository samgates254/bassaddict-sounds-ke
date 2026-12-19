import Link from "next/link";

import { AuthFrame } from "@/components/auth-frame";
import { LoginForm } from "@/components/auth-forms";
import { pageMetadata } from "@/lib/seo";
import { safeNextPath } from "@/lib/validation";

export const metadata = pageMetadata({
  title: "Sign in",
  path: "/login",
  description: "Sign in to your Bassaddict Sounds KE customer account.",
  index: false,
});

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const nextValue = Array.isArray(params.next) ? params.next[0] : params.next;
  const nextPath = safeNextPath(nextValue);
  const registeredValue = Array.isArray(params.registered) ? params.registered[0] : params.registered;

  return (
    <AuthFrame title="Sign in." description="Use the email and password for your Bassaddict account.">
      <LoginForm nextPath={nextPath} registered={registeredValue === "1"}/>
      <div className="audio-actions"><Link className="text-action" href="/forgot-password">Forgot password?</Link>
        <Link className="text-action" href="/verify-email">Request verification link</Link></div>
      <p className="auth-switch">No account yet? <Link href={`/register?next=${encodeURIComponent(nextPath)}`}>Register</Link></p>
    </AuthFrame>
  );
}
