// 消息映射自测：node test.js
const assert = require('assert');
const { toBrainPayload } = require('./connector');

const p = toBrainPayload({ shopId: 'shop1', buyerNick: '买家A', content: '枸杞保质期多久', goodsId: 'g1', goodsName: '中宁枸杞500g' });
assert.strictEqual(p.ctx.CTX_APP_ID, 'pinduoduo');
assert.strictEqual(p.ctx.CTX_INSTANCE_ID, 'shop1');
assert.strictEqual(p.ctx.CTX_CURRENT_GOODS_ID, 'g1');
assert.strictEqual(p.msgs[0].content, '枸杞保质期多久');
assert.strictEqual(p.msgs[0].role, 'user');

const p2 = toBrainPayload({ content: '在吗' });
assert.strictEqual(p2.ctx.CTX_INSTANCE_ID, 'default-shop');
assert.strictEqual(p2.msgs[0].sender, 'buyer');
console.log('test ok: 消息映射 2/2');
