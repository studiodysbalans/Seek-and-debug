# Kilku agentów i testy

Sprawdzone przy pracy Claude, Antigravity i Copilota.

### Zasady, które warto przenieść
- Jeden folder i jedno repo. Dwa foldery robocze rozjechały pracę agentów.
- `AGENTS.md`: stałe zasady i mapa kodu. `docs/ROLE.md`: kto za co odpowiada. Stan i dziennik osobno.
- Każdy plik ma właściciela. W cudzym tylko mała wstawka, większa zmiana idzie jako prośba w dokumencie.
- Jedno zadanie to jeden commit i jedna sesja. Na początku `git pull`, na końcu wpis: co zrobione, jak sprawdzone, co niesprawdzone.
- Gdy dokumenty się różnią, jeden z nich ma zapisane pierwszeństwo.
- Drogi model do architektury, tańszy do małych, dobrze opisanych zmian.
- Dane osobno od silnika, żeby treść można było zmieniać bez ruszania rdzenia.

### Dwóch agentów naraz w jednym folderze (22.12.2026)
- Commit jednego agenta zabrał niedokończoną pracę drugiego z tego samego pliku. Przed commitem obejrzyj `git diff` tuż przed zapisem i zapisuj wskazane pliki: `git commit -m "..." -- plik`.
- "To było ostatnie miejsce" sprawdzaj wyszukiwaniem w kodzie, nie na słowo.
- Jedno zadanie na jedną wiadomość. Z długiej wklejki z kilkoma punktami agent pominął jeden.
- Raport agenta porównuj z kodem i telefonem. Zielone testy nie wykryły suwaka, który na iPhonie nic nie robił.
- Po większej przebudowie poproś o dokument: przyczyny, co działa, co nie działało i czego nie przywracać.

### Oszczędzanie tokenów
- Dziennik przycinaj. Plan urósł do 150 KB; stare wpisy idą do archiwum, którego nie czyta się w całości.
- Najpierw mapa kodu (np. graphify), potem tylko wskazane fragmenty. Przy różnicy wygrywa kod.
- Dużych plików generowanych nie czytaj.
- Handoff i nowy czat zamiast ciągnięcia długiej rozmowy.

### Handoff: co musi zawierać
Stan z numerem commita, decyzje, znane problemy ze statusem, kolejka, pytania do właściciela projektu, tekst startowy do nowego czatu.

### Testy
- Prywatne repo na darmowym koncie: testy puszczaj lokalnie, w GitHub Actions tylko ręcznie (`workflow_dispatch`). Testy po każdym pushu wyczerpały limit całego konta (22.12.2026). Raportom ustaw `retention-days: 3`, bo zajmują wspólne miejsce, a ono nie zeruje się co miesiąc.
- W publicznym repo testy po każdym pushu są w porządku, ciężkie testy WebGL dalej tylko ręcznie.
- Zielono lokalnie, czerwono w CI: raz winny był prawdziwy pointer lock, którego lokalne okno nie miało. Szukaj różnicy środowisk, zanim ruszysz kod.
- Programowy WebGL w CI jest wolny: mniejsze okno, dłuższy limit, jedna scena naraz.
- Test nie zastępuje telefonu. Zapisuj, co sprawdzono na urządzeniu.
