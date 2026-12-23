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

### Jedno źródło prawdy o dźwięku (DZIAŁA, strona z intrem 3D, 22.12.2026)
Objaw: część dźwięków ignoruje wyciszenie albo suwak, a ikona pokazuje co innego, niż słychać.
Przyczyna: kilka plików miało własny `AudioContext`, własny odczyt zgody i własne wyciszenie.
Rozwiązanie: jeden moduł z kontekstem, głównym `GainNode` (limit głośności, tu 0,78), pamięcią zdekodowanych plików oraz funkcjami `isMuted()`, `onMute()`, `onVolume()`. Pozostałe pliki tylko go pytają i nie czytają `sessionStorage`.
Kontrola na koniec: wyszukaj w kodzie `new Audio(` i `new AudioContext`. Agent dwa razy uznał temat za zamknięty, a zostawało jeszcze jedno źródło.

### Po zamknięciu i otwarciu przeglądarki strona milczy (DZIAŁA, 22.12.2026)
Objaw: na podstronie nie gra nic albo gra jeden przypadkowy dźwięk, a ikona pokazuje dźwięk włączony.
Przyczyna: zgoda była w `sessionStorage` i zniknęła z kartą, a bramka pokazuje się tylko na stronie głównej.
Rozwiązanie: brak zgody to to samo co wyciszenie. Ikona jest przekreślona, a jedno tapnięcie zapisuje zgodę i włącza dźwięk w tym samym geście. Play w odtwarzaczu też jest zgodą.
Nie rób: zgody w `localStorage`. Gość wróci po tygodniu i strona zagra przy pierwszym dotknięciu.
Sprawdzone na: telefon, ręcznie, oraz testy Playwright.

### Suwak nie zmienia głośności na iPhonie (efekty: DZIAŁA, muzyka: WDROŻONE, 22.12.2026)
Przyczyna: `HTMLMediaElement.volume` na iOS jest tylko do odczytu.
Rozwiązanie dla krótkich dźwięków: `decodeAudioData` i `GainNode`. Dla długich utworów zostaw `<audio>` i podepnij przez `createMediaElementSource`. Na WebKit wystarczy, inne przeglądarki mogą zostać przy `audio.volume`.
Pułapki: źródło tworzy się raz na element, drugie wywołanie rzuca błąd. Gdy kontekst jest usypiany przy ukrytej karcie, wstrzymaj też `<audio>` i wznów po powrocie. Jeśli muzyka wchodzi pod wspólny limit, wyrównaj jej poziom.

### Z sekwencji klipów gra tylko pierwszy albo żaden (DZIAŁA, iPhone, 22.12.2026)
Przyczyna: każdy klip był osobnym `new Audio()` uruchamianym bez gestu.
Rozwiązanie: wszystkie klipy przez jeden odblokowany `AudioContext`, następny startuje w `onended`.

### Bzyknięcia i zanikanie dźwięku na iOS (WDROŻONE, 22.12.2026)
Przyczyny znalezione w kodzie: cykl `suspend()` i `resume()` puszczany na kontekście, który już grał, twarde `stop()` bez wyciszenia, niezwalniane węzły, brak obsługi stanu `interrupted`.
Rozwiązanie: cykl `suspend/resume` tylko po powrocie z pamięci podręcznej (`pageshow` z `persisted`), wyciszenie ok. 75 ms przed zatrzymaniem, `disconnect()` w `onended`, `resume()` po `interrupted`.
Sprawdzone na: powrót z innej aplikacji działa, długa sesja niesprawdzona.

### Aplikacja z ikony na iPhonie milczy, a w Safari gra (DZIAŁA, iPhone, 23.12.2026, gra PWA)
Objaw: ta sama strona gra w przeglądarce, a uruchomiona z ekranu początkowego jest cicho. Czasem gra tylko za pierwszym razem.
Przyczyna (ze zgłoszeń WebKit, nie z pomiaru): po powrocie z tła stary `AudioContext` potrafi być w stanie `running` i milczeć (291892), a element `<audio>` nie rusza po ponownym otwarciu (295518).
Rozwiązanie, wdrożone razem:
- Po każdym wyjściu z gry oznacz kontekst jako nieświeży. Przy następnym dotknięciu zamknij go i postaw nowy. Zdekodowane `AudioBuffer` można użyć ponownie.
- Budzenie na `pointerup`, `touchend`, `click` i `keydown`, w jednym miejscu i przy każdym dotknięciu. Samo `pointerdown` na dotyku nie liczy się jako gest.
- Muzyka w tym trybie ze zdekodowanej próbki, nie z `<audio>`. Dekodowanie przez `OfflineAudioContext` w 32 kHz oszczędza ok. 1/3 pamięci względem 48 kHz. Poprzedni utwór zwolnij przed dekodowaniem następnego.
- `navigator.audioSession.type = 'playback'`, jeśli istnieje. Uwaga: strona gra wtedy także przy wyciszonym telefonie.
- `resume()` przy każdym stanie innym niż `running`, także `interrupted`.
Sprawdzone na: iPhone 15 Pro Max. Dźwięk wraca po wygaszeniu ekranu, zminimalizowaniu i przejściu do innej aplikacji. Nie wiadomo, która z tych zmian pomogła, bo weszły naraz.

### Dźwięk w aplikacji na iPhonie znika losowo w trakcie gry (DZIAŁA, iPhone, przyczyna nieustalona, 23.12.2026, gra PWA)
Objaw: gra, po czym w przypadkowej chwili milknie, np. przy skoku na przeszkodę. W Chrome nie do odtworzenia.
Najpierw wyklucz: zaplanowaną ciszę między utworami. Zapytaj, czy znikają też kroki i kliknięcia.
Podejrzani (nie sprawdzano osobno): węzły bez `disconnect()` po `onended` (przybywało ich z każdym krokiem), brak limitu jednoczesnych głosów, plik po nieudanym dekodowaniu zapamiętany jako pusty na całą sesję.
Wdrożone: zwalnianie węzłów, limit 16 głosów, ponowna próba po błędzie pliku i strażnik. Strażnik co sekundę sprawdza, czy `currentTime` rośnie. Jeśli nie, próbuje `resume()`, a przy następnym dotknięciu stawia nowy kontekst.
Pułapka: strażnik nie może kasować znacznika "gracz wyszedł z gry", tylko własny. Inaczej odwoła postawienie nowego kontekstu, gdy stary działa tylko z nazwy.
Diagnoza na telefonie bez konsoli: przycisk "Sprawdź dźwięk" w ustawieniach pokazuje stan kontekstu, typ sesji, liczbę odbudów, wymiary ekranu i dziennik zdarzeń z sekundami. Wystarczy zrzut ekranu.
Po tych zmianach zanik nie wrócił w teście na iPhonie 15 Pro Max.

### Muzyka urywa się przy przejściu na podstronę (DZIAŁA, iPhone, 21.12.2026)
Przyczyna: pełne przeładowanie niszczy `<audio>` i `AudioContext`, a nowa strona wymaga nowego gestu.
Rozwiązanie: w Astro `ClientRouter` i `transition:persist` na odtwarzaczu. Każdy adres dalej jest osobnym HTML-em. Pułapki są w `generator-i-wydajnosc.md`.
Nie działało: wstrzymywanie kliknięcia w link (`preventDefault` i `setTimeout`), żeby dźwięk zdążył wybrzmieć. Psuło to nawigację.

### Dźwięk suwaka stuka i nakłada się (WDROŻONE, 21.12.2026)
Jeden głos na suwak: przed nową próbką wycisz poprzednią (ok. 25 ms). Samo ograniczenie częstotliwości nie wystarczyło.

### Głośność nowych nagrań
Zmierz LUFS plików, które już grają, i dopasuj nowe do nich. Tu baza miała ok. -38 LUFS, a nowy plik ustawiony "na oko" na -28 był wyraźnie za głośny.

### Czego nie robić (doświadczenie ze starej strony, czerwiec 2026)
- Nie dokładaj kolejnych nasłuchów "odblokuj audio" w wielu plikach. Tam każda runda poprawek dodawała warstwę i psuła coś innego. Jedno miejsce, jedna funkcja `unlock()`.
- Nie "rozgrzewaj" wszystkich sampli przez play/pause. Podejrzany o słyszalny urywek losowego pliku przy pierwszym tapnięciu (HIPOTEZA).
- Nie testuj audio i zmiany bundlera w jednej rundzie.
- Nie zgaduj, że winny jest cache. Sprawdź w oknie prywatnym: jeśli dalej źle, problem jest w kodzie.

### Muzyka w tle z przenikaniem (WDROŻONE, gra 3D)
Rozwiązanie: długie utwory grają z elementu `<audio>` (strumieniowo), podpiętego przez `createMediaElementSource` do własnego `GainNode`. Głośność ustawiaj na `GainNode`, bo `audio.volume` nie działa na iOS i iPadOS. Poprzedni utwór wyciszaj dopiero, gdy nowy naprawdę zagra. Po zatrzymaniu: `pause()`, usuń `src`, `load()`, odłącz węzły.
Wyjątek: strona uruchomiona z ikony na iPhonie. Tam zobacz wpis "Aplikacja z ikony na iPhonie milczy".

### Efekty bez plików (WDROŻONE, gra 2D)
Syntezowane dźwięki w Web Audio, jedna funkcja `unlock()` i kontrola `ac.state === "running"` przed każdym dźwiękiem.
