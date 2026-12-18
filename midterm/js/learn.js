'use strict';
/* Catalyst — the Learn walk-throughs. One short line per beat while the cartoon animates.
   Every scene ends with a quick check you have to get right to move on. */

/* a big ion / formula tile on the board */
function ionTile(S, id, x, y, txt, cls = 'w') {
  const w = Math.max(70, txt.length * 17 + 24);
  return S.raw(id, `<rect x="${-w / 2}" y="-27" width="${w}" height="54" rx="13" class="ion-bg ${cls}"/><text y="10" text-anchor="middle" class="ion-t ${cls}">${escH(txt)}</text>`, x, y, { layer: 'text' });
}
const rm = (S, ...ids) => ids.forEach(i => S.remove(i));
const T = (S, id, x, y, str, cls = '', anchor) => S.text(id, x, y, str, cls, anchor);

const LESSONS = [
/* ───────────────────────── 1. LAB SAFETY ───────────────────────── */
{ id: 'safety', u: 1, title: 'Lab safety', blurb: 'Read first, keep alcohol from flames, water for acid, glass in the glass box.', scenes: () => [
  { name: 'Read it first', setup: S => { S.set('lab'); },
    beats: [
      { say: `Before lab, ${Y('read the whole procedure')}.`, run: async S => {
        S.cast('lab', 150, { id: 'mia', pose: 'hold', hold: 'clipboard', label: 'Mia' }); await S.wait(500);
        S.panel('steps', 330, 34, 230, 150, { title: 'PROCEDURE', align: 'left', lines: ['1. Goggles on', '2. Measure 20 mL water', '3. Light the burner', '4. Add reagent B', '5. Record the color'] });
        await S.wait(700); S.emote('mia', 'check'); } },
      { say: `Not sure about a step? ${R('Stop.')}`, run: async S => {
        rm(S, 'steps'); S.unemote('mia');
        S.cast('rexl', 470, { id: 'rex', mood: 'worried', pose: 'think', label: 'Rex' }); await S.wait(400);
        S.emote('rex', '?'); await S.say('rex', 'Step 4... which one is B?'); } },
      { say: `${R('Never guess')} which chemical to add.`, run: async S => {
        S.prop('b1', 'bottle', 560, COUNTER, { text: 'A ?', hazard: false }); S.prop('b2', 'bottle', 610, COUNTER, { text: 'B ?', hazard: false });
        S.hushAll(); S.pose('rex', 'point'); await S.wait(500); await S.stamp('no', 'DON\'T GUESS', 330, 110, 'r'); } },
      { say: `${G('Ask the teacher')} before you go on.`, run: async S => {
        rm(S, 'no'); S.cast('vega', 330, { id: 'vega', pose: 'wave', label: 'Dr. Vega' }); await S.wait(300);
        await S.say('vega', 'Ask me first. Every time!', { cls: 'g' }); S.mood('rex', 'happy'); S.pose('rex', 'down'); S.unemote('rex'); } }
    ],
    check: ck('You skipped step 4 and aren’t sure which reagent comes next. What do you do?', 'Stop and ask the instructor', [['Add the one that looks right', 'Never guess in a lab.'], ['Copy the group next to you', 'Their lab could be different. Ask!']], 1) },

  { name: 'Alcohol + fire', setup: S => { S.set('lab'); S.prop('burner', 'burner', 400, COUNTER); S.cast('lab', 560, { id: 'mia', label: 'Mia' }); },
    beats: [
      { say: `Alcohol (${O('ethanol')}) is ${R('flammable')}. It catches fire easily.`, run: async S => {
        S.prop('bottle', 'bottle', 210, COUNTER, { text: 'ETHANOL' }); await S.wait(400);
        S.chip('fl', 210, 120, 'FLAMMABLE', 'r'); S.arrow('fa', 210, 134, 210, 196, 'r', 0); } },
      { say: `Opening it ${R('near a flame')}? Disaster.`, run: async S => {
        rm(S, 'fl', 'fa'); await S.move('bottle', 335, COUNTER, 800);
        S.get('burner').g.classList.add('big-flame'); S.sound('whoosh');
        S.mood('mia', 'shock'); S.emote('mia', '!'); await S.wait(300); await S.stamp('no', 'NO!', 370, 90, 'r'); } },
      { say: `Rule: keep flammables ${G('far from flames and heat')}.`, run: async S => {
        rm(S, 'no'); S.get('burner').g.classList.remove('big-flame'); S.unemote('mia'); S.mood('mia', 'happy');
        await S.move('bottle', 90, COUNTER, 900); S.arrow('far', 120, 140, 370, 140, 'g', -24); T(S, 'fart', 245, 104, 'far away!', 'g'); } }
    ],
    check: ck('Your partner opens ethanol right next to a lit Bunsen burner. Which rule did they break?', 'Keep flammables away from open flames and heat', [['Always tie back long hair', 'A real rule, but not the one broken here.'], ['Never eat or drink in the lab', 'Not this time. The problem is alcohol + fire.']], 2) },

  { name: 'Spills and glass', setup: S => { S.set('lab'); S.prop('sink', 'sink', 470, COUNTER); S.cast('lab', 160, { id: 'mia', label: 'Mia' }); },
    beats: [
      { say: `Acid splashes on your skin?`, run: async S => {
        S.chip('acid', 160, 92, 'ACID!', 'r'); S.mood('mia', 'shock'); S.emote('mia', '!'); await S.shake('mia'); } },
      { say: `${B('Wash it with lots of water')}, right away.`, run: async S => {
        rm(S, 'acid'); S.unemote('mia'); await S.walk('mia', 380, 900);
        S.prop('water', 'water', 504, COUNTER - 100, { back: true }); S.mood('mia', 'happy'); S.pose('mia', 'point');
        await S.wait(300); S.chip('wf', 470, 70, 'WATER, RIGHT AWAY', 'b'); } },
      { say: `${R('Never')} try a base, oil or soap on it first.`, run: async S => {
        S.chip('x1', 90, 120, '✗ baking soda', 'r'); await S.wait(250); S.chip('x2', 90, 160, '✗ oil', 'r'); await S.wait(250); S.chip('x3', 90, 200, '✗ soap', 'r'); } },
      { say: `Broken glass? ${R('Never with bare hands.')}`, run: async S => {
        rm(S, 'x1', 'x2', 'x3', 'wf', 'water'); S.pose('mia', 'down'); await S.walk('mia', 120, 800);
        S.prop('shards', 'shards', 290, FLOOR); S.sound('shutter'); await S.wait(300); S.chip('hand', 290, 250, '✋ NO HANDS', 'r'); } },
      { say: `Broom + dustpan → the ${Y('broken-glass box')}, ${R('not the trash')}.`, run: async S => {
        rm(S, 'hand');
        S.prop('broom', 'broom', 220, FLOOR); S.prop('pan', 'dustpan', 330, FLOOR); S.prop('trash', 'trash', 430, FLOOR); S.prop('box', 'glassbox', 560, FLOOR);
        await S.wait(400); await S.move('shards', 330, FLOOR - 4, 600); await S.move('shards', 560, FLOOR - 84, 800); await S.fade('shards', 300);
        S.chip('nt', 430, 222, 'NOT HERE', 'r'); await S.stamp('ok', 'YES', 560, 184, 'g'); } }
    ],
    check: ck('Hydrochloric acid splashes on your forearm. What’s the first thing you do?', 'Wash it with plenty of water right away', [['Neutralize it with baking soda', 'Never neutralize acid on skin first. Water!'], ['Finish the step, then tell the teacher', 'Right away, not later.']], 1) }
] },

/* ───────────────────────── 2. MATTER ───────────────────────── */
{ id: 'matter', u: 2, title: 'Matter & changes', blurb: 'Solid, liquid, gas, plasma. Physical vs chemical. Four ways to separate.', scenes: () => [
  { name: 'States of matter', setup: S => { S.set('blank'); },
    beats: [
      { say: `${V('Solid')}: definite ${Y('shape')} AND definite ${Y('volume')}.`, run: async S => {
        S.particles('s', 90, 210, 'solid', { label: 'SOLID' }); await S.wait(400); S.chip('s1', 90, 270, 'shape ✓', 'g'); S.chip('s2', 90, 304, 'volume ✓', 'g'); } },
      { say: `${B('Liquid')}: definite volume, ${R('no')} definite shape. It takes its container’s shape.`, run: async S => {
        S.particles('l', 245, 210, 'liquid', { label: 'LIQUID' }); await S.wait(400); S.chip('l1', 245, 270, 'shape ✗', 'r'); S.chip('l2', 245, 304, 'volume ✓', 'g'); } },
      { say: `${G('Gas')}: ${R('neither')}. It spreads out to fill everything.`, run: async S => {
        S.particles('g', 400, 210, 'gas', { label: 'GAS' }); await S.wait(400); S.chip('g1', 400, 270, 'shape ✗', 'r'); S.chip('g2', 400, 304, 'volume ✗', 'r'); } },
      { say: `${O('Plasma')}: a gas with so much energy it ${O('loses electrons')}. It’s ionized.`, run: async S => {
        S.particles('p', 555, 210, 'plasma', { label: 'PLASMA' }); await S.wait(400); S.chip('p1', 555, 270, 'ionized gas', 'o'); S.chip('p2', 555, 304, 'lost e⁻', 'o'); } }
    ],
    check: ck('Which has a definite volume but NO definite shape?', 'A liquid', [['A solid', 'A solid keeps its shape too.'], ['A gas', 'A gas has no definite volume either.']], 1) },

  { name: 'Physical or chemical?', setup: S => { S.set('lab'); },
    beats: [
      { say: `${B('Physical')}: still the ${B('same stuff')}, it just looks different.`, run: async S => {
        S.prop('ice', 'ice', 200, COUNTER); T(S, 'l1', 200, 160, 'H₂O', 'b big'); await S.wait(900);
        await S.fade('ice', 500); S.prop('pud', 'puddle', 200, COUNTER); T(S, 'l1b', 200, 196, 'still H₂O!', 'g'); } },
      { say: `${R('Chemical')}: a ${R('new substance')} is made.`, run: async S => {
        S.prop('nail', 'nail', 450, COUNTER - 6); T(S, 'l2', 450, 160, 'iron', 'b big'); await S.wait(900);
        S.prop('nail', 'nail', 450, COUNTER - 6, { rust: true }); S.sound('soft'); T(S, 'l2', 450, 160, 'NEW: rust', 'r big'); } },
      { say: `Physical: ${B('density, melting point, shredding paper, melting butter')}.`, run: async S => {
        rm(S, 'pud', 'l1', 'l1b', 'nail', 'l2');
        S.prop('honey', 'beaker', 110, COUNTER, { liq: '#f2b632', lvl: .6 }); T(S, 'h1', 110, 282, 'density', 'small');
        S.prop('salt', 'beaker', 250, COUNTER, { liq: '#f4efe6', lvl: .3 }); T(S, 'h2', 250, 282, 'melting point', 'small');
        S.prop('paper', 'paper', 390, COUNTER, { shred: true }); T(S, 'h3', 390, 282, 'shredding', 'small');
        S.prop('butter', 'butter', 530, COUNTER, { melted: true }); T(S, 'h4', 530, 282, 'melting butter', 'small');
        await S.wait(500); await S.stamp('ps', 'PHYSICAL', 320, 120, 'b'); } },
      { say: `Chemical: ${R('rusting, apple browning, burning, toxic')}.`, run: async S => {
        rm(S, 'honey', 'salt', 'paper', 'butter', 'h1', 'h2', 'h3', 'h4', 'ps');
        S.prop('nail2', 'nail', 110, COUNTER - 6, { rust: true }); T(S, 'c1', 110, 282, 'rusting', 'small');
        S.prop('apple', 'apple', 250, COUNTER, { cut: true, brown: true }); T(S, 'c2', 250, 282, 'apple browning', 'small');
        S.prop('fire', 'fire', 390, COUNTER); T(S, 'c3', 390, 282, 'burning', 'small');
        S.prop('hf', 'bottle', 530, COUNTER, { text: 'HF ACID' }); T(S, 'c4', 530, 282, 'toxic', 'small');
        await S.wait(500); await S.stamp('cs', 'CHEMICAL', 320, 120, 'r'); } },
      { say: `The trick: ${Y('new color, fire, rust, gas')} → chemical.`, run: async S => {
        rm(S, 'nail2', 'apple', 'fire', 'hf', 'c1', 'c2', 'c3', 'c4', 'cs');
        S.panel('pp', 50, 40, 250, 150, { title: 'PHYSICAL', cls: 'b', lines: ['same substance after', 'melting, freezing, boiling', 'shredding, cutting', 'density, melting point'] });
        S.panel('cp', 340, 40, 250, 150, { title: 'CHEMICAL', cls: 'r', lines: ['a NEW substance forms', 'rusting, burning', 'apple browning', 'toxicity'] }); } }
    ],
    check: ck('An apple turns brown after you cut it. Physical or chemical change?', 'Chemical change', [['Physical change', 'The brown stuff is a new substance. That makes it chemical.']], 1) },

  { name: 'Separating mixtures', setup: S => { S.set('lab'); },
    beats: [
      { say: `${R('Magnetism')}: a magnet pulls ${Y('iron filings')} out of ${Y('sulfur')}.`, run: async S => {
        S.chip('m', 90, 30, 'magnetism', 'r');
        S.raw('sul', Array.from({ length: 14 }, (_, i) => `<circle cx="${(i % 7) * 11 - 33}" cy="${-Math.floor(i / 7) * 9}" r="4.5" class="f-yellow"/>`).join(''), 320, COUNTER - 6);
        S.raw('fe', Array.from({ length: 10 }, (_, i) => `<circle cx="${(i % 5) * 14 - 28 + 5}" cy="${-Math.floor(i / 5) * 9 - 3}" r="4" class="f-metal"/>`).join(''), 320, COUNTER - 6);
        S.prop('mag', 'magnet', 320, 70, { fx: true }); await S.wait(500); await S.move('mag', 320, 150, 700);
        S.sound('pop'); await S.move('fe', 320, 192, 500); T(S, 'mt', 470, 160, 'iron sticks!', 'y'); } },
      { say: `${B('Filtration')}: a filter catches the ${Y('solid')}. The liquid drips through.`, run: async S => {
        rm(S, 'sul', 'fe', 'mag', 'mt'); S.chip('f', 240, 30, 'filtration', 'b');
        S.prop('bk', 'beaker', 320, COUNTER, { lvl: .15, liq: '#8a5a2b' }); S.prop('fun', 'funnel', 320, COUNTER - 60);
        S.raw('gr', Array.from({ length: 9 }, (_, i) => `<circle cx="${(i % 5) * 7 - 14}" cy="${-Math.floor(i / 5) * 6}" r="3.5" class="f-spill"/>`).join(''), 320, COUNTER - 86);
        for (let k = 0; k < 3; k++) { S.raw('drop', '<circle r="4" style="fill:#8a5a2b"/>', 320, COUNTER - 58); await S.move('drop', 320, COUNTER - 12, 450); S.remove('drop'); }
        S.prop('bk', 'beaker', 320, COUNTER, { lvl: .4, liq: '#8a5a2b' }); T(S, 'ft', 470, 150, 'coffee grounds stay', 'y'); } },
      { say: `${V('Chromatography')}: ink colors climb the paper at ${V('different speeds')}.`, run: async S => {
        rm(S, 'bk', 'fun', 'gr', 'ft'); S.chip('c', 400, 30, 'chromatography', 'v');
        S.prop('cb', 'beaker', 320, COUNTER, { w: 76, h: 46, lvl: .3, liq: '#8fd3ff' }); S.prop('strip', 'strip', 320, COUNTER - 4, { dots: false });
        S.raw('d1', '<circle r="6" style="fill:#ffcc33"/>', 320, COUNTER - 28); S.raw('d2', '<circle r="6" style="fill:#ff4fb8"/>', 320, COUNTER - 28); S.raw('d3', '<circle r="6" style="fill:#3fb8ff"/>', 320, COUNTER - 28);
        await S.wait(400); S.move('d1', 320, COUNTER - 138, 1500); S.move('d2', 320, COUNTER - 100, 1500); await S.move('d3', 320, COUNTER - 62, 1500);
        T(S, 'ct', 470, 150, 'black ink → 3 colors', 'v'); } },
      { say: `${O('Distillation')}: boil it, cool the vapor. Splits liquids by ${O('boiling point')}.`, run: async S => {
        rm(S, 'cb', 'strip', 'd1', 'd2', 'd3', 'ct'); S.chip('d', 560, 30, 'distillation', 'o');
        S.prop('still', 'still', 340, COUNTER - 40); S.prop('flame', 'fire', 250, COUNTER, { scale: .42 });
        for (let k = 0; k < 3; k++) { S.raw('dr', '<circle r="4" style="fill:#8fd3ff"/>', 372, COUNTER - 76); await S.move('dr', 390, COUNTER - 50, 450); S.remove('dr'); }
        T(S, 'dt', 480, 130, 'water and ethanol split', 'o'); } }
    ],
    check: ck('Which method separates the dyes in black marker ink?', 'Chromatography', [['Filtration', 'Filtration catches solids, not dissolved dyes.'], ['Distillation', 'Distillation is for liquids with different boiling points.'], ['Magnetism', 'Ink isn’t magnetic.']], 2) }
] },

/* ───────────────────────── 3. ATOMS ───────────────────────── */
{ id: 'atoms', u: 3, title: 'Atoms, isotopes & ions', blurb: 'Atomic number, mass number, neutrons. Lose an electron → positive.', scenes: () => [
  { name: 'Inside the atom', setup: S => { S.set('space'); },
    beats: [
      { say: `The center is the ${R('nucleus')}: ${R('protons (+)')} and ${'neutrons (no charge)'}.`, run: async S => {
        S.atom('he', 170, 190, { p: 2, n: 2, shells: [0], scale: 1.5, pr: 7 }); await S.wait(500);
        S.chip('cp', 170, 300, 'proton +', 'r'); S.chip('cn', 170, 334, 'neutron (0)', 'w'); } },
      { say: `${B('Electrons (−)')} zoom around the outside.`, run: async S => {
        S.atomSet('he', { shells: [2] }); S.sound('pop'); S.chip('ce', 170, 66, 'electron −', 'b'); } },
      { say: `${Y('Atomic number')} = number of ${R('protons')}. It decides the element.`, run: async S => {
        S.nuc('nh', 470, 196, 'He', 4, 2, { size: 64 }); await S.wait(400); S.nucHi('nh', 'Z', 'y');
        S.arrow('az', 420, 290, 456, 240, 'y', 14); T(S, 't1', 470, 316, 'atomic # 2 = 2 protons', 'y'); } },
      { say: `${G('Mass number')} = protons + neutrons.`, run: async S => {
        S.nucHi('nh', 'A', 'g'); S.arrow('aa', 416, 92, 446, 136, 'g', -14); T(S, 't2', 470, 78, 'mass 4 = 2p + 2n', 'g'); } },
      { say: `${O('Neutrons')} = mass − atomic number: 4 − 2 = ${O('2')}.`, run: async S => {
        rm(S, 'cp', 'cn'); T(S, 't3', 170, 316, 'neutrons = 4 − 2 = 2', 'o big'); } }
    ],
    check: ck('Mendelevium-256 (Md) has atomic number 101. How many neutrons?', '155', [['256', 'That’s the mass number (protons + neutrons).'], ['101', 'That’s the protons.'], ['357', 'Subtract, don’t add: 256 − 101.']], 4) },

  { name: 'Isotopes', setup: S => { S.set('space'); },
    beats: [
      { say: `Same element = ${Y('same number of protons')}.`, run: async S => {
        S.atom('c12', 170, 190, { p: 6, n: 6, shells: [2, 4], sym: 'Carbon-12' }); S.atom('c14', 470, 190, { p: 6, n: 8, shells: [2, 4], sym: 'Carbon-14' });
        await S.wait(500); S.chip('p1', 170, 290, '6 protons', 'y'); S.chip('p2', 470, 290, '6 protons', 'y'); } },
      { say: `${O('Isotopes')}: different ${O('neutrons')}, so different ${O('mass numbers')}.`, run: async S => {
        S.chip('n1', 170, 326, '6 neutrons → mass 12', 'o'); S.chip('n2', 470, 326, '8 neutrons → mass 14', 'o'); await S.wait(300); await S.stamp('iso', 'ISOTOPES', 320, 56, 'y', -4); } }
    ],
    check: ck('What makes two atoms isotopes of each other?', 'Same protons, different neutrons', [['Different protons', 'Different protons = a different element.'], ['Different electrons', 'That makes ions, not isotopes.']], 1) },

  { name: 'Ions & charge', setup: S => { S.set('space'); },
    beats: [
      { say: `A neutral atom: electrons = protons. Charge ${Y('0')}.`, run: async S => {
        S.atom('c', 210, 200, { p: 6, n: 6, shells: [2, 4], sym: 'Carbon', badge: true, scale: 1.2 });
        T(S, 'k1', 470, 150, '6 protons (+)', 'r'); T(S, 'k2', 470, 182, '6 electrons (−)', 'b'); T(S, 'k3', 470, 230, 'charge = 0', 'y big'); } },
      { say: `${R('Lose')} an electron → more + than − → ${R('positive')}.`, run: async S => {
        await S.loseE('c', 600, 60); T(S, 'k2', 470, 182, '5 electrons (−)', 'b'); T(S, 'k3', 470, 230, '6 − 5 = +1', 'r big'); } },
      { say: `Positive ion = ${R('cation')}. The ${R('t')} in ca${R('t')}ion looks like a ${R('+')}.`, run: async S => {
        await S.stamp('cat', 'CATION (+)', 470, 296, 'r', -5); } },
      { say: `${B('Gain')} an electron → extra − → ${B('negative')}.`, run: async S => {
        rm(S, 'c', 'cat');
        S.atom('cl', 210, 206, { p: 17, n: 18, shells: [2, 8, 7], sym: 'Chlorine', badge: true });
        T(S, 'k1', 470, 150, '17 protons (+)', 'r'); T(S, 'k2', 470, 182, '17 electrons (−)', 'b'); T(S, 'k3', 470, 230, 'charge = 0', 'y big');
        await S.wait(700); await S.gainE('cl', 620, 40); T(S, 'k2', 470, 182, '18 electrons (−)', 'b'); T(S, 'k3', 470, 230, '17 − 18 = −1', 'b big'); } },
      { say: `Negative ion = ${B('anion')}: ${B('A N')}egative ${B('ION')}.`, run: async S => { await S.stamp('an', 'ANION (−)', 470, 296, 'b', -5); } },
      { say: `Charge = protons − electrons. Fe³⁺: 26 − 23 = ${R('+3')}.`, run: async S => {
        rm(S, 'cl', 'an', 'k1', 'k2', 'k3');
        T(S, 'f1', 320, 120, 'Fe³⁺: 26 protons', 'r big'); await S.wait(400); T(S, 'f2', 320, 170, 'lost 3 electrons → 23 left', 'b big'); await S.wait(400); T(S, 'f3', 320, 248, '26 − 23 = +3', 'y huge'); } }
    ],
    check: ck('If carbon loses one electron, what is its charge?', '+1', [['−1', 'Losing electrons makes it POSITIVE.'], ['0', 'It lost a negative, so it isn’t neutral anymore.'], ['+6', '6 protons − 5 electrons = +1.']], 1) }
] },

/* ───────────────────────── 4. ELECTRONS & THE TABLE ───────────────────────── */
{ id: 'electrons', u: 4, title: 'Electrons & the table', blurb: '2n², s p d f, ground vs excited, reading a configuration, the five families.', scenes: () => [
  { name: 'Energy levels & 2n²', setup: S => { S.set('space'); },
    beats: [
      { say: `Electrons live in ${Y('energy levels')}: n = 1, 2, 3…`, run: async S => {
        S.atom('a', 180, 196, { p: 13, n: 14, shells: [2, 8, 3], sym: 'Aluminum' });
        await S.wait(400); T(S, 'nlh', 180, 318, 'inner n = 1  ·  n = 2  ·  n = 3 outer', 'small y'); } },
      { say: `Most electrons a level can hold: ${Y('2n²')}.`, run: async S => { T(S, 'f', 470, 92, 'max = 2n²', 'y huge'); } },
      { say: `n = 1 → 2 × 1² = ${G('2')}. n = 2 → 2 × 2² = ${G('8')}.`, run: async S => {
        T(S, 'r1', 470, 150, 'n=1:  2 × 1² = 2', 'g'); await S.wait(500); T(S, 'r2', 470, 186, 'n=2:  2 × 2² = 8', 'g'); } },
      { say: `n = 3 → 2 × 3² = 2 × 9 = ${G('18')}.`, run: async S => {
        T(S, 'r3', 470, 222, 'n=3:  2 × 3² = 18', 'y big'); await S.wait(500); T(S, 'r4', 470, 262, 'n=4:  2 × 4² = 32', 'g'); } },
      { say: `Sublevels: ${Y('s = 2, p = 6, d = 10, f = 14')}.`, run: async S => {
        rm(S, 'a', 'f', 'r1', 'r2', 'r3', 'r4', 'nlh', 'nl0', 'nl1', 'nl2');
        [['s', 1, 2], ['p', 3, 6], ['d', 5, 10], ['f', 7, 14]].forEach(([l, n, e], i) => {
          S.orbitals('o' + l, 150, 50 + i * 72, l, n, e); T(S, 'ot' + l, 600, 70 + i * 72, `${n} orbital${n > 1 ? 's' : ''} · ${e} e⁻`, i === 0 ? 'g' : i === 1 ? 'b' : i === 2 ? 'v' : 'o', 'end'); }); } }
    ],
    check: ck('What is the most electrons energy level n = 3 can hold?', '18', [['8', '8 is level 2. Use 2n² = 2 × 9.'], ['9', 'Don’t forget the × 2.'], ['6', 'That’s a p sublevel.']], 3) },

  { name: 'Valence electrons & light', setup: S => { S.set('space'); },
    beats: [
      { say: `${Y('Valence electrons')} are in the ${Y('outermost')} level. They do the bonding.`, run: async S => {
        S.atom('na', 200, 196, { p: 11, n: 12, shells: [2, 8, 1], sym: 'Sodium', hiShell: 2 }); await S.wait(400);
        S.chip('v', 200, 330, 'valence electrons: 1', 'y'); S.arrow('va', 330, 110, 262, 128, 'y', -10); T(S, 'vt', 420, 104, 'outermost level', 'y'); } },
      { say: `${B('Ground state')}: every electron as ${B('low')} as it can go.`, run: async S => {
        rm(S, 'na', 'v', 'va', 'vt'); S.ladder('L', 330, 300); T(S, 'gs', 430, 304, 'ground state', 'b', 'start'); } },
      { say: `Absorb ${O('energy')} → jump up. Now it’s ${O('excited')}.`, run: async S => {
        await S.photon('in', 90, 120, 316, 282, '#ffcc33'); S.remove('in'); await S.jump('L', 2); T(S, 'es', 430, 196, 'excited state', 'o', 'start'); } },
      { say: `Falls back down → ${G('gives off light')}: its emission spectrum.`, run: async S => {
        await S.jump('L', 0); await S.photon('out', 360, 270, 520, 130, '#4ee39b');
        S.spectrum('sp', 520, 84, [[.2, '#b18cff'], [.45, '#5aa9ff'], [.62, '#4ee39b'], [.86, '#ff4f5e']], { label: 'emission spectrum', w: 200 }); } },
      { say: `No two elements have the same spectrum. It’s a ${Y('fingerprint')}.`, run: async S => {
        rm(S, 'L', 'gs', 'es', 'out', 'sp');
        S.spectrum('h', 320, 70, [[.18, '#b18cff'], [.3, '#5aa9ff'], [.5, '#4ee39b'], [.86, '#ff4f5e']], { label: 'hydrogen', w: 300 });
        S.spectrum('he', 320, 170, [[.22, '#b18cff'], [.4, '#5aa9ff'], [.56, '#4ee39b'], [.7, '#ffcc33'], [.9, '#ff4f5e']], { label: 'helium', w: 300 });
        S.spectrum('na2', 320, 270, [[.66, '#ffcc33'], [.68, '#ffcc33']], { label: 'sodium', w: 300 }); } }
    ],
    check: ck('To jump from ground state to an excited state, an electron must…', 'Absorb energy', [['Give off energy', 'Giving off energy is falling back DOWN.'], ['Gain a proton', 'Protons live in the nucleus. Electrons absorb energy.']], 2) },

  { name: 'Reading a configuration', setup: S => { S.set('board'); S.ptable('pt', 86, 230, { c: 26 }); },
    beats: [
      { say: `Add the ${Y('little numbers')}: that’s how many electrons.`, run: async S => {
        T(S, 'cfg', 320, 70, '1s²  2s²  2p²', 'huge'); await S.wait(800); T(S, 'sum', 320, 130, '2 + 2 + 2 = 6', 'y huge'); } },
      { say: `Neutral atom: electrons = atomic number. ${G('6 = carbon')}.`, run: async S => {
        S.ptOne('pt', 6, 'g'); T(S, 'ans', 320, 190, '→ carbon (6)', 'g big'); } },
      { say: `1s² 2s² 2p⁶ 3s² 3p¹: 2+2+6+2+1 = ${G('13')} = aluminum.`, run: async S => {
        S.ptClear('pt'); T(S, 'cfg', 320, 70, '1s² 2s² 2p⁶ 3s² 3p¹', 'huge'); T(S, 'sum', 320, 130, '2+2+6+2+1 = 13', 'y huge'); await S.wait(600);
        S.ptOne('pt', 13, 'g'); T(S, 'ans', 320, 190, '→ aluminum (13)', 'g big'); } }
    ],
    check: ck('1s² 2s² 2p⁶ 3s² 3p² is which element?', 'Silicon (14)', [['Aluminum (13)', 'Add again: 2+2+6+2+2 = 14.'], ['Phosphorus (15)', '2+2+6+2+2 = 14, not 15.'], ['Carbon (6)', 'Carbon was just 1s² 2s² 2p².']], 2) },

  { name: 'The families', setup: S => { S.set('space'); },
    beats: [
      { say: `Mendeleev lined elements up by ${Y('atomic mass')} and left ${Y('gaps')} for ones not found yet.`, run: async S => {
        S.ptable('pt', 86, 150, { c: 26, gaps: [31, 32] }); T(S, 'm', 320, 80, 'Mendeleev’s table', 'big'); await S.wait(600);
        S.arrow('ga', 500, 316, 424, 252, 'y', 18); T(S, 'gt', 520, 336, '“something goes here!”', 'y'); } },
      { say: `Group 1, ${R('alkali metals')}: 1 valence e⁻, ${R('very reactive')}. (K)`, run: async S => {
        rm(S, 'm', 'ga', 'gt'); S.ptable('pt', 86, 150, { c: 26 }); S.ptHi('pt', 1, 'r'); S.chip('c1', 112, 120, 'ALKALI · 1 e⁻', 'r'); } },
      { say: `Group 2, ${O('alkaline earth metals')}: 2 valence e⁻. (Ca)`, run: async S => { S.ptHi('pt', 2, 'o'); S.chip('c2', 126, 284, 'ALKALINE EARTH · 2 e⁻', 'o'); } },
      { say: `Groups 3–12: the ${V('transition metals')}. (Fe)`, run: async S => { S.ptHi('pt', 'tm', 'v'); S.chip('c3', 281, 120, 'TRANSITION METALS', 'v'); } },
      { say: `Group 17, ${G('halogens')}: 7 valence e⁻, the ${G('most reactive nonmetals')}. (I)`, run: async S => { S.ptHi('pt', 17, 'g'); S.chip('c4', 515, 284, 'HALOGENS · 7 e⁻', 'g'); } },
      { say: `Group 18, ${B('noble gases')}: full shells, ${B('unreactive')}. (Ne)`, run: async S => { S.ptHi('pt', 18, 'b'); S.chip('c5', 536, 120, 'NOBLE GASES · full', 'b'); } }
    ],
    check: ck('Iodine is in Group 17. What family is it in?', 'Halogens', [['Noble gases', 'Noble gases are Group 18.'], ['Alkali metals', 'Alkali metals are Group 1.'], ['Transition metals', 'Transition metals are Groups 3–12.']], 4) }
] },

/* ───────────────────────── 5. BONDS & FORMULAS ───────────────────────── */
{ id: 'bonds', u: 5, title: 'Bonds & formulas', blurb: 'Polar, ionic vs covalent, criss-cross formulas and the 5 you must memorize.', scenes: () => [
  { name: 'Polar, ionic, covalent', setup: S => { S.set('space'); },
    beats: [
      { say: `${Y('Polar')}: the charge is ${Y('uneven')}. One end is a little −, the other a little +.`, run: async S => {
        S.polar('w', 320, 160); await S.wait(500); S.chip('dm', 320, 92, 'δ− (partial negative)', 'b'); S.chip('dp1', 220, 236, 'δ+', 'r'); S.chip('dp2', 420, 236, 'δ+', 'r'); } },
      { say: `${R('Ionic')} = metal + nonmetal. ${B('Covalent')} = nonmetal + nonmetal.`, run: async S => {
        rm(S, 'w', 'dm', 'dp1', 'dp2');
        S.panel('ion', 40, 70, 260, 160, { title: 'IONIC', cls: 'r', lines: ['metal + nonmetal', '(or a polyatomic ion)', 'charges cancel to 0', 'AlCl₃, Ca₃N₂'] });
        S.panel('cov', 340, 70, 260, 160, { title: 'COVALENT', cls: 'b', lines: ['nonmetal + nonmetal', 'shares electrons', 'uses prefixes', 'P₂O₅'] }); } }
    ],
    check: ck('A molecule with a partly + end and a partly − end is…', 'Polar', [['Nonpolar', 'Nonpolar means the charge is spread evenly.'], ['An ion', 'An ion has a full charge, not a partial one.']], 0) },

  { name: 'Writing ionic formulas', setup: S => { S.set('board'); },
    beats: [
      { say: `In an ionic formula the charges must ${Y('cancel to zero')}.`, run: async S => {
        ionTile(S, 'al', 200, 120, 'Al³⁺', 'r'); ionTile(S, 'cl1', 430, 120, 'Cl⁻', 'b'); T(S, 'q', 320, 50, '+3 and −1 … that’s not 0', 'big'); } },
      { say: `Al³⁺ needs ${B('three')} Cl⁻: +3 − 1 − 1 − 1 = 0.`, run: async S => {
        ionTile(S, 'cl2', 640, 186, 'Cl⁻', 'b'); await S.move('cl2', 430, 186, 600); ionTile(S, 'cl3', 640, 252, 'Cl⁻', 'b'); await S.move('cl3', 430, 252, 600);
        T(S, 'q', 320, 50, '+3 − 1 − 1 − 1 = 0 ✓', 'g big'); await S.wait(300); T(S, 'res', 200, 280, 'AlCl₃', 'g huge'); S.sound('good'); } },
      { say: `Shortcut: ${Y('criss-cross')} the charge numbers.`, run: async S => {
        rm(S, 'al', 'cl1', 'cl2', 'cl3', 'q', 'res');
        ionTile(S, 'ca', 220, 100, 'Ca²⁺', 'r'); ionTile(S, 'n', 420, 100, 'N³⁻', 'b'); await S.wait(500);
        S.arrow('x1', 238, 118, 358, 250, 'y', 18); await S.wait(300); S.arrow('x2', 436, 118, 300, 250, 'y', -18); await S.wait(500);
        T(S, 'res', 320, 300, 'Ca₃N₂', 'g huge'); S.sound('good'); } },
      { say: `Need more than one polyatomic ion? Use ${V('parentheses')}.`, run: async S => {
        rm(S, 'ca', 'n', 'x1', 'x2', 'res');
        ionTile(S, 'ba', 200, 110, 'Ba²⁺', 'r'); ionTile(S, 'no1', 430, 110, 'NO₃⁻', 'b'); await S.wait(400);
        ionTile(S, 'no2', 640, 180, 'NO₃⁻', 'b'); await S.move('no2', 430, 180, 600); T(S, 'res', 320, 280, 'Ba(NO₃)₂', 'g huge'); S.sound('good'); } },
      { say: `Already cancel? Keep it 1 to 1: Al³⁺ + PO₄³⁻ → ${G('AlPO₄')}.`, run: async S => {
        rm(S, 'ba', 'no1', 'no2', 'res');
        ionTile(S, 'al', 200, 110, 'Al³⁺', 'r'); ionTile(S, 'po', 430, 110, 'PO₄³⁻', 'b'); T(S, 'q', 320, 196, '+3 − 3 = 0 already', 'y big'); await S.wait(500);
        T(S, 'res', 320, 280, 'AlPO₄', 'g huge'); S.sound('good'); } },
      { say: `Fe²⁺ + PO₄³⁻ → criss-cross → ${G('Fe₃(PO₄)₂')}.`, run: async S => {
        rm(S, 'al', 'po', 'q', 'res');
        ionTile(S, 'fe', 210, 100, 'Fe²⁺', 'r'); ionTile(S, 'po', 430, 100, 'PO₄³⁻', 'b'); await S.wait(500);
        S.arrow('x1', 228, 118, 400, 250, 'y', 18); await S.wait(300); S.arrow('x2', 462, 118, 270, 250, 'y', -18); await S.wait(500);
        T(S, 'res', 320, 300, 'Fe₃(PO₄)₂', 'g huge'); S.sound('good'); } }
    ],
    check: ck('Calcium nitride is Ca²⁺ and N³⁻. The formula is…', 'Ca₃N₂', [['Ca₂N₃', 'Criss-cross: the 2 goes to N and the 3 goes to Ca.'], ['CaN', '+2 and −3 don’t cancel 1 to 1.']], 2) },

  { name: 'Names, and the 5 to memorize', setup: S => { S.set('board'); },
    beats: [
      { say: `${Y('Roman numerals')} show the charge of metals that can change, like ${Y('iron')}.`, run: async S => {
        T(S, 'r1', 320, 120, 'iron (II) = Fe²⁺', 'y huge'); await S.wait(500); T(S, 'r2', 320, 190, 'iron (III) = Fe³⁺', 'big'); } },
      { say: `${R('Never')} for Group 2 metals like barium. Just “barium nitrate”.`, run: async S => {
        T(S, 'b1', 320, 262, 'barium (II) nitrate', 'r big'); await S.wait(300); await S.stamp('x', 'NO', 520, 262, 'r'); T(S, 'b2', 320, 316, 'barium nitrate ✓', 'g big'); } },
      { say: `Covalent uses prefixes: ${B('di = 2')}, ${B('penta = 5')}.`, run: async S => {
        rm(S, 'r1', 'r2', 'b1', 'b2', 'x');
        T(S, 'p1', 320, 110, 'DIphosphorus PENToxide', 'big'); await S.wait(500); T(S, 'p2', 250, 160, '2', 'b huge'); T(S, 'p3', 420, 160, '5', 'b huge');
        await S.wait(400); T(S, 'p4', 320, 250, 'P₂O₅', 'g huge'); S.sound('good'); } },
      { say: `${R('Memorize these')}, both ways: name ↔ formula.`, run: async S => {
        rm(S, 'p1', 'p2', 'p3', 'p4');
        const rows = [['Barium nitrate', 'Ba(NO₃)₂'], ['Aluminum chloride', 'AlCl₃'], ['Aluminum phosphate', 'AlPO₄'], ['Calcium nitride', 'Ca₃N₂'], ['Iron (II) phosphate', 'Fe₃(PO₄)₂'], ['Diphosphorus pentoxide', 'P₂O₅']];
        S.raw('five', `<rect x="-230" y="-24" width="460" height="${rows.length * 42 + 34}" rx="14" class="five-bg"/><text x="0" y="0" text-anchor="middle" class="five-h">MEMORIZE</text>` +
          rows.map(([n, f], i) => `<text x="-200" y="${44 + i * 42}" class="five-n">${n}</text><text x="200" y="${44 + i * 42}" text-anchor="end" class="five-f">${f}</text>`).join(''), 320, 48, { layer: 'text' }); } }
    ],
    check: ck('Iron (II) phosphate is…', 'Fe₃(PO₄)₂', [['Fe₂(PO₄)₃', 'That would be iron (III). Iron (II) means Fe²⁺.'], ['FePO₄', '+2 and −3 don’t cancel 1 to 1.']], 3) }
] },

/* ───────────────────────── 6. NUCLEAR ───────────────────────── */
{ id: 'nuclear', u: 6, title: 'Nuclear chemistry', blurb: 'Alpha, beta, gamma: symbols, mass, what stops them. Balancing. Fission vs fusion.', scenes: () => [
  { name: 'Alpha, beta, gamma', setup: S => {
      S.set('space'); S.prop('src', 'source', 70, 190, { fx: true });
      S.prop('paper', 'sheet', 260, 190, {}); S.prop('foil', 'sheet', 400, 190, { kind: 'foil' }); S.prop('lead', 'sheet', 545, 190, { kind: 'lead' });
      T(S, 'lp', 260, 280, 'paper', 'small'); T(S, 'lf', 400, 280, 'foil', 'small'); T(S, 'll', 545, 280, 'lead', 'small'); },
    beats: [
      { say: `A nuclear reaction changes the ${Y('nucleus')}. Unstable ones shoot out ${Y('radiation')}.`, run: async S => { await S.pulse('src'); await S.pulse('src'); } },
      { say: `${R('Alpha α')} = ⁴₂He: 2 protons + 2 neutrons. The ${R('heaviest')}. ${R('Paper')} stops it.`, run: async S => {
        S.nuc('na', 160, 118, 'He', 4, 2, { size: 24 }); await S.ray('ra', 'alpha', 100, 150, 244, 1000); S.sound('knock'); S.chip('sa', 260, 330, 'α stopped', 'r'); } },
      { say: `${B('Beta β')} = ⁰₋₁e, a fast ${B('electron')}. Gets past paper. ${B('Foil')} stops it.`, run: async S => {
        S.nuc('nb', 160, 176, 'e', 0, -1, { size: 22 }); await S.ray('rb', 'beta', 100, 196, 388, 900); S.sound('knock'); S.chip('sb', 400, 330, 'β stopped', 'b'); } },
      { say: `${V('Gamma γ')} = ⁰₀γ, pure ${V('energy wave')}, no mass. It takes ${V('lead')}.`, run: async S => {
        S.nuc('ng', 160, 232, 'γ', 0, 0, { size: 24 }); await S.ray('rg', 'gamma', 100, 240, 528, 1100); S.sound('knock'); S.chip('sg', 545, 330, 'γ stopped', 'v'); } },
      { say: `Mass: ${R('alpha')} > ${B('beta')} > ${V('gamma')}. Getting through: the reverse.`, run: async S => {
        T(S, 'm1', 320, 44, 'MASS:  α (4)  >  β (1/1836)  >  γ (0)', 'y'); await S.wait(500); T(S, 'm2', 320, 76, 'GETS THROUGH:  γ  >  β  >  α', 'v'); } }
    ],
    check: ck('Rank from most massive to least massive.', 'Alpha, beta, gamma', [['Gamma, beta, alpha', 'That’s penetrating power: gamma gets through the most.'], ['Beta, alpha, gamma', 'Alpha is a whole helium nucleus, the heaviest.']], 4) },

  { name: 'Balancing nuclear equations', setup: S => { S.set('board'); },
    beats: [
      { say: `Top numbers (${G('mass')}) and bottom numbers (${Y('atomic')}) must ${Y('balance')}.`, run: async S => {
        S.nuc('np', 150, 150, 'Np', 239, 93, { size: 50 }); T(S, 'ar', 255, 166, '→', 'huge'); T(S, 'q', 340, 166, '?', 'y huge'); T(S, 'pl', 448, 166, '+', 'huge'); S.nuc('e', 548, 150, 'e', 0, -1, { size: 50 }); } },
      { say: `Top: 239 = ? + 0, so the top is ${G('239')}.`, run: async S => {
        S.nucHi('np', 'A', 'g'); S.nucHi('e', 'A', 'g'); T(S, 't', 320, 252, '239 = ? + 0   →   239', 'g big'); } },
      { say: `Bottom: 93 = ? + (−1), so the bottom is ${Y('94')}.`, run: async S => {
        S.nucHi('np', 'Z', 'y'); S.nucHi('e', 'Z', 'y'); T(S, 'b', 320, 300, '93 = ? − 1   →   94', 'y big'); } },
      { say: `Element 94 is ${V('plutonium')}: ²³⁹₉₄Pu.`, run: async S => {
        rm(S, 'q'); S.nuc('pu', 344, 150, 'Pu', 239, 94, { size: 50 }); S.nucHi('pu', 'S', 'v'); S.sound('good'); await S.stamp('ok', 'Pu-239', 340, 62, 'g', -5); } }
    ],
    check: ck('²³⁹₉₃Np → ? + ⁰₋₁e. What is the “?”', '²³⁹₉₄Pu', [['²³⁹₉₂U', 'Bottom: 93 = ? − 1, so ? = 94, not 92.'], ['²³⁵₉₁Pa', 'The top has to stay 239.']], 2) },

  { name: 'Fission vs fusion', setup: S => { S.set('space'); },
    beats: [
      { say: `${R('Fission')} = ${R('splitting')} a big nucleus.`, run: async S => {
        S.raw('u', nucleusSVG(16, 20, 6), 330, 190); T(S, 'ul', 330, 268, 'U-235', 'big');
        S.raw('n', '<circle r="7" class="neutron"/>', 60, 190); await S.move('n', 290, 190, 900); S.remove('n'); await S.shake('u'); } },
      { say: `Hit by a neutron, U-235 splits into ${O('Ba + Kr')} + more neutrons.`, run: async S => {
        rm(S, 'u', 'ul'); S.sound('sting');
        S.raw('ba', nucleusSVG(8, 10, 6), 330, 190); S.raw('kr', nucleusSVG(7, 9, 6), 330, 190);
        ['n1', 'n2', 'n3'].forEach(k => S.raw(k, '<circle r="7" class="neutron"/>', 330, 190));
        S.move('n1', 600, 70, 900); S.move('n2', 620, 300, 900); S.move('n3', 60, 320, 900);
        S.move('ba', 180, 120, 900); await S.move('kr', 480, 260, 900); T(S, 'bl', 180, 186, 'Ba', 'o big'); T(S, 'kl', 480, 326, 'Kr', 'o big'); } },
      { say: `${B('Fusion')} = ${B('fusing')} small nuclei together, like hydrogen → helium.`, run: async S => {
        rm(S, 'ba', 'kr', 'n1', 'n2', 'n3', 'bl', 'kl');
        S.prop('sun', 'sun', 540, 74, { fx: true }); T(S, 'st', 540, 140, 'the Sun runs on fusion', 'small y');
        S.raw('h2', nucleusSVG(1, 1, 7), 130, 210); S.raw('h3', nucleusSVG(1, 2, 7), 510, 210); T(S, 'h2l', 130, 260, '²₁H', 'b big'); T(S, 'h3l', 510, 260, '³₁H', 'b big');
        await S.wait(500); rm(S, 'h2l', 'h3l'); S.move('h2', 300, 210, 900); await S.move('h3', 340, 210, 900);
        rm(S, 'h2', 'h3'); S.sound('sting'); S.raw('he', nucleusSVG(2, 2, 7), 320, 210); S.raw('n', '<circle r="7" class="neutron"/>', 320, 210);
        await S.move('n', 600, 300, 700); T(S, 'hel', 320, 266, '⁴₂He', 'g big'); } },
      { say: `Trick: fi${R('ss')}ion ${R('s')}plits. Fu${B('sion')} = ${B('fuse')} together.`, run: async S => {
        T(S, 't1', 320, 50, 'FISSION = SPLIT', 'r huge'); T(S, 't2', 320, 320, 'FUSION = FUSE', 'b huge'); } }
    ],
    check: ck('²₁H + ³₁H → ⁴₂He + ¹₀n is…', 'Fusion', [['Fission', 'Two small nuclei JOINED into a bigger one. That’s fusion.']], 2) }
] }
];
