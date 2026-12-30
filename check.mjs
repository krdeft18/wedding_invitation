import {dressGuide} from './js/dress.js';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import {build, mediaFiles} from './scripts/build.mjs';
import {normalizeEvents} from './js/config.js';
import {eventUI, countdown} from './js/events.js';
import {mediaUI} from './js/media.js';
import {preview} from './js/preview.js';

build();
const read = file => fs.readFileSync('dist/' + file, 'utf8');
const source=JSON.parse(fs.readFileSync('wedding.json','utf8'));
const menu=JSON.parse(read('wedding.json'));
assert.equal(menu.directory,true);
normalizeEvents(source);
assert.deepEqual(menu.events.map(e=>e.id),source.events.map(e=>e.id));
const revision=read('index.html').match(/src="main\.js(\?v=[0-9a-f]{16})"/)?.[1];
assert.ok(revision && read('main.js').includes('book.js'+revision));
assert.ok(read('main.js').includes('wedding.json'+revision));
for (const id of source.friends.events) {
  const base=JSON.parse(read(id+'/wedding.json'));
  const {intro,...mirror}=JSON.parse(read(id+'_friends/wedding.json'));
  assert.deepEqual(mirror,base);
  assert.equal(intro.photo,'../'+source.friends.photo);
  assert.deepEqual(intro.lead,source.friends.lead);
  assert.ok(!JSON.stringify(menu).includes(id+'_friends'));
  assert.ok(read(id+'_friends/index.html').includes('../main.js'+revision));
}
assert.ok(fs.readFileSync(source.friends.photo).equals(fs.readFileSync('dist/'+source.friends.photo)));
const files = fs.readdirSync('dist', {recursive:true, withFileTypes:true});
for (const f of files.filter(entry => entry.isFile() && entry.name.endsWith('.js'))) {
  execFileSync(process.execPath, ['--check', f.parentPath + '/' + f.name]);
}

for(const event of source.events){
  const dir=event.id+'/';
  const c=JSON.parse(read(dir+'wedding.json'));
  const featured = normalizeEvents(c);
  for (const [, path] of read(dir+'index.html').matchAll(/(?:src|href)="([^"]+)"/g)) {
    if (path.startsWith("#")) {
      assert.ok(read(dir+"index.html").includes('id="' + path.slice(1) + '"'), path);
      continue;
    }
    if (!path.startsWith('https://')) assert.ok(!path.startsWith('/') && path.endsWith(revision) && fs.existsSync('dist/' + dir + path.split('?')[0]), path);
  }
  assert.equal(c.sections.rsvpPreview, false);
  const originals=mediaFiles(source);
  const expected=JSON.parse(JSON.stringify({...source,events:[event]},(_,v)=>originals.has(v)?'../'+v:v));
  assert.deepEqual(c.events,expected.events);
  assert.deepEqual(c.media,expected.media);
  for(const src of new Set([c.media.cover,c.media.hero,c.media.heroMobile,...Object.values(c.media.coverVariants||{})].filter(Boolean))){
    assert.ok(fs.readFileSync(src.slice(3)).equals(fs.readFileSync('dist/'+dir+src)), 'Photo changed during build: '+src);
  }
  console.log('Envelope',c.media.coverVariants||c.media.cover,'Opened scene',c.media.hero);
  assert.throws(() => normalizeEvents({...c, events:[featured,featured]}), /duplicate/);
  assert.throws(() => normalizeEvents({...c, events:[{...featured,id:'../private'}]}), /Invalid/);
  assert.throws(() => mediaFiles({...source, media:{...source.media, cover:'img/../private/photo.jpg'}}));

  global.window = {location:{hostname:'localhost'}};
  global.Audio = class {};
  for (const lang of [0,1]) {
    const t = (a,b) => Array.isArray(a) ? a[lang] : lang ? b : a;
    const format=opts=>new Intl.DateTimeFormat(lang?"en-GB":"vi-VN",{timeZone:c.timezone,...opts});
    const ctx = {c,featured,format,h:String,t,names:c.couple.join(' & '),date:String,time:String};
    const html = eventUI(ctx).html;
    assert.equal(html.match(/class="event"/g).length,1);
    assert.equal(html.match(/data-copy/g).length,1);
    const urls=[...html.matchAll(/href="([^"]+)"/g)].map(m=>m[1]);
    if(event.googleMaps)assert.equal(urls[0],event.googleMaps);
    const calendar=new URL(urls[1]);
    assert.equal(calendar.origin,'https://calendar.google.com');
    const values=calendar.searchParams;
    const utc=d=>new Date(d).toISOString().replace(/[-:]/g,'').split('.')[0]+'Z';
    assert.equal(values.get('dates'),utc(event.start)+'/'+utc(event.end));
    assert.equal(values.get('location'),event.venue+', '+event.address);
    assert.equal(values.get('ctz'),c.timezone);
    assert.equal(values.get('text'),ctx.names+' · '+t(event.title));
    assert.ok(values.get('details').includes(urls[0]));
    assert.doesNotMatch(html,/download=|maps\.apple|id="schedule"|<details/);
    const album=mediaUI(ctx).html;
    const n=c.sections.gallery ? c.media.gallery.length : 0;
    assert.equal([...album.matchAll(/data-photo=/g)].length,n);
    assert.equal([...album.matchAll(/data-slide=/g)].length,n>1?n:0);
    assert.equal(album.includes('data-step='),n>1);
    assert.doesNotMatch(album,/<video/i);
    for (const size of [0,1,2,7,12]) {
      const gallery=Array.from({length:size},(_,i)=>({src:'img/'+i+'.webp'}));
      const test=mediaUI({...ctx,c:{...c,sections:{gallery:true},media:{gallery}}}).html;
      assert.equal(test.includes('id="album"'),size>0);
      assert.equal([...test.matchAll(/data-photo=/g)].length,size);
      assert.equal([...test.matchAll(/data-slide=/g)].length,size>1?size:0);
      assert.equal(test.includes('data-step='),size>1);
    }
    assert.equal(preview(ctx), '');
    const guide=dressGuide({...ctx,c:{...c, sections:{dress:true},paletteNames:[],palette:['#a8b7c6','#513e39','bad;value']}});
    assert.equal(guide.html.match(/data-shade=/g).length,2);
    assert.equal(guide.html.match(/data-look=/g).length,4);
    assert.ok(guide.html.includes(lang?'Espresso':'Nâu espresso'));
    assert.ok(!guide.html.includes('bad;value'));
    assert.equal(dressGuide({...ctx,c:{...c,sections:{dress:false}}}).html,'');
  }
  const nodes = {};
  global.document = {querySelector:s=>nodes[s]??={},querySelectorAll:()=>[]};
  global.setInterval = () => {};
  for (const [stamp, hidden] of [
    [Date.parse(c.events[0].start)-1000,false],
    [Date.parse(featured.start),true],
    [Math.max(...c.events.map(e=>Date.parse(e.end))),true]
  ]) {
    Date.now = () => stamp;
    countdown({c,featured,t:x=>x,date:String,time:String,reduced:true});
    assert.equal(nodes['#clock'].hidden, hidden);
    if (!hidden) assert.ok(nodes['.countdown h2'].textContent.startsWith(featured.start));
  }
}
console.log('Configuration, public assets, bilingual markup, album sizes, calendars, links and countdown passed');
