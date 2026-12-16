#!/usr/bin/env node
/* Trail Mixture! static check (no browser, no network).  Usage: ~/.local/node/bin/node tools/check.js
   Checks: the page's scripts parse; 14 stops, one per CHEM 3A chapter, in order, each with scenery that exists;
   every event choice is well formed; the offline snapshot has at least 5 good multiple-choice items and a video for
   every chapter; the tour is wired the way catalog/tools/check-tours.js wants and every tour target exists;
   all 21 painted pictures and the share picture are in assets/;
   the page never calls scrollIntoView (ddView only) and uses no regex lookbehind (old iOS). */
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), file = fs.readdirSync(ROOT).filter(f => /^(index|trail-mixture-game-v\d+)\.html$/.test(f)).sort().pop();
const html = fs.readFileSync(path.join(ROOT, file), 'utf8'); let bad = 0;
const ok = (c, m) => { if (!c) { bad++; console.log('FAIL  ' + m); } };
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
ok(scripts.length === 2, 'expected 2 inline scripts, found ' + scripts.length);
scripts.forEach((s, i) => { try { new Function(s); } catch (e) { ok(false, 'script ' + i + ' does not parse: ' + e.message); } });
const win = {}; try { new Function('window', scripts[0])(win); } catch (e) { ok(false, 'snapshot script throws: ' + e.message); }
const snap = win.BANK_SNAPSHOT || { items: [], videos: {} };
const game = scripts[1] || '';
/* course: false/undefined = CHEM 3A, true or '1A' = CHEM 1A, '3B' = CHEM 3B */
const grab = (name, end, course) => { const m = game.match(new RegExp('const ' + name + '=([\\s\\S]*?)' + end)); try { return m ? new Function('IS1A', 'IS3B', 'return ' + m[1])(course === true || course === '1A', course === '3B') : null; } catch (e) { return null; } };
const STOPS = grab('STOPS', ';\\nconst SUMMIT') || [], BIO = grab('BIO', ';\\nconst sky') || {}, EVENTS = grab('EVENTS', ';\\nconst RANDOM_EVENTS') || {}, RANDOM = grab('RANDOM_EVENTS', ';\\n') || [], RIVERS = grab('RIVERS', ';') || {};
/* the CHEM 1A trail (?course=1A): 11 OpenStax chapters, each borrowing a painted stop picture */
const STOPS1A = grab('STOPS', ';\\nconst SUMMIT', true) || [], RIVERS1A = grab('RIVERS', ';', true) || {};
ok(STOPS1A.length === 11 && STOPS1A.every((s, i) => s.ch === i + 1), 'CHEM 1A STOPS must list chapters 1 to 11 in order');
for (const s of STOPS1A) { ok(BIO[s.bio] && BIO[s.bio].length === 7, '1A stop ' + s.name + ': scenery is not in BIO'); ok(/^stop-(1a-)?\d+$/.test(s.art || '') && fs.existsSync(path.join(ROOT, 'assets', s.art + '.webp')), '1A stop ' + s.name + ': art picture is missing'); }
ok(Object.keys(RIVERS1A).length === 4 && Object.keys(RIVERS1A).every(k => +k >= 1 && +k <= 10), 'CHEM 1A RIVERS: 4 rivers on legs 1 to 10');
/* the CHEM 3B trail (?course=3B): the book's 15 chapters, each borrowing a painted stop picture; the bank's 17 units map onto them (UNIT3B) */
const STOPS3B = grab('STOPS', ';\\nconst SUMMIT', '3B') || [], RIVERS3B = grab('RIVERS', ';', '3B') || {}, PLACE3B = grab('PLACE', ',BASE_FT', '3B') || [];
ok(STOPS3B.length === 15 && STOPS3B.every((s, i) => s.ch === i + 1), 'CHEM 3B STOPS must list chapters 1 to 15 in order');
ok(new Set(STOPS3B.map(s => s.name)).size === 15 && STOPS3B.every(s => !STOPS.concat(STOPS1A).some(x => x.name === s.name)), 'CHEM 3B stop names must be different from each other and from the other trails');
for (const s of STOPS3B) { ok(BIO[s.bio] && BIO[s.bio].length === 7, '3B stop ' + s.name + ': scenery is not in BIO'); ok(s.art === 'stop-3b-' + s.ch && fs.existsSync(path.join(ROOT, 'assets', s.art + '.webp')), '3B stop ' + s.name + ': needs its own painted badge assets/stop-3b-' + s.ch + '.webp (ART-BRIEF Set 7)'); }
ok(PLACE3B.length === 15, 'CHEM 3B PLACE needs one place per stop (found ' + PLACE3B.length + ')');
ok(Object.keys(RIVERS3B).length === 4 && Object.keys(RIVERS3B).every(k => +k >= 1 && +k <= 14), 'CHEM 3B RIVERS: 4 rivers on legs 1 to 14');
{ const u = /const UNIT3B=\[([^\]]*)\]/.exec(game), m = u && u[1].split(',').map(Number); ok(!!m && m.length === 18 && m[0] === 0 && [...Array(15)].every((_, i) => m.includes(i + 1)), 'UNIT3B maps the 17 bank units onto all 15 book chapters'); }
ok(STOPS.length === 14 && STOPS.every((s, i) => s.ch === i + 1), 'STOPS must list chapters 1 to 14 in order (found ' + STOPS.map(s => s.ch).join(',') + ')');
ok(new Set(STOPS.map(s => s.name)).size === 14, 'stop names must be different');
for (const s of STOPS) ok(BIO[s.bio] && BIO[s.bio].length === 7, 'stop ' + s.name + ': scenery "' + s.bio + '" is not in BIO');
ok(BIO.peak && BIO.meadow, 'BIO needs peak (Summit) and meadow (Trail School)');
ok(Object.keys(RIVERS).length === 4 && Object.keys(RIVERS).every(k => +k >= 1 && +k <= 13), 'RIVERS: 4 rivers on legs 1 to 13');
ok(RANDOM.length >= 8 && RANDOM.every(id => EVENTS[id]), 'every RANDOM_EVENTS id is in EVENTS');
ok(EVENTS.hungry && EVENTS.berries, 'EVENTS needs hungry (empty food crate) and berries (Trail School)');
const FX = ['food', 'health', 'parts', 'coins', 'miles', 'day', 'one'];   /* one: 1 = the health change is for one crew member */
for (const [id, ev] of Object.entries(EVENTS)) {
  ok(ev.ic && ev.t && Array.isArray(ev.o) && ev.o.length >= 1 && ev.o.length <= 3, 'event ' + id + ': icon, text and 1 to 3 choices');
  ok(ev.o.some(o => !o.need), 'event ' + id + ': at least one choice must always be possible');
  for (const o of ev.o || []) {
    const outs = o.solve ? [o.win, o.lose] : [o];
    ok(o.l && outs.every(r => r && r.m && r.fx && Object.keys(r.fx).every(k => FX.includes(k) && Number.isFinite(r.fx[k]))), 'event ' + id + ' choice "' + o.l + '": needs a message and known fx keys');
    if (o.need) ok(['parts', 'c5', 'c6', 'f15'].includes(o.need), 'event ' + id + ': unknown need ' + o.need);
  }
}
for (let ch = 1; ch <= 14; ch++) {
  const it = snap.items.filter(q => q.chapters.includes('3A-' + ch));
  ok(it.length >= 5, 'snapshot: chapter ' + ch + ' has ' + it.length + ' items (need 5)');
  ok(snap.videos[ch] && /^[\w-]{11}$/.test(snap.videos[ch][0]), 'snapshot: chapter ' + ch + ' has no video');
}
for (const q of snap.items) {
  ok(q.type === 'mc' && q.choices.length === 4 && new Set(q.choices).size === 4 && q.choices.includes(q.answer), q.id + ': choices/answer');
  ok(q.hint && q.explain && Array.isArray(q.why) && q.why.length === 4 && q.why[q.choices.indexOf(q.answer)] === '' && q.why.filter(Boolean).length === 3, q.id + ': hint, explanation and a reason for each wrong choice');
  if (q.html && q.html.choices) ok(q.html.choices.length === 4 && q.html.why.length === 4, q.id + ': html choices line up');
}
ok(/<script[^>]+src="[^"]*tour\.v2\.js"/.test(html), 'loads tour.v2.js');
ok(/ddTour\.init\(\s*\{\s*id\s*:\s*'trailmixture'\s*,\s*button\s*:\s*'#tourSlot'\s*,\s*steps\s*:/.test(html) && /id="tourSlot"/.test(html), "ddTour.init({id:'trailmixture', button:'#tourSlot', steps})");
ok(/html\s*\{[^}]*touch-action\s*:\s*manipulation/.test(html), 'CSS has html{touch-action:manipulation}');
const steps = (html.match(/const TOUR_STEPS=\[([\s\S]*?)\];/) || [])[1] || '';
const targets = [...steps.matchAll(/\['#([\w-]+)'/g)].map(m => m[1]);
for (const t of targets) ok(html.includes('id="' + t + '"') || /^m-(school|daily|trail|hike|detour|exam|summit)$/.test(t), 'tour target #' + t + ' is not in the page');
for (const t of ['m-school', 'm-daily', 'm-trail', 'm-hike', 'm-detour', 'sky','m-exam', 'm-summit', 'setBtn', 'howBtn', 'easyBtn', 'statBar', 'crewRow', 'paceRow', 'btnRow', 'sndBtn', 'campBtn', 'journey', 'boardPanel', 'refPanel']) ok(targets.includes(t), 'the tour covers #' + t);
ok(!/scrollIntoView\s*\(/.test(game), 'never call scrollIntoView (use ddView)');
ok(!/\(\?<[=!]/.test(game), 'no regex lookbehind (old iOS Safari)');
ok(/questionbank\/qb\.js/.test(html), 'loads the shared question bank (qb.js)');
for (const k of ['school', 'daily', 'trail', 'hike', 'detour', 'exam', 'summit']) ok(new RegExp(k + ":'[^']+'").test((html.match(/const KIND=\{[^}]+\}/) || [''])[0]), 'trip kind ' + k + ' needs a stats name (KIND)');
const art = ['logo', 'stop-base', 'stop-summit', 'mode-school', 'mode-trail', 'mode-hike', 'mode-summit'].concat(STOPS.map(s => 'stop-' + s.ch));
ok(art.length === 21, 'expected 21 pictures, found ' + art.length);
for (const a of art) ok(fs.existsSync(path.join(ROOT, 'assets', a + '.webp')), 'missing picture assets/' + a + '.webp');
ok(fs.existsSync(path.join(ROOT, 'assets', 'sprite-cart.webp')) && /pic\('sprite-cart'\)/.test(game), 'missing assets/sprite-cart.webp (painted Digby and cart) or its use in drawCart');
ok(fs.existsSync(path.join(ROOT, 'assets', 'share.jpg')) && /og:image/.test(html), 'missing assets/share.jpg or its og:image tag');
for (const k of ['school', 'daily', 'trail', 'hike', 'detour', 'exam', 'summit']) ok(new RegExp("\\['" + k + "',").test(game), 'trip tile ' + k + ' is missing from the home screen');
for (const s of ['methods.v1.js', 'gen.js', 'namefilter.js']) ok(html.includes(s), 'shared script not loaded: ' + s);
ok(/tmboards/.test(game) && !/mwboards/.test(game), 'the class board must use its own tmboards path');
ok(/trailmixture-proof-1/.test(game), 'the proof-of-practice code needs its own check word');
ok((snap.i3b || []).length === 75, 'the offline copy needs 75 CHEM 3B items (run tools/build-snapshot.js)');
ok((snap.i1a || []).length === 55 && Object.keys(snap.v1a || {}).length >= 11, 'the offline copy needs 55 CHEM 1A items and a video for each 1A chapter (run tools/build-snapshot.js)');
for (const s of ['function drawCut', 'function playCut', 'function easyApply', 'function thermSvg', 'function rulerSvg', 'function balSvg', 'id="storyLog"', 'id="examBox"', 'function drawCrew', 'function drawFx', 'function cutSnd', 'function replay(', 'function renderShelf', 'id="shelf"', 'const JOBS=', 'function renderCert', 'function bgPaint', 'R.miss', 'async function oweQ', 'S.owe', 'id="redoBtn"', 'id="welcome"', 'id="moreTrips"', 'const REF_GROUPS', 'function placeNow', 'const NOTE=', 'function forkSwap', 'function drawSky2', 'const so=']) ok(html.includes(s), 'missing piece: ' + s);
// v1.4: every stop (both courses) has a souvenir
{ const sv = /const SOUV=\{([\s\S]*?)\};/.exec(html), s3 = /Object\.assign\(SOUV,\{([\s\S]*?)\}\);/.exec(html), all = (sv ? sv[1] : '') + (s3 ? s3[1] : ''); ok(!!sv, 'SOUV table found'); for (const n of new Set(STOPS.concat(STOPS1A, STOPS3B).map(s => s.name))) ok(all.includes("'" + n + "':"), 'souvenir for ' + n); }
{ const names = (game.match(/const STORY=\{[\s\S]*?\};/) || [''])[0] + (game.match(/Object\.assign\(STORY,\{[\s\S]*?\}\);/) || [''])[0], notes = (game.match(/Object\.assign\(NOTE,\{[\s\S]*?\}\);/) || [''])[0]; for (const C of [false, true, '3B']) for (const s of grab('STOPS', ';\\nconst SUMMIT', C)) ok(names.includes("'" + s.name + "'"), 'no story line for the stop ' + s.name); for (const s of STOPS3B) ok(notes.includes("'" + s.name + "'"), 'no trail note for the 3B stop ' + s.name); }
for (const k of (game.match(/const EVENT_ART=\[([^\]]*)\]/) || ['', ''])[1].split(',').map(x => x.replace(/['\s]/g, '')).filter(Boolean)) ok(fs.existsSync(path.join(ROOT, 'assets', 'event-' + k + '.webp')), 'EVENT_ART lists ' + k + ' but assets/event-' + k + '.webp is missing');
ok(Object.keys(EVENTS).length >= 23, 'expected 23 or more events');
{ const ea = (game.match(/const EVENT_ART=\[([^\]]*)\]/) || ['', ''])[1].split(',').map(x => x.replace(/['\s]/g, '')).filter(Boolean); for (const k of ea) ok(k === 'river' || !!EVENTS[k], 'EVENT_ART lists ' + k + ', which is not an event');   /* an event with no picture yet shows its emoji */
  for (const k of (game.match(/STORY_ART=\[([^\]]*)\]/) || ['', ''])[1].split(',').map(x => x.replace(/['\s]/g, '')).filter(Boolean)) ok(fs.existsSync(path.join(ROOT, 'assets', 'story-' + k + '.webp')), 'STORY_ART lists ' + k + ' but assets/story-' + k + '.webp is missing'); }
// v1.6: forks leave two stops to choose from in both courses, the trail order is only read through so(), and Set 3 pictures that are listed exist
{ const fk = /const FORKS=IS1A\?\[(\d+),(\d+)\]:IS3B\?\[(\d+),(\d+)\]:\[(\d+),(\d+)\]/.exec(game); ok(!!fk, 'FORKS found'); if (fk) { ok(+fk[2] + 2 < STOPS1A.length && +fk[1] + 2 < +fk[2] + 1, '1A forks fit the trail and do not overlap'); ok(+fk[4] + 2 < STOPS3B.length && +fk[3] + 2 < +fk[4] + 1, '3B forks fit the trail and do not overlap'); ok(+fk[6] + 2 < STOPS.length && +fk[5] + 2 < +fk[6] + 1, '3A forks fit the trail and do not overlap'); }
  ok((game.match(/STOPS\[T\.leg[^\]]*\]/g) || []).length === 1, 'only the Daily Trail may read STOPS[T.leg] directly; the Long Trail must use so()');
  for (const [list, pre, suf = ''] of [['SOUV_ART', 'souv-'], ['CREW_ART', 'crew-'], ['BG_ART', 'bg-'], ['BG_ART2', 'bg-', '-2'], ['PROP_ART', 'prop-']]) for (const k of (game.match(new RegExp(list + '=\\[([^\\]]*)\\]')) || ['', ''])[1].split(',').map(x => x.replace(/['\s]/g, '')).filter(Boolean)) ok(fs.existsSync(path.join(ROOT, 'assets', pre + k + suf + '.webp')), list + ' lists ' + k + ' but its picture is missing'); }
console.log(bad ? `${bad} problem(s) in ${file}` : `OK · ${file}: 14 stops, ${art.length} pictures, ${Object.keys(EVENTS).length} events, ${snap.items.length} snapshot items, ${Object.keys(snap.videos).length} videos, tour wired`);
process.exit(bad ? 1 : 0);
