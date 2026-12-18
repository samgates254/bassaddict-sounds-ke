import Link from "next/link";
import { getMySystems } from "@/lib/api/systems";
import { SavedSystemList } from "@/components/saved-system-list";
export const metadata={title:"Saved systems"};
export default async function SavedSystemsPage(){
  const result=await getMySystems();
  return <section><p className="audio-kicker">Private drafts</p><h1 className="audio-title">Saved systems</h1>
    <p className="audio-muted">Your system plans are available from your customer account.</p>
    {!result.ok?<p role="alert">Saved systems could not be loaded. Please try again.</p>:result.data.length?
      <SavedSystemList records={result.data}/>:<div className="audio-panel"><p>No systems saved to your account yet.</p><Link className="audio-primary" href="/build">Open builder</Link></div>}
  </section>;
}
