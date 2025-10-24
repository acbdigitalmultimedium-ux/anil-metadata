# anil metadata — Live Deploy Package

One-click friendly deploy to **Render** (backend) + **Vercel** (frontend). Free-tier compatible.

## 1) Push to GitHub
Create a new GitHub repo and upload this folder (both `client/` and `server/`).

## 2) Deploy Backend (Render)
1. Go to https://render.com → New → Web Service
2. Select the **server** directory from your repo
3. Settings:
   - Runtime: Node 18+
   - Build Command: `npm i`
   - Start Command: `npm start`
   - PORT env will be provided by Render (we also listen on 8787 fallback)
4. (Optional) Environment Variables:
   - `OPENAI_API_KEY` (if you want OpenAI)
   - `GOOGLE_API_KEY` (if you want Gemini)
5. Deploy → You’ll get a URL like: `https://anil-metadata-server.onrender.com` (you can rename to match)

## 3) Deploy Frontend (Vercel)
1. Go to https://vercel.com → Add New Project → Import **client** folder
2. Build Command: `npm run build`
3. Output Directory: `dist`
4. Environment Variable:
   - `VITE_API_BASE` = your Render backend URL (e.g. `https://anil-metadata-server.onrender.com`)
5. Deploy → You’ll get something like `https://anil-metadata.vercel.app`

## 4) Free Domain (Freenom) → point to Vercel
1. Get a free domain at https://www.freenom.com (e.g. `anilmetadata.tk` or `.ml`)
2. In Freenom → Manage Domain → **DNS Management**
3. Add **CNAME** records:
   - `www` → `cname.vercel-dns.com`
   - (optional) root `@` → ALIAS/ANAME to your Vercel domain if registrar supports; otherwise set URL forwarding from root to `www`
4. In Vercel Project → Settings → Domains → add `www.yourdomain.tld`
5. Wait DNS to propagate → Done. Now everyone can visit your custom link.

## 5) Local Dev (optional)
Backend:
```bash
cd server
npm i
cp .env.example .env   # add keys if needed
npm run dev
```
Frontend:
```bash
cd client
npm i
cp .env.example .env   # set VITE_API_BASE to http://localhost:8787
npm run dev
```

## Notes
- If you don't set any API keys, the app still works with a simple fallback generator.
- CORS is open on the server for easy testing. For production, replace `'*'` with your frontend origin.
- You can customize UI text/branding in `client/src/ui/App.jsx`.
