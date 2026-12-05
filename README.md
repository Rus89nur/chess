# Шахматы

Веб-игра в шахматы для Арсения.

## Открыть

**https://rus89nur.github.io/chess/**

Локально:

```bash
python3 -m http.server 8080 --bind 127.0.0.1
```

Откройте `http://127.0.0.1:8080`.

## Режимы

- с ботом (уровни 1–8, «Магнус»);
- на одном экране;
- **по сети** — комната с кодом (PeerJS, нужен интернет у обоих).

## Деплой

Публичный репозиторий. GitHub Actions (`.github/workflows/deploy-pages.yml`) публикует `main` на GitHub Pages.
