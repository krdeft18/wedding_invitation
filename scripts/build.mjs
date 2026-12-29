// Prepare only the public files. Never copy the working tree or entire asset folders.
import {copyFileSync, lstatSync, mkdirSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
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
    c.friends?.photo, c.intro?.photo, m.cover, m.hero, m.heroMobile, m.music,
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

// Extra URLs reference the original events so future edits stay in sync.
export function invitations(source) {
  const {friends,...common}=source;
  const result=new Map();
  for (const event of common.events) {
    result.set(event.id,{...common,events:[event]});
  }
  if (friends) {
    if (!friends.photo || !friends.lead?.length) throw Error('Missing friends introduction');
    for (const id of friends.events) {
      const route=id+'_friends';
      const original=result.get(id);
      if (!original || original.intro || result.has(route)) throw Error('Invalid friends route: '+route);
      result.set(route,{...original,intro:{photo:friends.photo,lead:friends.lead}});
    }
  }
  return result;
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
  // Expire old modules together. A stale book.js can target a removed element.
  const routes=invitations(c);
  const sources=files.filter(f=>/\.(css|js)$/.test(f));
  const raw=readFileSync(join(root,'index.html'),'utf8');
  const hash=createHash('sha256').update(raw).update(JSON.stringify(c));
  for (const f of sources) hash.update(readFileSync(join(dist,f)));
  const version='?v='+hash.digest('hex').slice(0,16);
  const template=raw.replace(/(?:src|href)="[\w.-]+\.(?:js|css)(?=")/g,match=>match+version);
  for (const f of sources.filter(f=>f.endsWith('.js'))) {
    const file=join(dist,f);
    const script=readFileSync(file,'utf8').replace(/['"]\.{1,2}\/[\w./-]+\.(?:js|json)(?=['"])/g,match=>match+version);
    writeFileSync(file,script);
  }
  const page = raw.replace(/(src|href)="(main\.js|[a-z]+\.css)"/g, '$1="../$2'+version+'"');
  const shared = mediaFiles(c);
  for(const [slug,config] of routes){
    const dir=join(dist,slug);
    mkdirSync(dir);
    const event=config.events[0];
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
  console.log('Built dist/ with shared assets and',[...routes.keys()].map(id=>id+'/').join(', '));
}

if (import.meta.main) build();
