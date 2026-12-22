# Seek and debug

**PL** · [EN](#english)

Skill dla agentów AI (`seek-and-debug`): baza problemów technicznych z prawdziwych projektów webowych, razem z przyczyną, rozwiązaniem i tym, co nie zadziałało.

## Po co powstał

Agent, który nie pamięta poprzednich projektów, rozwiązuje ten sam problem od zera i dokłada kolejne warstwy poprawek. Ten skill robi dwie rzeczy:

- **Hamulec.** Po dwóch nieudanych próbach agent przestaje pisać kod, wraca do ostatniej działającej wersji i stawia jedną hipotezę z testem, który ją obali.
- **Pamięć.** Tabela "objaw i plik" kieruje do jednego krótkiego dokumentu, więc agent nie czyta całości.

## Co jest w środku

| Obszar | Przykłady |
|---|---|
| Audio | cisza na iOS, odblokowanie `AudioContext`, muzyka w tle |
| Formularz | Turnstile, Cloudflare Pages Functions, Google Apps Script |
| Cloudflare | sekrety, cache, D1, wdrożenie na konto klienta |
| Telefon | klawiatura a `svh`, przewijanie na dotyk, pełny ekran na iOS |
| Interfejs | włączony przycisk, który wygląda na większy od sąsiadów |
| WebGL i gry | joystick, żyroskop, czarny błysk, wydajność |
| Generatory stron | dwa języki, kontrola treści przed buildem, fonty, CLS |
| Praca z agentami | podział plików, handoff, testy w CI |

Każdy wpis ma status: **DZIAŁA** (potwierdzone na urządzeniu albo pomiarem), **WDROŻONE** (jest w kodzie, brak potwierdzenia) albo **HIPOTEZA**.

## Instalacja

**Claude Code** (PowerShell, Windows):

```powershell
git clone https://github.com/studiodysbalans/Seek-and-debug "$HOME\.claude\skills\seek-and-debug"
```

Linux / macOS:

```bash
git clone https://github.com/studiodysbalans/Seek-and-debug ~/.claude/skills/seek-and-debug
```

## Ograniczenia

- To notatki z konkretnych projektów, nie uniwersalna dokumentacja. Limity, ceny i zachowanie przeglądarek się zmieniają, więc sprawdź datę wpisu.
- Kod w `szablony/` jest uproszczony. `apps-script.gs` to niesprawdzony szkielet, a `joystick.js` w tej postaci był testowany tylko w Node.
- Nazwy klientów i prywatnych repozytoriów zostały usunięte.

## Jak powstał

Wpisy pochodzą z projektów prowadzonych przeze mnie z pomocą agentów AI (m.in. Claude i Antigravity). Skill został opracowany razem z Claude.

## Licencja

[MIT](LICENSE) © Łukasz Grochólski-Grabau / Studio ÐysBalans.

## Kontakt

Studio ÐysBalans · kontakt@dysbalans.dev · [github.com/studiodysbalans](https://github.com/studiodysbalans)

---

## English

[PL](#seek-and-debug) · **EN**

A skill for AI agents (`seek-and-debug`). It collects technical problems from real web projects, each with its cause, the fix and what did not work. The skill itself is written in Polish.

- **A brake.** After two failed fixes the agent stops writing code, goes back to the last working version and tests a single hypothesis.
- **A memory.** A symptom table points to one short document, so the agent does not read everything.

It covers browser audio on iOS, contact forms (Turnstile, Cloudflare Pages Functions, Google Apps Script), Cloudflare deployment and D1, mobile layout issues, button states, WebGL scenes and games, bilingual page generators, and working with several AI agents in one repository.

Every entry has a status: confirmed on a device or by measurement, deployed but unconfirmed, or a hypothesis. The code in `szablony/` is simplified: `apps-script.gs` is an untested skeleton, and this version of `joystick.js` was only tested in Node. Client and private repository names have been removed.

The entries come from projects I ran with the help of AI agents (including Claude and Antigravity). The skill was developed together with Claude.

[MIT](LICENSE) © Łukasz Grochólski-Grabau / Studio ÐysBalans.
