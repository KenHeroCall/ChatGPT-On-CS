// 智邻圈 AI 电商客服 · 淘宝天猫千牛连接器 v0.1（原创代码，AGPL-3.0）
// 作用：把淘宝天猫千牛买家消息转发给桌面端本地后端（socket.io），拿到 AI 回复后再发回淘宝天猫千牛。
// 两种接入模式：
//   mock  —— 本地模拟：POST /mock/message 注入一条买家消息，回复打印到控制台（联调用）
//   pdd   —— 淘宝天猫千牛开放平台：接收 Webhook 推送，经官方 API 回复（需商家授权与应用资质，未配置时拒绝启动）
// 环境变量：
//   MODE=mock|pdd            默认 mock
//   BRAIN_URL                桌面端后端地址，默认 http://127.0.0.1:5311
//   PORT                     本连接器 Webhook 监听端口，默认 5320
//   PLATFORM_CLIENT_ID / PLATFORM_CLIENT_SECRET / PLATFORM_ACCESS_TOKEN   pdd 模式必填（商家授权后取得，切勿写进代码或仓库）
const http = require('http');

const MODE = process.env.MODE || 'mock';
const BRAIN_URL = process.env.BRAIN_URL || 'http://127.0.0.1:5311';
const PORT = Number(process.env.PORT || 5320);

// ---- 消息映射：淘宝天猫千牛买家消息 -> 桌面端后端协议（ctx + msgs）----
// 协议依据开源代码 src/main/backend/services/dispatchService.ts 与 constants：
//   socket 事件 messageService-getMessages，入参 { ctx, msgs }，回调 ReplyDTO { content, type }
//   ctx 键：CTX_APP_ID / CTX_APP_NAME / CTX_INSTANCE_ID / CTX_USERNAME / CTX_PLATFORM 等
function toBrainPayload({ shopId, buyerNick, content, goodsId, goodsName, orderId }) {
  const ctx = {
    CTX_APP_ID: 'win_qianniu',
    CTX_APP_NAME: '淘宝天猫千牛',
    CTX_INSTANCE_ID: String(shopId || 'default-shop'),
    CTX_USERNAME: String(buyerNick || 'buyer'),
    CTX_PLATFORM: 'qianniu',
  };
  if (goodsId) ctx.CTX_CURRENT_GOODS_ID = String(goodsId);
  if (goodsName) ctx.CTX_CURRENT_GOODS = String(goodsName);
  if (orderId) ctx.CTX_ORDER_ID = String(orderId);
  const msgs = [{ sender: String(buyerNick || 'buyer'), content: String(content || ''), role: 'user', type: 'TEXT' }];
  return { ctx, msgs };
}

// ---- 向桌面端后端要回复 ----
let socket = null;
function brainSocket() {
  if (socket) return socket;
  const { io } = require('socket.io-client');
  socket = io(BRAIN_URL, { transports: ['websocket'], reconnection: true });
  socket.on('connect', () => console.log('[connector] 已连接桌面端后端', BRAIN_URL));
  socket.on('disconnect', () => console.log('[connector] 与桌面端后端断开，等待重连'));
  // 后端健康检查事件
  socket.on('systemService-health', (cb) => { if (typeof cb === 'function') cb(true); });
  return socket;
}

function askBrain(payload) {
  return new Promise((resolve, reject) => {
    const s = brainSocket();
    const timer = setTimeout(() => reject(new Error('桌面端后端回复超时')), 30000);
    s.emit('messageService-getMessages', payload, (reply) => {
      clearTimeout(timer);
      resolve(reply || { content: '', type: 'NO_REPLY' });
    });
  });
}

// ---- 把回复发回淘宝天猫千牛 ----
async function sendToPlatform({ buyerNick, content }) {
  if (MODE === 'mock') {
    console.log(`[mock 回复 -> ${buyerNick}] ${content}`);
    return { ok: true, mock: true };
  }
  // pdd 模式：调用淘宝天猫千牛开放平台客服消息接口。
  // 接口名与参数以开放平台最新文档为准，接入试点店铺时按商家授权的应用权限核对后启用；
  // 凭据只从环境变量读取。
  const { PLATFORM_CLIENT_ID, PLATFORM_ACCESS_TOKEN } = process.env;
  if (!PLATFORM_CLIENT_ID || !PLATFORM_ACCESS_TOKEN) throw new Error('缺少 PLATFORM_CLIENT_ID / PLATFORM_ACCESS_TOKEN');
  throw new Error('pdd 模式发送接口待试点店铺授权后按开放平台文档启用（v0.1 骨架）');
}

async function handleBuyerMessage(msg) {
  const reply = await askBrain(toBrainPayload(msg));
  if (!reply || reply.type === 'NO_REPLY' || !reply.content) {
    console.log('[connector] 后端决定不回复（转人工或无匹配）');
    return { replied: false };
  }
  await sendToPlatform({ buyerNick: msg.buyerNick, content: reply.content });
  return { replied: true, content: reply.content };
}

// ---- Webhook / mock 注入 HTTP 服务 ----
function startServer() {
  if (MODE === 'pdd' && (!process.env.PLATFORM_CLIENT_ID || !process.env.PLATFORM_CLIENT_SECRET)) {
    console.error('pdd 模式需要 PLATFORM_CLIENT_ID / PLATFORM_CLIENT_SECRET 环境变量，已拒绝启动');
    process.exit(1);
  }
  const server = http.createServer((req, res) => {
    let body = '';
    req.on('data', (c) => { body += c; });
    req.on('end', async () => {
      const send = (code, obj) => { res.writeHead(code, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(obj)); };
      try {
        if (req.method === 'POST' && req.url === '/mock/message') {
          const msg = JSON.parse(body || '{}');
          const result = await handleBuyerMessage(msg);
          return send(200, result);
        }
        if (req.method === 'POST' && req.url === '/webhook/qianniu') {
          // TODO(试点接入): 按开放平台文档验签后解析消息字段，再调用 handleBuyerMessage
          console.log('[webhook] 收到淘宝天猫千牛推送（待验签解析）', body.slice(0, 200));
          return send(200, { ok: true });
        }
        if (req.method === 'GET' && req.url === '/health') return send(200, { ok: true, mode: MODE });
        return send(404, { ok: false });
      } catch (e) {
        console.error('[connector]', e.message);
        return send(500, { ok: false, error: e.message });
      }
    });
  });
  server.listen(PORT, () => console.log(`[connector] 淘宝天猫千牛连接器 ${MODE} 模式监听 :${PORT}，后端 ${BRAIN_URL}`));
}

if (require.main === module) startServer();
module.exports = { toBrainPayload, handleBuyerMessage };
