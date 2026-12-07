// part5b の 駅(会社・となりの 駅)を 書き出す(5_area.py 用)。node tools/kinki/dump_sta.js sta_dump.json
const fs=require('fs');global.kurashiLib={};
let src=fs.readFileSync('src/generators/tokushi/part5b_trainnet.js','utf8').replace('kurashiLib.trainNet = { build,','kurashiLib.trainNet = { ADJ, COS, CO, DISP, cosOf, JRCOS, build,');
eval(src);
const {ADJ,COS,CO,DISP,cosOf,JRCOS}=kurashiLib.trainNet;
const out=[];
for (const co of COS) for (const k of Object.keys(ADJ[co])) {
  const cs=cosOf(k); if(!cs.length) continue; const main=JRCOS.find(c=>cs.includes(c));
  const key = cs.length>1 && co!==main ? `${k}(${CO[co].tag})` : k;
  out.push({key, k, co, name: DISP(k), nb:[...new Set(ADJ[co][k].map(e=>e.to))]});
}
fs.writeFileSync(process.argv[2], JSON.stringify(out));
console.log(out.length);
