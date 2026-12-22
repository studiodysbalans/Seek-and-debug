# Generator podstron i wydajność

### Generator w Pythonie (DZIAŁA, strona klienta)
Kiedy: wiele podstron ze wspólnym nagłówkiem, stopką i menu, dwie wersje językowe, statyczny hosting.
Jak: `tools/build.py` uruchamia `tools/gen.py` osobno dla PL i EN i zapisuje gotowe HTML do `site/`. Cloudflare niczego nie buduje.

Warto przenieść:
- Treść w danych, szkielet w jednej funkcji `page(...)`.
- HTML w `site/` jest wynikiem. Nie edytuj go ręcznie i zapisz to w CLAUDE.md.
- Jedna flaga włącza `canonical`, `hreflang` i sitemap dopiero po podpięciu docelowej domeny.
- `lastmod` zmienia się tylko, gdy zmieniła się treść `<main>`.
- `llms.txt` z tych samych danych co strony. Zdania wpisane na sztywno się starzeją.
- `?v=hash` do CSS i JS z treści pliku.
- CSP z hashami skryptów inline liczonymi przy buildzie.
- Teksty EN pisane osobno, nie tłumaczone automatycznie.

Kiedy nie: przy kilku stronach albo gdy projekt ma już Astro. Tam wspólny układ daje framework. Zobacz następny wpis.

### Podstrony z plików JSON w Astro (DZIAŁA, 22.12.2026, strona z intrem 3D)

**Kiedy:** projekt ma już Astro, a kolejne podstrony mają to samo tło, menu i stopkę, w dwóch językach. Przy zwykłym statycznym HTML bez frameworka lepszy jest generator w Pythonie (strona klienta).

**Objaw:** każda nowa podstrona oznaczała kopiowanie układu, dwa pliki tras (EN i PL), ręczne `hreflang` i dane strukturalne. Łatwo było zapomnieć o jednym języku.

**Rozwiązanie:** jedna podstrona to jeden plik JSON z oboma językami. Resztę składa jeden układ.

```
new-page.mjs  ->  src/content/pages/<id>.json  ->  check-pages.mjs  ->  [...slug].astro  ->  SubPage  ->  GlassPage  ->  HTML (EN + PL)
```

| Element | Rola |
|---|---|
| `src/content/pages/<id>.json` | Cała treść: `id`, `type`, `routes.en`, `routes.pl`, a dla każdego języka `title`, `description`, `h1`, `lead`, `sections[]` (`h2` i `text[]`) |
| `src/lib/pages.ts` | Wczytuje wszystkie pliki przez `import.meta.glob`. Nowego pliku nie trzeba nigdzie dopisywać |
| `src/pages/[...slug].astro` | Jedna trasa dla wszystkich podstron i obu języków (`getStaticPaths`) |
| `src/layouts/SubPage.astro` | Nagłówek, lead, sekcje i dane strukturalne według `type` |
| `src/layouts/GlassPage.astro` | Tło, szyba, strzałki, przycisk "Cofnij". Wygląd zmienia się tylko tutaj |
| `src/i18n/utils.ts`, `alternate()` | Przełącznik języka i `hreflang` same znajdują drugi adres tej podstrony |
| `scripts/new-page.mjs` | Zakłada szkielet |
| `scripts/check-pages.mjs` | Sprawdza pliki przed każdym buildem |

**Nowa podstrona w PowerShellu:**

```powershell
npm run new:page -- oferta offer oferta WebPage   # id, adres EN, adres PL, typ
# uzupełnij src/content/pages/oferta.json
npm run check:pages
```

Powstają `/offer/` i `/pl/oferta/`. Typy: `WebPage`, `AboutPage`, `CollectionPage`, `Service`.

**Co pilnuje kontrola przed buildem:**
- oba języki mają tytuł, opis, `h1` i co najmniej jedną pełną sekcję,
- adres jest poprawny i nie jest już zajęty,
- w treści nie ma znaczników HTML ani czegoś, co wygląda na klucz lub hasło,
- nie ma długich myślników.

Błąd zatrzymuje build, więc niedokończona strona nie trafi na produkcję.

**Co warto przenieść do innego projektu:**
1. Oba języki w jednym pliku. Brak tłumaczenia widać od razu, a adresy nie rozjeżdżają się.
2. Treść jako zwykły tekst, nigdy HTML. Dzięki temu wygląd zmienia się w jednym miejscu, a treść może bezpiecznie dopisywać agent.
3. Kontrola wpięta w `build`, nie jako osobny krok, o którym trzeba pamiętać.
4. Jedna trasa zbiorcza zamiast pliku na każdą stronę i język.

**Pułapki:**
- Szkielet z `new:page` jest pusty i celowo nie przechodzi kontroli. Dopóki go nie uzupełnisz, `npm run build` nie zadziała dla całej strony.
- Kontrola nie sprawdza pustego `lead`. Taka strona się zbuduje, tylko bez wprowadzenia.
- Kolejność strzałek (Identity, Projects, About, Contact) jest wpisana ręcznie w `GlassPage.astro`. Nowa podstrona nie pojawi się w niej ani w menu sama.
- Kontrola sekretów łapie też zwykłe słowa: "secret", "password" czy "authorization" w angielskiej treści zatrzyma build.
- Kontrola nie sprawdza, czy adres PL zaczyna się od `/pl/`. Przy ręcznej edycji `routes` łatwo to przeoczyć.
- Strona działa na `ClientRouter`. Skrypt dodany do układu musi startować na `astro:page-load` i sprzątać na `astro:before-swap`, inaczej zadziała tylko po pierwszym wejściu.

**Czego jeszcze nie ma (nie obiecywać):** obrazów, galerii, linków i przycisków w treści, kafli projektów. Sekcja to dziś wyłącznie nagłówek i akapity.

**Kierunek rozbudowy (HIPOTEZA, do decyzji):** sekcja dostaje pole `kind`, np. `text`, `gallery`, `link`, a każdy rodzaj ma własny komponent. Dotychczasowe pliki bez `kind` dalej znaczą `text`.

**Sprawdzone na:** `check:pages` przechodzi dla trzech podstron (about, identity, photo) w obu językach.

### Fonty a LCP i CLS (zmierzone, 1.12.2026)
- Preload tylko fontu nagłówka z pierwszego ekranu. Trzy preloady spowalniały LCP.
- Przycięcie fontów do łaciny i polskich znaków dało mniej więcej połowę wagi. Sprawdź, czy licencja na to pozwala, i zmień nazwę pliku.
- Skok tekstu przy podmianie fontu: font zastępczy z `size-adjust` i `ascent-override`. CLS spadł z 0,23 do 0,004.
- Wymiary `width` i `height` przy obrazach. Klasy układu ustawiaj w HTML albo małym skryptem inline, nie po załadowaniu.

### Pułapki CSS i JS
- Zmienna CSS odwołująca się do samej siebie jest nieważna i po cichu psuje całą skalę.
- Jeden duży plik JS z `var`: nowa zmienna nadpisuje cudzą. Dawaj przedrostek modułu.
- SVG z `<text>` gubi litery. Zamień tekst na krzywe.

### Astro `ClientRouter`: skrypty i style po przejściu (DZIAŁA, strona z intrem 3D, 21-22.12.2026)
Objaw: po przejściu na podstronę znika menu, przycisk reaguje podwójnie albo wraca domyślny motyw. Po odświeżeniu wszystko działa.
Przyczyna: moduły uruchamiają się raz, a przejście podmienia dokument bez przeładowania.
Rozwiązanie:
- Start na `astro:page-load`, sprzątanie na `astro:before-swap` (`AbortController`, timery, `requestAnimationFrame`).
- `<script is:inline>` potrzebuje `data-astro-rerun`.
- Atrybuty na `<html>` (np. motyw) ustaw ponownie w `astro:after-swap`.
- Tło wspólne dla podstron daj pod `transition:persist`, inaczej miga.

### Styl z jednego komponentu Astro psuje inne strony (DZIAŁA, 21.12.2026)
Objaw: podstrony nie dają się przewijać, choć blokada dotyczy tylko strony startowej.
Przyczyna: `:global(html:not(.x)) { overflow: hidden }` trafił do wspólnego CSS i działał wszędzie tam, gdzie klasy `.x` nie było.
Rozwiązanie: w regułach globalnych wymagaj obecności klasy (`html.gate:not(.gate-done)`), nie samego jej braku.
Podobna pułapka: treść z `set:html` nie dostaje stylów komponentu, trzeba użyć `:global()` pod klasą rodzica.

### Zależności
Projekt po przerwie: przed pracą sprawdź podatności i wersje (`npm audit`, w tym Vite). Nie kopiuj starego `package.json` do nowego projektu.
