const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','public');
const types={'.html':'text/html','.css':'text/css','.js':'text/javascript','.json':'application/json','.svg':'image/svg+xml','.png':'image/png'};
http.createServer((req,res)=>{let p=decodeURIComponent(req.url.split('?')[0]);if(p==='/')p='/index.html';
const file=path.join(root,p);if(!file.startsWith(root)){res.writeHead(403);return res.end('Forbidden')}
fs.readFile(file,(e,d)=>{if(e){res.writeHead(404);return res.end('Not found')}
res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});res.end(d)})})
.listen(process.env.PORT||4173,()=>console.log('Lumi at http://localhost:'+(process.env.PORT||4173)));
