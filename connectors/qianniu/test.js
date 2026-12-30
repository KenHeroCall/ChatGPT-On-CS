const assert=require('assert');const {toBrainPayload}=require('./connector');
const p=toBrainPayload({shopId:'s1',buyerNick:'买家A',content:'保质期多久'});
assert.strictEqual(p.ctx.CTX_APP_ID,'win_qianniu');assert.strictEqual(p.msgs[0].content,'保质期多久');
console.log('test ok: 淘宝天猫千牛消息映射');
