import Link from "next/link";
import { apiGet } from "@/lib/api/client";

type Fitment = { product_name: string; product_slug: string; make: string; model: string; year: number; variant: string; notes: string };

export const metadata = { title: "Vehicle fitment guide" };

export default async function FitmentPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const field = (key: string) => typeof params[key] === "string" ? params[key] as string : "";
  const make = field("make"), model = field("model"), year = field("year");
  const searched = Boolean(make && model && /^\d{4}$/.test(year));
  const query = new URLSearchParams({ make, model, year });
  const result = searched ? await apiGet<Fitment[]>(`/fitments/?${query}`) : null;
  return <div className="site py-12 sm:py-20">
    <p className="studio-eyebrow">Workshop guide</p>
    <h1 className="mt-3 font-display text-4xl font-bold sm:text-6xl">Vehicle fitment</h1>
    <p className="mt-4 max-w-2xl text-stone-300">Search workshop-verified equipment for your vehicle. Check trim and mounting notes before installation.</p>
    <form className="glass-panel mt-8 grid gap-4 p-6 sm:grid-cols-3" action="/fitment">
      <label className="studio-field">Make<input name="make" defaultValue={make} required maxLength={100} placeholder="Toyota" /></label>
      <label className="studio-field">Model<input name="model" defaultValue={model} required maxLength={100} placeholder="Axio" /></label>
      <label className="studio-field">Year<input name="year" defaultValue={year} required pattern="[0-9]{4}" inputMode="numeric" placeholder="2016" /></label>
      <button className="studio-primary" type="submit">Search fitments</button>
    </form>
    {result && (!result.ok ? <p role="status" className="mt-6">Fitment records are unavailable. Please try again.</p> :
      result.data.length === 0 ? <p className="mt-6 text-stone-300">No verified matches yet. Ask the workshop to assess your vehicle.</p> :
      <div className="mt-6 grid gap-4 sm:grid-cols-2">{result.data.map((item, i) => <article key={i} className="glass-panel p-6">
        <p className="studio-eyebrow">Verified record</p><h2 className="mt-2 text-xl font-bold">{item.product_name}</h2>
        <p className="mt-2 text-stone-300">{item.variant || "All recorded variants"} · {item.notes}</p>
        <Link className="btn btn-line mt-4" href={`/products/${item.product_slug}`}>View equipment</Link>
      </article>)}</div>)}
    <Link className="btn btn-ember mt-8" href="/#build-section">Request fitment assessment</Link>
  </div>;
}
