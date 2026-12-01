(() => {
  const form = document.querySelector('.tmk-inquiry form');
  if (!form) return;
  const question = form.querySelector('textarea');
  const status = form.querySelector('output');
  question.addEventListener('input', () => {
    question.setCustomValidity('');
    status.textContent = '';
  });
  function getQuestion() {
    const value = question.value.trim();
    question.setCustomValidity(value ? '' : 'Введите ваш вопрос.');
    return form.reportValidity() ? value : '';
  }
  form.addEventListener('submit', event => {
    event.preventDefault();
    const value = getQuestion();
    if (!value) return;
    location.href = form.action + '?subject=' + encodeURIComponent('Вопрос по подбору инструмента') + '&body=' + encodeURIComponent(value);
    status.textContent = 'Если почта не открылась, скопируйте текст и напишите на shoptoolss@yandex.ru.';
  });
  form.querySelector('[data-copy]').addEventListener('click', async () => {
    const value = getQuestion();
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      status.textContent = 'Текст скопирован. Адрес магазина — shoptoolss@yandex.ru.';
    } catch {
      question.focus();
      question.select();
      status.textContent = 'Текст выделен. Скопируйте его с помощью меню устройства.';
    }
  });
})();
