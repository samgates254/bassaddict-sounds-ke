import Link from "next/link";

import { safeNextPath } from "@/lib/validation";
import { AuthFrame } from "@/components/auth-frame";
import { RegisterForm } from "@/components/auth-forms";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Register",
  path: "/register",
  description: "Create a Bassaddict Sounds KE customer account. Owner access is not available here.",
  index: false,
});

export default async function RegisterPage({searchParams}:{searchParams:Promise<{next?:string}>}) {
  const next=safeNextPath((await searchParams).next);
  return (
    <AuthFrame title="Register." description="Create a customer account for your private prices, vehicles and workshop enquiries.">
      <RegisterForm nextPath={next}/>
      <p className="auth-switch">Already registered? <Link href={`/login?next=${encodeURIComponent(next)}`}>Sign in</Link></p>
    </AuthFrame>
  );
}
