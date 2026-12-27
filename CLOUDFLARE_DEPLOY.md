# Deploying to Cloudflare Pages via GitHub

This project is pre-configured to build and deploy cleanly on **Cloudflare Pages** when connected to a **GitHub** repository.

## 1. Push this project to GitHub
- Click **GitHub** in AI Studio to push/sync this repository, or upload/push the project files to a new GitHub repo.

## 2. Connect GitHub to Cloudflare Pages
1. Open the **Cloudflare Dashboard** → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
2. Authorize GitHub and select your repository.
3. Enter these exact build settings:
   - **Framework preset**: `Vite`
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
   - **Production branch**: `main` (or your default branch)
4. Add an environment variable (recommended):
   - **Variable name**: `NODE_VERSION`
   - **Value**: `20`
5. Click **Save and Deploy**.

## 3. Included Cloudflare configuration files
- `public/_redirects` — Handles single-page application (SPA) fallback routing (`/* /index.html 200`).
- `public/_headers` — Adds security headers (`X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`) and long-term caching for static assets.
- `wrangler.toml` — Declares `pages_build_output_dir = "dist"` for CLI or Wrangler deploys (`npx wrangler pages deploy dist`).
- `.node-version` — Pins Node.js 20 for reproducible GitHub builds.

## 4. Shared Cloud Database (Firebase Firestore)
- All applications, status updates, registered users, and portal settings (including your live **Apply Now** link and markup rates) are stored centrally in **Cloud Firestore** — NOT inside individual browsers.
- Every visitor on desktop, mobile, AI Studio, or Cloudflare Pages connects to the same shared database.
- **Important after your first Cloudflare Pages deploy**: Open the **Firebase Console** → **Authentication** → **Settings** → **Authorized domains**, and add your new Cloudflare Pages domain (e.g. `your-site.pages.dev`) so **Continue with Google** sign-in works seamlessly on the live domain.
- Your permanent administrator accounts (`moeezjutt2000@gmail.com` and `abdulwadood5478@gmail.com`) automatically see **all submitted applications together** in the Admin Control Center.

