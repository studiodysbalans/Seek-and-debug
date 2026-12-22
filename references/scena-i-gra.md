# Sceny 3D, WebGL i gry

### Joystick pływający (DZIAŁA w grze 2D, 1.12.2026)
Kod: `szablony/joystick.js`.
Zasada: środek joysticka powstaje tam, gdzie wyląduje kciuk na lewej połowie. Prawa połowa to rozglądanie.
Drgania postaci miały pięć przyczyn i poprawek:
1. Martwa strefa 6 px była za mała: ma być 30% promienia, z płynnym narastaniem.
2. Skokowa zmiana kierunku: wygładź obrót.
3. Kursor przechodzący przez postać odwracał celowanie: ignoruj ruch blisko środka.
4. Kolizje liczone raz: w ciasnych miejscach do 3 przebiegów.
5. Joystick zostawał "wciśnięty" po geście systemowym: zwalniaj przy `pointerup`, `pointercancel` i `lostpointercapture`.

### Sterowanie jedną ręką w widoku zza pleców (WDROŻONE, tryb potwierdzony na telefonie, gra 3D, 5.12.2026)
Postać obraca się w stronę wychylenia względem kamery, kamera sama dochodzi za plecy, prawy kciuk tylko do rozglądania. Kierunek postaci i kamery to dwie osobne wartości. Pełne automatyczne celowanie odrzucone, zostaje lekka asysta z suwakiem.

### Żyroskop (DZIAŁA, strona z intrem 3D, 18.12.2026)
- Licz wektor kierunku z alpha, beta i gamma. Surowa gamma wariuje, gdy telefon stoi pionowo.
- Wyśrodkuj na pozycji telefonu z chwili kliknięcia "Wejdź".
- Na iOS poproś o zgodę na czujniki w tym samym kliknięciu.
- Na dotyku ignoruj `mousemove`.
Testerzy narzekali na zachowanie żyroskopu, więc daj alternatywę bez czujników.

### Blokada przewijania sceny (DZIAŁA, strona z intrem 3D, 18.12.2026)
Na `html` w scenie: `overflow: hidden`, `overscroll-behavior: none`, `touch-action: none`. Postęp z własnego, wirtualnego przewijania (palec, kółko, klawisze), bezwładność ok. 0,94 na 16 ms.
Skutek uboczny: kotwice i zdarzenia `scroll` nie działają. Na zwykłych podstronach blokadę zdejmij.

### Czarny błysk co 1-2 s (przyczyna potwierdzona testem, gra 3D, 4.12.2026)
Przyczyna: `setPixelRatio` po renderze czyści płótno.
Rozwiązanie: tylko zaznacz potrzebę zmiany, a wykonaj ją na początku następnej klatki, przed renderem.

### Płótno pocięte albo zły rozmiar po obrocie na iPhonie (WDROŻONE, gra 3D)
Rozmiar z `documentElement.clientWidth/Height`, `ResizeObserver`, powtórka po 150 i 600 ms od obrotu, okresowe porównanie bufora z układem. Nasłuch `resize` podepnij dopiero, gdy istnieją obiekty, których używa.

### Mysz po Esc (ograniczenie przeglądarki)
Esc zawsze zwalnia pointer lock, a powrót wymaga kliknięcia. Nie walcz z tym.
Rozwiązanie: nie oddawaj myszy przy otwieraniu okien, rysuj własny kursor z `movementX/Y`. Okna zamykaj też klawiszem, którym się otwierają. Suwaki tym kursorem nie działają.

### Wydajność
- Najpierw pomiar: nakładka `?perf` z liczbą wywołań rysowania, trójkątów, świateł i najdłuższą klatką oraz przełączniki wyłączające po jednej rzeczy.
- Wyłączenie cieni nie dało tam wyraźnego zysku. Nie zakładaj winowajcy.
- Raycast kamery: najpierw odsiej obiekty sferą, listę siatek trzymaj w pamięci zamiast przechodzić całą scenę co klatkę.
- Powtarzalne obiekty przez instancjonowanie.
- Kompresja Meshopt modeli ze szkieletem rozczłonkowała postacie. Po kompresji obejrzyj model w ruchu, nie tylko liczbę klipów.
- Brak animacji w modelu może rzucić wyjątek i zatrzymać całą pętlę gry. Sprawdzaj, czy klip istnieje.

### Śnieg i cząsteczki (DZIAŁA, strona z intrem 3D)
Objętość płatków wyśrodkuj na wysokości oka, nie na początku układu. Inaczej górna część ekranu jest pusta.

### Postać w sieci ścieżek z rozwidleniami (WDROŻONE, strona z intrem 3D, 20.12.2026)
Objaw: każda poprawka skrętu psuła wejście albo wyjście z odnogi.
Przyczyna: postać jechała po krzywej, a rozwidlenie było osobnym stanem z własnymi wyjątkami.
Rozwiązanie: postać ma własną pozycję i zwrot, a ścieżki to korytarze o zadanej szerokości. Przy krawędzi postać się ślizga, lekka asysta celuje kilka metrów przed nią. Na obecnej ścieżce trzyma ją histereza, żeby odnogi nie wciągały.
Lekcja: gdy trzecia poprawka wyjątku psuje inny wyjątek, zmień model, nie dokładaj warunku.
