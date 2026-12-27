// Prepare only the public files. Never copy the working tree or entire asset folders.
import {copyFileSync, lstatSync, mkdirSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {dirname, join, posix} from 'node:path';
import {fileURLToPath} from 'node:url';
import {normalizeEvents} from '../js/config.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const dist = join(root, 'dist');

export function mediaFiles(c) {
  const m = c.media;
  const variants=Object.entries(m.coverVariants||{});
  for (const [width,src] of variants) {
    if (!/^[1-9]\d*$/.test(width) || typeof src!=='string' || !src || /[\s,]/.test(src))
      throw Error('Invalid cover variant: '+width+' / '+src);
  }
  const paths = [
    ...variants.map(([,src])=>src),
    m.cover, m.hero, m.heroMobile, m.music,
    ...m.gallery.flatMap(item => [item.src, item.thumb]),
    ...c.events.map(item => item.image)
  ];
  const files = new Set(paths.filter(Boolean));
  for (const file of files) {
    if (typeof file !== 'string' || !/^(img|media)\//.test(file) ||
        file.split('/').some(part => !part || part.startsWith('.')) ||
        /[\\?#%:]/.test(file) || posix.normalize(file) !== file ||
        !/\.(avif|webp|png|jpe?g|mp3|m4a|ogg|mp4|webm)$/i.test(file)) {
      throw Error('Expected a local image, music or video path: ' + file);
    }
  }
  return files;
}

export function build() {
  if (lstatSync(join(root, 'wedding.json')).isSymbolicLink()) throw Error('Symlink: wedding.json');
  const c = JSON.parse(readFileSync(join(root, 'wedding.json'), 'utf8'));
  normalizeEvents(c);
  const files = [
    'styles.css', 'cinema.css', 'dusk.css', 'main.js',
    'js/config.js', 'js/events.js', 'js/book.js', 'js/media.js',
    'js/dress.js', 'js/motion.js', 'js/preview.js', ...mediaFiles(c)
  ];
  rmSync(dist, {recursive:true, force:true});
  for (const file of files) {
    let path = root;
    for (const part of file.split('/')) {
      path = join(path, part);
      if (lstatSync(path).isSymbolicLink()) throw Error('Symlink: ' + file);
    }
    if (!lstatSync(path).isFile()) throw Error('Expected file: ' + file);
    const dest = join(dist, file);
    mkdirSync(dirname(dest), {recursive:true});
    copyFileSync(path, dest);
  }
  // The local RSVP demo has no backend. Never show it to guests.
  c.sections.rsvpPreview = false;
  // Keep assets at the project root. Each directory gets its own guest data.
  const template = readFileSync(join(root,'index.html'),'utf8');
  const page = template.replace(/(src|href)="(main\.js|[a-z]+\.css)"/g, '$1="../$2"');
  const shared = mediaFiles(c);
  for(const event of c.events){
    const dir=join(dist,event.id);
    mkdirSync(dir);
    const config={...c,events:[event]};
    const content=JSON.stringify(config,(_,v)=>shared.has(v)?'../'+v:v);
    const title=[c.couple.join(' & '),event.title[0],event.start.slice(0,10)].join(' · ')
      .replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
    writeFileSync(join(dir,'index.html'),page.replaceAll('Thiệp cưới · Wedding',()=>title));
    writeFileSync(join(dir,'wedding.json'),content+'\n');
  }
  const {language,timezone,couple,theme,motion,media}=c;
  const menu={directory:true,language,timezone,couple,theme,motion,
    media:{cover:media.coverVariants?.[2400]||media.cover||media.hero,coverFocus:media.coverFocus,coverMobileFocus:media.coverMobileFocus},
    events:c.events.map(({id,title,start,end,lat,lng})=>({id,title,start,end,lat,lng}))};
  writeFileSync(join(dist,'index.html'),template);
  writeFileSync(join(dist,'wedding.json'),JSON.stringify(menu)+'\n');
  console.log('Built dist/ with shared assets and',c.events.map(e=>e.id+'/').join(', '));
}

if (import.meta.main) build();
