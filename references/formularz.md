# Formularz: Turnstile i mail przez Google Apps Script

### Bramka mailowa (DZIAŁA, strona klienta, 10.12.2026)
Droga: formularz -> Cloudflare Pages Function -> Turnstile -> Google Apps Script (`MailApp`) -> skrzynka.
Dlaczego tak: wysyłka z Cloudflare Email Service wymagała planu Workers Paid (stan z 23.11.2026, sprawdź ponownie przed nowym projektem).

Kod: `szablony/kontakt.js` (serwer), `szablony/turnstile-klient.js` (przeglądarka), `szablony/apps-script.gs` (szkielet).

Zmienne w panelu Pages: `APPS_URL`, `APPS_SECRET`, `TURNSTILE_SECRET`. Ten sam `APPS_SECRET` w Script Properties skryptu Google. Nigdy w repo.

Ważne szczegóły:
- Zapytanie do Apps Script: `content-type: text/plain;charset=utf-8` i `redirect: "follow"`, bo skrypt odpowiada przekierowaniem.
- Token Turnstile jest jednorazowy. Po każdej próbie, także nieudanej, zawołaj `turnstile.reset()`.
- Skrypt Turnstile ładuj dopiero przy pierwszym kontakcie z formularzem.
- Ukryte pole (honeypot): gdy jest wypełnione, udaj sukces.
- Limity długości i liczby pól po stronie serwera.
- Sukces pokazuj dopiero po odpowiedzi serwera, nie po kliknięciu.
- Gdy wysyłka padnie, pokaż awaryjny link "wyślij z poczty" z gotową treścią.
- CSP musi dopuszczać `https://challenges.cloudflare.com` w `script-src` i `frame-src`.
- Po zmianie kodu skryptu Google opublikuj nową wersję wdrożenia, inaczej działa stara.
- Mail wychodzi z konta właściciela skryptu i kopia zostaje w jego "Wysłanych". Napisz to w polityce prywatności.

Kopię skryptu Google łatwo zgubić, bo żyje na koncie Google. Trzymaj ją w repo, bez sekretu.

### Turnstile czy reCAPTCHA
Domyślnie Turnstile. Pierwotny powód nie został zapisany; praktyczny jest taki, że strony i tak stoją na Cloudflare. reCAPTCHA zostaje w odwodzie.
Nowa domena wymaga dodania jej do widżetu. Osobne konto klienta wymaga osobnego widżetu i sekretu.

### Ślepe uliczki
- WhatsApp Business API: płatne szablony i konto Meta.
- Telegram: działa tylko, gdy odbiorca go używa.
- Warstwa animacji na formularzu, która przenosi pola między krokami: na telefonie okno skakało przy klawiaturze. Wyłączona.
