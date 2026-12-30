const assert=require('assert');const {toBrainPayload}=require('./connector');
const p=toBrainPayload({shopId:'s1',buyerNick:'买家A',content:'保质期多久'});
assert.strictEqual(p.ctx.CTX_APP_ID,'jd_jingmai');assert.strictEqual(p.msgs[0].content,'保质期多久');
console.log('test ok: 京东京麦消息映射');
