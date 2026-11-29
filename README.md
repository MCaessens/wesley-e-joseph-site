# wesleyejoseph.com

Herbouwde auteurswebsite van Wesley E. Joseph: [Astro](https://astro.build) (volledig statisch) met licht/donker thema, Material Symbols-iconen en een Cloudflare Pages Function voor de nieuwsbriefinschrijving (contact naar SendGrid Marketing, spamcontrole met Cloudflare Turnstile). De bezoekerstekst is Engels, zoals op de oude site.

## Ontwikkelen

```bash
npm install
npm run dev          # http://localhost:4321 (zonder nieuwsbrief-API)
npm run build        # output in dist/
npm test             # tests van de nieuwsbrief-API
npm run preview:cf   # build + Cloudflare-omgeving met API en headers, http://localhost:8788
```

Voor `preview:cf`: kopieer `.dev.vars.example` naar `.dev.vars`. Daarin staat Cloudflare's Turnstile-testsleutel, die altijd slaagt. Zonder `SENDGRID_API_KEY` antwoordt de API na de spamcontrole met 503 en toont het formulier "Something went wrong whilst signing up"; vul de sleutel in om echt in te schrijven.

- Teksten staan in `src/pages/*.astro`.
- Auteursgegevens, menu, sociale media en de boeken staan in `src/data/site.ts`. Foto's en covers staan in `src/assets/` en worden bij de build verkleind naar WebP.
- URL's zijn dezelfde als op de oude site (`/books`, `/newsletter`, `/contact`). Cloudflare Pages stuurt `books.html` zelf door naar `/books`.
- Lettertypes: Cinzel en Cinzel Decorative via `@fontsource` (zelf gehost, zoals de oude `.ttf`-bestanden). Merkiconen komen uit `mdi`; TikTok, Threads en X staan niet in `mdi` en komen uit `simple-icons`.

## Hosten op Cloudflare Pages

1. **SendGrid**: gebruik hetzelfde SendGrid-account als de oude Azure Function (`wesley-author-site`, instelling `SendGrid__Key`), dan blijven de bestaande inschrijvingen gewoon staan. Maak een API-sleutel met (minstens) *Marketing*-rechten. Staan de inschrijvingen in een aparte lijst (Marketing → Contacts → Lists), noteer dan het lijst-id uit de URL van die lijst.
2. **Turnstile**: Cloudflare-dashboard → Turnstile → widget toevoegen voor `wesleyejoseph.com` (modus *Managed*). Je krijgt een site key (publiek) en een secret key.
3. **Pages-project**: Workers & Pages → Create → Pages → koppel de GitHub-repo `MCaessens/wesley-e-joseph-site`, productiebranch `main`.
   - Build command `node scripts/cloudflare-build.mjs`, output directory `dist`. Node-versie komt uit `.node-version`.
   - `functions/` wordt automatisch de API (`/api/sign-up`); `public/_headers` zet de beveiligingsheaders (strikte CSP, met Turnstile toegelaten) en de caching. `404.html` wordt automatisch gebruikt.
4. **Variabelen** (Settings → Variables and Secrets, voor Production én Preview):
   - `SKIP_DEPENDENCY_INSTALL` = `1` en `GH_DEPS_TOKEN` (secret): leestoken voor de private repo `@mcaessens/cookie-consent`; het buildscript installeert zelf.
   - `PUBLIC_TURNSTILE_SITE_KEY`: de site key. Nodig tijdens de build; zonder breekt de build op Cloudflare bewust af.
   - `TURNSTILE_SECRET_KEY` (secret)
   - `SENDGRID_API_KEY` (secret)
   - `SENDGRID_LIST_ID` (optioneel): id van de nieuwsbrieflijst. Zonder komt een inschrijving enkel in *All Contacts*.
5. **Eigen domein**: Pages-project → Custom domains → `wesleyejoseph.com` (en `www.wesleyejoseph.com`). Cloudflare toont welke DNS-records er moeten komen in plaats van de GitHub Pages-records.

### Overstap van GitHub Pages

De live site draait nu op GitHub Pages vanaf `main`. Zodra deze PR gemerged is, staat er op `main` geen kant-en-klare `index.html` meer, dus GitHub Pages toont dan geen werkende site. Volgorde:

1. Maak het Pages-project (stap 1–4) en controleer de preview-deploy van deze branch.
2. Merge de PR; Cloudflare bouwt `main`.
3. Zet meteen het eigen domein over (stap 5) en zet daarna GitHub Pages uit (repo → Settings → Pages → *None*).
4. Test een inschrijving op de live site en kijk ze na in SendGrid.
5. Zet de oude Azure Function `wesley-author-site` uit zodra alles werkt.

## Nog na te kijken door de klant

- **Verouderde tekst**: "His first novel releases in September 2024" (About) en "Release: September 2024" (Books) staan er nog zoals op de oude site. Het boek is ondertussen uit.
- **Owlbound by Winter's Beak**: de titel stond op de oude site als "Winters's"; aangepast naar de titel op de cover.
- **Nieuwe teksten**: de korte zin onder de naam in de footer ("Author of young adult fantasy. Creator of magical worlds and characters by night."), de knoppen ("Discover the books", "Find Owlbound", "Watch on Twitch"), de nieuwsbriefband onderaan elke pagina, en de alt-teksten van foto en covers.
- **Privacy- en cookiebeleid**: nieuw. Er staat geen adres in, enkel naam en e-mailadres; SendGrid en Cloudflare staan als verwerkers vermeld.
- **Spamcontrole**: hCaptcha is vervangen door Cloudflare Turnstile.
- **X/Twitter**: de link gaat nog naar `twitter.com/Cobblewobbles` (wordt doorgestuurd naar x.com).
