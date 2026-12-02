# Literkowo

**Aktywnie rozwijana wersja: Web / PWA** — aplikacja edukacyjna do nauki pisania polskich liter.

## Wersja Web

Kod aplikacji przeglądarkowej znajduje się w katalogu `pwa/`. Obejmuje:
- pełny polski alfabet: 32 litery, wielkie i małe;
- prowadzenie po kolejnych ruchach i ocenę zgodności śladu;
- poziomy trudności, wzory liter, sylaby i wyrazy;
- dźwięk oraz lokalny zapis postępów;
- manifest PWA i Service Worker.

Aplikacja może działać jako strona WWW oraz jako instalowana PWA. Nie wymaga konta użytkownika.

## Zachowanie archiwum i możliwości natywnych

Nie usuwamy ani nie przenosimy dotychczasowego projektu iOS:
- `Literkowo.xcodeproj/` — projekt Xcode;
- `Literkowo/` — źródła Swift i SwiftUI.

Kod natywny pozostaje w repozytorium jako zachowana baza do ewentualnego wznowienia prac nad iOS. W obecnym etapie nie rozwijamy go, nie budujemy i nie testujemy. Historia Git oraz istniejące gałęzie i pull requesty pozostają zachowane.

Nie ma obecnie osobnego natywnego projektu Android. W przyszłości wersję Web można opakować jako aplikację Android (APK/AAB) lub wykorzystać jako bazę do dalszej integracji z iOS, bez przepisywania całej logiki edukacyjnej. Przed takim wydaniem trzeba będzie zsynchronizować dane geometrii i przeprowadzić osobny etap prac natywnych.

Szczegóły archiwum: [ARCHIWUM-NATIVE-IOS.md](ARCHIWUM-NATIVE-IOS.md).

## Rozwój i publikacja

- Bieżące zmiany dotyczą katalogu `pwa/` i dokumentacji Web.
- Nie wykonujemy obecnie testów ani kompilacji iOS/Android.
- Workflow iOS pozostaje dostępny wyłącznie do ręcznego uruchomienia, gdy zdecydujemy o powrocie do wersji natywnej.
- Publikacja GitHub Pages jest skonfigurowana w `.github/workflows/deploy-pages.yml` dla gałęzi `main`.

## Licencje

Informacje o wykorzystanych materiałach i licencjach znajdują się w `pwa/THIRD_PARTY_NOTICES.md`.
