import { readFile,writeFile,mkdir } from 'node:fs/promises';
import { resolve,dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const base=dirname(fileURLToPath(import.meta.url));
const read=p=>readFile(resolve(base,p),'utf8');
// Scope the retained v0.6 stylesheet so the inline prototype cannot style its host.
function scopeCSS(css){
  css=css.replace(/\/\*[\s\S]*?\*\//g,'').replace(/cursor:pointer;?/g,'');
  let result='',at=0;
  while(at<css.length){
    const open=css.indexOf('{',at);if(open<0){result+=css.slice(at);break;}
    let depth=1,end=open+1;while(depth&&end<css.length){if(css[end]==='{')depth++;if(css[end]==='}')depth--;end++;}
    const selector=css.slice(at,open).trim(),body=css.slice(open+1,end-1);
    if(selector.startsWith('@media')||selector.startsWith('@supports'))result+=`${selector}{${scopeCSS(body)}}`;
    else if(selector.startsWith('@'))result+=`${selector}{${body}}`;
    else{
      const scoped=selector.split(',').map(part=>{
        part=part.trim().replace(/:root|\bbody\b/g,'#hello-v07');
        return part.startsWith('#hello-v07')?part:`#hello-v07 ${part}`;
      }).join(',');
      result+=`${scoped}{${body}}`;
    }
    at=end;
  }
  return result.replace(/--([a-z][a-z-]*)/g,'--hello-$1');
}
const css=scopeCSS(await read('dist/style.css'));
const modules=await Promise.all(['model.js','art.js','app.js'].map(x=>read(`dist/${x}`)));
const script=modules.map(m=>m.replace(/^import .*;\n/gm,'').replace(/^export /gm,'')).join('\n');
const fragment=`${await read('shell.html')}\n<style>\n${css}\n</style>\n<script>\n(()=>{\n${script}\n})();\n</script>\n`;
const target=process.argv[2]||resolve(base,'preview/hello-dr-v07.html');
await mkdir(dirname(target),{recursive:true});await writeFile(target,fragment);
await writeFile(resolve(base,'dist/index.html'),`<!doctype html>\n<html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Hello.io — Праздник ДР v0.7</title><link rel="icon" href="data:,"><style>body{margin:0}</style></head><body>${fragment}</body></html>\n`);
console.log(`Built ${target} (${Buffer.byteLength(fragment)} bytes)`);
