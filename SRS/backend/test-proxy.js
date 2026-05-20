const net = require('net');
const pipePath = '\\\\.\\pipe\\sql\\query';
const TCP_PORT = 11433;

const server = net.createServer((tcpSocket) => {
  console.log('TCP client connected');
  const pipeSocket = net.connect({ path: pipePath }, () => {
    console.log('Connected to named pipe');
    tcpSocket.pipe(pipeSocket);
    pipeSocket.pipe(tcpSocket);
  });

  pipeSocket.on('error', (err) => {
    console.error('Pipe error:', err.message);
    tcpSocket.destroy();
  });

  tcpSocket.on('error', (err) => {
    console.error('TCP error:', err.message);
    pipeSocket.destroy();
  });

  tcpSocket.on('close', () => console.log('TCP closed'));
  pipeSocket.on('close', () => console.log('Pipe closed'));
});

server.listen(TCP_PORT, '127.0.0.1', () => {
  console.log('Proxy listening on port ' + TCP_PORT);
});
