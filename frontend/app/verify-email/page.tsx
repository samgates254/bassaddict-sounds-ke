import { safeNextPath } from "@/lib/validation";
import { AuthFrame } from "@/components/auth-frame";
import { VerificationForm } from "@/components/verification-form";

export const metadata = { title: "Verify email", robots: { index: false, follow: false } };

export default async function VerifyEmail({ searchParams }: {
  searchParams: Promise<{ uid?: string; token?: string; sent?: string; next?: string }>;
}) {
  const { uid, token, sent, next } = await searchParams;
  return <AuthFrame title="Verify your email" description="Confirm the email address associated with your Bassaddict account.">
    <VerificationForm uid={uid} token={token} sent={sent === "1"} nextPath={safeNextPath(next)}/>
  </AuthFrame>;
}
