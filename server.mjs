import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {handler} from './lambda.mjs';

const assets = new Map([
  ['/',['index.html','text/html']], ['/style.css',['style.css','text/css']],
  ['/app.mjs',['app.mjs','text/javascript']], ['/routing.mjs',['routing.mjs','text/javascript']]
]);

if(process.argv.includes('--smoke')) {
  const result=await handler({queryStringParameters:{from:'hostel',to:'library',weather:'cold'}});
  if(result.statusCode!==200 || JSON.parse(result.body).recommended.covered!==695) process.exitCode=1;
} else {
  createServer(async (request,response) => {
    const url = new URL(request.url,'http://localhost');
    if (url.pathname === '/compare') {
      const result = await handler({queryStringParameters:Object.fromEntries(url.searchParams)});
      response.writeHead(result.statusCode,result.headers).end(result.body);
      return;
    }
    const asset=assets.get(url.pathname);
    if (!asset) {
      response.writeHead(404).end();
      return;
    }
    const [name,type]=asset;
    try {
      response.writeHead(200,{'content-type':type}).end(await readFile(new URL(name,import.meta.url)));
    } catch {
      response.destroy();
    }
  }).listen(Number(process.env.PORT ?? 8766),'127.0.0.1');
}
