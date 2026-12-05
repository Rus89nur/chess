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


## Почта для регистрации (EmailJS)

Код подтверждения уходит **только на почту** и нигде на сайте не показывается.

1. Зарегистрируйтесь на [emailjs.com](https://www.emailjs.com/) (бесплатно).
2. Add New Service → подключите Gmail (или другую почту).
3. Email Templates → Create New Template:
   - Subject: `Код регистрации — Шахматы`
   - Content: `Ваш код: {{code}}`
   - To Email: `{{to_email}}`
4. Account → General → скопируйте Public Key.
5. Впишите `publicKey`, `serviceId`, `templateId` в `email-config.js` и залейте на GitHub.
