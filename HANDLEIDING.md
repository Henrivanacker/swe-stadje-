# SWE CITY: PARIJSJE – handleiding

## Lokaal starten (laptop)
1. Installeer Node.js 18+ (nodejs.org).
2. In deze map: `npm install` en dan `npm start`.
3. Open http://localhost:3000, kies een personage, naam + pincode, klik **Spelen**. Je krijgt een kamercode.

## Online met vrienden (gratis/goedkoop)
**Render.com**: zet de map op GitHub → New → Web Service → Build `npm install`, Start `npm start`. Je krijgt een https-link; stuur die + de kamercode naar je vrienden. (Gratis plan slaapt in; voor blijvende opslag een Disk koppelen en env `DB_FILE=/data/data.json` zetten.)
Alternatief: Railway/Fly.io (zelfde stappen), of lokaal met `ngrok http 3000`.

## Spelen op gsm
Open dezelfde link in Safari/Chrome. Joystick links, sleep rechts voor de camera, knoppen E / SPRINT / GAS / REM. Laptop en gsm zitten in dezelfde kamer als ze dezelfde code gebruiken.

## Besturing
WASD/pijltjes, Shift sprint, E interactie (winkels, auto in/uit), Enter chat, muis slepen = camera, Spatie = handrem.

## Economie
Start: €0. Verdien geld bij McDonald's (bezorging, €80), stort/neem op bij de bank, koop auto's en kleding. Alles staat server-side in `data.json` (account = naam + pincode).

## Update 2
- Nieuwe personages: Mattizzz, Henri de Marezz, Arthur. Showroom met podium en spot op het startscherm.
- Springen (Spatie / SPRING), hurken (C of Ctrl).
- Winkels binnengaan (E bij de gele zuil): dealer, kledingwinkel, McDonald's, bank. Aankopen doe je bij de toonbank, deur = E bij de groene deur.
- Bankoverval: in de bank bij de kluis (rechts) E drukken, 6 s wachten, E opnieuw. Cooldown 10 min (server). Wanted ★ 3→4; politie achtervolgt je buiten; ga binnen of verdwijn en de sterren dalen elke 40 s. Word je gepakt: 30% boete.

## Update 3 – wapens, PvP, jobs
- **Wapenwinkel** (blok rechts van de dealer, E bij de gele zuil): Pistool, AK-47 (game), Sniper met scope, Rocket launcher. Het zijn fictieve spelwapens.
- **Bediening PC:** klik op het scherm = muis vastzetten, muis = richten, linkermuis = schieten, rechtermuis = zoomen (sniper = scope), 1-4 = wapen kiezen, 0/H = wegsteken, R = herladen, V = PvP aan/uit, E bij een NPC met wapen = overvallen.
- **Gsm:** FIRE, ZOOM, WISSEL, LAAD en PvP-knoppen; wapens ook via de balk onderaan.
- **PvP is standaard UIT.** Alleen spelers met PvP aan kunnen elkaar raken. Na een dood: respawn na 3 s met 4 s bescherming; de winnaar krijgt 20% van het contante geld van de verliezer. Uitzetten kan niet binnen 10 s na een gevecht. Health herstelt langzaam.
- **Jobcentrum** (links van de dealer): taxi, koerier (tijdrit met limiet), vuilnisophaler, vrachtwagen, bus, bezorger. McDonald's: bezorger + kassa overvallen (cooldown 5 min). Bank: overval (cooldown 10 min).

## Update 4 – kaart, race, supermarkt, smokkelmissies
- **Kaart:** M (of KAART op gsm). Klik op de kaart of kies een plaats uit de zoeklijst: je krijgt een pin, een blauwe route over de wegen (ook in 3D en op de minimap), afstand en geschatte tijd bovenaan.
- **Racebaan** (links van de bank): maak een race met inzet €100/500/1000/5000, anderen doen mee, de host start. Je moet een eigen auto hebben. Ringweg met 9 checkpoints; de eerste die ze allemaal haalt wint de volledige pot (server regelt de inzetten).
- **Rondkijken:** de muis wordt vastgezet bij het starten of een klik; Esc geeft de muis vrij.
- **Supermarkt** (z=90): eten/EHBO kopen en de kassa overvallen (cooldown 4 min).
- **Smokkelmissies** (Jobcentrum, fictief): pakketten ophalen of 3 adressen rondbrengen; het ophalen geeft wanted-sterren.
- Stad: bomen, zebrapaden, verkeerslichten, geparkeerde auto's, lage winkels en glazen torens, café-terras bij de Eiffeltoren, wolken.
