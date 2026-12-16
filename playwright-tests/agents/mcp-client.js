// A small MCP client used to drive the Playwright MCP servers from a shell.
// It keeps one server session open, takes tool calls over local HTTP and logs
// every call and answer.
//   node agents/mcp-client.js <port> <logfile> <server script> [server args]
//   node agents/mcp-client.js call <port> <tool> [json arguments]
const { spawn } = require('child_process');
const http = require('http');
const fs = require('fs');

const [first, ...rest] = process.argv.slice(2);

if (first === 'call') {
  const [port, name, args = '{}'] = rest;
  const request = http.request({ host: '127.0.0.1', port, method: 'POST', headers: { 'x-mcp-client': '1' } }, (res) => {
    res.pipe(process.stdout);
  });
  request.end(JSON.stringify({ name, args: JSON.parse(args.startsWith('@') ? fs.readFileSync(args.slice(1), 'utf8') : args) }));
} else {
  const [logFile, ...serverCommand] = rest;
  const server = spawn(process.execPath, serverCommand, { stdio: ['pipe', 'pipe', 'inherit'] });
  const pending = new Map();
  let nextId = 0;
  let buffer = '';
  const send = (message) => server.stdin.write(JSON.stringify({ jsonrpc: '2.0', ...message }) + '\n');
  const rpc = (method, params) =>
    new Promise((resolve) => {
      pending.set(++nextId, resolve);
      send({ id: nextId, method, params });
    });
  server.stdout.on('data', (chunk) => {
    buffer += chunk;
    let end;
    while ((end = buffer.indexOf('\n')) >= 0) {
      const line = buffer.slice(0, end);
      buffer = buffer.slice(end + 1);
      if (!line.trim()) continue;
      const message = JSON.parse(line);
      if (message.method && message.id !== undefined) send({ id: message.id, result: {} });
      else if (pending.has(message.id)) {
        pending.get(message.id)(message);
        pending.delete(message.id);
      }
    }
  });
  server.on('exit', (code) => process.exit(code || 0));

  const asText = (reply) =>
    reply.error
      ? `ERROR ${reply.error.message}`
      : (reply.result.content || []).map((c) => (c.type === 'text' ? c.text : `[${c.type}]`)).join('\n');

  (async () => {
    await rpc('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'lab-mcp-client', version: '1.0' } });
    send({ method: 'notifications/initialized' });
    http
      .createServer((req, res) => {
        if (req.headers['x-mcp-client'] !== '1') return res.writeHead(403).end();
        let body = '';
        req.on('data', (d) => (body += d));
        req.on('end', async () => {
          const { name, args } = JSON.parse(body);
          const reply = name === 'list' ? await rpc('tools/list', {}) : await rpc('tools/call', { name, arguments: args });
          const text = name === 'list' ? reply.result.tools.map((t) => t.name).join('\n') : asText(reply);
          fs.appendFileSync(logFile, `\n>>> ${name} ${JSON.stringify(args)}\n${text}\n`);
          res.end(text + '\n');
        });
      })
      .listen(Number(first), '127.0.0.1', () => console.log('ready'));
  })();
}
