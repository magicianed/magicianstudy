# magicianstudy

Six browser study games, hosted with GitHub Pages. No build step, no dependencies, no server: plain HTML, CSS and JavaScript.

**Live site:** https://magicianed.github.io/magicianstudy/

| Game | Subject | Path |
| --- | --- | --- |
| **Algebraic** | Algebra 2 Honors, Units 1–4 | [`/algebra/`](algebra/) |
| **Periodic Study** | Chemistry, the periodic table | [`/chemistry/`](chemistry/) |
| **Handshake** | Cybersecurity, Unit 4: Layer 4 protocols + DNS | [`/network/`](network/) |
| **Fahrenheit 451** | English, Part Three (pages 124–152) | [`/english/`](english/) |
| **Cyber Party** | Cybersecurity, networking review (multiplayer) | [`/cyber-party/`](cyber-party/) |
| **Catalyst** | Chemistry, Semester 1 midterm | [`/midterm/`](midterm/) |

## Algebraic

Every question from the Unit 1 and Unit 2 review sheets, rebuilt as levels you work through step by step instead of reading. Wrong answers get a specific explanation of the mistake, not just "try again."

**Blitz review** (the yellow button at the top of every unit and quiz section) is for studying at the last minute. Each topic is a few quick lines that teach it, then a short mini game to show it stuck: tap the right terms, sort into piles, match pairs, build an answer from tiles, or run synthetic division one number at a time. There are no full questions. Skip any topic, jump straight to its game, or jump anywhere using the bar along the top. At the end you can redo just the topics you slipped on.

**Unit 1** — six chapters ordered so each one sets up the next: piecewise functions, composition, inverses, transformations, sequences, and series/sums. Covers review questions 1–37.

**Unit 2** — switch between **Learn** and **Practice** at the top of the Unit 2 page.

- **Learn**: eight chapters covering the four forms (piecewise, standard, vertex, intercept), graph behavior, reading values off a graph, graph-to-rule, rule-to-graph, and all of quadratics.
- **Practice: master the quiz**: the four questions from Quiz 2.1–2.2 (vertex form, intercept form, standard form, and a three-piece piecewise function), learned one at a time. Each question has four steps:
  1. **Watch**: a slow walk-through of that exact question in the style of Create's Ponder scenes. One short line at a time in big text, while the graph animates, the table fills in, and an arrow points at each part.
  2. **Together**: the exact question, interactive, with help at every step.
  3. **Twin**: the same kind of question with new numbers and lighter help.
  4. **Prove it**: new numbers, no hints, and every part must be right. Parts you get right are kept. If you miss some, only those come back, on new numbers, with the rest filled in for you.

  The walk-throughs stop for **quick checks**: you have to answer before they continue, and "Show me again" rewinds to where that idea was taught. Every question step has two help buttons. **? See an example** plays the same step solved on a different problem. **Where was this taught?** replays that part of the original walk-through. Both open over your question, so closing them puts you right back where you were. In "Prove it" these buttons only appear after a mistake.

  After that comes the **final quiz** (all four real questions, no hints, every part right; missed parts come back on their own), then endless **keep sharp** twins. Domains, ranges and intervals are typed with real brackets, like on paper. When you graph, your table sits right under the point box and each row ticks off as you plot it. Coordinates are shown as decimals (2.5, not 5/2).

**Unit 3: solving** has two sections, picked at the top of the page. Both use the same master-the-quiz path (Watch → Together → Twin → Prove it, then a final quiz and keep sharp).

*Quiz 3.1–3.3* covers all 18 questions, grouped by method: factoring with the zero product property (a = 1, common factor first, a ≠ 1 with the a·c method), adding, subtracting and multiplying complex numbers, powers of i, and solving with square roots, including imaginary answers. Complex answers are typed naturally, like `13 - i`.

*Quiz 3.4–3.7* covers every question, checked against the answer key:

- Questions 1–2: completing the square (with a = 1, then dividing by a first), ending in simplified radicals like 2 ± 4√3
- Questions 3–4: the quadratic formula, including an imaginary answer like (−1 ± i√13)/2
- Question 5: counting real solutions from a graph, with the explanation
- Question 6: which transformation leaves a parabola with no real solutions
- Question 7: what guarantees no solutions when the vertex is in a given quadrant
- Question 8: the discriminant and the number and type of solutions (rational, irrational, one, imaginary)
- Question 9: quadratic inequalities with a sign chart, answered in interval notation
- Question 10: deriving the quadratic formula one line at a time

**Unit 4: polynomials** covers all 13 questions on Summative Quiz Review 4.1–4.3: degree and standard form, adding and subtracting, multiplying (with a fill-in grid, then three factors and cubes), special products like (5x³ − y)² and (2 − 3i)(2 + 3i), dividing by a monomial, synthetic division (filled in as the actual table), and long division round by round, with remainders written as r(x)/b(x).

The walk-throughs draw each equation's parabola (squashed to fit when it's tall) so the algebra always lines up with where it crosses the x-axis. Unit 3 also has its own speed round and cheat-sheet section.

Every question also has a **Skip step** button that fills in the rest of that step and moves on. A skipped step counts as done.

Also includes:
- **Practice test** — 16 questions matching the real test length and topic mix, no hints, with a report that links each miss to the level that teaches it
- **Speed rounds** for each unit
- **Cheat sheet** drawer with every rule
- XP, streaks and stars, saved per device

## Periodic Study

Learn the first 36 elements and their symbols four at a time with AsapSCIENCE's periodic table song (2018 update). Each section plays just its part of the song, then ends in a short test that needs 100% to unlock the next four:

- two questions on each new element, one of them always about its symbol
- one fill-in per earlier section: type the symbol and name of all four (spelling is very forgiving)
- a quick click-the-element round on a real periodic table

Returning learners can open any section and skip ahead past what they already know.

The clip timings come from the video's English captions plus YouTube's word-timed auto captions, and they skip the chorus. If a clip ever feels off, the **Fix timing** button in the player lets you nudge each element; your changes are saved in that browser.

## Handshake

Follows the Unit 4 study guide (Form A): Part I is the Transport Layer, Part II is DNS. Nine stops, each with three tabs:

1. **Watch**: a Ponder-style walk-through on an animated network. Short lines, packets actually moving, quick checks you must answer to go on.
2. **Play**: a game built around that one idea.
3. **Quiz**: exam-style questions with an explanation for every answer. Pass at 80%; "Fix the ones I missed" only re-asks your misses.

| Stop | Game |
| --- | --- |
| The delivery service (segmentation, error checking) | **Packet Puzzle**: rebuild scrambled segments by sequence number, bin damaged ones, request resends |
| Flow control | **Pour Control**: set the send rate to keep the receiver's buffer fed without overflowing |
| Port numbers | **Port Authority**: route packets off a conveyor to the right app door; the doors lose their numbers halfway |
| TCP vs UDP | **Dispatch**: send each job by TCP truck or UDP drone, then watch it play out on a lossy network |
| The handshake | **Handshake Hero**: rhythm game answering SYN / SYN-ACK / ACK / FIN on the beat, as client and server |
| Wireshark | **Packet Detective**: seven cases in a working mock of Wireshark's three panes |
| DNS and HOSTS | **HOSTS Panic**: keep every device's HOSTS file current as sites move and devices multiply, then switch on DNS |
| Record types | **DNS Diner**: serve A, AAAA, CNAME, MX, NS, PTR and TXT to impatient customers |
| Spoofing and defenses | **Poison Patrol**: Seal (DNSSEC) the forged answers, Tunnel (DoH/DoT) the snoopers |

Then the **final exam**: 22 mixed questions and the TCP vs UDP short answer (build the comparison table, then write it with a live checklist of what a full-credit answer needs). The study guide's self-check list ticks itself off as you pass each stop.

## Fahrenheit 451

A quiz for Part Three, pages 124–152. *Quick quiz* runs the 8 essential questions, then shows a review of every miss with a button to retry only those. *Endless practice* draws from all 14 topics, words each question differently, shuffles the answers and brings back the topics you miss more often. Every answer explains why. *Read the scene* (or R) opens the scene as a book-style page with the sentence holding the answer highlighted, plus the page to check in your own copy. The scenes are retold in plain words, not copied from the book. Keys: A–D or 1–4 to answer, Enter to continue, Esc for the menu.

## Catalyst

The Chemistry Semester 1 midterm, built from the class Blooket (83 questions, the closest thing to the real test), the semester study guide and a friend's notes on what the final asked. Two parts on the menu:

- **Learn**: six cartoon walk-throughs (lab safety, matter and changes, atoms and ions, electrons and the periodic table, bonds and formulas, nuclear). One short line per step while the scene animates: atoms lose and gain electrons, alpha/beta/gamma hit paper, foil and lead, ions criss-cross into formulas. Each scene ends with a quick check.
- **Study**: solo, question on top and 4 colored answers on the bottom. A wrong answer means a 3-second wait before you can go on, and the question comes back a few later. It cycles through the questions forever. Questions with a short answer are typed like the real test, with a hint button that turns them into 4 choices. Typing is forgiving about small spelling slips but never accepts a wrong choice.

Real test questions are selected by default; *Friend's tips* (charges, alpha/beta/gamma, 2n², the 5 formulas, physical vs chemical) and *Still missed* are optional sets, filterable by unit. **End** (top left) shows what you missed (open) and what you got right (folded), each with *Play just these*, plus Play again and Close. Keys: 1–4 to answer, Enter to continue, Esc to end.

## Running locally

Clone the repo and open `index.html` in any browser. That's it.

```
git clone https://github.com/magicianed/magicianstudy.git
cd magicianstudy
open index.html
```

## Notes

- Progress is stored in the browser's `localStorage`, so it's per-device and per-browser. Clearing site data resets it.
- `.nojekyll` is present so GitHub Pages serves the files exactly as they are.
- Fonts load from Google Fonts and Periodic Study streams the song from YouTube; everything else ships in the repo.
- Handshake's and Catalyst's files use `?v=N` stamps; bump them when you change a file so browsers skip the cached copy.

## Cyber Party

A multiplayer networking quiz party game. Skeletons stand on the sea floor around a cartoon cannon on a wooden turntable. The cannon spins to whoever's turn it is while the bubble in its back swells. Type a right answer before it fires, or get blasted into a pile of bones. Last skeleton standing wins.

- **Quick Play** joins an open public room (or opens one); the game starts about 10 seconds after a second player arrives.
- **Host a Party** gives a 4-letter code and an invite link for a friend. The host picks hearts, fuse length, question mix (**REAL TEST** by default), units and **Everybody answers MCQ** (on by default). For multiple-choice-only mixes the fuse can be turned **OFF**, so the cannon only fires after two misses.
- **Solo / Bots**: play alone (questions keep coming until your hearts run out) or add bots.
- **Quiz**: the 30 real test questions with four coloured answers and no cannon. A wrong pick shows the answer and costs 3 seconds; **END** lists what you missed and got right, each with **▶ PLAY JUST THESE**.
- Wrong answers don't pass the turn: keep trying as many times as you like until you get it right or the cannon fires. Getting blasted moves the cannon on to the next skeleton. When you get it right, or get blasted, the right answer pops up on your screen only.
- **Name-one** prompts (like "Name a DNS record type") stay up until every answer is found. Stuck? Everyone votes with **💡 HINT?**. Once every human has voted (bots go along), the answers nobody has found yet show as first letters and blanks. **★ Real test questions** are the 30 questions from the actual Cyber 2 test, with its answer choices (the **REAL TEST** mode plays only those): type the answer in your own words, or press **💡 HINT** to see the choices and type a letter (A–D). Each player gets two guesses; a second miss fires the cannon at them.
- **Everybody answers MCQ**: every skeleton answers each test question before it changes. Until you've answered, others' typing is hidden (dots, then ✓ or ✗); once you're done you see what everyone types and answers.
- Answer checking is forgiving (plurals, small typos, "port 443", "layer one", "the physical layer"), but a wrong choice never counts.
- **Written response prep** (home screen, or **📝 WRITTEN** in the lobby): what to write for the test's static vs. dynamic routing response, with a sample full-credit answer. The "Written Response" topic drills the facts.
- Questions come from the Networking Study Guide (Units 1, 3, 4, 5, 6) and live in `cyber-party/js/questions.js`.
- Multiplayer is peer-to-peer (WebRTC through [PeerJS](https://peerjs.com)): the host's browser runs the game. Some school networks block WebRTC; a home network or phone hotspot works.
- Source repo: [magicianed/cyber-party](https://github.com/magicianed/cyber-party)
