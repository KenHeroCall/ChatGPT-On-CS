// 安装 sqlite3（N-API 预编译）+ bindings
const {execSync}=require('child_process');
const fs=require('fs');
execSync('npm install sqlite3@5.1.7 bindings',{cwd:'release/app',stdio:'inherit'});
console.log(fs.readdirSync('release/app/node_modules/sqlite3/lib/binding'));
