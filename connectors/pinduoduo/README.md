# 拼多多连接器 v0.1

智邻圈 AI 电商客服的拼多多平台连接器（原创代码，AGPL-3.0）。

## 它做什么
桌面端本体负责 AI 回复（知识库/转人工/多模型），但不含平台连接器。本连接器补这一层：
买家消息 → 本连接器 → 桌面端本地后端（socket.io `messageService-getMessages`）→ AI 回复 → 发回拼多多。

## 现状（诚实标注）
- ✅ 消息映射与后端 socket 协议对接已写好并自测（`node test.js`）
- ✅ mock 模式可本地联调：`npm i && MODE=mock node connector.js`，再 `POST /mock/message`
- ⏳ 真实拼多多接入未启用：需要拼多多开放平台应用资质 + 商家授权（client_id/secret/access_token），Webhook 验签与官方发送接口在试点店铺授权后按开放平台最新文档启用
- 凭据只走环境变量，禁止写进代码或提交仓库；商家账号凭据不由智邻圈保管

## 环境变量
MODE=mock|pdd；BRAIN_URL（桌面端后端，默认 http://127.0.0.1:5311，以实际启动端口为准）；PORT（默认 5320）；PDD_CLIENT_ID / PDD_CLIENT_SECRET / PDD_ACCESS_TOKEN（pdd 模式）
