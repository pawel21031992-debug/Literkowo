# Literkowo Web / PWA

To jest aktywna wersja projektu Literkowo. Aplikacja działa w przeglądarce i może być instalowana jako PWA, bez tworzenia osobnego natywnego pakietu.

## Funkcje
- 32 litery polskiego alfabetu, wielkie i małe.
- Rysowanie palcem lub myszą, prowadzenie po kolejnych ruchach i ocena śladu.
- Wskazówki pisania, sylaby, wyrazy i odtwarzanie dźwięku.
- Lokalny zapis postępów w przeglądarce.
- Manifest PWA i Service Worker do pracy offline po pierwszym poprawnym załadowaniu.
- Brak kont, reklam i zewnętrznych usług AI.

## Uruchomienie

Otwórz wdrożony adres HTTPS w przeglądarce. PWA można dodać do ekranu urządzenia z poziomu menu przeglądarki, jeśli dana przeglądarka obsługuje instalację PWA.

## Architektura i przyszła wersja natywna

Logika Web korzysta ze standardowych HTML, CSS, JavaScript oraz danych JSON. Dzięki temu w przyszłości można przygotować opakowanie Android (APK/AAB) lub ponownie połączyć logikę z natywnym iOS.

Źródła Swift i projekt Xcode są zachowane w repozytorium i opisane w [ARCHIWUM-NATIVE-IOS.md](ARCHIWUM-NATIVE-IOS.md). Nie są obecnie rozwijane, kompilowane ani testowane. Nie usuwaj katalogów `Literkowo/` i `Literkowo.xcodeproj/`.

## Dane i prywatność

Postępy są zapisywane lokalnie w przeglądarce danego urządzenia i nie są synchronizowane. Wyczyszczenie danych przeglądarki może usunąć zapisane postępy. Aplikacja nie wymaga logowania.

## Publikacja

Katalog `pwa/` jest katalogiem publikacji dla statycznego hostingu HTTPS. Konfigurację GitHub Pages opisuje workflow w `.github/workflows/deploy-pages.yml`.
