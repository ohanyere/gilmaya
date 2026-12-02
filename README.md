# Gilmaya Hotel and Suites · Aguleri

## Local development

Use Node.js 24 and run `npm ci`. Copy `.env.example` to `.env.local`, supply a development PostgreSQL URL and set staff credentials. Apply the SQL migration below to that database, then run `npm run dev`. Stop this project's dev server before changing dependencies or clearing generated Next.js output. Run `npm run build`, `npm run typecheck`, and `npm start` to check the production version locally.

Conference enquiries are stored in PostgreSQL before the API issues a reference. Staff can sign in at `/staff/enquiries` using HTTPS Basic authentication and follow up manually. The general contact form is a demo. The site does not send enquiry email or create an event reservation.

## Database setup and existing records

Create a managed PostgreSQL database in the region closest to your Vercel functions. Use the provider's pooled connection for the application and its direct connection for administration. Use certificate-verified TLS (for example, `sslmode=verify-full` with the provider's trusted certificate chain). Keep connection strings in server environment variables or a local ignored environment file.

1. In the provider's SQL editor, run [migrations/001_conference_enquiries.sql](migrations/001_conference_enquiries.sql) as the database owner. With psql configured for the direct connection, the equivalent is `psql -v ON_ERROR_STOP=1 -f migrations/001_conference_enquiries.sql`.
2. Create a login role named `gilmaya_app` in your provider's console and set its password there. As the database owner, grant the runtime permissions below. Configure backups with the database provider.

   ```sql
   GRANT CONNECT ON DATABASE your_database_name TO gilmaya_app;
   GRANT USAGE ON SCHEMA public TO gilmaya_app;
   GRANT SELECT, INSERT ON TABLE public.conference_enquiries TO gilmaya_app;
   ```

   Replace `your_database_name` with your database name. Copy the pooled connection string for `gilmaya_app` into the app environment.
3. For an existing installation, pause enquiry submissions on the old app. Locate the SQLite database at its configured path or at `.data/conference-enquiries.sqlite`. Use SQLite's `.backup` command to make a consistent snapshot, including committed WAL data. Keep that snapshot private.
4. Supply the direct PostgreSQL URL as `DATABASE_URL` to the following command. Use the database owner or a role with `SELECT` and `INSERT`.

   ```bash
   node --env-file=.env.migration scripts/import-conference-sqlite.mjs /path/to/enquiries-backup.sqlite
   ```

   Create the ignored `.env.migration` locally with the direct `DATABASE_URL`. The importer checks each source row, preserves references, timestamps and deduplication keys, and rolls back if a destination row differs. Re-running it verifies previously imported rows. Compare the verified source count to the backup and check the staff inbox before switching traffic. Keep the backup and retain the new database if traffic must later be switched back.

No SQLite file was present at the default path in this checkout. The application runs without SQLite. The import command alone uses Node's SQLite module.

## Deploy to Vercel

1. Push the project to a Git repository that your Vercel account can access. In Vercel, choose **Add New → Project**, import the repository and set the root to the directory containing `package.json`.
2. Select the **Next.js** preset and **Node.js 24.x**. Use `npm ci` for install and `npm run build` for build, with the default Next.js output.
3. Apply the database migration and any legacy import. In **Settings → Environment Variables**, add the following to **Production**. Use a separate database and credentials if testing with Preview deployments.

   | Variable | Value |
   | --- | --- |
   | `DATABASE_URL` | Pooled TLS PostgreSQL connection string for the runtime role |
   | `GILMAYA_STAFF_USER` | Staff Basic-auth username without a colon |
   | `GILMAYA_STAFF_PASSWORD` | Strong, unique staff password |

4. Click **Deploy** for the production branch. Once the deployment is ready, open **Settings → Domains** and copy the project's production `*.vercel.app` domain. Open it in a private browser window to verify anonymous access. If Vercel asks visitors to sign in, check **Settings → Deployment Protection** and make sure protection excludes the production domain. Keep the app's own staff sign-in enabled through the server variables above.
5. On the public domain, submit a synthetic conference enquiry and check its reference in the authenticated `/staff/enquiries` inbox. Verify anonymous inbox access returns HTTP 401. Follow a booking link and check the demo label, NGN total and demo confirmation. Redeploy after changing environment variables. A custom domain is optional and requires access to its DNS settings.

You need permission to push the source to the chosen Git repository, import and configure it in the hotel's Vercel Pro or Enterprise team, and create or administer the managed PostgreSQL database. The public pages and browser-only booking demo can serve without database settings. Add all three server variables and apply the migration before sharing the URL if visitors should be able to submit conference enquiries and staff should be able to read them.

Vercel hosts the public pages, image assets, booking demo, enquiry API and staff inbox. Managed PostgreSQL hosts enquiry records. Booking confirmations are browser-session demo state.

[Vercel Next.js deployment](https://vercel.com/docs/frameworks/full-stack/nextjs) · [Environment variables](https://vercel.com/docs/environment-variables) · [Node.js runtime](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions) · [Deployment Protection](https://vercel.com/docs/deployment-protection) · [Commercial use](https://vercel.com/docs/limits/fair-use-guidelines)

## Booking and QloApps

The checkout has no QloApps application files, Compose configuration, service URL or credentials. The historical evaluation in [.audit/qloapps-eval/README.md](.audit/qloapps-eval/README.md) documents a separate local installation. The separate `villa-qloapps-eval` container uses `webkul/qloapps_docker:latest`. It is outside this Vercel deployment. Inspection showed port 80 bound to 127.0.0.1:18080 and no volume mounts. The application path in [app/book/route.ts](app/book/route.ts) returns a 303 to its own `/booking` routes. It preserves supported room, rate, dates and occupancy. It has fictional availability and performs no reservation, payment or notification.

Prices are provisional demo NGN fixtures. Confirm the Twin (₦45,000), Queen (₦50,000), King (₦55,000) and breakfast supplement (₦7,500 per night) before enabling real booking. The Flexible Stay and Bed & Breakfast offers derive their displayed prices from the King room. The fixtures were independently chosen in naira. The app has no stored historical currency records to migrate.

If QloApps is selected, provision a separate HTTPS PHP host or persistent container service with a compatible web server and a private MySQL or MariaDB database. For the evaluated QloApps 1.7.0, the vendor lists PHP 8.1–8.4 and MySQL 5.7 or 8.0+, with supported MariaDB versions also listed. Select a currently maintained and compatible combination on the PHP host. Back up the database and persist QloApps configuration, modules, themes, media and uploaded files across releases. Configure verified room and rate mappings, NGN pricing, taxes and fees, inventory, hotel details, email, and any payment provider. Verify a supported HTTPS guest handoff or server-side API integration before wiring it into `/book`. An API integration needs the QloApps base URL and server-side API credentials. The disposable evaluation database is for test data only.

[QloApps hosting requirements](https://devdocs.qloapps.com/introduction/requirements.html) · [QloApps availability API](https://devdocs.qloapps.com/webservice/advanced-api-uses.html)

### Demo availability and occupancy

General availability accepts a total party size up to `availabilitySearchLimit` in
`lib/booking.ts` (8 by default, with at least one adult). The search checks
each configured preview room individually. Larger parties can search and see
when no single preview room fits. The demo has no multi-room allocation.
Room-specific searches and checkout enforce each room's configured adult and
child limits in `lib/rooms.ts`. URL selections take precedence when editing a
search, while valid drafts are retained for the current browser session.

### Site typography

The original DM Sans and Playfair Display webfonts are served locally with
their original weights and fallback stacks. Georgia-based titles and the
brand mark use the original system font stacks. The main desktop and mobile
navigation links use the bundled Source Sans 3 webfont.

See [the saved original configuration](TYPOGRAPHY_BASELINE.md) for the original
font import and role details.
