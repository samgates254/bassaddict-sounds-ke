"use client";

import { useState } from "react";

export function BeforeAfterViewer({ before, after, title }: { before: string; after: string; title: string }) {
  const [split, setSplit] = useState(50);
  return <figure className="before-after-viewer">
    <div className="before-after-images">
      <img src={after} alt={title + " after installation"} />
      <div className="before-after-layer" style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}>
        <img src={before} alt={title + " before installation"} />
      </div>
      <span className="before-after-divider" aria-hidden="true" style={{ left: `${split}%` }} />
      <span className="before-after-label before-label" aria-hidden="true">Before</span>
      <span className="before-after-label after-label" aria-hidden="true">After</span>
    </div>
    <figcaption>
      <label>
        <span>Reveal before image</span>
        <input type="range" min="0" max="100" value={split}
          aria-valuetext={`${split}% before image`}
          onKeyDown={e => e.stopPropagation()}
          onChange={e => setSplit(Number(e.target.value))} />
      </label>
      <output aria-hidden="true">{split}% before</output>
    </figcaption>
  </figure>;
}
