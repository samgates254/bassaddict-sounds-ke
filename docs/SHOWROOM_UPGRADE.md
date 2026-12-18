# Bassaddict showroom upgrade

## Run locally

Follow the existing README setup, then run Django migrations and start the API and Next.js storefront. Set NEXT_PUBLIC_API_URL to the API base ending in /api/v1 before building the frontend.

## Workshop management

Django Admin contains Fitment records, Installation projects and Warranty records.

- Enter verified vehicle details and link catalog equipment. A fitment record appears publicly only when both verified and published are enabled.
- Add installation image URLs and remove identifying details. Confirm image publication permission before publishing. Use display order to arrange projects. Before images are optional and should be authentic pairs.
- Assign warranty records to the correct customer and product. Enter the actual installation and expiry dates and terms. The private endpoint returns records for the authenticated customer only.
- Catalog warranty summaries and wiring diagrams can be entered in the product editor after verification.
- Add authorized product demonstrations in the product editor. Use an HTTPS MP4/WebM file or YouTube watch/share URL, confirm publication permission, and publish the record. Optional WebVTT captions require a host that permits cross-origin access. YouTube players load only after the visitor chooses to play.
- Existing catalog image URLs take precedence over the repository's product photographs.

No new records are seeded by the migration. Until the workshop publishes records, the fitment guide and gallery show enquiry options.

## Customer workflow

The Audio Studio builds a quotation brief. The matcher estimates identical subwoofer loads using separate coil and subwoofer wiring choices. Ratings must be entered at the final amplifier load. The calculation does not certify installation compatibility.

Quote briefs and guest system drafts are stored in the current browser. Signed-in customers can save systems and installation requests to their private account. They can be copied or opened in WhatsApp for the customer to send. Installation dates are requests for workshop confirmation. No payment processing is included.

Customers can also save named quote briefs to their account, restore them on another device, update them, rename them, or delete them in My Bassaddict. Restored private briefs stay in memory on the device. Reloading an edit link reloads the saved version, so customers should update the brief before leaving. Run Django migrations to enable account quote storage.

## Verification

Run the frontend type check, tests and production build. Run Django checks, migrations check and the apps test suite.

```bash
cd frontend
npm run typecheck
npm test
npm run build

cd ../backend
python manage.py check
python manage.py makemigrations --check
python manage.py test apps
```

Public catalog, business and workshop reads bypass the Django anonymous throttle because the storefront shares a server-side address. Login and registration retain scoped throttling. Apply appropriate public traffic limits and caching at the deployment edge.

## Apex Audio expansion

Run Django migrations before deploying the updated frontend. My Garage, favorites,
service records, notifications and saved system associations are private to the
authenticated customer. Workshop staff can maintain records and packages in
Django Admin. Inspection and warranty reminders are created on account visits
when an owner-entered date is within 30 days.

For password recovery, configure `STOREFRONT_URL` to the public HTTPS storefront
origin and configure `EMAIL_BACKEND`, `EMAIL_HOST`, `EMAIL_PORT`,
`EMAIL_HOST_USER`, `EMAIL_HOST_PASSWORD`, `EMAIL_USE_TLS`, and
`DEFAULT_FROM_EMAIL` for the deployment. The development default writes email
to the console. Verify real delivery before enabling recovery in production.

The opening reel uses the existing local video assets and falls back to the
poster for reduced-motion and data-saving clients. Workshop media and fitment
records require owner authorization and verification before publication.
