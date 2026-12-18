# Bassaddict showroom upgrade

## Run locally

Follow the existing README setup, then run Django migrations and start the API and Next.js storefront. Set NEXT_PUBLIC_API_URL to the API base ending in /api/v1 before building the frontend.

## Workshop management

Django Admin contains Fitment records, Installation projects and Warranty records.

- Enter verified vehicle details and link catalog equipment. A fitment record appears publicly only when both verified and published are enabled.
- Add installation image URLs and remove identifying details. Confirm image publication permission before publishing. Use display order to arrange projects. Before images are optional and should be authentic pairs.
- Assign warranty records to the correct customer and product. Enter the actual installation and expiry dates and terms. The private endpoint returns records for the authenticated customer only.
- Catalog warranty summaries and wiring diagrams can be entered in the product editor after verification.
- Existing catalog image URLs take precedence over the repository's product photographs.

No new records are seeded by the migration. Until the workshop publishes records, the fitment guide and gallery show enquiry options.

## Customer workflow

The Audio Studio builds a quotation brief. The matcher estimates identical subwoofer loads using separate coil and subwoofer wiring choices. Ratings must be entered at the final amplifier load. The calculation does not certify installation compatibility.

Quote briefs and guest system drafts are stored in the current browser. Signed-in customers can save systems and installation requests to their private account. They can be copied or opened in WhatsApp for the customer to send. Installation dates are requests for workshop confirmation. No payment processing is included.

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
