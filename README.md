# 🧠 Quiz App

Quiz wiedzy z IT działający w przeglądarce. Napisany w czystym HTML, CSS i JavaScript (ES Modules).

##  Funkcje

- **15 pytań w 5 kategoriach:** Sieci, Web, JavaScript, Cyberbezpieczeństwo i Bazy danych
- **Wybór rundy:** kategoria, poziom trudności i liczba pytań
- **Losowa kolejność** pytań i odpowiedzi
- **Bonus za serię** poprawnych odpowiedzi
- **Koło ratunkowe 50/50**, dostępne raz na rundę
- **Wyjaśnienie** po każdej odpowiedzi i przegląd błędów na końcu
- **Tryb „Powtórz błędy”** z pytaniami, na które padła zła odpowiedź
- **Rekord i historia podejść** zapisywane w przeglądarce
- **Obsługa klawiatury** i układ dopasowany do telefonu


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
