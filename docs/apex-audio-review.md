# Apex Audio verification guide

## Reference inspection

The public site at https://bassaddict.co.ke was inspected in Chromium. The
spelling https://bassadict.co.ke did not resolve in the test environment.
The inspection required bypassing the environment's untrusted TLS issuer,
without signing in or sending data. The public tuning video and poster matched
the repository files byte for byte. The 82 product links on the public home
page were all present in the local catalog snapshot.

The competitor at https://www.soundwaveaudio.co.ke was reviewed in Chromium.
Its public home page uses a featured product presentation, category discovery
and a featured catalog. Bassaddict retains its own branding and WhatsApp
quotation flow.

## Implementation and verification map

| Objective sections | Implementation and evidence |
| --- | --- |
| 1–3, 30–31 | `components/cinematic-backdrop.tsx`, `workshop-spotlight.tsx`, `storefront/premium-home.tsx`, `app/globals.css`. Original tuning media, alternate reels, muted playback, controls, reduced-motion and data-saver handling. `e2e/opening-reel.spec.ts` covers playback, fallback and responsive preview. |
| 4, 13–16 | `components/product-card.tsx`, `product-gallery.tsx`, `catalog-browser.tsx`, `compare-view.tsx`. Catalog filtering and comparison coverage in `e2e/storefront.spec.ts` and `responsive.spec.ts`. |
| 5–7, 17 | `components/auth-forms.tsx`, `auth-frame.tsx`, `garage-manager.tsx`, `app/account/`, and `backend/apps/accounts/`. Authentication, private garage photos, favorites and account journeys have API and browser tests. |
| 8–9 | `components/system-builder.tsx`, `lib/recommendations.ts`, `lib/sound-lab.ts`. Budget, vehicle, current equipment, verified fitment and catalog data inform planning. Tests include `e2e/builder-budget.spec.ts` and recommendation unit tests. |
| 10–12 | `components/audio-matcher.tsx`, `wiring-diagram.tsx`, `technical-calculators.tsx`, `fitment-guide.tsx`, `lib/audio-engineering.ts`. Calculation and fitment tests exercise invalid inputs, ownership and handoffs. |
| 18–21 | `components/installation-gallery.tsx`, `before-after-viewer.tsx`, `installation-request.tsx`, `app/account/warranties/`, `app/account/history/`, `backend/apps/services/`. Owner-managed records drive published galleries, warranty documents and service history. |
| 22–23 | `components/cart-drawer.tsx`, `quote-tools.tsx`, `notification-panel.tsx`, `backend/apps/services/signals.py`, `backend/apps/services/views.py`. WhatsApp handoff is customer initiated. Notifications derive from stored workshop events and dated records. |
| 24–25 | `lib/audio-guides.ts`, `app/learn/`, `components/search-palette.tsx`, `lib/discovery-search.ts`, `header.tsx`. Search and guide navigation have browser and unit coverage. |
| 26 | Django admin registrations in `backend/apps/*/admin.py`. Permission tests cover protected developer attribution and customer ownership. |
| 27–29 | Responsive styles and `e2e/responsive.spec.ts` cover 360, 390, 768, 1024 and 1440 pixels. `app/sitemap.ts`, `app/robots.ts`, `lib/seo.ts` and `components/business-schema.tsx` implement public discovery. |

## Operational boundaries

Workshop verification and publication are required for real fitment records,
installation projects, warranties, prices and service dates. Empty records stay
empty. The Sound Lab uses original synthesized audio and cannot reproduce a
particular vehicle or product's acoustic response. Payments remain outside
the application.

Run the checks described in the root README before deployment. Deploy database
migrations before the frontend and configure production email and API origins
as documented there. Repository pushes do not automatically establish that the
live deployment has been updated.
