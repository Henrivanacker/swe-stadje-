# Hosten op Render.com (stap voor stap)

1. Maak een gratis account op github.com en een nieuwe repository (bv. `swe-city`).
2. Pak deze zip uit en upload ALLE bestanden naar die repository (package.json, server.js, render.yaml, de map `public`, ...).
3. Ga naar render.com, maak een account, klik **New → Web Service** en kies je GitHub-repository.
4. Instellingen (als ze niet automatisch ingevuld zijn):
   - Runtime: Node
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Plan: Free
5. Klik **Create Web Service**. Na ongeveer 2 minuten krijg je een link zoals `https://swe-city.onrender.com`.
6. Open de link, maak een account (naam + pincode), klik **Spelen** en deel de link + kamercode met je vrienden.

## Goed om te weten
- Gratis plan: de server gaat na ~15 min zonder bezoekers slapen; de eerste keer laden duurt dan ~50 s.
- Gratis plan bewaart `data.json` NIET bij herstart of nieuwe deploy: geld, auto's en kleding kunnen dan verdwijnen. Voor blijvende opslag: betaald plan, een Disk koppelen op `/data` en omgevingsvariabele `DB_FILE=/data/data.json` zetten.
- WebSockets werken automatisch (wss:// over https). Geen extra instellingen nodig.
- Lokaal testen: `npm install` en `npm start`, dan http://localhost:3000.
