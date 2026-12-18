'use strict';
/* Catalyst — the question bank.
   "real" = the 83 questions from the class Blooket (the closest thing to the real test).
   "tips" = extra questions built from what a friend said was on the final + the study guide.
   Q(id, unit, question, answer, [3 wrong answers], { t: [typed answers that count], why: 'shown when you miss it' })
   A question with `t` shows up as a SHORT ANSWER in Study mode (with a hint that turns it into multiple choice). */

const UNITS = [
  { id: 1, name: 'Lab safety', sub: 'Read first, fire, spills and glass', color: 'r' },
  { id: 2, name: 'Matter & changes', sub: 'States, physical vs chemical, separating mixtures', color: 'o' },
  { id: 3, name: 'Atoms, isotopes & ions', sub: 'Protons, neutrons, electrons and charge', color: 'y' },
  { id: 4, name: 'Electrons & the table', sub: '2n², sublevels, light, families', color: 'g' },
  { id: 5, name: 'Bonds & formulas', sub: 'Polarity, ionic formulas, names', color: 'b' },
  { id: 6, name: 'Nuclear chemistry', sub: 'Alpha, beta, gamma, fission, fusion', color: 'v' }
];

const QB = [];
function Q(id, u, q, a, d, o = {}) { QB.push({ id, u, q, a, d, t: o.t || null, why: o.why || '', src: id[0] === 'r' ? 'real' : 'tips' }); }
const PCH = ['Physical property.', 'Chemical property.', 'Physical change.', 'Chemical change.'];
/* physical / chemical questions: the 4 choices are always the same 4 */
function PC(id, u, q, a, why) {
  const t = /^Physical/.test(a) ? ['physical', 'p', a.toLowerCase().replace('.', '')] : ['chemical', 'c', a.toLowerCase().replace('.', '')];
  Q(id, u, q, a, PCH.filter(x => x !== a), { t, why });
}

/* ───────── Unit 1: lab safety ───────── */
Q('r1', 1, 'What should you do before entering a lab?', 'Read all lab procedures thoroughly; ask the instructor if any step is unclear.',
  ['Put on goggles and start the first step right away.', 'Skim the last step so you know the goal.', 'Have your lab partner explain it while you work.'],
  { why: 'Read the WHOLE procedure before you walk in. If a step is unclear, ask first.' });
Q('r2', 1, 'Can alcohol/ethanol be used near an open flame or heat source?', 'No. Flammable materials must never be used or dispensed near an open flame or heat source.',
  ['Yes, as long as the flame is small.', 'Yes, if you are wearing goggles.', 'Yes, if you pour it quickly.'],
  { t: ['no', 'never', 'nope'], why: 'Alcohol is flammable. Never near a flame or heat, not even a little.' });
Q('r3', 1, 'What is the immediate response if acid splashes on skin?', 'Immediately wash the affected area with plenty of water.',
  ['Neutralize it with a base like baking soda first.', 'Rub soap or oil on it first.', 'Wipe it with a dry paper towel and keep working.'],
  { t: ['wash with water', 'rinse with water', 'water', 'wash it with water', 'rinse it with water', 'wash the area with water', 'flush with water', 'wash with lots of water', 'rinse with lots of water'], why: 'Lots of water, right away. Never neutralize acid on skin with a base, oil or soap first.' });
Q('r4', 1, 'How should broken glass be handled and disposed of?', 'Use a broom and dustpan; place it in the designated broken-glass container, not regular trash.',
  ['Pick it up carefully by hand and put it in the regular trash.', 'Sweep it under the bench so no one steps on it.', 'Use a broom and dustpan, then put it in the regular trash.'],
  { why: 'Broom + dustpan (never bare hands) → the broken-glass container, not the trash.' });
Q('r5', 1, 'Lab safety: ethanol bottle opened near a Bunsen burner — what rule is violated?', 'Flammable materials must be kept away from open flames and heat sources.',
  ['Always tie back long hair.', 'Never eat or drink in the lab.', 'Never leave a burner unattended.'],
  { why: 'Ethanol is flammable, and a Bunsen burner is an open flame.' });
Q('r6', 1, 'Lab safety: hydrochloric acid spills on a forearm — first action?', 'Immediately wash the affected area with plenty of water.',
  ['Neutralize it with baking soda.', 'Finish the step, then tell the teacher.', 'Cover it with a bandage.'],
  { t: ['wash with water', 'rinse with water', 'water', 'wash it with water', 'rinse it with water', 'flush with water', 'wash with lots of water', 'rinse with lots of water'], why: 'HCl is an acid: wash it with plenty of water immediately.' });
Q('r7', 1, 'Lab safety: you skipped a procedure step and are unsure what reagent to add — what do you do?', 'Stop and ask the instructor before proceeding.',
  ['Add whichever reagent looks right.', 'Copy what the next group is doing.', 'Skip ahead and come back to it later.'],
  { t: ['ask the teacher', 'ask the instructor', 'stop and ask', 'stop and ask the teacher', 'stop and ask the instructor', 'ask'], why: 'Never guess in a lab. Stop and ask the instructor.' });

/* ───────── Unit 2: matter, changes, separating ───────── */
Q('r8', 2, 'What are the properties of a solid?', 'Definite shape and definite volume.',
  ['Definite volume, but no definite shape.', 'Neither definite shape nor definite volume.', 'Definite shape, but no definite volume.'],
  { why: 'Solid = particles locked in place: it keeps its shape AND its volume.' });
Q('r9', 2, 'What are the properties of a liquid?', 'Definite volume, but no definite shape; it takes the shape of its container.',
  ['Definite shape and definite volume.', 'Neither definite shape nor definite volume.', 'Definite shape, but no definite volume.'],
  { why: 'A liquid keeps its volume but pours into the shape of its container.' });
Q('r10', 2, 'What are the properties of a gas?', 'Neither definite shape nor definite volume.',
  ['Definite shape and definite volume.', 'Definite volume, but no definite shape.', 'Definite shape, but no definite volume.'],
  { why: 'A gas spreads out to fill whatever it is in: no shape, no volume of its own.' });
Q('r11', 2, 'What is plasma?', 'Ionized gas that has lost electrons due to high energy content.',
  ['A gas that has gained extra electrons from the cold.', 'A liquid heated until it has a definite shape.', 'A solid made of ions locked in a crystal.'],
  { why: 'Plasma = a gas with so much energy its atoms lose electrons (it is ionized).' });
Q('r12', 2, 'What is a physical property or change?', 'Observed or measured without altering a substance\'s chemical identity.',
  ['Describes how a substance reacts or transforms into new substances.', 'A change that always gives off a gas.', 'A change that can never be undone.'],
  { why: 'Physical = it is still the same stuff afterward.' });
Q('r13', 2, 'What is a chemical property or change?', 'Describes how a substance reacts or transforms into one or more new substances.',
  ['Observed or measured without altering the substance\'s chemical identity.', 'Any change in shape or size.', 'Any change of state, like melting.'],
  { why: 'Chemical = a NEW substance is made.' });
PC('r14', 2, 'Is density a physical or chemical property?', 'Physical property.', 'Measuring density (honey is denser than water) does not change what it is.');
PC('r15', 2, 'Is melting point a physical or chemical property?', 'Physical property.', 'Melting point (NaCl melts at 801 °C) is measured without making anything new.');
PC('r16', 2, 'Is shredding paper a physical or chemical change?', 'Physical change.', 'Shredded paper is still paper. Only its size changed.');
PC('r17', 2, 'Is melting butter a physical or chemical change?', 'Physical change.', 'Melted butter is still butter. A change of state is physical.');
PC('r18', 2, 'Is iron rusting a physical or chemical change?', 'Chemical change.', 'Rust is a brand-new substance (iron oxide).');
PC('r19', 2, 'Is an apple browning after being cut a physical or chemical change?', 'Chemical change.', 'The browning is a reaction with oxygen that makes new substances.');
PC('r20', 2, 'Is burning/igniting a physical or chemical change?', 'Chemical change.', 'Burning turns fuel into new substances (ash, smoke, gases).');
const SEP = ['Magnetism.', 'Filtration.', 'Chromatography.', 'Distillation.'];
Q('r21', 2, 'What separation method separates magnetic iron filings from sulfur?', 'Magnetism.', SEP.filter(x => x !== 'Magnetism.'), { t: ['magnetism', 'magnet', 'a magnet', 'magnets', 'magnetic'], why: 'Iron is magnetic, sulfur is not: a magnet pulls the iron out.' });
Q('r22', 2, 'What separation method removes an insoluble solid from a liquid with a porous barrier?', 'Filtration.', SEP.filter(x => x !== 'Filtration.'), { t: ['filtration', 'filter', 'filtering', 'a filter'], why: 'A filter (like coffee filter paper) lets the liquid through and catches the solid.' });
Q('r23', 2, 'What separation method separates dissolved dyes by differing travel rates across a medium?', 'Chromatography.', SEP.filter(x => x !== 'Chromatography.'), { t: ['chromatography', 'paper chromatography'], why: 'Chromatography: each dye travels up the paper at its own speed (black marker ink).' });
Q('r24', 2, 'What separation method separates liquids with different boiling points by vaporization and condensation?', 'Distillation.', SEP.filter(x => x !== 'Distillation.'), { t: ['distillation', 'distilling', 'distill'], why: 'Distillation: boil off the liquid with the lower boiling point, then cool it back down.' });

/* ───────── Unit 3: atoms, isotopes, ions ───────── */
Q('r25', 3, 'What is atomic number (Z)?', 'Number of protons in the nucleus; it defines the element.',
  ['Total number of protons and neutrons in the nucleus.', 'Number of neutrons in the nucleus.', 'Number of electrons in the outer shell.'],
  { t: ['protons', 'number of protons', 'the number of protons', '# of protons', 'proton number', 'number of protons in the nucleus'], why: 'Atomic number = protons. Change the protons and you change the element.' });
Q('r26', 3, 'What is mass number (A)?', 'Total number of protons and neutrons in the nucleus.',
  ['Number of protons in the nucleus.', 'Number of protons plus electrons.', 'Number of neutrons only.'],
  { t: ['protons and neutrons', 'protons + neutrons', 'protons plus neutrons', 'neutrons and protons', 'neutrons + protons', 'number of protons and neutrons', 'protons+neutrons'], why: 'Mass number = protons + neutrons (the heavy stuff in the nucleus).' });
Q('r27', 3, 'How do you calculate neutrons?', 'Neutrons = mass number − atomic number.',
  ['Neutrons = mass number + atomic number.', 'Neutrons = atomic number − mass number.', 'Neutrons = the number of electrons.'],
  { t: ['mass number - atomic number', 'mass - atomic number', 'mass number minus atomic number', 'mass - atomic', 'a - z', 'mass number - protons', 'mass minus atomic number', 'mass - protons'], why: 'Neutrons = mass number − atomic number (the top minus the bottom).' });
Q('r28', 3, 'What are isotopes?', 'Atoms of the same element with the same protons but different numbers of neutrons and mass numbers.',
  ['Atoms of the same element with different numbers of protons.', 'Atoms that have gained or lost electrons.', 'Different elements that have the same mass number.'],
  { why: 'Isotopes: same protons (same element), different neutrons → different mass numbers.' });
Q('r29', 3, 'What is an ion?', 'A charged atom formed by gaining or losing electrons.',
  ['An atom with a different number of neutrons.', 'A charged atom formed by gaining or losing protons.', 'Two atoms bonded together.'],
  { why: 'Ions come from gaining or losing ELECTRONS. Protons never change.' });
Q('r30', 3, 'What is a cation?', 'A positively charged ion; it has more protons than electrons.',
  ['A negatively charged ion; it has more electrons than protons.', 'A positively charged ion; it has more electrons than protons.', 'A neutral atom with extra neutrons.'],
  { t: ['positive ion', 'a positive ion', 'positive', 'positively charged ion', '+ ion'], why: 'Cation = positive. It LOST electrons, so protons outnumber electrons.' });
Q('r31', 3, 'What is an anion?', 'A negatively charged ion; it has more electrons than protons.',
  ['A positively charged ion; it has more protons than electrons.', 'A negatively charged ion; it has more protons than electrons.', 'A neutral atom with extra neutrons.'],
  { t: ['negative ion', 'a negative ion', 'negative', 'negatively charged ion', '- ion'], why: 'Anion = A Negative ION. It GAINED electrons.' });
Q('r32', 3, 'For a neutral atom, how do electrons compare to protons?', 'The number of electrons equals the number of protons.',
  ['Electrons equal the number of neutrons.', 'There are more electrons than protons.', 'Electrons equal the mass number.'],
  { t: ['equal', 'they are equal', 'same', 'the same', 'electrons = protons', 'electrons equal protons', 'equal to protons', 'same number'], why: 'Neutral means no charge, so electrons = protons.' });
Q('r33', 3, 'For helium-4 (neutral), give atomic number, mass number, protons, neutrons, electrons.', 'Atomic number 2; mass 4; 2 protons; 2 neutrons; 2 electrons.',
  ['Atomic number 4; mass 2; 4 protons; 2 neutrons; 4 electrons.', 'Atomic number 2; mass 4; 2 protons; 4 neutrons; 2 electrons.', 'Atomic number 2; mass 4; 2 protons; 2 neutrons; 0 electrons.'],
  { why: '⁴₂He: bottom 2 = protons (and electrons, since neutral). Neutrons = 4 − 2 = 2.' });
Q('r34', 3, 'For neutral mendelevium-256 (Md), give atomic number, mass number, protons, neutrons, electrons.', 'Atomic number 101; mass 256; 101 protons; 155 neutrons; 101 electrons.',
  ['Atomic number 101; mass 256; 256 protons; 155 neutrons; 101 electrons.', 'Atomic number 101; mass 256; 101 protons; 357 neutrons; 101 electrons.', 'Atomic number 101; mass 256; 101 protons; 155 neutrons; 155 electrons.'],
  { why: 'Md is element 101. Neutrons = 256 − 101 = 155. Neutral, so 101 electrons.' });
Q('r35', 3, 'For aluminum with 14 neutrons, give mass number, protons, and electrons (neutral).', 'Mass number 27; 13 protons; 13 electrons.',
  ['Mass number 14; 13 protons; 13 electrons.', 'Mass number 27; 14 protons; 14 electrons.', 'Mass number 27; 13 protons; 14 electrons.'],
  { why: 'Aluminum is element 13 → 13 protons. Mass = 13 + 14 = 27. Neutral → 13 electrons.' });
Q('r36', 3, 'For chloride ion Cl⁻ with mass 35, give protons, neutrons, and electrons.', '17 protons; 18 neutrons; 18 electrons.',
  ['17 protons; 18 neutrons; 17 electrons.', '17 protons; 18 neutrons; 16 electrons.', '18 protons; 17 neutrons; 18 electrons.'],
  { why: 'Cl = 17 protons. Neutrons = 35 − 17 = 18. The − charge means it GAINED 1: 17 + 1 = 18 electrons.' });
Q('r37', 3, 'For iron(III) ion Fe³⁺ with mass 56, give protons, neutrons, and electrons.', '26 protons; 30 neutrons; 23 electrons.',
  ['26 protons; 30 neutrons; 29 electrons.', '26 protons; 30 neutrons; 26 electrons.', '23 protons; 33 neutrons; 23 electrons.'],
  { why: 'Fe = 26 protons. Neutrons = 56 − 26 = 30. 3+ means it LOST 3: 26 − 3 = 23 electrons.' });

/* ───────── Unit 4: electrons & the periodic table ───────── */
Q('r38', 4, 'What is the maximum number of electrons in energy level n?', '2n².', ['n².', '2n.', '8n.'],
  { t: ['2n^2', '2n2', '2n²', '2(n^2)', '2 n squared', '2n squared', '2*n^2', '2×n^2'], why: 'Max electrons in level n = 2n². (Level 3: 2 × 3² = 18.)' });
Q('r39', 4, 'What is the maximum number of electrons in energy level n = 3?', '18 electrons.', ['8 electrons.', '9 electrons.', '32 electrons.'],
  { t: ['18', '18 electrons'], why: '2n² = 2 × 3² = 2 × 9 = 18.' });
Q('r40', 4, 'How many orbitals and electrons can the s sublevel hold?', '1 orbital; 2 electrons.', ['1 orbital; 1 electron.', '2 orbitals; 4 electrons.', '3 orbitals; 6 electrons.'],
  { why: 's = 1 orbital × 2 = 2 electrons. (s p d f → 2 6 10 14.)' });
Q('r41', 4, 'How many orbitals and electrons can the p sublevel hold?', '3 orbitals; 6 electrons.', ['3 orbitals; 3 electrons.', '6 orbitals; 6 electrons.', '5 orbitals; 10 electrons.'],
  { why: 'p = 3 orbitals × 2 = 6 electrons.' });
Q('r42', 4, 'How many orbitals and electrons can the d sublevel hold?', '5 orbitals; 10 electrons.', ['5 orbitals; 5 electrons.', '7 orbitals; 14 electrons.', '10 orbitals; 10 electrons.'],
  { why: 'd = 5 orbitals × 2 = 10 electrons.' });
Q('r43', 4, 'How many orbitals and electrons can the f sublevel hold?', '7 orbitals; 14 electrons.', ['7 orbitals; 7 electrons.', '5 orbitals; 10 electrons.', '14 orbitals; 28 electrons.'],
  { why: 'f = 7 orbitals × 2 = 14 electrons.' });
Q('r44', 4, 'What are valence electrons?', 'Electrons in the highest occupied energy level; they govern chemical bonding.',
  ['Electrons in the lowest energy level, closest to the nucleus.', 'Electrons that were lost to form a cation.', 'The total number of electrons in the atom.'],
  { why: 'Valence = the outermost electrons. They are the ones that bond.' });
Q('r45', 4, 'What is the ground state of an atom?', 'Electrons occupy the lowest possible energy levels.',
  ['Electrons occupy the highest possible energy levels.', 'The atom has lost all of its electrons.', 'Electrons have absorbed extra energy.'],
  { why: 'Ground state = every electron as low as it can go.' });
Q('r46', 4, 'What must an electron absorb to move from ground to excited state?', 'Energy.', ['A proton.', 'A neutron.', 'Another electron.'],
  { t: ['energy', 'light', 'heat'], why: 'Absorb energy → jump up to the excited state.' });
Q('r47', 4, 'What happens when an excited electron falls back down?', 'It emits energy and produces an emission spectrum.',
  ['It absorbs energy and becomes an ion.', 'It leaves the atom and forms a cation.', 'It turns into a proton.'],
  { why: 'Falling back down gives off energy as light: the emission spectrum.' });
Q('r48', 4, 'What is unique about an element\'s emission spectrum?', 'No two elements share the exact same emission spectrum.',
  ['Every element gives off only white light.', 'All metals share the same emission spectrum.', 'It changes every time the element is heated.'],
  { why: 'Each element\'s spectrum is unique, like a fingerprint.' });
Q('r49', 4, 'How did Mendeleev arrange elements and what did he predict?', 'By atomic mass; he predicted blank spaces represented undiscovered elements.',
  ['By atomic number; he predicted the noble gases would be reactive.', 'Alphabetically; he predicted every element had already been found.', 'By number of neutrons; he predicted isotopes.'],
  { why: 'Mendeleev used atomic MASS and left gaps for elements nobody had found yet.' });
Q('r50', 4, 'What are Group 1 alkali metals like?', 'Very reactive metals with 1 valence electron.',
  ['Reactive metals with 2 valence electrons.', 'Unreactive gases with full valence shells.', 'The most reactive nonmetals, with 7 valence electrons.'],
  { why: 'Group 1 = 1 valence electron, VERY reactive (potassium, sodium).' });
Q('r51', 4, 'What are Group 2 alkaline earth metals like?', 'Reactive metals with 2 valence electrons.',
  ['Very reactive metals with 1 valence electron.', 'Central d-block metals in Groups 3–12.', 'Unreactive gases with full valence shells.'],
  { why: 'Group 2 = 2 valence electrons (calcium, barium).' });
Q('r52', 4, 'What are transition metals?', 'Central d-block metals in Groups 3-12.',
  ['Very reactive metals in Group 1.', 'Reactive nonmetals in Group 17.', 'Unreactive gases in Group 18.'],
  { why: 'Transition metals fill the middle (d-block), Groups 3–12. Iron is one.' });
Q('r53', 4, 'Which periodic family is the most reactive group of nonmetals, and how many valence electrons?', 'Halogens, Group 17; 7 valence electrons.',
  ['Noble gases, Group 18; 8 valence electrons.', 'Alkali metals, Group 1; 1 valence electron.', 'Halogens, Group 7; 17 valence electrons.'],
  { why: 'Halogens (Group 17) have 7 valence electrons: one short of full, so they grab one.' });
Q('r54', 4, 'What are noble gases like?', 'Unreactive gases with full valence shells; Group 18.',
  ['The most reactive nonmetals; Group 17.', 'Very reactive metals; Group 1.', 'Reactive gases with 1 valence electron; Group 18.'],
  { why: 'Noble gases (Group 18) already have full shells, so they barely react.' });
const FAM = ['Noble gas.', 'Halogen.', 'Alkali metal.', 'Alkaline Earth metal.', 'Transition metal.'];
const fam = (id, el, a, d, t, why) => Q(id, 4, `What family is ${el} in?`, a, d, { t, why });
fam('r55', 'neon', 'Noble gas.', ['Halogen.', 'Alkali metal.', 'Alkaline Earth metal.'], ['noble gas', 'noble gases', 'noble'], 'Neon is in Group 18: a noble gas.');
fam('r56', 'potassium', 'Alkali metal.', ['Alkaline Earth metal.', 'Transition metal.', 'Halogen.'], ['alkali metal', 'alkali metals', 'alkali'], 'Potassium (K) is in Group 1: an alkali metal.');
fam('r57', 'iodine', 'Halogen.', ['Noble gas.', 'Alkali metal.', 'Transition metal.'], ['halogen', 'halogens'], 'Iodine (I) is in Group 17: a halogen.');
fam('r58', 'iron', 'Transition metal.', ['Alkaline Earth metal.', 'Alkali metal.', 'Halogen.'], ['transition metal', 'transition metals', 'transition'], 'Iron (Fe) is in the middle d-block: a transition metal.');
fam('r59', 'calcium', 'Alkaline Earth metal.', ['Alkali metal.', 'Transition metal.', 'Noble gas.'], ['alkaline earth metal', 'alkaline earth metals', 'alkaline earth'], 'Calcium (Ca) is in Group 2: an alkaline earth metal.');
Q('r60', 4, 'Electron configuration 1s² 2s² 2p²: element and atomic number?', 'Carbon; atomic number 6.', ['Oxygen; atomic number 8.', 'Neon; atomic number 10.', 'Boron; atomic number 5.'],
  { t: ['carbon', 'c', 'carbon 6', 'carbon; 6', 'carbon, 6'], why: 'Add the little numbers: 2 + 2 + 2 = 6 electrons → element 6 = carbon.' });
Q('r61', 4, 'Electron configuration 1s² 2s² 2p⁶ 3s² 3p¹: element and atomic number?', 'Aluminum; atomic number 13.', ['Magnesium; atomic number 12.', 'Silicon; atomic number 14.', 'Boron; atomic number 5.'],
  { t: ['aluminum', 'al', 'aluminum 13', 'aluminum; 13', 'aluminum, 13'], why: '2 + 2 + 6 + 2 + 1 = 13 → aluminum.' });
Q('r62', 4, 'Electron configuration 1s² 2s² 2p⁶ 3s² 3p²: element and atomic number?', 'Silicon; atomic number 14.', ['Aluminum; atomic number 13.', 'Phosphorus; atomic number 15.', 'Carbon; atomic number 6.'],
  { t: ['silicon', 'si', 'silicon 14', 'silicon; 14', 'silicon, 14'], why: '2 + 2 + 6 + 2 + 2 = 14 → silicon.' });

/* ───────── Unit 5: bonding, formulas, names ───────── */
Q('r63', 5, 'What is a polar molecule?', 'A molecule with an uneven distribution of charge, with partial-positive and partial-negative regions.',
  ['A molecule whose charge is spread perfectly evenly.', 'A molecule made only of metal atoms.', 'An atom that has lost electrons.'],
  { why: 'Polar = lopsided charge: one end a little +, the other a little −.' });
Q('r64', 5, 'How do you write an ionic compound formula?', 'Balance ion charges so the net charge equals zero; simplify subscripts.',
  ['Use Greek prefixes like di- and penta-.', 'Add the two charges together and write the total.', 'Always use exactly one of each ion.'],
  { why: 'Ionic: the + and − charges must cancel to zero. Then reduce the subscripts.' });
Q('r65', 5, 'When are Roman numerals used in ionic compound names?', 'For transition/variable-charge metals, such as iron; not for fixed-charge Group 2 metals.',
  ['For every metal, including barium.', 'Only for nonmetals in covalent compounds.', 'Only for Group 1 and Group 2 metals.'],
  { why: 'Roman numerals show the charge of metals that can vary, like iron(II). Never for Group 2 like barium.' });
Q('r66', 5, 'How are covalent compounds named/formulated?', 'Use Greek prefixes to indicate atom counts (e.g., di- = 2, penta- = 5).',
  ['Balance ion charges so the net charge equals zero.', 'Use Roman numerals for each atom.', 'Write the metal first, then add -ate.'],
  { t: ['prefixes', 'greek prefixes', 'with prefixes', 'use prefixes', 'use greek prefixes'], why: 'Covalent (nonmetal + nonmetal) uses prefixes: di = 2, penta = 5.' });
Q('r67', 5, 'What is the formula for diphosphorus pentoxide?', 'P₂O₅.', ['P₅O₂.', 'PO₅.', 'P₂O.'], { t: ['p2o5'], why: 'di = 2 phosphorus, penta = 5 oxygen → P₂O₅.' });
Q('r68', 5, 'What is the formula for barium nitrate?', 'Ba(NO₃)₂.', ['BaNO₃.', 'Ba₂NO₃.', 'Ba(NO₃)₃.'], { t: ['ba(no3)2'], why: 'Ba²⁺ needs two NO₃⁻ to cancel → Ba(NO₃)₂.' });
Q('r69', 5, 'What is the formula for aluminum chloride?', 'AlCl₃.', ['AlCl.', 'Al₃Cl.', 'AlCl₂.'], { t: ['alcl3'], why: 'Al³⁺ needs three Cl⁻ → AlCl₃.' });
Q('r70', 5, 'What is the formula for aluminum phosphate?', 'AlPO₄.', ['Al₃(PO₄)₃.', 'Al(PO₄)₃.', 'Al₃PO₄.'], { t: ['alpo4'], why: 'Al³⁺ and PO₄³⁻ already cancel (3 − 3 = 0) → AlPO₄.' });
Q('r71', 5, 'What is the formula for calcium nitride?', 'Ca₃N₂.', ['Ca₂N₃.', 'CaN.', 'CaN₂.'], { t: ['ca3n2'], why: 'Ca²⁺ and N³⁻: criss-cross the 2 and 3 → Ca₃N₂.' });
Q('r72', 5, 'What is the formula for iron(II) phosphate?', 'Fe₃(PO₄)₂.', ['Fe₂(PO₄)₃.', 'FePO₄.', 'Fe₂PO₄.'], { t: ['fe3(po4)2'], why: 'Fe²⁺ and PO₄³⁻: criss-cross → Fe₃(PO₄)₂.' });

/* ───────── Unit 6: nuclear ───────── */
Q('r73', 6, 'What is a nuclear reaction?', 'A reaction that alters an atom\'s nucleus.',
  ['A reaction that only moves electrons between atoms.', 'A reaction that changes a substance\'s state.', 'A reaction that forms ionic bonds.'],
  { why: 'Nuclear = it changes the NUCLEUS.' });
Q('r74', 6, 'What must balance on both sides of a nuclear equation?', 'Mass numbers and atomic numbers.',
  ['Only the number of electrons.', 'Only the element symbols.', 'The charges of the ions.'],
  { t: ['mass numbers and atomic numbers', 'mass and atomic numbers', 'mass number and atomic number', 'atomic and mass numbers', 'atomic numbers and mass numbers', 'atomic number and mass number', 'top and bottom numbers', 'mass and atomic number'], why: 'Top numbers (mass) and bottom numbers (atomic) must add up the same on both sides.' });
const RA = 'A helium nucleus with 2 protons and 2 neutrons; mass 4 amu; lowest penetrating power (stopped by paper).';
const RB = 'A high-speed electron; relative mass about 1/1836 amu; moderate penetration (stopped by foil).';
const RG = 'An electromagnetic wave; mass 0 amu; greatest penetrating power (requires lead).';
Q('r75', 6, 'What is alpha radiation (α)?', RA, [RB, RG, 'A helium nucleus with 2 protons and 2 neutrons; mass 4 amu; greatest penetrating power (requires lead).'], { why: 'Alpha = ⁴₂He, the heaviest, weakest at getting through: paper stops it.' });
Q('r76', 6, 'What is beta radiation (β) in the guide?', RB, [RA, RG, 'A high-speed proton; mass 1 amu; stopped by paper.'], { why: 'Beta = ⁰₋₁e, a fast electron. Foil stops it.' });
Q('r77', 6, 'What is gamma radiation (γ)?', RG, [RA, RB, 'An electromagnetic wave; mass 4 amu; stopped by paper.'], { why: 'Gamma = ⁰₀γ, pure energy, no mass. It takes lead to stop it.' });
Q('r78', 6, 'Rank alpha, beta, gamma from most massive to least massive.', 'Alpha, beta, gamma.', ['Gamma, beta, alpha.', 'Beta, alpha, gamma.', 'Alpha, gamma, beta.'],
  { t: ['alpha beta gamma', 'alpha, beta, gamma', 'a b g', 'abg', 'αβγ', 'α β γ', 'alpha > beta > gamma'], why: 'Alpha (4 amu) > beta (1/1836 amu) > gamma (0). Same order as the Greek alphabet.' });
Q('r79', 6, 'Complete beta decay: ²³⁹₉₃Np → ? + ⁰₋₁e', '²³⁹₉₄Pu (plutonium-239).', ['²³⁹₉₂U (uranium-239).', '²³⁵₉₁Pa (protactinium-235).', '²⁴⁰₉₃Np (neptunium-240).'],
  { t: ['pu-239', 'pu239', 'plutonium-239', 'plutonium 239', 'plutonium', 'pu', '239 94 pu', '23994pu', 'pu 239'], why: 'Top: 239 = ? + 0 → 239. Bottom: 93 = ? + (−1) → 94. Element 94 is Pu.' });
Q('r80', 6, 'What is nuclear fission?', 'Splitting a heavy nucleus into medium-sized nuclei plus additional neutrons.',
  ['Combining light nuclei into a heavier nucleus.', 'Pulling electrons away from a nucleus.', 'A light nucleus absorbing an electron.'],
  { why: 'Fission = splitting a big nucleus (U-235 hit by a neutron).' });
Q('r81', 6, 'What is nuclear fusion?', 'Combining light nuclei into a heavier nucleus.',
  ['Splitting a heavy nucleus into medium-sized nuclei.', 'Combining two molecules into a compound.', 'A heavy nucleus giving off an alpha particle.'],
  { why: 'Fusion = fusing small nuclei (like hydrogen) into a bigger one (helium).' });
Q('r82', 6, 'Classify ²³⁵₉₂U + ¹₀n → ¹⁴¹₅₆Ba + ⁹²₃₆Kr + 3 ¹₀n.', 'Fission.', ['Fusion.', 'Alpha decay.', 'Beta decay.'], { t: ['fission'], why: 'A big uranium nucleus SPLITS into Ba + Kr: fission.' });
Q('r83', 6, 'Classify ²₁H + ³₁H → ⁴₂He + ¹₀n.', 'Fusion.', ['Fission.', 'Alpha decay.', 'Beta decay.'], { t: ['fusion'], why: 'Two tiny hydrogens JOIN into helium: fusion.' });

/* ═════════ Friend's tips: extra practice on what a friend said was on the final ═════════ */
/* finding the charge: lose electrons → positive, gain → negative */
const sup = n => String(n).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
const chg = n => n === 0 ? '0' : (n > 0 ? '+' : '−') + Math.abs(n);
[['t1', 'Carbon', 'loses', 1], ['t2', 'Carbon', 'gains', 1], ['t3', 'Sodium', 'loses', 1], ['t4', 'Magnesium', 'loses', 2], ['t5', 'Oxygen', 'gains', 2],
 ['t6', 'Chlorine', 'gains', 1], ['t7', 'Aluminum', 'loses', 3], ['t8', 'Nitrogen', 'gains', 3], ['t9', 'Calcium', 'loses', 2], ['t10', 'Iron', 'loses', 3]].forEach(([id, el, how, n]) => {
  const c = how === 'loses' ? n : -n;
  const t = c > 0 ? [`+${n}`, `${n}+`, `${n}`, `positive ${n}`, `+${n} charge`] : [`-${n}`, `${n}-`, `negative ${n}`, `-${n} charge`];
  Q(id, 3, `${el} ${how} ${n} electron${n > 1 ? 's' : ''}. What is its charge?`, chg(c), [chg(-c), '0', chg(c > 0 ? c + 1 : c - 1)],
    { t, why: how === 'loses' ? `Losing electrons leaves extra protons → POSITIVE: ${chg(c)}.` : `Gaining electrons adds extra negatives → NEGATIVE: ${chg(c)}.` });
});
Q('t11', 3, 'An atom LOSES electrons. What kind of ion does it become?', 'A cation (positive ion).', ['An anion (negative ion).', 'An isotope.', 'A neutral atom.'], { t: ['cation', 'a cation', 'positive', 'positive ion', 'cation positive'], why: 'Lose electrons → positive → cation.' });
Q('t12', 3, 'An atom GAINS electrons. What kind of ion does it become?', 'An anion (negative ion).', ['A cation (positive ion).', 'An isotope.', 'A neutral atom.'], { t: ['anion', 'an anion', 'negative', 'negative ion', 'anion negative'], why: 'Gain electrons → negative → anion.' });
Q('t13', 3, 'Is Na⁺ a cation or an anion?', 'Cation.', ['Anion.', 'Neither: it is neutral.', 'Both.'], { t: ['cation'], why: '+ charge = cation.' });
Q('t14', 3, 'Is Cl⁻ a cation or an anion?', 'Anion.', ['Cation.', 'Neither: it is neutral.', 'Both.'], { t: ['anion'], why: '− charge = anion.' });
Q('t15', 3, 'Is O²⁻ a cation or an anion?', 'Anion.', ['Cation.', 'Neither: it is neutral.', 'Both.'], { t: ['anion'], why: '− charge = anion. It gained 2 electrons.' });
Q('t16', 3, 'Is Ca²⁺ a cation or an anion?', 'Cation.', ['Anion.', 'Neither: it is neutral.', 'Both.'], { t: ['cation'], why: '+ charge = cation. It lost 2 electrons.' });
Q('t17', 3, 'Magnesium (12 protons) loses 2 electrons. How many protons does it have now?', '12 protons.', ['10 protons.', '14 protons.', '2 protons.'], { t: ['12', '12 protons'], why: 'Protons NEVER change when ions form. Only electrons move.' });
Q('t18', 3, 'A cation has…', 'More protons than electrons.', ['More electrons than protons.', 'Equal protons and electrons.', 'More neutrons than protons.'], { why: 'Cation = positive = more protons (+) than electrons (−).' });
/* alpha, beta, gamma */
Q('t19', 6, 'Rank alpha, beta and gamma from largest to smallest.', 'Alpha, beta, gamma.', ['Gamma, beta, alpha.', 'Beta, alpha, gamma.', 'Gamma, alpha, beta.'], { t: ['alpha beta gamma', 'alpha, beta, gamma', 'abg', 'αβγ'], why: 'Alpha is the biggest (a whole helium nucleus), gamma is smallest (just energy).' });
Q('t20', 6, 'Which radiation has the greatest penetrating power?', 'Gamma.', ['Alpha.', 'Beta.', 'They are all equal.'], { t: ['gamma', 'γ', 'gamma radiation'], why: 'Gamma gets through almost everything: it takes thick lead.' });
Q('t21', 6, 'Which radiation is stopped by a sheet of paper?', 'Alpha.', ['Beta.', 'Gamma.', 'None of them.'], { t: ['alpha', 'α', 'alpha radiation'], why: 'Alpha is big and slow: paper stops it.' });
Q('t22', 6, 'Which radiation is stopped by aluminum foil?', 'Beta.', ['Alpha.', 'Gamma.', 'None of them.'], { t: ['beta', 'β', 'beta radiation'], why: 'Beta gets through paper but foil stops it.' });
Q('t23', 6, 'Which radiation needs lead to stop it?', 'Gamma.', ['Alpha.', 'Beta.', 'Paper stops all of them.'], { t: ['gamma', 'γ', 'gamma radiation'], why: 'Gamma is an energy wave: only lead stops it.' });
Q('t24', 6, 'What is the symbol for alpha radiation?', '⁴₂He', ['⁰₋₁e', '⁰₀γ', '¹₀n'], { why: 'Alpha = a helium nucleus: ⁴₂He.' });
Q('t25', 6, 'What is the symbol for beta radiation?', '⁰₋₁e', ['⁴₂He', '⁰₀γ', '¹₁p'], { why: 'Beta = an electron: ⁰₋₁e (mass 0, charge −1).' });
Q('t26', 6, 'What is the symbol for gamma radiation?', '⁰₀γ', ['⁰₋₁e', '⁴₂He', '¹₀n'], { why: 'Gamma = pure energy: ⁰₀γ (no mass, no charge).' });
Q('t27', 6, 'What does alpha radiation (⁴₂He) release?', '2 protons + 2 neutrons.', ['An electron.', 'An energy wave.', '4 protons.'], { why: 'Top 4 = 2 protons + 2 neutrons. Bottom 2 = 2 protons.' });
Q('t28', 6, 'What does beta radiation (⁰₋₁e) release?', 'An electron.', ['2 protons + 2 neutrons.', 'An energy wave.', 'A neutron.'], { t: ['electron', 'an electron', 'e', 'electrons'], why: 'The e in ⁰₋₁e is an electron.' });
Q('t29', 6, 'What does gamma radiation (⁰₀γ) release?', 'An energy wave.', ['An electron.', '2 protons + 2 neutrons.', 'A proton.'], { t: ['energy', 'energy wave', 'an energy wave', 'a wave', 'electromagnetic wave', 'wave'], why: 'Gamma is just energy: an electromagnetic wave.' });
Q('t30', 6, 'Which radiation has NO mass?', 'Gamma.', ['Alpha.', 'Beta.', 'All of them have mass 4.'], { t: ['gamma', 'γ'], why: 'Gamma\'s mass is 0: it is a wave, not a particle.' });
/* 2n² */
Q('t31', 4, 'Using 2n², what is the max number of electrons in energy level n = 2?', '8', ['4', '6', '16'], { t: ['8', '8 electrons'], why: '2 × 2² = 2 × 4 = 8.' });
Q('t32', 4, 'Using 2n², what is the max number of electrons in energy level n = 4?', '32', ['16', '8', '18'], { t: ['32', '32 electrons'], why: '2 × 4² = 2 × 16 = 32.' });
Q('t33', 4, 'Using 2n², what is the max number of electrons in energy level n = 1?', '2', ['1', '4', '8'], { t: ['2', '2 electrons'], why: '2 × 1² = 2.' });
/* the 5 formulas (plus P₂O₅), both directions */
[['t34', 'Ba(NO₃)₂', 'Barium nitrate.', ['Barium nitride.', 'Barium(II) nitrate.', 'Boron nitrate.'], ['barium nitrate']],
 ['t35', 'AlCl₃', 'Aluminum chloride.', ['Aluminum chlorate.', 'Aluminum trichloride.', 'Aluminum(III) chloride.'], ['aluminum chloride']],
 ['t36', 'AlPO₄', 'Aluminum phosphate.', ['Aluminum phosphide.', 'Aluminum phosphorus.', 'Aluminum(III) phosphate.'], ['aluminum phosphate']],
 ['t37', 'Ca₃N₂', 'Calcium nitride.', ['Calcium nitrate.', 'Calcium(II) nitride.', 'Tricalcium dinitride.'], ['calcium nitride']],
 ['t38', 'Fe₃(PO₄)₂', 'Iron (II) phosphate.', ['Iron (III) phosphate.', 'Iron phosphate.', 'Iron (II) phosphide.'], ['iron (ii) phosphate', 'iron(ii) phosphate', 'iron ii phosphate', 'iron 2 phosphate', 'iron (2) phosphate', 'iron(2) phosphate']],
 ['t39', 'P₂O₅', 'Diphosphorus pentoxide.', ['Phosphorus oxide.', 'Pentaphosphorus dioxide.', 'Diphosphorus oxide.'], ['diphosphorus pentoxide', 'diphosphorus pentaoxide']]
].forEach(([id, f, a, d, t]) => Q(id, 5, `What is the name of ${f}?`, a, d, { t, why: `${f} = ${a.replace('.', '')}. One of the formulas to memorize.` }));
/* more physical vs chemical (the friend said there are a LOT of these) */
PC('t40', 2, 'Melting ice: physical or chemical change?', 'Physical change.', 'Melted ice is still water (H₂O).');
PC('t41', 2, 'Boiling water: physical or chemical change?', 'Physical change.', 'Steam is still H₂O. Changes of state are physical.');
PC('t42', 2, 'Wood burning in a fire: physical or chemical change?', 'Chemical change.', 'Burning makes new substances: ash, smoke and gases.');
PC('t43', 2, 'Hydrofluoric acid is poisonous (toxic): physical or chemical property?', 'Chemical property.', 'Toxicity describes how a substance reacts with your body: chemical.');
PC('t44', 2, 'Honey is denser than water: physical or chemical property?', 'Physical property.', 'Density is measured without changing the honey.');
PC('t45', 2, 'Table salt (NaCl) melts at 801 °C: physical or chemical property?', 'Physical property.', 'A melting point is a physical property.');
PC('t46', 2, 'Baking a cake: physical or chemical change?', 'Chemical change.', 'Batter becomes cake: new substances you can\'t un-bake.');
PC('t47', 2, 'Tearing a piece of paper: physical or chemical change?', 'Physical change.', 'Torn paper is still paper.');
PC('t48', 2, 'A match igniting: physical or chemical change?', 'Chemical change.', 'Igniting = burning = chemical.');
PC('t49', 2, 'Iron can rust (it reacts with oxygen): physical or chemical property?', 'Chemical property.', 'The ABILITY to rust describes how iron reacts: a chemical property.');

const QBY = Object.fromEntries(QB.map(q => [q.id, q]));
