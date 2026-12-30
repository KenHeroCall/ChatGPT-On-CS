// 为 Electron 26 (ABI 116) 安装 sqlite3 预编译包
const {execSync}=require('child_process');
const fs=require('fs'),path=require('path');
execSync('npm install sqlite3@5.1.7 bindings --ignore-scripts',{cwd:'release/app',stdio:'inherit'});
const url='https://github.com/TryGhost/node-sqlite3/releases/download/v5.1.7/sqlite3-v5.1.7-electron-v116-win32-x64.tar.gz';
const dest='release/app/node_modules/sqlite3/lib/binding/electron-v116-win32-x64';
fs.mkdirSync(dest,{recursive:true});
execSync(`curl -L -o sqlite3-prebuild.tar.gz ${url}`,{stdio:'inherit'});
execSync(`tar -xzf sqlite3-prebuild.tar.gz -C ${dest}`,{stdio:'inherit'});
console.log(fs.readdirSync(dest));
