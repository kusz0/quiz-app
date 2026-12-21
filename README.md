#  Quiz App

Quiz wiedzy z IT działający w przeglądarce. Napisany w czystym HTML, CSS i JavaScript (ES Modules).
## Fronted

<img width="1913" height="1031" alt="Screenshot 2026-12-21 231041" src="https://github.com/user-attachments/assets/2d79a6a3-6210-485c-86fd-0a38b5c167aa" />

<img width="1916" height="996" alt="Screenshot 2026-12-21 231125" src="https://github.com/user-attachments/assets/6f62133f-0865-4313-8350-c902517eaad5" />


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


##  Dodawanie pytań

Dopisz obiekt do tablicy w `data/questions.json`. Nowa kategoria sama pojawi się na ekranie startowym.![Uploading Screenshot 2026-12-21 231125.png…]()
  "correctIndex": 0,
  "explanation": "Dlaczego ta odpowiedź jest poprawna."
}
```

- `id` musi być unikalne
- `difficulty` to `easy`, `medium` lub `hard`
- `correctIndex` liczy się od zera
