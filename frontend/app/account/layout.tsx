import { redirect } from "next/navigation";
import { AccountNav } from "@/components/account-nav";
import { getMe } from "@/lib/api/auth";
import { LogoutButton } from "@/components/logout-button";

export const metadata = { robots: { index: false, follow: false } };

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const me = await getMe();
  if (!me.ok) redirect("/login?next=/account");
  return <div className="audio-container account-workspace">
    <div className="account-topline">
      <div><p className="audio-kicker">Customer workspace</p><p className="account-identity">My Bassaddict</p></div>
      <LogoutButton/>
    </div>
    <div className="account-layout">
      <AccountNav/>
      <div className="account-content">{children}</div>
    </div>
  </div>;
}
