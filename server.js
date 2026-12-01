const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');

const files = {
    '/': ['index.html', 'text/html; charset=utf-8'],
    '/index.html': ['index.html', 'text/html; charset=utf-8'],
    '/style.css': ['style.css', 'text/css; charset=utf-8'],
    '/script.js': ['script.js', 'text/javascript; charset=utf-8']
};

function reply(res, status, data) {
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(data));
}

const server = http.createServer(async function (req, res) {
    const url = new URL(req.url, 'http://localhost').pathname;
    if (req.method === 'POST' && url === '/api/contact') {
        let body = '';
        try {
            for await (const chunk of req) {
                body += chunk;
                if (Buffer.byteLength(body) > 16000) {
                    reply(res, 413, { error: 'Сообщение слишком длинное' });
                    return;
                }
            }
            const data = JSON.parse(body);
            const name = typeof data?.name === 'string' ? data.name.trim() : '';
            const email = typeof data?.email === 'string' ? data.email.trim() : '';
            const message = typeof data?.message === 'string' ? data.message.trim() : '';
            if (!name || name.length > 80 || email.length > 150 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !message || message.length > 2000) {
                reply(res, 400, { error: 'Проверьте данные' });
                return;
            }
            const folder = path.join(__dirname, 'data');
            await fs.mkdir(folder, { recursive: true });
            await fs.appendFile(path.join(folder, 'messages.jsonl'), JSON.stringify({ name, email, message, date: new Date().toISOString() }) + '\n', { mode: 0o600 });
            reply(res, 201, { ok: true });
        } catch (error) {
            reply(res, error instanceof SyntaxError ? 400 : 500, { error: 'Не удалось сохранить сообщение' });
        }
        return;
    }
    const file = Object.hasOwn(files, url) ? files[url] : null;
    if (req.method !== 'GET' || !file) {
        reply(res, 404, { error: 'Страница не найдена' });
        return;
    }
    try {
        const content = await fs.readFile(path.join(__dirname, file[0]));
        res.writeHead(200, { 'Content-Type': file[1] });
        res.end(content);
    } catch (error) {
        reply(res, 500, { error: 'Ошибка сервера' });
    }
});
server.listen(process.env.PORT || 3000, function () {
    console.log('Сайт запущен');
});
