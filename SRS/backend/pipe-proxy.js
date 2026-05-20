const net = require('net');
const pipePath = '\\\\.\\pipe\\sql\\query';
const TCP_PORT = 11433;

const server = net.createServer((tcpSocket) => {
  const pipeSocket = net.connect({ path: pipePath }, () => {
    pipeSocket.pipe(tcpSocket);
    tcpSocket.pipe(pipeSocket);
    if (buffer.length > 0) {
      pipeSocket.write(buffer);
      buffer = null;
    }
  });

  let buffer = Buffer.alloc(0);

  tcpSocket.on('data', (chunk) => {
    if (pipeSocket.connecting) {
      buffer = Buffer.concat([buffer, chunk]);
    }
  });

  pipeSocket.on('error', (err) => {
    console.error('Pipe error:', err.message);
    tcpSocket.destroy();
  });

  tcpSocket.on('error', (err) => {
    console.error('TCP error:', err.message);
    pipeSocket.destroy();
  });
});

server.listen(TCP_PORT, '127.0.0.1', () => {
  console.log(`SQL Server Named Pipe proxy listening on TCP 127.0.0.1:${TCP_PORT}`);
  console.log(`Forwarding to Named Pipe: ${pipePath}`);
});
