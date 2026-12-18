import { safeNextPath } from "@/lib/validation";
import { VerificationForm } from "@/components/verification-form";

export const metadata = { title: "Verify email", robots: { index: false, follow: false } };

export default async function VerifyEmail({ searchParams }: {
  searchParams: Promise<{ uid?: string; token?: string; sent?: string; next?: string }>;
}) {
  const { uid, token, sent, next } = await searchParams;
  return <section className="audio-container audio-section">
    <p className="audio-kicker">Customer account</p>
    <h1 className="audio-title">Verify your email</h1>
    <VerificationForm uid={uid} token={token} sent={sent === "1"} nextPath={safeNextPath(next)}/>
  </section>;
}
