import Link from "next/link";
import { redirect } from "next/navigation";
import { apiGet } from "@/lib/api/client";

type Warranty = { reference: string; product_name: string; installed_on: string; expires_on: string; terms: string; revoked: boolean };
export const metadata = { title: "My warranties" };

export default async function WarrantiesPage() {
  const result = await apiGet<Warranty[]>("/me/warranties/", true);
  if (!result.ok && result.status === 401) redirect("/login");
  return <div className="site py-12">
    <p className="studio-eyebrow">Customer account</p>
    <h1 className="mt-3 font-display text-4xl font-bold">My warranties</h1>
    {!result.ok ? <p role="status" className="mt-5">{result.message}</p> :
      result.data.length === 0 ? <p className="mt-5 text-stone-300">No warranty records have been issued to your account.</p> :
      <div className="mt-6 grid gap-4 sm:grid-cols-2">{result.data.map(w => <article key={w.reference} className="glass-panel p-6">
        <p className="studio-eyebrow">{w.revoked ? "Revoked" : "Warranty record"}</p>
        <h2 className="mt-2 text-xl font-bold">{w.product_name}</h2>
        <p className="mt-2 text-sm text-stone-300">Reference {w.reference}</p>
        <p className="mt-2 text-sm text-stone-300">Installed {w.installed_on} · Expires {w.expires_on}</p>
        {w.terms && <p className="mt-3 whitespace-pre-wrap text-sm">{w.terms}</p>}
      </article>)}</div>}
    <Link className="btn btn-line mt-6" href="/account">Back to account</Link>
  </div>;
}
