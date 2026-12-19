# Vzory, které rostou

Hravá webová aplikace, která dítě kolem 6–7 let uvádí do světa vizualizovaných
matematických vzorů: opakující se vzory, sudá a lichá čísla, symetrie,
posloupnosti, Pascalův trojúhelník, fraktální strom a finále s Mandelbrotovou
a Juliovou množinou. Cellphone-first
(mobil na výšku je hlavní zařízení), klidný pastelový design, žádný časovač,
žádné prohry — nejdřív předpověď, pak odhalení.

## Stanice

1. **Korálkový náhrdelník** — opakující se vzory ABAB / ABB / AAB, vlastní vzor
2. **Páry a lichý kamarád** — sudá a lichá čísla jako párování ponožek
3. **Zrcadlová zahrada** — osová symetrie, živé zrcadlení
4. **Schody z teček** — posloupnosti +1 / +2, trojúhelníková a čtvercová čísla
5. **Pascalova pyramida** — stavění cihliček; obarvení sudých a lichých
   ve 32 řádcích odhalí Sierpińského trojúhelník
6. **Rostoucí strom** — fraktální strom, hloubka a úhel větvení
7. **Mapa kouzel (Nekonečná zahrada)** — finále plné verze:
   - *Mapa kouzel*: Mandelbrotova množina jako mapa, Juliova jako kouzelná
     květina; dítě táhne semínko po mapě a květina se živě přetváří
     (uvnitř drží pohromadě, venku se rozpadne na prach), pinch/dvojťuk
     zoom prakticky donekonečna (perturbační teorie, viz níže), celá
     obrazovka pro mapu i květinu a řízená „Výprava do hloubky“ až
     k zoomu 10¹⁷×
   - *Galerie nekonečna*: Kochova vločka, Sierpińského koberec, dračí
     křivka, Hilbertova křivka, Barnsleyho kapradina, Apolloniovy kruhy
8. **Kouzelná dílna** (v2.8, lepivý živý náhled v2.9, hluboký zoom v2.10, do 10⁶⁰× v2.13) — dítě si fraktál namíchá samo: řízené úkoly
   s predikcí (Lístková květina = Multibrot, Hořící loď, Zrcadlový
   trojúhelník = Tricorn, Tři rybníky = Newtonův fraktál pro z³ − 1),
   volná dílna s ingrediencemi (mocnina 2–5, zrcadlo, přeložení papíru),
   číselná vrstva (předpis, semínko c, iterace), živý editor vlastního
   předpisu pro zvědavé (bezpečný mini-jazyk, parser → AST → GLSL, žádné
   eval; příklady Phoenix a Lambda; čipová klávesnice stavebních kamenů,
   předpis se použije sám, jakmile je platný), Moje galerie výtvorů
   (localStorage),
   stažení PNG a sdílení receptu kódem i odkazem (`#dilna=…`).
   Při scrollování k ovládání se mapa i květina zmenší do lepivého
   proužku „Živý náhled“ nahoře (ťuknutí vrátí k velkým oknům), takže
   každá úprava je vidět okamžitě. Fullscreen a gesta sdílí s Mapou
   kouzel a od v2.10 i hluboký zoom (od v2.13 do 10⁶⁰×): duální
   perturbační teorie nad AST předpisu (každý podvýraz nese hodnotu na
   referenční dráze + přesnou deltu pixelu; delta přeškálovaná
   exponentem, reference na CPU v BigInt fixed-point, jejíž přesnost
   roste s hloubkou) funguje pro ingredience i vlastní předpisy
   (Phoenix, Lambda). Newtonovy rybníky mají poctivý strop ~10¹²×
   (rozhodnutí o rybníku zesiluje float32 zaokrouhlení reference).
   Záložní renderery (WebGL1/Canvas2D) mají strop ~10⁵×. V hloubce se
   obraz vykresluje progresivně (náhled → doostření, indikátor
   „Počítám hlubinu…“).

Každá stanice má příběh „Kde to žije?“ (ilustrovaná interaktivní scéna
z praxe/přírody) a předčítání instrukcí nahlas (🔊).

## Technologie

- Plain **Svelte 5** (bez SvelteKitu) + **Vite** + **TypeScript**
- DOM/SVG-first stanice, Canvas pro strom a část galerie, WebGL2 fragment
  shader pro Mandelbrotovu/Juliovu množinu (zálohy WebGL1 a Canvas2D)
- Hluboký zoom Mapy kouzel: perturbační teorie — referenční orbita středu
  pohledu v BigInt fixed-point na CPU (`src/lib/bigfixed.ts`, střed 640
  bitů, přesnost orbity roste s hloubkou), pixely jako malé odchylky δ
  v shaderu přeškálované exponentem (δ = δ̂ · 2^-E, per-pixel
  renormalizace — žádná float32 subnormální čísla), rebasing proti
  glitchům. Škálování δ přes exp2 s ochranou nuly (bitový trik
  intBitsToFloat na Mali-G715 kreslil tmu — v2.11/v2.12 rollback,
  diagnostika diag.html, oprava v2.13). Od v2.14 dvě cesty: do zoomu
  10³³× nepřeškálovaná δ (rychlejší, jako v2.10), hlouběji exp2
  přeškálování — měření na Mali-G715 ukázalo přeškálovanou cestu
  1,6–2× pomalejší. Zoom až 10⁶⁰×; prakticky
  dřív narazí výkon/iterace
  (adaptivní strop 16 000, progresivní vykreslení v hloubce).
  Souřadnice hlubokých cílů výpravy počítá `tools/find-nucleus.mjs`
- Systémové tlačítko Zpět (Android) přes History API (`src/lib/back.ts`):
  zavře panel/formulář/galerii/pseudo-fullscreen, ze stanice vrátí na
  mapu, na mapě aplikaci opustí
- `vite-plugin-singlefile`: výsledný `dist/index.html` je jeden offline
  soubor, funguje i z `file://`
- PWA vrstva ručně jako v ostatních hrách: `public/sw.js`,
  `manifest.webmanifest`, `icon.svg`, in-game instalace, update bar,
  „☕ Kup mi kafe“ QR panel, nenápadný odkaz na zálohu
- Postup dítěte v `localStorage`, jen jemné interakční zvuky (WebAudio)
- Předčítání instrukcí nahlas (české TTS přes `speechSynthesis`, tlačítko 🔊
  u každé instrukce; bez českého hlasu fonetický přepis jako v Čti a obleč)

## Vývoj

```bash
npm install
npm run dev      # vývojový server
npm test         # Vitest — matematická logika a příprava textu pro TTS
npm run check    # svelte-check (typy)
npm run build    # dist/ + kopie do repo-upload/
npm run verify   # headless ověření: screenshoty, kliky, offline, update, záloha, file://
```

Screenshoty z ověření se ukládají do `shots/`. Ladicí parametry pro přímý
skok do stavu: `?station=pascal&rows=32&color=1`, `?station=strom&depth=8`,
`?station=kouzla`, `?station=kouzla&tab=galerie&fractal=kapradina`,
`?station=kouzla&gl=off` (Canvas záloha místo WebGL),
`?station=kouzla&cx=…&cy=…&scale=1e-20` (hluboký pohled mapy; `jcx/jcy/jscale`
pro květinu), `?fs=pseudo` (pseudo-fullscreen jako na iOS).
Hluboký zoom ověřuje `node tools/verify-deep.mjs` (screenshoty 10⁹–10³¹×).

## Publikování (GitHub Pages)

Složka `repo-upload/` obsahuje hotové soubory (`index.html`, `sw.js`,
`manifest.webmanifest`, `icon.svg`, `README.md`). Postup:

1. Vytvořit prázdné veřejné repo na GitHubu (např. `Vzory-ktere-rostou`).
2. Nahrát do něj obsah `repo-upload/`.
3. V Settings → Pages zapnout publikování z větve `main`, kořen `/`.
4. Otevřít adresu `https://<uzivatel>.github.io/<repo>/` a ověřit verzi
   v patičce aplikace.

**Při každé nové verzi** zvýšit číslo cache v `public/sw.js`
(`vzory-v16` → `vzory-v17` …) a verzi v `src/App.svelte` (`VERSION`),
jinak se nainstalované aplikaci update bar nenabídne.
