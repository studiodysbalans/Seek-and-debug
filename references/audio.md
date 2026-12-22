# Audio w przeglądarce

### Odblokowanie dźwięku (zasada: DZIAŁA, strona z intrem 3D, 18.12.2026)
Objaw: cisza na iOS albo dźwięk dopiero po kolejnym tapnięciu.
Przyczyna: przeglądarka trzyma `AudioContext` w stanie `suspended`, dopóki użytkownik nie wykona gestu.
Rozwiązanie:
- Jeden `AudioContext` na stronę, tworzony i wznawiany w obsłudze gestu ("Wejdź", "Graj").
- `resume()` przed długim samplem, z limitem ok. 1,5 s, żeby nic nie czekało bez końca.
- Koniec sampla licz zegarem (długość + zapas), nie tylko zdarzeniem `ended`.
- Przebieg sceny nigdy nie zależy od stanu audio. Zawsze jest wyjście awaryjne: limit czasu, Esc, przycisk.
- Po zmianie kamery i powrocie do karty sprawdź stan kontekstu.
Sprawdzone na: iPhone 15 Pro Max i Mi 10T Pro, Chrome.

### Czego nie robić (doświadczenie ze starej strony, czerwiec 2026)
- Nie dokładaj kolejnych nasłuchów "odblokuj audio" w wielu plikach. Tam każda runda poprawek dodawała warstwę i psuła coś innego. Jedno miejsce, jedna funkcja `unlock()`.
- Nie "rozgrzewaj" wszystkich sampli przez play/pause. Podejrzany o słyszalny urywek losowego pliku przy pierwszym tapnięciu (HIPOTEZA).
- Nie testuj audio i zmiany bundlera w jednej rundzie.
- Nie zgaduj, że winny jest cache. Sprawdź w oknie prywatnym: jeśli dalej źle, problem jest w kodzie.

### Muzyka w tle z przenikaniem (WDROŻONE, gra 3D)
Rozwiązanie: długie utwory grają z elementu `<audio>` (strumieniowo), podpiętego przez `createMediaElementSource` do własnego `GainNode`. Głośność ustawiaj na `GainNode`, bo `audio.volume` nie działa na iOS i iPadOS. Poprzedni utwór wyciszaj dopiero, gdy nowy naprawdę zagra. Po zatrzymaniu: `pause()`, usuń `src`, `load()`, odłącz węzły.

### Efekty bez plików (WDROŻONE, gra 2D)
Syntezowane dźwięki w Web Audio, jedna funkcja `unlock()` i kontrola `ac.state === "running"` przed każdym dźwiękiem.
