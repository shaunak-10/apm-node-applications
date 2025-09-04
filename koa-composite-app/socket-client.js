// socket-client.js
const io = require('socket.io-client');
const host = process.env.HOST || 'http://localhost';
const port = process.env.PORT || 4000;
const socket = io(`${host}:${port}`);

socket.on('connect', () => {
  console.log('connected', socket.id);
  socket.emit('hello', { name: 'Tester', key: 'socket-key-1' });
});

socket.on('hello:response', (msg) => {
  console.log('hello response', msg);
});

socket.on('server:ping', (p) => console.log('ping', p));
