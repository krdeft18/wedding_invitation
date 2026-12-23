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
const c = JSON.parse(read('wedding.json'));
const featured = normalizeEvents(c);
const files = fs.readdirSync('dist', {recursive:true, withFileTypes:true});
for (const f of files.filter(entry => entry.isFile() && entry.name.endsWith('.js'))) {
  execFileSync(process.execPath, ['--check', f.parentPath + '/' + f.name]);
}
for (const [, path] of read('index.html').matchAll(/(?:src|href)="([^"]+)"/g)) {
  if (!path.startsWith('https://')) assert.ok(!path.startsWith('/') && fs.existsSync('dist/' + path), path);
}
assert.equal(c.sections.rsvpPreview, false);
assert.deepEqual(c.media,JSON.parse(fs.readFileSync('wedding.json','utf8')).media);
for(const src of new Set([c.media.cover,c.media.hero,c.media.heroMobile,...Object.values(c.media.coverVariants||{})].filter(Boolean))){
  assert.ok(fs.readFileSync(src).equals(fs.readFileSync('dist/'+src)), 'Photo changed during build: '+src);
}
console.log('Envelope',c.media.coverVariants||c.media.cover,'Opened scene',c.media.hero);
assert.throws(() => normalizeEvents({...c, events:[featured,featured]}), /duplicate/);
assert.throws(() => normalizeEvents({...c, coverEvent:'invalid!'}), /coverEvent/);
assert.throws(() => mediaFiles({...c, media:{...c.media, cover:'img/../private/photo.jpg'}}));

global.window = {location:{hostname:'localhost'}};
global.Audio = class {};
for (const lang of [0,1]) {
  const t = (a,b) => Array.isArray(a) ? a[lang] : lang ? b : a;
  const ctx = {c,h:String,t,names:c.couple.join(' & '),date:String,time:String};
  const html = eventUI(ctx).html;
  const calendars = [...html.matchAll(/href="(blob:[^"]+)"/g)];
  assert.equal(calendars.length, c.events.length);
  for (const [i,[,url]] of calendars.entries()) {
    const calendar = await (await fetch(url)).text();
    const event = c.events[i];
    const utc = new Date(event.start).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z');
    assert.ok(calendar.includes('DTSTART:' + utc));
    assert.ok(calendar.split('\r\n').every(line => Buffer.byteLength(line) <= 75));
    const title = t(event.title).replace(/[\\,;]/g, '\\$&').replace(/\r?\n/g, '\\n');
    assert.ok(calendar.replaceAll('\r\n ','').includes(title));
    const card=html.split('id="event-'+event.id+'"')[1].split('</article>')[0];
    const point=event.lat+','+event.lng;
    assert.ok(card.includes('href="https://www.google.com/maps/dir/?api=1&destination='+point+'">'+t('Chỉ đường','Directions')+'</a>'));
    assert.ok(card.includes('href="https://maps.apple.com/place?coordinate='+point+'">Apple Maps</a>'));
    const place=event.googleMaps||'https://www.google.com/maps/search/?api=1&query='+point;
    assert.ok(card.includes('href="'+place+'">Google Maps</a>'));
    URL.revokeObjectURL(url);
  }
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
console.log('Configuration, public assets, bilingual markup, album sizes, calendars, links and countdown passed');
