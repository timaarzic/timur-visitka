const menuButton = document.querySelector('#menu-button');
const menu = document.querySelector('#menu');
menuButton.addEventListener('click', function () {
    const open = menu.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', open);
});
menu.addEventListener('click', function (event) {
    if (event.target.tagName === 'A') {
        menu.classList.remove('open');
        menuButton.setAttribute('aria-expanded', 'false');
    }
});

const play = document.querySelector('#play');
const steps = document.querySelector('#steps');
play.addEventListener('click', function () {
    steps.hidden = !steps.hidden;
    play.parentElement.classList.toggle('open', !steps.hidden);
    play.textContent = steps.hidden ? '▶' : '×';
    play.setAttribute('aria-expanded', !steps.hidden);
    play.setAttribute('aria-label', steps.hidden ? 'Показать этапы работы' : 'Закрыть этапы работы');
});

const form = document.querySelector('#contact-form');
const statusText = document.querySelector('#status');
form.addEventListener('submit', async function (event) {
    event.preventDefault();
    const button = form.querySelector('button');
    button.disabled = true;
    statusText.textContent = 'Отправка...';
    try {
        const data = Object.fromEntries(new FormData(form));
        const response = await fetch('/api/contact', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        if (!response.ok) throw new Error('Ошибка отправки');
        statusText.textContent = 'Сообщение сохранено на сервере.';
        form.reset();
    } catch (error) {
        statusText.textContent = 'Сервер недоступен. Напишите мне через Instagram по ссылке ниже.';
    } finally {
        button.disabled = false;
    }
});
