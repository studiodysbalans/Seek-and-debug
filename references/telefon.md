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
