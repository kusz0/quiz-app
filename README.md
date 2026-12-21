# 🧠 Quiz App

Quiz wiedzy z IT działający w przeglądarce. Napisany w czystym HTML, CSS i JavaScript (ES Modules), bez frameworków, bundlerów i zależności.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS-1572B6)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)

| Gra | Podsumowanie |
| --- | --- |
| ![Pytanie z oznaczoną błędną i poprawną odpowiedzią oraz wyjaśnieniem](docs/game.png) | ![Podsumowanie rundy z wynikiem i listą błędów](docs/summary.png) |

## ✨ Funkcje

- **15 pytań w 5 kategoriach:** Sieci, Web, JavaScript, Cyberbezpieczeństwo i Bazy danych
- **Wybór rundy:** kategoria, poziom trudności i liczba pytań
- **Losowa kolejność** pytań i odpowiedzi
- **Bonus za serię** poprawnych odpowiedzi
- **Koło ratunkowe 50/50**, dostępne raz na rundę
- **Wyjaśnienie** po każdej odpowiedzi i przegląd błędów na końcu
- **Tryb „Powtórz błędy”** z pytaniami, na które padła zła odpowiedź
- **Rekord i historia podejść** zapisywane w przeglądarce
- **Obsługa klawiatury** i układ dopasowany do telefonu

## 🚀 Uruchomienie

Aplikacja wymaga lokalnego serwera HTTP. Otwarcie `index.html` bezpośrednio z dysku nie zadziała, bo przeglądarka blokuje wtedy moduły ES i `fetch`.

```bash
git clone https://github.com/kusz0/quiz-app.git
cd quiz-app
python -m http.server 8000
```

Następnie otwórz <http://localhost:8000>. Możesz też użyć rozszerzenia Live Server w VS Code.

## 🎮 Zasady

| Klawisz | Działanie |
| --- | --- |
| `1`–`4` | wybór odpowiedzi |
| `Enter` | następne pytanie |

Poprawna odpowiedź daje **10 pkt**, a każda kolejna z rzędu o **2 pkt** więcej, maksymalnie **20 pkt**. Błąd zeruje serię, ale nie odejmuje punktów.

Poprawna odpowiedź usuwa pytanie z listy błędów. Rundy „Powtórz błędy” trafiają do historii, ale nie liczą się do rekordu.

## 📁 Struktura

```text
quiz-app/
├── index.html
├── data/questions.json   # baza pytań
├── js/
│   ├── quizEngine.js     # logika quizu: czyste funkcje, bez DOM
│   ├── storage.js        # zapis w localStorage
│   └── main.js           # interfejs i obsługa zdarzeń
├── style/style.css
└── docs/                 # zrzuty ekranu
```

## ➕ Dodawanie pytań

Dopisz obiekt do tablicy w `data/questions.json`. Nowa kategoria sama pojawi się na ekranie startowym.

```json
{
  "id": "web-4",
  "category": "Web",
  "difficulty": "easy",
  "question": "Treść pytania?",
  "options": ["A", "B", "C", "D"],
  "correctIndex": 0,
  "explanation": "Dlaczego ta odpowiedź jest poprawna."
}
```

- `id` musi być unikalne
- `difficulty` to `easy`, `medium` lub `hard`
- `correctIndex` liczy się od zera
