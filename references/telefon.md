# Telefon, głównie iPhone

### Strona zjeżdża o kilka ekranów po tapnięciu w pole (przyczyna zmierzona, strona klienta, 30.11.2026)
Przyczyna: klawiatura skraca okno, a sekcje w `svh` kurczą się nad formularzem.
Rozwiązanie: wysokości jako `calc(N * var(--u))`, gdzie `--u: 1svh`. Na czas edycji pola (tylko `pointer: coarse`) zamroź `--u` w pikselach, a ok. 350 ms po wyjściu z pola przywróć.
Status: WDROŻONE, sprawdzone w emulacji.

### Klawiatura przełącza układ na komputerowy (WDROŻONE, 30.11.2026)
Przyczyna: z klawiaturą ekran ma proporcję ok. 1:1, a układ zależał tylko od `min-aspect-ratio`.
Rozwiązanie: dodaj warunek szerokości, np. `(min-aspect-ratio: 1/1) and (min-width: 700px)`, tak samo w CSS i w JS.

### Strona skacze przy dotykaniu akordeonu (DZIAŁA, 13.11.2026)
Przyczyna: `scrollBy` w pętli `requestAnimationFrame`, który miał "trzymać" panel w miejscu.
Rozwiązanie: usuń. Nie steruj przewijaniem z JS w odpowiedzi na dotyk.

### Tekst łamie się w każdej klatce rozwijania karty (DZIAŁA)
Daj tekstowi stałą, docelową szerokość, a karta niech go tylko odsłania.

### Hover przesuwa sąsiednie elementy (DZIAŁA)
Powiększaj przez `transform: scale`, nie przez padding i margines. Hover tylko w `@media (hover: hover) and (pointer: fine)`.

### Pełny ekran i ikona na ekranie początkowym
- Strona na iPhonie nie wymusi pełnego ekranu ani orientacji. Obejście: Safari, "Dodaj do ekranu początkowego" i `display: fullscreen` w manifeście.
- Niechciane powiększanie przy podwójnym tapnięciu: `touch-action: manipulation` na danym elemencie. Zostaw powiększanie dwoma palcami.

### Pasek pod stroną uruchomioną z ikony na iPhonie (DZIAŁA, iPhone, 23.12.2026, gra PWA)
Objaw: gra otwarta z ekranu początkowego ma na dole pusty pasek, w Safari go nie ma. Występuje z `viewport-fit=cover` i `black-translucent`.
Przyczyna 1: iOS podaje `innerHeight`, `100dvh` i `height: 100%` mniejsze od ekranu o pasek stanu (na iPhonie 15 Pro Max 59 px). Zgłoszenia WebKit: 254868, 313800, 336512.
Przyczyna 2, własna: sama gra miała już pełną wysokość, ale `body` z `height: 100%` i `overflow: hidden` przycinało ją do krótszego okna.
Rozwiązanie:
- Gdy `navigator.standalone === true`, weź wysokość z `screen` (dłuższy bok w pionie, krótszy w poziomie) i zapisz w `--app-h`. Tylko gdy różnica wynosi do ok. 130 px, bo większa to okno na iPadzie.
- Tę samą wysokość dostają `html`, `body`, kontener gry i nakładki `position: fixed`.
- Przelicz po `resize`, `orientationchange`, `pageshow` i po wyjściu z pola tekstowego.
- Tło `html` w kolorze gry, żeby ewentualna resztka nie była biała.
Nie działało: wysokość ustawiona tylko na kontenerze gry. W poziomie pomogło, w pionie pasek został.
Test bez telefonu: okno 932 px, podmienione `innerHeight` na 873 i `html { height: 873px !important }`. `document.elementFromPoint` tuż nad dolną krawędzią musi trafić w grę. Sam `offsetHeight` kontenera nie wystarczy, bo nie widzi przycięcia.
Sprawdzone na: iPhone 15 Pro Max, pion i poziom, oraz emulacja w Chrome.

### Kilka wideo naraz przycina (WDROŻONE)
Odtwarzaj tylko warstwy, które zaraz będą widoczne. Zakryte ukryj i zatrzymaj.

### Tło podskakuje przy przewijaniu (DZIAŁA, 21.12.2026)
Przyczyna: pasek adresu zmienia wysokość okna, a tło `position: fixed` skaluje się razem z nim.
Rozwiązanie: `height: 100lvh` zamiast `inset: 0`, na stronie `overscroll-behavior-y: none`.

### Element `fixed` przykleja się do rodzica zamiast do okna (DZIAŁA, 21.12.2026)
Przyczyna: `backdrop-filter`, `filter` lub `transform` na rodzicu tworzy nowy układ odniesienia.
Rozwiązanie: wynieś element poza tego rodzica.

### Ozdoba ukryta dla czytników łapie fokus (WDROŻONE, 22.12.2026)
Przyczyna: skrypt ustawia `tabIndex = 0` na linku wewnątrz `aria-hidden="true"`.
Rozwiązanie: stałe `tabindex="-1"`, a ten sam cel dostępny w zwykłym menu. Automatyczny test dostępności łatwo to przeoczy, jeśli element pojawia się dopiero po akcji.
