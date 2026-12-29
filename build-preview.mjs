// Optional local export. Only use with trusted configuration and media.
import {readFileSync as read,writeFileSync} from 'node:fs';
import {invitations,mediaFiles} from './scripts/build.mjs';
const text=f=>read(f,'utf8');
let page=text('index.html');
const source=JSON.parse(text('wedding.json'));
const config=process.argv[3]?invitations(source).get(process.argv[3]):source;
if (!config) throw Error('Unknown invitation: '+process.argv[3]);
config.sections.rsvpPreview=false;
// Inline a single high-resolution cover for the portable preview.
delete config.media.coverVariants;
const assets={};
const mime = {
  webp:'image/webp', jpg:'image/jpeg', jpeg:'image/jpeg', png:'image/png',
  avif:'image/avif', mp3:'audio/mpeg', m4a:'audio/mp4', ogg:'audio/ogg',
  mp4:'video/mp4', webm:'video/webm'
};
for (const path of mediaFiles(config)) {
  const type = mime[path.split('.').pop().toLowerCase()];
  if (!type) throw Error('Unsupported media ' + path);
  assets[path] = 'data:' + type + ';base64,' + read(path).toString('base64');
}
for(const file of ['styles','cinema','dusk']){
  page=page.replace('<link rel="stylesheet" href="'+file+'.css" />','<style>'+text(file+'.css')+'</style>');
}
const modules=['config','dress','book','motion','events','media','preview'].map(k=>text('js/'+k+'.js').replaceAll('export function','function')).join('\n');
const input=JSON.stringify([config,assets]).replaceAll('<','\\u003c');
const script=modules+'\n'+text('main.js').replace(/^import .*;$/gm,'').replace(/const res=await fetch[^]*?const c=await res.json\(\);/,()=>`const [raw,files]=${input};
 const c=JSON.parse(JSON.stringify(raw),(k,v)=>typeof v==='string'&&Object.hasOwn(files,v)?files[v]:v);`);
new Function(script);
page=page.replace('<script type="module" src="main.js"></script>',()=>'<script type="module">'+script+'</script>');
if (page.includes('src="main.js"') || /href="[^"]+\.css"/.test(page) || !script.includes('const [raw,files]=')) {
  throw Error('Failed to inline the local assets, configuration or scripts');
}
writeFileSync(process.argv[2]||'Dusk.html',page);
