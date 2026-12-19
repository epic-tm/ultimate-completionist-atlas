import http from 'node:http'
import fs from 'node:fs'
import {randomUUID} from 'node:crypto'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
fs.mkdirSync('.state',{recursive:true,mode:0o700})
const file='.state/progress.json'
let state=fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):{rev:'0',data:null}
const hosts=['localhost:4173','127.0.0.1:4173','localhost','127.0.0.1']
if(process.env.CODESPACE_NAME)hosts.push(process.env.CODESPACE_NAME+'-4173.'+(process.env.GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN||'app.github.dev'))
http.createServer(async(req,res)=>{
const send=(code,v)=>{res.writeHead(code);res.end(v)}
res.setHeader('Cache-Control','no-store')
res.setHeader('X-Content-Type-Options','nosniff')
res.setHeader('Content-Security-Policy',"default-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'")
try{
if(!hosts.includes(req.headers.host))return send(403)
if(req.url==='/sync'){
res.setHeader('Content-Type','application/json')
if(req.method==='GET')return send(200,JSON.stringify(state))
if(req.method!=='PUT'||req.headers['content-type']!=='application/json'||!hosts.some(h=>req.headers.origin===(h.endsWith(':4173')?'http://':'https://')+h))return send(403)
let body='';req.setEncoding('utf8');for await(const chunk of req){body+=chunk;if(body.length>1000000)return send(413)}
let {rev,data}=JSON.parse(body)
if(rev!==state.rev)return send(409)
if(!data||typeof data!=='object')return send(400)
let next={rev:randomUUID(),data}
fs.writeFileSync(file+'.tmp',JSON.stringify(next),{mode:0o600});fs.renameSync(file+'.tmp',file);state=next;return send(200,JSON.stringify({rev:state.rev}))
}
let name=req.url==='/'?'index.html':req.url.slice(1)
if(!/^[a-z0-9-]+\.(js|css|svg|html|woff2|txt)$/.test(name)||!fs.existsSync('public/'+name))return send(404)
res.setHeader('Content-Type',({svg:'image/svg+xml',js:'application/javascript',css:'text/css',html:'text/html',woff2:'font/woff2',txt:'text/plain'})[name.split('.')[1]])
send(200,fs.readFileSync('public/'+name))
}catch{send(400)}
}).listen(4173,'127.0.0.1',()=>console.log('Open http://localhost:4173'))

// Separate listener: no owner routes, write methods, raw state or draft catalogue.
const assets=new Map([['/','showcase.html'],...['visitor.js','archive.js','sky.js','chart.css','title.woff2','body.woff2','cube.svg'].map(n=>['/'+n,n])])
const types={js:'application/javascript',css:'text/css',html:'text/html',woff2:'font/woff2',svg:'image/svg+xml'}
http.createServer((req,res)=>{
res.setHeader('Cache-Control','no-store')
res.setHeader('X-Content-Type-Options','nosniff')
res.setHeader('Content-Security-Policy',"default-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'")
if(req.method!=='GET'){res.writeHead(405);return res.end()}
if(req.url==='/progress'){
const db=state.data||{}
const wins=Object.keys(db.wins||{}).filter(k=>/^[0-4]-[0-4]-(?:[0-9]|1[0-9])$/.test(k))
const core=(Array.isArray(db.plan)?db.plan:[]).filter(g=>g&&[1,2].includes(g.s)&&typeof g.n==='string'&&typeof g.t==='string'&&[0,1,2,3].includes(g.d)).map(({n,t,d,s})=>({n,t,d,won:s===2}))
res.setHeader('Content-Type','application/json')
return res.end(JSON.stringify({wins,core}))
}
const name=assets.get(req.url)
if(!name){res.writeHead(404);return res.end()}
res.setHeader('Content-Type',types[name.split('.')[1]])
fs.createReadStream('public/'+name).on('error',()=>res.destroy()).pipe(res)
}).listen(4174,'127.0.0.1',()=>console.log('Visitor preview http://localhost:4174'))
