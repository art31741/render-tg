const http = require('http');
const net = require('net');
const { WebSocketServer } = require('ws');

const PORT = process.env.PORT || 8080;
const TG_HOST = '149.154.167.50'; // Telegram DC2
const TG_PORT = 443;

const server = http.createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end('Telegram Proxy is running.');
});

const wss = new WebSocketServer({ noServer: true });

server.on('upgrade', (request, socket, head) => {
    wss.handleUpgrade(request, socket, head, (ws) => {
        const tgSocket = net.connect(TG_PORT, TG_HOST, () => {
            ws.on('message', (msg) => tgSocket.readyState === 1 && tgSocket.write(msg));
            tgSocket.on('data', (data) => ws.readyState === 1 && ws.send(data, { binary: true }));
            tgSocket.on('close', () => ws.close());
            tgSocket.on('error', () => ws.close());
            ws.on('close', () => tgSocket.end());
            ws.on('error', () => tgSocket.end());
        });
    });
});

server.listen(PORT, () => console.log(`Running on port ${PORT}`));
