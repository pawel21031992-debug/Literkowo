# Archiwum wersji natywnej

Ten plik jest indeksem zachowanej wersji natywnej Literkowo. Nie przenosimy źródeł Swift do innego katalogu, ponieważ zachowanie dotychczasowych ścieżek ogranicza ryzyko uszkodzenia projektu Xcode.

## Zachowane pliki

- `Literkowo.xcodeproj/` — projekt Xcode i schemat kompilacji.
- `Literkowo/` — źródła Swift/SwiftUI, model liter, widoki ćwiczeń, ocena śladu i zapis postępów.
- Historia Git oraz istniejące gałęzie i pull requesty.

## Status

Wersja natywna jest zachowana jako baza archiwalna. Nie jest obecnie rozwijana, kompilowana ani testowana. Nie usuwamy jej i nie zastępujemy plikami PWA.

## Wznowienie prac

Przed powrotem do iOS należy zsynchronizować wzory i kierunki ruchów z aktualnymi danymi Web, sprawdzić zgodność oceniania śladu i dopiero wtedy uruchomić kompilację oraz testy natywne.

Android nie ma obecnie osobnego natywnego projektu w repozytorium. W przyszłości można przygotować pakiet APK/AAB na bazie PWA lub osobną aplikację, zachowując wspólne dane liter i logikę edukacyjną.
