---
name: seek-and-debug
description: Seek and debug - sprawdzone rozwiązania techniczne, które już zadziałały w realnych projektach. Używaj przed naprawą lub budową - audio, iOS, formularz, Cloudflare, WebGL, generator stron - i zawsze po dwóch nieudanych próbach naprawy.
---

# Seek and debug

Baza sprawdzonych rozwiązań (wcześniej `sprawdzone-rozwiazania`).

Cel: nie rozwiązywać drugi raz tego, co już działało, i nie dokładać warstw do kodu, który wymaga cofnięcia.

## Hamulec

Po **dwóch** nieudanych próbach naprawy tego samego objawu przestań pisać kod. Wtedy:

1. Znajdź objaw w tabeli niżej i przeczytaj wskazany plik.
2. Znajdź ostatnią wersję, w której to działało (`git log`, wcześniejszy projekt) i porównaj z obecną.
3. Usuń nieudane poprawki z tej sesji, zanim spróbujesz czegoś nowego.
4. Podaj jedną hipotezę i test, który ją obali. Zmieniaj jedną rzecz naraz.
5. Jeśli dalej nie wiadomo, powiedz to użytkownikowi, zamiast dokładać kolejną warstwę.

## Objaw i plik

Czytaj tylko plik, którego potrzebujesz.

| Objaw albo zadanie | Plik |
|---|---|
| Brak dźwięku na iPhonie, dźwięk po drugim tapnięciu, suwak głośności nie działa, bzyknięcia, cisza po ponownym otwarciu, cisza w aplikacji z ikony (PWA), dźwięk znika losowo, muzyka w tle i między stronami | `references/audio.md` |
| Formularz kontaktowy, wysyłka maila, Turnstile, spam | `references/formularz.md` |
| Sekret "nie działa", 403 lub 404 po wdrożeniu, stara wersja strony, deploy na konto klienta, D1, limity zapytań | `references/cloudflare.md` |
| Strona skacze po tapnięciu w pole, układ się rozjeżdża przy klawiaturze, tło podskakuje, element `fixed` nie trzyma się okna, przewijanie na dotyk, pełny ekran na iOS, pusty pasek na dole w aplikacji z ikony (PWA) | `references/telefon.md` |
| Włączony przycisk wygląda na większy od sąsiadów, przełącznik jak tabliczka, ramka wewnątrz przycisku | `references/interfejs.md` |
| Joystick, żyroskop, postać na ścieżkach z rozwidleniami, blokada przewijania sceny, czarne błyski, zły rozmiar płótna, mysz po Esc, wolny WebGL | `references/scena-i-gra.md` |
| Skrypt lub styl w Astro działa tylko po odświeżeniu, wiele podstron z jednego szablonu, PL i EN, sitemap, llms.txt, CSP, fonty, LCP, CLS | `references/generator-i-wydajnosc.md` |
| Kilku agentów w jednym repo, limity tokenów, limit GitHub Actions, handoff, czerwone testy w CI | `references/agenci-i-testy.md` |

Gotowy kod jest w `szablony/`. Dopasuj go do projektu, nie wklejaj na ślepo.

Jeśli istnieje `references/prywatne.md`, znajdziesz tam nazwy projektów i ścieżki do oryginalnego kodu.

## Znaczenie statusów

- **DZIAŁA**: potwierdzone na urządzeniu albo pomiarem.
- **WDROŻONE**: jest w kodzie, brak potwierdzenia na urządzeniu.
- **HIPOTEZA**: nie traktuj jako rozwiązania.

Przed użyciem sprawdź datę. Limity, ceny i zachowanie przeglądarek się zmieniają. Rozwiązania pochodzą z różnych stacków: przenoś zasadę, a kod dopiero po dopasowaniu.

## Nowy wpis

Gdy trudny problem zostanie rozwiązany i użytkownik to potwierdzi, zaproponuj wpis w tym układzie:

```
### Nazwa (STATUS, data, projekt)
Objaw:
Przyczyna:
Rozwiązanie:
Nie działało:
Sprawdzone na:
Gdzie jest kod:
```

Nie zapisuj sekretów, kluczy, adresów e-mail ani danych klientów. Nazwy klientów, prywatnych repo i ścieżki do ich kodu wpisuj tylko do `references/prywatne.md`. W pozostałych plikach używaj opisu, np. "strona klienta".

## Aktualizacja i publikacja

Zanim zmienisz ten skill albo wyślesz go do publicznego repo, przeczytaj `references/prywatne.md` i wykonaj opisaną tam kontrolę. Jeśli tego pliku nie ma, pracujesz na wersji publicznej: nie dopisuj do niej żadnych nazw projektów, klientów, osób ani ścieżek.
