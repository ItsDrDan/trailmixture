# Trail Mixture! (CHEM 3A trail-journey review)

Journey-and-supplies review game for all of CHEM 3A (LibreTexts *Introductory Chemistry, Atoms First for FCC*, Chapters 1–14). Live at https://itsdrdan.github.io/trailmixture/

Current version: 1.4

- v1.4:
  - **The crew on screen** (`drawCrew`): Bea, Moe, Ty and Al walk behind the cart in the trail scene and the cutscenes. A crew member under 25 health rides in the cart. Drawn in code; no pictures needed.
  - **🎞 Event animations** (`fxStart`, `drawFx`): a 2 to 3 second moment on the trail scene for 21 events and the river crossing (a wheel bouncing away, lightning, bees, raccoon eyes at night, fog, a mudslide, a market stall, shooting stars and so on). Nothing waits on them, and reduced motion or Support mode skips them.
  - **🔊 Scene sounds** (`CUT_SND`, `cutSnd`, `FX_SND`): a dawn tune and birds, crickets and a crackling fire at the night camp, firework pops at the summit, and short sounds for eight events. Made in code, and only when sound is on.
  - **▶ Replay** (`replay`): each scene under 📖 Story so far in the Trail Journal has a Replay button that plays it on a small canvas in place.
  - **🎒 Trail souvenirs** (`SOUV`, `renderShelf`): one per stop for reaching it with three stars on any trip except Trail School, plus the Summit flag for a three-star Summit Climb. They sit on a shelf in the Trail Journal, and collecting all of them earns the Collector badge. They read `S.stars` and `S.summit`, so stars earned before v1.4 count.
- v1.3:
  - **🎬 Animated cutscenes** on the Long Trail, drawn in code on the trail canvas (`drawCut`, `CUTS`, `STORY`): leaving Base Camp, rolling into each stop, the halfway night camp, and Summit Station with fireworks. Each plays once (`S.cuts`), can be skipped, and its text is kept under **📖 Story so far** in the Trail Journal. With reduced motion or Support mode the last frame is shown still with all the text.
  - **📝 Exam Prep Trail**: the student picks the chapters on the next exam (or all of them). 100 miles, the same share of questions from each chapter. Link: `?exam=1.2.3`.
  - **♿ Support mode** (`?dsps=1` or the ♿ button): larger text, a Read aloud button on each question, no motion, and a gentle trail where trouble costs days but never food or health.
  - **Lab skills**: thermometer, ruler and weigh-by-difference balance questions join the cylinder, buret and glassware ones (`thermSvg`, `rulerSvg`, `balSvg`).
  - **CHEM 1A**: an offline copy (5 Final Boss 1A items per chapter) and a lesson video for each chapter, both written by `tools/build-snapshot.js`. No class method cards for 1A yet.
  - **Picture slots**: `EVENT_ART` and `STORY_ART` list the painted event and story pictures that exist in `assets/` (none yet; see ART-BRIEF.md, Set 2). Add the name to the list when the picture is added.
- v1.2.1: painted Digby and cart in the moving trail scene (`assets/sprite-cart.webp`).
- v1.2 (everything below reuses the shared files Mole-ky Way! uses; nothing was built twice):
  - **CHEM 1A trail**: add `?course=1A`. 11 stops for OpenStax chapters 1 to 11, the Final Boss 1A bank for the Summit, progress saved apart from CHEM 3A. Each 1A stop borrows a painted picture from the 3A set. No offline copy and no lesson videos for 1A yet.
  - **Second chance, method cards, new numbers**: after a miss, the next trail question is a similar one on the same skill (+5 miles if it is right on the first try). The hint and the feedback after a miss show the class method card (`games/brand/methods.v1.js`, CHEM 3A only). About 1 in 5 trail questions in a calculation chapter is a new-numbers question (`finalexam/assets/gen.js`).
  - **Trail report** at every stop: strong skills, skills to practice with a link to the game that practices each one (`questionbank/skills.json`), and the chapter video. The Trail Journal lists the skills missed most.
  - **Daily Trail** (60 miles, a new chapter each day, streak badges) and **Weak-Spot Detour** (80 miles from the up-to-three chapters with the lowest first-try score: at least 4 answers and under 85%).
  - **Crew of four**: Bea, Moe, Ty and Al each have their own health. Under 25, a crew member rides in the cart and the cart goes 10% slower.
  - **23 events** (10 new) and **lab-skill questions** made in code (`labQ`): read a graduated cylinder, read a buret, pick the glassware. Rivers have a new "read the depth gauge" crossing. Lab-skill questions are not sent to the stats.
  - **Proof of practice** code in the Trail Journal (same format as Mole-ky Way!, check word `trailmixture-proof-1`). Goal links: `?goal=daily3`, `?goal=stops5`, `?goal=summit1`, `?goal=xp500`; `?goal=off` clears it.
  - **Class board** with a team goal: Firebase path `tmboards/<class>/<week>/<uid>`. The rules for that path are in `finalexam/tools/firebase-rules.json` and must be published in the Firebase console before the board works. `?teach=<class code>` is the instructor view; `?net=local` keeps the board in the browser for tests.
  - **Sound**: a soft tune and a few effects made in code. Off until the student taps 🔇.
  - **Painted stops in the trail scene**: the stop ahead and the place just left are drawn with their painted pictures. Digby and the cart are the painted picture `assets/sprite-cart.webp` (ART-BRIEF.md, Image 23; 480 px wide, transparent); the code drawing stays as the fallback while it loads.
- v1.1: painted art (made in ChatGPT from `ART-BRIEF.md`, converted to 256 px WebP in `assets/`, about 450 KB in all): the logo, a picture for each of the 14 stops (Day Hike list and the "You reached…" report), Base Camp (send-off at the start of the Long Trail), Summit Station (finish report), and the four trip tiles. Every picture falls back to the old drawn icon or emoji if it can't load. `assets/share.jpg` is the link-preview picture (Open Graph tags). The moving trail scene (cart, Digby, scenery) is still drawn in code. `tools/check.js` now checks that all 21 pictures are present.
- v1.0: first version. An original game in the trail-journey genre (its own name, story, art and events).

- `index.html`: the whole game (standalone). Built from `Study Games/game-template.html`; loads the shared `chemparse.v2.js`, `tour.v2.js`, `questionbank/qb.js`, `games/track.js`, `present.js`, `icons.js`, `embed.js` (Canvas height + `ddView`) and `party.v1.js`.
- Story: Digby the mole pulls a lab cart from Base Camp to Summit Station. One stop per chapter (Metric Meadows, Proton Prairie, … Mole Hill, … Half-Life Hollow), then a mixed climb to the Summit.
- Trips, in learning order:
  - 🎒 **Trail School** (Learn, `?school=1`): 60 miles of easy questions. Nothing can be lost.
  - 🧭 **The Long Trail** (Practice, `?trail=1`): 14 legs of 100 miles, one per chapter, then the 120-mile Summit leg. Saved on the device after every step.
  - 🥾 **Day Hike** (Practice, `?ch=6`): one chapter, picked by the student.
  - ⛰ **Summit Climb** (Test yourself, `?summit=1`): 120 miles of Final Boss 3A questions from the whole course.
- Rules (also in the 📜 Trail rules panel):
  - Each answer is one day. Right on the first try rolls the cart 20 miles, a later try 12, 👀 Show answer 6. First try earns 3 coins, a later try 1.
  - Pace: Easy (20% fewer miles, +2 health a day), Steady (−1 health a day), Push (25% more miles, −5 health a day).
  - The crew eats 5 food a day. With no food, health drops 10 a day and a forage question is offered. At 0 health the crew camps 3 days and comes back at 50.
  - **No timer and no game over.** Trouble costs days, never the game.
  - Trail events (`EVENTS`): cracked wheel, storm, berry patch, fever, trader, shortcut, spilled crate, spring, fog, tunnel, raccoons, stew. Many offer "answer a question": right on the first try gets the best result.
  - Rivers (`RIVERS`, Long Trail only, at the start of legs 4, 8, 11 and 14): float (answer a question), ferry (5 coins) or wade (free, 50% risk).
  - Stops: buy 20 food (5 coins) or a spare part (6 coins), rest a day (+20 health), or forage once (3 review questions, +8 food for each first-try answer). Stars for the chapter come from first-try answers (85% = 3, 60% = 2).
  - Long Trail finish: 90 days or fewer = 3 stars, 115 or fewer = 2.
- Questions: none are written here. They come live from the shared question bank (`QB.get` by chapter; Final Boss 3A for Trail School and the Summit), with the bank's hints, explanations and per-choice reasons. The loader (`usable/pool/choose/prep/answerHTML/qver`) is the one from Mole-ky Way!. `BANK_SNAPSHOT` in the page is a small offline copy written by `tools/build-snapshot.js`.
- Stats (`track.js`): one record per question; modes Trail School, Long Trail, Day Hike, Summit Climb; bank items send their id, first pick and key.
- Tour: `ddTour.init({id:'trailmixture', …})`. Home steps show on the home screen; trip steps (supplies, pace, answer row) show when 🧭 Tour is tapped during a trip.
- Check: `~/.local/node/bin/node tools/check.js` (scripts parse, 14 stops, events well formed, snapshot, tour wiring, no scrollIntoView, no regex lookbehind).
