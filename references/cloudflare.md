# Cloudflare Pages, Functions, D1

### Sekret jest w panelu, a kod go nie widzi (DZIAŁA, aplikacja audytowa, 5.10.2026)
Przyczyna: Pages wstrzykuje zmienne w chwili wdrożenia, nie do działającej wersji.
Rozwiązanie: po każdej zmianie zmiennych zrób nowe wdrożenie. Sprawdź obecność klucza przez tymczasowe pole `Boolean(env.KLUCZ)`, nigdy wartość. Potem je usuń.

### Nie dodawaj `main` do `wrangler.toml` w projekcie Pages (DZIAŁA, aplikacja audytowa)
Objaw: po zmianie konfiguracji sekrety znikają w produkcji.
Przyczyna: `main` przełączył projekt z Pages Functions na model Workers z osobnymi sekretami. Kosztowało to restart całego projektu.
Rozwiązanie: w Pages zostaw `pages_build_output_dir` i bindingi.

### Token API zwraca pustą listę kont (HIPOTEZA)
Sprawdź, czy w tokenie ustawiono Account Resources na konkretne konto, a nie tylko uprawnienia.

### Wdrożenie na konto klienta bez dawania mu dostępu do GitHuba (DZIAŁA, strona klienta, 10.12.2026)
Rozwiązanie: GitHub Actions i `wrangler pages deploy`. Szablon: `szablony/deploy-klient.yml`.
- Sekrety repo: `CLOUDFLARE_API_TOKEN` (tylko Pages Edit), `CLOUDFLARE_ACCOUNT_ID`.
- Uruchamiaj z korzenia repo, żeby wrangler zabrał też `functions/`.
- Na koncie klienta osobno: D1 z bindingiem, zmienne, widżet Turnstile.
- Do czasu docelowej domeny dodawaj `noindex` tylko w tej kopii.

### Automat w GitHub Actions robi commit (DZIAŁA, strona klienta)
- `git push` kończy się 403: dodaj `permissions: contents: write`.
- Push z `GITHUB_TOKEN` nie uruchamia innych workflow. Wywołaj je przez `gh workflow run` i daj `actions: write`.
- Workflow pada w 0 s: zwykle zepsuty YAML, np. linia w kolumnie 0 wewnątrz `run: |`.
- Przykład: kalendarz Google po tajnym adresie iCal, co godzinę. Przy błędzie pobierania zostają ostatnie dobre dane.

### Użytkownik widzi starą wersję (DZIAŁA)
- Pliki z `immutable` lub długim cache: przy podmianie zmień nazwę albo dodaj `?v=hash` treści. Dotyczy też fontów i wideo.
- HTML i moduły JS bez hasha: `Cache-Control: no-cache`.
- Domena własna trzyma starą wersję, a `pages.dev` ma nową (HIPOTEZA, gra 3D): sprawdź Browser Cache TTL i reguły cache w strefie. Testuj przez `pages.dev`.

### `/.well-known/` zwraca 404 albo pobiera plik (DZIAŁA, strona studia, 16.12.2026)
Sprawdź `functions/_middleware.js`: potrzebny wyjątek dla ścieżki. Plikowi bez rozszerzenia ustaw `text/plain`.

### Wdrożenie padło z "Unknown internal error"
Raz był to błąd po stronie Cloudflare, nie kodu. Najpierw ponów wdrożenie.

### D1: sprawdzone wzorce
- Tabele zakładane same: `CREATE TABLE IF NOT EXISTS`.
- Limit zapytań na adres jednym zapytaniem: `szablony/limit-d1.js`.
- Zapis z dwóch urządzeń: numer wersji `rev`. Przy konflikcie 409 zwróć kopię serwera i pozwól wybrać, nie nadpisuj po cichu.
- Profil bez konta: krótki kod do odnalezienia i osobny losowy sekret do zapisu. Sam krótki kod da się zgadnąć.
- Kod jednorazowy: zajmij atomowo przez `UPDATE ... WHERE uzyty = 0 RETURNING`, oddaj go, gdy dalszy krok padnie.
- Wyłącznik awaryjny dla płatnych API: wiersz w tabeli `settings`. Brak wiersza lub błąd odczytu oznacza wyłączone.

### Funkcja pobiera adres podany przez użytkownika
Potrzebny filtr adresów prywatnych, limit na IP, cache wyniku i neutralny komunikat. Sam filtr po nazwie hosta nie wystarcza: sprawdź też przekierowania, IPv6 i nazwy wskazujące na adres prywatny.
Gdy pomiar się nie uda, zwróć błąd. Nigdy nie podstawiaj zmyślonych wartości.
