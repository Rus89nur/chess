// Настройка отправки кода на почту через EmailJS (бесплатно: https://www.emailjs.com/)
// 1) Создайте аккаунт EmailJS
// 2) Добавьте Email Service (Gmail и т.п.)
// 3) Создайте шаблон письма с полями: {{to_email}}, {{code}}, {{site}}
//    В шаблоне в поле To укажите: {{to_email}}
// 4) Вставьте publicKey, serviceId, templateId ниже
// 5) Поставьте demoMode: false — тогда код не будет показываться на сайте
window.CHESS_EMAIL = {
  publicKey: "",
  serviceId: "",
  templateId: "",
  demoMode: true,
};
