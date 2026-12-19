import type { ReactNode } from "react";
import { AudioLines, CarFront, ShieldCheck } from "lucide-react";

export function AuthFrame({ title, description, children }: {
  title: string; description: string; children: ReactNode;
}) {
  return <section className="audio-container auth-frame">
    <div className="auth-form-column">
      <p className="audio-kicker"><span className="audio-indicator"/> My Bassaddict</p>
      <h1>{title}</h1>
      <p className="auth-description">{description}</p>
      {children}
    </div>
    <aside className="auth-art" aria-label="About My Bassaddict">
      <div>
        <p className="audio-kicker">Bassaddict Sounds KE</p>
        <h2>Your audio workspace</h2>
        <p>Keep your vehicles, system plans and workshop records together.</p>
        <ul>
          <li><CarFront size={19}/> Manage My Garage</li>
          <li><AudioLines size={19}/> Save sound systems</li>
          <li><ShieldCheck size={19}/> View private workshop records</li>
        </ul>
      </div>
    </aside>
  </section>;
}
