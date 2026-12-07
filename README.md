# Budżet Domowy

Prosta aplikacja do śledzenia przychodów i wydatków z wykresami.

## Co potrafi

- Dodawanie, **edycja** i usuwanie przychodów i wydatków
- Kategorie i tagi
- Lista transakcji
- Podsumowanie salda
- Wykresy: wydatki według kategorii + przychody/wydatki miesięcznie
- Filtrowanie po miesiącu i kategorii
- **Eksport do CSV** (przycisk nad listą)
- **Przełącznik jasny/ciemny motyw** (w prawym górnym rogu)
- Dane zapisują się automatycznie w przeglądarce

Przy pierwszym uruchomieniu pojawią się przykładowe transakcje, żeby od razu zobaczyć jak to działa.

## Jak uruchomić (najprostszy sposób)

### Krok 1: Zainstaluj Node.js (tylko raz)

1. Wejdź na stronę: https://nodejs.org
2. Pobierz wersję **LTS** (duży zielony przycisk)
3. Zainstaluj (klikaj „Dalej” / Next)
4. Sprawdź czy działa: otwórz Terminal (Mac/Linux) lub Wiersz polecenia / PowerShell (Windows) i wpisz:
   ```
   node -v
   ```
   Powinno pokazać numer wersji (np. v20.x.x).

### Krok 2: Uruchom aplikację

#### Na Windows
1. Wejdź do folderu `budget-app`
2. Kliknij dwukrotnie plik **start.bat**
3. Poczekaj aż się zainstalują pakiety (przy pierwszym razie)
4. Otwórz przeglądarkę i wejdź na: **http://localhost:3000**

#### Na Mac / Linux
1. Otwórz Terminal
2. Wejdź do folderu:
   ```
   cd ścieżka/do/budget-app
   ```
3. Nadaj uprawnienia i uruchom:
   ```
   chmod +x start.sh
   ./start.sh
   ```
4. Otwórz przeglądarkę i wejdź na: **http://localhost:3000**

### Alternatywnie (ręcznie)
```bash
cd budget-app
npm install
npm run dev
```

## Zatrzymanie

W oknie terminala / wiersza polecenia naciśnij **Ctrl + C**.

## Gdzie są dane?

Wszystkie transakcje zapisują się lokalnie w Twojej przeglądarce (localStorage). Nie wychodzą nigdzie na zewnątrz.

---

## Stały link (działa na Androidzie) – najprościej

1. Wejdź na https://github.com i załóż darmowe konto (jeśli nie masz).
2. Kliknij zielony przycisk **New** → **New repository**.
3. Nazwij go np. `budzet` i kliknij **Create repository**.
4. Na stronie repozytorium kliknij **uploading an existing file**.
5. Przeciągnij **wszystkie pliki** z folderu `budget-app` (nie cały folder, tylko to co w środku) i kliknij **Commit changes**.
6. Wejdź na https://vercel.com → **Sign Up** → zaloguj się przez GitHub.
7. Kliknij **Add New… → Project**.
8. Wybierz repozytorium `budzet` i kliknij **Deploy**.
9. Poczekaj chwilę – dostaniesz link, który działa na telefonie.

Gotowe. Link możesz zapisać w zakładkach.
