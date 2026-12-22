# Interfejs: przyciski i stany

### Włączony przycisk wygląda na większy od sąsiadów (WDROŻONE, 22.12.2026, strona z intrem 3D)
Objaw: przełącznik po włączeniu dostaje pełny, jasny kolor i odcina się jak tabliczka, choć ma te same wymiary co reszta.
Przyczyna: wyłączone przyciski mają ramkę odsuniętą od krawędzi do środka, więc oko mierzy je po ramce, nie po krawędzi. Płaskie wypełnienie zakrywa ramkę i pokazuje pełny rozmiar.
Rozwiązanie:
- Ramka stoi wewnątrz kształtu w każdym stanie (tu: odsunięta o 7,5% szerokości, gruba na 2 px).
- Włączony: przyciemniony odcień koloru stanu na całej powierzchni, ramka w pełnym kolorze, ikona o ton jaśniejsza.
- Pole dotyku to cały kształt, razem z pasem za ramką. Przycisk wygląda zgrabniej, a palec ma tyle samo miejsca.
- Rozmiar w kodzie: 44 px na telefonie, co najmniej 24 px na komputerze (minimum WCAG 2.2 AA).
- Hover i włączony muszą się różnić kolorem, nie tylko jasnością. Stan podaj też w `aria-pressed`.
Kontrast: ikona i ramka co najmniej 3:1 do wypełnienia. Tu wyszło 6,0:1 i 5,1:1.
Kształty z `clip-path` ucinają `border` i `outline`. Ramkę i pierścień fokusu zrób pseudoelementem.
Nie działało: płaskie wypełnienie pełnym kolorem marki.
