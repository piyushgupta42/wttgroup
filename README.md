# WTT Group

Next.js website and content management application for WTT Group.

## Local development

1. Use Node.js 22 and install dependencies with `npm ci`.
2. Copy `.env.example` to `.env.local` and fill the required values.
3. Start the application with `npm run dev`.

## Production configuration

Set these values in the hosting provider's secret/environment settings. Do not commit `.env.local` or credentials.

| Variable | Required | Purpose |
| --- | --- | --- |
| `MONGODB_URI` | Yes | MongoDB connection string. Restrict database network access and use a dedicated database user. |
| `ADMIN_USERNAME` | Yes | Admin login name. |
| `ADMIN_PASSWORD` | Yes | Strong, unique admin password. |
| `ADMIN_SESSION_SECRET` | Yes | Random secret of at least 32 characters. |
| `UPSTASH_REDIS_REST_URL` | Yes | Distributed rate limiting for admin login and public enquiries. |
| `UPSTASH_REDIS_REST_TOKEN` | Yes | Upstash REST token. |
| `SMTP_USER` | Yes for contact mail | Gmail Workspace sender address. |
| `SMTP_PASSWORD` | Yes for contact mail | Google App Password, stored only as a secret. |
| `SMTP_HOST` | Gmail SMTP | `smtp.gmail.com`. |
| `SMTP_PORT` | Gmail SMTP | `465` (TLS) or `587` (STARTTLS). |
| `CONTACT_RECEIVER_EMAIL` | No | Defaults to `info@wttgroup.in`. |
| `UPLOADS_DIR` | Hosting-dependent | Upload directory. Use persistent storage for hosted deployments. |
| `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` | Maps | Browser key restricted by website referrer and Maps APIs. |
| `NEXT_PUBLIC_GOOGLE_MAP_ID` | Maps | A production Google Maps map ID. |

Production admin login and contact submissions fail closed if Upstash credentials are missing. Configure them before launch; do not remove these checks to work around missing rate limiting.

### Persistent image uploads

Uploaded images are written to `UPLOADS_DIR`. The default `./public/uploads` path is suitable for local development. Hosted filesystems can be temporary, so attach persistent storage and set `UPLOADS_DIR` to its mount directory. For the existing Render service, mount a persistent disk at `/var/data` and set `UPLOADS_DIR=/var/data/uploads`. The application serves images from that directory at their existing `/uploads/<folder>/<filename>` paths.

If the current deployment already has uploaded files on its temporary disk, copy them to the persistent disk before replacing the service; a redeploy can remove files that exist only on the temporary filesystem.

### Release checks

Run `npm run check` to lint, typecheck, and create a production build. Run `npm run audit:production` to check production dependencies for high and critical advisories. The `/api/health` endpoint returns HTTP 200 when MongoDB is reachable and HTTP 503 otherwise; use it as the hosting health-check path.

Run the production server with `npm start` after a successful build.
