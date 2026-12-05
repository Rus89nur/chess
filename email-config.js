// Отправка кода ТОЛЬКО на почту через EmailJS (это почтовый сервис, не нейросеть).
// Бесплатно: https://www.emailjs.com/
//
// Как настроить (один раз):
// 1. Зарегистрируйтесь на emailjs.com
// 2. Add New Service → подключите Gmail (или другую почту)
// 3. Email Templates → Create New Template:
//    - Subject: Код регистрации — Шахматы
//    - Content: Ваш код: {{code}}
//    - To Email: {{to_email}}
// 4. Account → General → скопируйте Public Key
// 5. Вставьте значения ниже и залейте файл на GitHub
//
window.CHESS_EMAIL = {
  publicKey: "",
  serviceId: "",
  templateId: "",
};
