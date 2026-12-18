# Apex Audio implementation audit

The working application was inspected and exercised locally against Django and
Next.js. The public Bassaddict hostname did not resolve from the execution
environment. Live deployment, production data and email delivery remain
unverified. The competitor homepage was also inspected in a Chromium browser.

| Objective | Implementation evidence |
| --- | --- |
| 1–3 Preserve identity, opening reel and design | `components/cinematic-backdrop.tsx`, `storefront/premium-home.tsx`, `app/globals.css`, existing `public/videos` and brand assets |
| 4 Shared components | Product card, quick view, gallery, comparison tray, search palette, quote drawer and loading states |
| 5 Authentication | `apps/accounts/views.py`, reset endpoints, `lib/auth`, middleware and password forms |
| 6–7 Dashboard and garage | Account routes, garage CRUD, favorites, private systems, profile editing and owner-scoped endpoints |
| 8–9 Builder and recommendations | `system-builder.tsx`, `lib/recommendations.ts`, owner packages and saved system serializers |
| 10–11 Engineering tools | `audio-matcher.tsx`, `audio-engineering.ts`, `technical-calculators.tsx`; estimates require installer review |
| 12 Fitment | Published and verified records only, managed in Django Admin |
| 13–16 Catalog and comparison | Catalog filters, product gallery, card actions, comparison table, quick view and local comparison saves |
| 17 Favorites | Private favorites API and guest device storage |
| 18 Portfolio | Authorized published projects, video, image divider, equipment links and project pages |
| 19 Installation | Date and time request form, review, WhatsApp handoff and owner-scoped vehicle links |
| 20–21 Warranty and service | Private warranties, print view, service history and inspection reminders |
| 22 Quotation | Editable structured quote, quantities, local save and restore, copy and WhatsApp link |
| 23 Notifications | Enquiry and warranty changes, scheduled-date reminders on account access, read state |
| 24 Education | Individual `app/learn/[slug]/page.tsx` guides link to relevant equipment, tools and further reading |
| 25 Navigation | Header, responsive menu, search palette and keyboard shortcut |
| 26 Owner controls | Django Admin registrations and role permissions for workshop records |
| 27–28 Mobile and accessibility | Responsive styles, reduced-motion rules, keyboard dialogs, labels and focus styles |
| 29 SEO | Product and category metadata, project routes, local business JSON-LD, sitemap and Open Graph |
| 30–31 Integration | Existing Django/Next.js architecture and WhatsApp workflow retained; no payment processing added |

## Verification

Django application tests, migration checks, TypeScript checks, frontend tests
and the production build were run. Browser checks covered the opening reel,
search, quick view, favorites, garage, profile and account pages, custom budget
restoration, quote save/restore, vehicle-linked installation requests, featured
product previews, comparison replacement and history, wiring diagrams, mobile
search entry, URL history, specification filtering and differences-only comparison. Mobile browser checks also exercised catalog-based subwoofer matching,
quote updates, video loading, photo zoom and keyboard gallery navigation.
Session checks covered login return navigation, refresh and logout revocation.
Django tests also cover password-reset invalidation. Guide navigation,
canonical metadata, calculator deep links and sitemap entries were checked.
Homepage brand browsing and workshop preview playback were checked in Chromium. Fitment navigation was
checked with an isolated test record, including trim review and vehicle handoff.
Earlier responsive checks covered 360, 390, 768, 1024 and 1440 pixel widths.

Workshop staff must supply verified fitment, warranty, project and service
records. Configure production SMTP and the storefront URL for recovery emails.
Run migrations before deploying. Independent technical review of educational
content and production deployment verification remain outstanding.
