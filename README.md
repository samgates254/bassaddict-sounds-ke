# Bassaddict Sounds KE

Premium car audio systems and professional installations.

**Tagline:** ADDICTED TO BASS. DRIVEN BY SOUND.

**Shop:** Ground Floor, New Loitoktok House, Luthuli Avenue, Nairobi, Kenya  
**Phone / WhatsApp:** 0794069405 (`https://wa.me/254794069405`)  
**Email:** bassaddictsounds@gmail.com

There is no online payment, cart, or checkout. A customer looks at a product, sees the public price, and sends an enquiry. The owner answers from Django Admin or WhatsApp.

```
bassaddict-sounds-ke/
├── backend/     Django API and Django Admin
├── frontend/    Next.js storefront
├── docs/        pointers — API docs live in backend/docs
└── README.md
```

## Customer flow

1. Browse products, services, or the build form.
2. Public prices come from the catalog. A signed-in customer may also see **Your Bassaddict price** from their own account. Another customer's price is never shown.
3. Sign in and send an enquiry (`PRODUCT`, `INSTALLATION`, `DELIVERY`, `CUSTOM_BUILD`, or `GENERAL`).
4. Continue on WhatsApp if they want. The site only opens `wa.me`. It does not call the WhatsApp Business API.

Account pages: overview, read-only profile, private prices, own enquiries. Logout is a POST action.

## Owner workflow

Django Admin at `/admin/` is the only back office.

The owner manages categories, products, image URLs, customer prices, services, enquiries, customers, and customer profiles. Business name, tagline, phone, WhatsApp, email, and address live on the business settings record.

Developer attribution stays locked to a superuser or a user with `core.change_developer_attribution`. An owner cannot change it.

Do not invent product prices or specifications in the database. If a spec is unknown, leave it blank. Supplied equipment photographs live in `frontend/public/images/`. A filename identifies an asset and is not a price. See [frontend/public/images/README.md](frontend/public/images/README.md). Image URLs entered in Admin override those local files. Public prices still come from the catalog API.

## Developer credit

Visible in the site footer, separate from the shop number:

- Designed & Developed by Sam Gates and Ken Kimwe
- Developer Courtesy
- WhatsApp +254111374435 (Sam Gates)
- WhatsApp +254796088951 (Ken Kimwe)
- sangates.dev@gmail.com
- samgates.developer@gmail.com
- kimwe.king@gmail.com

The business WhatsApp is **+254794069405**. Do not swap the two numbers.

## Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

API base: `http://127.0.0.1:8000/api/v1`  
Contract: [backend/docs/api.md](backend/docs/api.md)

Local settings: `config.settings.development` (SQLite).  
Production settings: `config.settings.production` (PostgreSQL, real `SECRET_KEY`, `ALLOWED_HOSTS`). See `backend/.env.example`. Never commit `.env`.

## Frontend

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

`NEXT_PUBLIC_API_URL` must point at `/api/v1`.  
`NEXT_PUBLIC_SITE_URL` is optional and only for canonical links, Open Graph URLs, and the sitemap. Leave it unset until the public domain exists.

Tokens are httpOnly cookies (`bass_access`, `bass_refresh`). They are not in `localStorage`.
Access tokens last 15 minutes and refresh tokens last seven days. Logout revokes
the refresh token when the API is reachable. Password resets invalidate existing
sessions. Deploy the API migrations before the frontend. Sessions issued before
the revocation change require a fresh sign-in. Schedule Django's
`flushexpiredtokens` management command to clean up expired token records.

## Deployment direction

Not deployed from this repository automatically.

- Backend: `DJANGO_SETTINGS_MODULE=config.settings.production`, PostgreSQL, `migrate`, then the WSGI app. Configure SMTP, `DEFAULT_FROM_EMAIL` and `STOREFRONT_URL` for account recovery. Set `CORS_ALLOWED_ORIGINS` and `CSRF_TRUSTED_ORIGINS` to the real storefront origin.
- Frontend: `npm run build`, then `npm run start` (or the host's Node adapter). Set `NEXT_PUBLIC_API_URL` to the public API and, when the domain is known, `NEXT_PUBLIC_SITE_URL`.

## Checks

```bash
backend/.venv/bin/python backend/manage.py check
backend/.venv/bin/python backend/manage.py test
backend/.venv/bin/python backend/manage.py makemigrations --check
cd frontend && npx tsc --noEmit && npm run build
node --experimental-strip-types --test frontend/lib/check.test.ts
```

## Browser verification

Use Python 3.14 and Node.js 24. Install backend requirements and frontend
dependencies, then install Chromium and run the browser suite.

```bash
python -m pip install -r backend/requirements.txt
cd frontend
npm ci
npx playwright install chromium
npm run test:e2e
```

The suite builds the storefront and starts isolated local servers on ports
18000 and 28768. It uses `config.settings.e2e` and a separate
`backend/.e2e.sqlite3` database. Set `E2E_DB_PATH` to use another test database
path. Fixture accounts and fitment records exist only in that database. Set
`PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` to use an existing Chromium executable.
GitHub Actions runs the Django checks, frontend checks and browser journeys.

## Catalog verification

Existing catalog values remain stored after migration. In Django Admin, confirm
specifications against a manufacturer document or workshop measurement and enter
the source before marking them verified. Confirm stock and public pricing
separately. The storefront uses confirmed values for technical comparisons,
availability and system estimates. Editing a confirmed value clears its
confirmation, which can be restored after review. Private customer prices remain
separate.

A small set of exact Pioneer models includes source references from the
manufacturer's documentation in `apps/catalog/manufacturer_specs.py`. New
catalog seeds use these specifications. For an existing database, preview
`python manage.py verify_manufacturer_catalog --replace-unverified` from
`backend/`. Add `--apply` after reviewing the proposals to replace unverified
specifications for matching models. Already verified records are skipped.
This command never changes stock or prices.

Signed-in customers can save named equipment comparisons to their account
from the comparison page and restore or delete them under My Bassaddict.
Apply Django migrations before deploying the updated storefront. Comparisons
store product identifiers and resolve current catalog data on restoration.
Guest comparisons remain on the current device.

For installation comparisons, the owner must confirm that the two images
show the same installation and that both may be published. Unconfirmed before
images remain hidden. Review the pair again when replacing either image in
Django Admin.

Installation requests can include catalog products and quantities from the
system builder. Signed-in submissions retain a server-verified product name
and model snapshot for workshop review. Guests can send the reviewed brief
through WhatsApp.
