// index.js
const Koa = require('koa');
const bodyParser = require('koa-bodyparser');
const http = require('http'); // Node builtin - fine
const { graphql, buildSchema } = require('graphql');
const DataLoader = require('dataloader');
const lruMemoizer = require('lru-memoizer');
const bunyan = require('bunyan');
const { request: undiciRequest } = require('undici');
const { Server } = require('socket.io');

const app = new Koa();
app.use(bodyParser());

// ----- Logger -----
const logger = bunyan.createLogger({ name: 'koa-composite-app', level: 'info' });

// middleware to attach a request id & log start/end
app.use(async (ctx, next) => {
  const reqId = Math.random().toString(36).slice(2, 9);
  ctx.state.reqId = reqId;
  logger.info({ reqId, method: ctx.method, url: ctx.url }, 'start request');
  const start = Date.now();
  try {
    await next();
  } catch (err) {
    logger.error({ reqId, err }, 'request error');
    throw err;
  } finally {
    logger.info({ reqId, status: ctx.status, durationMs: Date.now() - start }, 'end request');
  }
});

// ----- Simulated "data store" (in-memory) -----
const USERS = {
  1: { id: 1, name: 'Alice' },
  2: { id: 2, name: 'Bob' },
  3: { id: 3, name: 'Carol' },
};

// batch loader simulating variable latency
async function batchLoadUsers(keys) {
  // simulate a delay and logging
  await new Promise(r => setTimeout(r, 40 + Math.random() * 80));
  logger.info({ keys }, 'batchLoadUsers called');
  return keys.map(k => USERS[k] || null);
}

// DataLoader instance (per-request created below)
function createUserLoader() {
  return new DataLoader(batchLoadUsers, { cache: true });
}

// ----- LRU-cached heavy function -----
const cachedHeavyComputationCb = lruMemoizer({
  load: (key, done) => {
    setTimeout(() => {
      done(null, `heavy-result-for-${key}`);
    }, 120);
  },
  hash: key => String(key),
  max: 100,
  maxAge: 1000 * 60 * 5 // 5 minutes
});

// Wrap lru-memoizer callback API into a Promise
function cachedHeavyComputation(key) {
  return new Promise((resolve, reject) => {
    cachedHeavyComputationCb(key, (err, val) => {
      if (err) reject(err);
      else resolve(val);
    });
  });
}

// ----- GraphQL schema -----
const schema = buildSchema(`
  type User {
    id: ID!
    name: String!
  }

  type Query {
    user(id: ID!): User
    heavy(key: String!): String
    batchUsers(ids: [ID!]!): [User]
  }
`);

// root resolvers
const root = (context) => ({
  user: async ({ id }) => {
    // use dataloader
    const user = await context.loaders.userLoader.load(Number(id));
    return user;
  },
  heavy: async ({ key }) => {
    // use wrapped lru memoizer (returns a Promise)
    return await cachedHeavyComputation(key);
  },
  batchUsers: async ({ ids }) => {
    const numericIds = ids.map(id => Number(id));
    return await context.loaders.userLoader.loadMany(numericIds);
  }
});

// ----- GraphQL route -----
app.use(async (ctx, next) => {
  if (ctx.path === '/graphql' && ctx.method === 'POST') {
    const { query, variables, operationName } = ctx.request.body || {};
    // create per-request loaders
    const context = { loaders: { userLoader: createUserLoader() } };

    try {
      const result = await graphql({
        schema,
        source: query,
        rootValue: root(context),
        variableValues: variables,
        operationName
      });
      ctx.body = result;
    } catch (err) {
      logger.error({ err }, 'graphql execution error');
      ctx.status = 500;
      ctx.body = { errors: [{ message: err.message }] };
    }
    return;
  }
  await next();
});

// ----- Simple REST endpoints -----
app.use(async (ctx, next) => {
  if (ctx.path === '/status') {
    ctx.body = { status: 'ok', ts: new Date().toISOString() };
    return;
  }

  if (ctx.path === '/fetch-external') {
    // demonstrate undici outbound HTTP client call
    try {
      const { body } = await undiciRequest('https://jsonplaceholder.typicode.com/posts/1', { method: 'GET' });
      const text = await body.text();
      ctx.body = { fetched: JSON.parse(text) };
    } catch (err) {
      logger.warn({ err }, 'external fetch failed');
      ctx.status = 502;
      ctx.body = { error: 'fetch failed' };
    }
    return;
  }

  if (ctx.path === '/compute' && ctx.method === 'GET') {
    const key = ctx.query.key || 'default';
    const result = await cachedHeavyComputation(key);
    ctx.body = { key, result };
    return;
  }

  await next();
});

// fallback
app.use(async (ctx) => {
  ctx.status = 404;
  ctx.body = { error: 'not found' };
});

// ----- Attach HTTP & Socket.IO server -----
const port = process.env.PORT || 4000;
const server = http.createServer(app.callback());
const io = new Server(server, {
  // default options
  path: '/socket.io'
});

// handle socket connections
io.on('connection', (socket) => {
  logger.info({ sid: socket.id }, 'socket connected');

  // echo with simulated processing & use memoized heavy computation
  socket.on('hello', async (payload) => {
    logger.info({ sid: socket.id, payload }, 'socket hello received');
    const result = await cachedHeavyComputation(payload.key || 'socket-default');
    socket.emit('hello:response', { reply: `hi ${payload.name || 'guest'}`, computed: result });
  });

  // simulate server-side push
  const pingInterval = setInterval(() => {
    socket.emit('server:ping', { ts: Date.now() });
  }, 5000);

  socket.on('disconnect', () => {
    clearInterval(pingInterval);
    logger.info({ sid: socket.id }, 'socket disconnected');
  });
});

// start
const host = '0.0.0.0';
server.listen(port, host, () => {
  logger.info({ msg: `Koa composite app listening on http://${host}:${port}` });
  console.log(`Koa composite app listening on http://${host}:${port}`);
  console.log('Endpoints:');
  console.log('  POST /graphql - GraphQL queries');
  console.log('  GET  /status - basic status');
  console.log('  GET  /fetch-external - makes an outgoing HTTP call via undici');
  console.log('  GET  /compute?key=foo - memoized heavy computation');
  console.log('Socket.IO on same server (connect with client to /socket.io)');
});

