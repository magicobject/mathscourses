# Plan: maths everywhere (hooks that join what a child likes to the maths)

Status: plan only (owner's request, 23 Dec 2026). Nothing here is built yet. Ages: 11 to 13 first, then 14 and up.

## 1. The aim

A child who says "I only like football" (or drawing, or animals, or history, or nothing at school) should find a door into mathematics through that thing, and come out knowing a piece of maths they can use. Maths is the way in to none of these subjects alone and turns up in all of them.

## 2. What the site already has

The content gap is smaller than it looks. The gap is that a student does not meet it.

| Asset | What it holds | What is missing |
| --- | --- | --- |
| Lesson starters (`/starters/`, 385 stories with sources) | History, lives, science, nature, arts, everyday life, codes, mistakes, puzzles | Linked from the Teachers page only. No course page links to one |
| Big Ideas (`/big-ideas/`, 34 pages) | Wonder-led maths, no marks | Entered through ideas (proof, infinity), not through a child's interests |
| "I want to know more" panels (GCSE, KS3) | A "where else it turns up" list and a puzzle | At the bottom, optional: the student who most needs a reason never opens it |
| Backlog idea "show where the maths is used" (15 Dec 2026) | One honest use near the top of each topic | Not started. This plan takes it over |

So the first job is **joining up**, not writing hundreds of new pages.

## 3. How a hook works

A hook is a question the reader wants answered, where the maths is what answers it.

1. **The maths does the work.** Entertaining detail that the lesson does not need can harm learning (the "seductive details" effect, Harp and Mayer, 1998). Their experiments suggest it sets readers thinking along the wrong lines, and does most harm at the start. So a hook near the top must be about the maths itself. A footballer's picture on a fractions page is decoration. "Which penalty taker would you pick: 9 out of 11, or 17 out of 22?" is a hook.
2. **Question first, answer on request.** The reader guesses, then checks. No answer is printed before it is asked (`docs/course-lessons.md`).
3. **The reader chooses the door.** Problems set in a student's own interests have helped in algebra tutoring, most for students who were struggling (Walkington, 2013), and asking students to write about how a subject connects to their own lives raised interest and grades for those who expected to do badly (Hulleman and Harackiewicz, 2009, in school science; a later replication was mixed). Being shown a use is not the same as finding one, so some hooks ask the reader for their own example. These studies were mostly with students older than 11 to 13, so read them as "suggests".
4. **Short.** Three to five minutes, then either back to the topic or on to a longer story.
5. **Honest.** One real, checkable use. Never "used in engineering".
6. **Not babyish, not try-hard.** No mascots from age 11, no slang, no forced jokes.
7. **For everyone.** People and interests from many cultures, and both sexes, across the whole set.

### By age

| Age | What catches | What the hook asks for |
| --- | --- | --- |
| 11 to 13 | Games, animals, puzzles, secrets and codes, gross or huge numbers, fairness, "is that really true?" | Guess, try a few cases, spot a pattern |
| 14 to 16 | Money, phones, sport, health claims, arguments that mislead, what jobs use | Model a real situation, then question the model |
| 16 and up | Why it is true, open problems, what a degree or career opens | Proof, limits of models, unsolved questions |

## 4. The map: school subjects

Course ids are pages that exist now (KS3 ids start `y7-`, `y8-`, `y9-`; others are GCSE unless marked). "Story" is a lesson starter already written.

| Subject | Where maths acts | A hook for 11 to 13 | Going further | Topics | Story |
| --- | --- | --- | --- | --- | --- |
| Physics | Motion, forces, light, sound, electricity, space: physical laws are written as equations | You see lightning, then count to 15 before the thunder. How far away is it? | Why does doubling your speed multiply braking distance by about four? | `compound-measures`, `rearranging-formulae`; A-level Mechanics `suvat` | `lightning-count-the-seconds` |
| Chemistry | Counting atoms, ratios in reactions, pH, half-lives, crystal shapes | A water molecule is 2 hydrogen and 1 oxygen. With 10 hydrogen and 4 oxygen atoms, what runs out first? | One step on the pH scale means ten times the acidity. Why use such a scale? | `ratio`, `indices`; A-level `exponentials-logs` | `ph-scale-lemon-coffee-water` |
| Biology | Inheritance, growth, disease spread, body size, DNA | One bacterium splits every 20 minutes. How many after 5 hours? | Why could an ant not be scaled up to the size of a bus? | `indices`, `similarity`, `probability-basics`; `y8-relative-frequency` | `why-there-are-no-giant-ants` |
| Geography | Maps, scale, contours, time zones, populations, weather | Why does Greenland look about as big as Africa on some maps, when Africa is about 14 times larger? | No flat map can keep every shape and every area right. Why? | `y7-scale`, `bearings`, `y9-bearings` | `mercator-map-greenland-africa` |
| History | Dating, calendars, censuses, codes in war, the story of number itself | In 1752 Britain went to bed on 2 September and woke on 14 September. Why? | Can a few captured serial numbers tell you how many tanks an enemy built? | `y7-factors-primes`, `y7-averages`, `averages` | `britain-eleven-missing-days-1752`, `german-tank-problem`, `french-decimal-time` |
| English | Rhythm, word counts, secret patterns in text, argument | In English, which letter turns up most? Could that break a secret code? | Can counting words show who probably wrote an anonymous text? | `y7-data-charts`, `y7-fdp` | `al-kindi-counting-letters`, `fibonacci-poem-syllables` |
| Modern languages | Number words that show different bases, grammar as pattern | In French, 80 is "four twenties". What other ways of counting hide in words? | A language is partly rules that build endless sentences from a few pieces. So is algebra | `place-value`; Big Ideas `any-base` | `maya-numbers-and-zero` |
| Latin and classics | Roman numerals, Greek geometry, ancient calendars | Try multiplying XIV by VI without changing to our numbers | How did Eratosthenes estimate the size of the Earth with a shadow? | `y7-place-value-decimals`, `y7-angles-parallel` | `roman-numerals-sums`, `eratosthenes-measures-earth` |
| Art and design | Perspective, symmetry, proportion, tiling | How do you draw a floor so that it looks as if it goes away from you? | Which shapes can tile a floor, and why can regular pentagons not? | `y7-symmetry`, `transformations`, `similarity` | `brunelleschi-peephole-perspective`, `marjorie-rice-pentagon-tiles` |
| Music | Pitch, rhythm, tuning, loudness | One clap every 3 beats, one stamp every 4. When do they land together? | Why can a piano not be tuned so every interval is a perfect simple ratio? | `factors-multiples`, `ratio`, `surds` | `polyrhythm-lowest-common-multiple`, `piano-twelve-notes-twelfth-root` |
| Drama and dance | Counts, floor patterns, sight lines, lighting angles | Four dancers stand on the four corners of a square. In how many different ways can they be arranged? | A written notation for movement uses directions in three dimensions | `probability-basics`, `three-d-pythagoras-trig` | `laban-dancing-icosahedron` |
| PE and games | Speed, scoring, tactics, fitness data | Who is faster over 100 metres: a sprinter or a cheetah? | Why can a treatment or a team be better in every group and worse overall? | `compound-measures`, `percentages`, `averages` | `cheetah-versus-bolt`, `simpsons-paradox-kidney-stones` |
| Computing | Binary, logic, algorithms, encryption, graphics | How high can you count on one hand, using binary? | Why is multiplying two large primes easy and undoing it, as far as anyone knows, very hard? | `y7-factors-primes`, `indices`; Big Ideas `binary-cards` | `leibniz-binary-fingers`, `rsa-two-primes-multiplied` |
| Design and technology | Measuring, tolerances, strength, nets, gears | How big a piece of card do you need to make a box that holds a litre? | Why does a hanging chain, turned upside down, make a strong arch? | `y7-units-measures`, `y8-3d-shapes`, `y8-volume-prisms` | `drinks-can-shape`, `gaudi-hanging-chain-arches` |
| Food and nutrition | Scaling recipes, energy, safe times | A recipe feeds 4. You are feeding 10. What changes and what does not (the oven, the time)? | A joint of meat twice as heavy does not need twice as long in the oven. Why not? | `y8-ratio-proportion`, `direct-inverse-proportion`, `similarity` | `scaling-a-recipe-fannie-farmer` |
| Religious studies | Calendars, pattern in sacred art and building | Why does Easter move? | How do Islamic star patterns repeat for ever from a few shapes? | `y7-constructions`, `y7-symmetry` | `when-is-easter-computus`, `alhambra-star-symmetry` |
| Citizenship and politics | Votes, polls, budgets | A poll asks 2 million people and still gets an election badly wrong. How? | Three voting methods, one set of ballots, three winners. Is any of them fair? | `y7-data-charts`, `percentages` | `literary-digest-1936-poll` |
| PSHE (health and money) | Risk, interest, offers, screen time | "50% extra free" or "one third off": which is the better deal? | A test for a rare illness is right 99% of the time, and yours is positive. Why might you still probably be well? | `percentage-change`, `conditional-probability` | `sale-discounts-black-friday`, `positive-test-false-alarm` |
| Economics | Prices, inflation, supply and demand, growth | £100 grows by 10% a year. When has it doubled? | Where do the lines of supply and demand cross, and what moves them? | `y9-percentage-multipliers`, `percentage-change`; A-level `series-geometric` | `compound-interest-bernoulli`, `inflation-shopping-basket` |
| Business | Profit, break-even, queues, forecasting | You sell lemonade at 50p and the stall cost £12. How many cups before you earn anything? | How many tills stop a queue growing for ever? | `y9-simultaneous`, `simultaneous-equations` | `queueing-erlang-supermarket` |
| Psychology and sociology | Experiments, surveys, chance findings | A friend says they can taste whether milk went in first. How would you test it? | Why does one "significant" result not prove much? | `probability-basics`; A-level Statistics `hypothesis-binomial` | `fisher-lady-tasting-tea` |
| Media studies | Misleading graphs, headlines, audience figures | This bar chart makes one bar look three times the other. What is wrong with it? | "Risk doubles!" From what to what? | `y7-data-charts`, `y9-statistics-compare`, `percentages` | `gee-whiz-graph-cakes` |
| Law | Evidence, probability, reasoning | Is it proof if only 1 person in a million would match? How many people live here? | How did a wrong probability, given by an expert witness, help to convict an innocent mother? | `probability-basics`, `proof` | `sally-clark-multiplying-chances` |
| Philosophy | Logic, infinity, paradox | "This sentence is false." True or false? | Are some infinities bigger than others? | `proof`; A-level `proof-logic` | `liar-paradox-knights-and-knaves`, `cantor-diagonal-bigger-infinity` |
| Astronomy and geology | Huge distances, orbits, ages of rocks, earthquakes | If the Sun were a football, how far away would the Earth be? | An earthquake one magnitude higher releases about 32 times the energy. Why? | `indices`, `similarity`; A-level `exponentials-logs` | `richter-scale-powers-of-ten`, `neptune-found-by-calculation` |

### 4.1 Engineering

Engineering is where "will it work?" gets a number. It is mostly not a school subject at 11 to 13, so a child may have little idea what engineers do, and it gives the A-level Mechanics book its natural reason to exist. The engineer's loop is a good shape for a hook: **guess, model, build or test, improve**, always with a margin for safety.

The types below overlap, and real projects use several at once: an electric car needs mechanical, electrical, electronic, chemical (the battery) and software engineers. That also makes a discussion question: which kinds of engineer does it take to make a phone?

| Kind | A hook for 11 to 13 | Going further | Maths and topics | Story |
| --- | --- | --- | --- | --- |
| Structures and civil | Make a bridge between two books from one sheet of paper. Which holds more coins: the sheet left flat, or the same sheet folded in zigzags? Guess, then try it | In 2000, why did London's new Millennium Bridge sway when crowds walked over it? | `y7-averages` (average the coins held over several tries), `ratio`; A-level Mechanics `moments`, `forces-equilibrium` | `millennium-bridge-wobble`, `tacoma-narrows-too-slender` |
| Mechanical | A gear with 40 teeth turns a gear with 10 teeth. When the large gear goes round once, how many times does the small one go round? | Why does a low gear make a hill easier, and what do you give up? | `ratio`, `y8-ratio-proportion`; A-level Mechanics `moments` | `tour-de-france-gear-ratios` |
| Electrical | A town needs 1 000 000 watts, and watts = volts × amps. How many amps must the cable carry at 10 000 volts? And at 100 000 volts? | Why do Britain's biggest pylons carry electricity at 400 000 volts when homes use about 230? | `rearranging-formulae`, `squares-roots`, `direct-inverse-proportion` | `edith-clarke-power-line-losses` |
| Electronic | Each switch is either on or off. In how many different ways can you set 2 switches? 3 switches? 8 switches? | How do chips add up using only on and off? | `indices`; Big Ideas `binary-cards` | `how-a-computer-adds-in-binary`, `moores-law-doubling-chips` |
| Chemical | A drink is made with 1 part squash to 4 parts water. How much squash do you need to make 2 litres of drink? | A factory makes a medicine in a huge tank, not a test tube. Why is a huge tank harder to cool than a small one? | `ratio`, `similarity`, `y8-compound-units` | `why-there-are-no-giant-ants` |
| Aerospace | Fold two paper planes. Which flies further, and how would you make the test fair? | Tilt a wing more and more: does the lift keep rising? | `y7-averages`, `trigonometry`; A-level Mechanics `resolving-forces` | `vaughan-wind-tunnel-data`, `morawetz-sonic-boom-angle` |
| Software and communications | A message of 0s and 1s is set out in a grid, with extra digits so that every row and every column has an even number of 1s. One digit was flipped on the way. Can you find it and mend it? | How can extra digits locate an error without sending the message again? | `factors-multiples`; Further Pure `modular-arithmetic` | `hamming-code-fix-a-flipped-bit` |
| Manufacturing and design | Two closed cans each hold about 330 cm³. One has radius 3 cm and height 11.7 cm, the other radius 4 cm and height 6.6 cm. Which needs less area of metal? | Use calculus to find the cylinder of a given volume with the smallest surface area | `solids`, `y8-volume-prisms`; A-level `differentiation-applications` | `drinks-can-shape` |
| Precision and measurement | A spacecraft was lost because one team gave a push in pounds of force and another read the number as newtons. 1 pound of force is about 4.45 newtons. If the number sent was 20, how many newtons was the push really? | A telescope mirror wrong by about one fiftieth of the width of a hair gave blurred pictures. About how many millimetres is that, and how does it compare with the smallest step on your ruler? | `y7-units-measures`, `bounds` | `mars-orbiter-lost-in-units`, `hubble-mirror-hair-width` |
| Biomedical | How could you work out how many times your heart beats in a year? | Why is the amount of some medicines worked out from body surface area, not weight alone? | `y7-units-measures`, `compound-measures`, `similarity` | `heartbeats-in-a-lifetime`, `body-surface-area-formula` |
| Environmental and water | A tap drips once a second. How much water is that in a year, if 20 drops make 1 millilitre? | How could you estimate the number of fish in a lake without catching them all? | `y8-ratio-proportion`, `y7-units-measures` | `capture-recapture-counting-fish`, `john-snow-water-company-rates` |
| Energy | A 3000-watt kettle is on for 12 minutes a day. A 5-watt phone charger is on for 10 hours a day. Which uses more energy? | Why is there eight times as much power in the wind when the wind speed doubles? | `compound-measures`, `indices` |  |
| Robotics and control | Write instructions, using only "forward" and "turn", to walk a square. What angle must you turn at each corner to walk a regular hexagon? | How does a machine correct itself when it drifts off course? | `y7-polygons`, `bearings` |  |
| Acoustic | You clap and hear the echo from a wall 1 second later. Sound travels about 340 metres each second. How far away is the wall? | How can the shape of an ancient Greek theatre help a voice reach the back rows? | `compound-measures` (echo); `sequences` (seats in the theatre) | `epidaurus-theatre-rows`, `decibels-doubling-sound` |

**What could make engineering stick:** small challenges with paper, string and coins at home (a bridge between two books, a paper plane trial), each with a table to fill in and one question about what the numbers say. Nothing needs heat, blades or mains electricity.

### 4.2 Cryptography: secrets and trust

Private messages, card payments and well-kept passwords all rest on maths. It is also a contest a child can join: make a code, then break a friend's.

| Step | A hook for 11 to 13 | Going further | Maths and topics | Story |
| --- | --- | --- | --- | --- |
| Shifting letters | Shift every letter 3 places along the alphabet, so A becomes D. What does ROBOT become? | How many different shifts change the message? What happens to X, Y and Z? | `y7-negatives-calc` (moving along a line and back); Further Pure `modular-arithmetic` (wrapping round) | `caesar-shift-of-three` |
| Breaking a code by counting | In a long English message, every letter has been swapped for another, always the same one. K turns up most. Which letter might K stand for, and why can you not be sure? | Why does a longer message make the guess safer? | `y7-data-charts`, `y8-relative-frequency` | `al-kindi-counting-letters`, `babington-plot-cipher-of-mary` |
| Passwords | A lock has 3 wheels, each showing 0 to 5. How many codes are there? How many with 4 wheels? | Why does one more character help far more than swapping a letter for a symbol people can guess? | `indices`, `probability-basics` | `passwords-how-many-combinations` |
| Locks that need no shared secret | Work out 13 × 17. Now find the two primes that multiply to make 323. Which took longer? | RSA rests on multiplying being easy and factorising being, as far as anyone knows, very hard | `y7-prime-factors`; Further Pure `modular-arithmetic` | `rsa-two-primes-multiplied` |
| Sharing a key in public | Two friends each start with one spoonful of the same yellow paint, which everyone can see. Each secretly stirs in one spoonful of a colour of their own, then they swap pots in public. What can each do next so that both end up with the same secret colour? (Paint cannot be unmixed.) | Diffie and Hellman's method (1976) does this with powers and remainders | `indices`; Further Pure `modular-arithmetic` | |
| What comes next | Some locks are safe only because nobody can split a huge number into its two primes quickly. If a new kind of computer could, what would happen to messages locked that way? | A large enough quantum computer could do it, using Shor's method (1994), and could break Diffie and Hellman's method too. None that large is known to exist yet. New methods designed to resist it were published as standards in 2024 | A-level `vectors-2d` (some of the new methods use lattices, which start with vectors) | |

A rule for every page: any code a child is asked to break is our own or historical. Nothing invites a child to try to get into a real account or system.

### 4.3 AI: how a language model learns

Many children already use AI. The hook is that they can understand what is inside it. The ideas start with maths met at school, and some go on to A-level Further Maths and beyond.

**The idea in four steps.** A language model guesses the next piece of text. The text so far is split into pieces, and each piece is turned into a list of numbers. Those numbers are multiplied by *weights* and added up, over many layers, with a simple bend between layers, to give a chance for each possible next piece. Training measures how wrong the guess was (the *loss*) and nudges every weight, often billions of them, a little in the direction that makes the loss smaller. That is called *gradient descent*.

**Try it with one weight.** The model's answer is `w × 3` and the right answer is 12. Score a guess by (answer − 12)², so that 0 is perfect.

On the page the reader picks a weight and sees only its loss. This table is for the author and is not shown first.

| Weight | 2 | 3 | 4 | 5 |
| --- | --- | --- | --- | --- |
| Loss | Over two days, one forecaster was 3 degrees out both times. Another was exactly right one day and 5 degrees out the next. Who was more wrong? Is there more than one fair way to decide? | 9 | `y7-powers-roots`; A-level `exponentials-logs` | 9 |

An 11 year old can find the best weight by playing hotter and colder. A real model has the same aim, often with billions of weights at once. Testing them one by one would take far too long, so it works out which way is downhill for all of them together. That is what the gradient tells it.

**The same example at A level.** The loss is L = (3w − 12)², so dL/dw = 6(3w − 12). At w = 2 the gradient is −36. With a step size of 0.02 the new weight is 2 − 0.02 × (−36) = 2.72, and the loss falls from 36 to about 14.7. With a step size of 0.12 the new weight is 6.32 and the loss rises to about 48: the step jumped so far past the bottom that it landed higher up the other side. Choosing the step size is a real engineering problem.

| Idea inside the model | A hook for 11 to 13 | Maths | Topics |
| --- | --- | --- | --- |
| Guessing the next word | In "the cat sat on the ...", what would you guess, and how sure are you? | Probability, counting from data | `y7-probability-intro`, `conditional-probability` |
| Words as numbers | Score a mouse, a horse, a cheetah and an elephant from 0 to 10 for size and for speed, and plot them as points. Which two are closest together? | Coordinates and vectors; a model uses far more than two numbers | `y7-coordinates`, `vectors`; A-level `vectors-2d` |
| Weights | You score 60 in a quiz and 80 in an exam. The quiz counts 1 part and the exam counts 3 parts. What is the overall mark? | Weighted sums, then matrices | `y8-grouped-data`; Further Pure `matrices-arithmetic` |
| Loss | Two forecasters were both wrong. Who was more wrong? | Squares, then logarithms | `y7-negatives-calc`; A-level `exponentials-logs` |
| Gradient descent | In thick fog, how could you find your way down into a valley? Could you get stuck in a dip that is not the lowest place? | Gradient, differentiation, repeating a step | `y8-gradient-intercept`, `iteration`; A-level `differentiation-rules` |
| Many weights at once | A radio has two dials, and a meter shows how much crackle there is. How could you find out which dial to turn, and which way? | Partial derivatives and the chain rule | A-level `differentiation-rules`; Further Pure `partial-differentiation` |

**The connection to say out loud:** "Like AI? Most people will use it. Algebra, probability, vectors and calculus, with some programming, are how you start to build it, test it and say when it is wrong."

**Honest limits, on the page.** A model can be confidently wrong. It learns from the text it is given, including its mistakes and unfairness. How large models do what they do is still being studied.

## 5. The map: things children like that are not school subjects

| Interest | A hook | Maths behind it | Story |
| --- | --- | --- | --- |
| Video games | How does a game know two characters have touched? | Coordinates, Pythagoras: `coordinates-graphs`, `pythagoras` | |
| Loot and dice in games | A drop has a 1 in 100 chance. After 100 tries, are you sure to have it? (No.) | `probability-basics`, `conditional-probability` | `mozart-dice-waltz-probability` |
| Football | Which counts for more: who had more shots, or where they were taken from? | Probability, angles | `expected-goals-xg`, `penalty-spot-angle` |
| Animals and nature | Why six sides on a honeycomb? | Area and perimeter: `area-perimeter` | `honeycomb-hexagons`, `waggle-dance-bearings` |
| Plants | Count the spirals on a sunflower or pine cone | `y7-sequences`, Fibonacci | `sunflower-fibonacci-spirals` |
| Space | How long would it take a spacecraft to reach the next star? | Standard form: `y8-standard-form` | `voyager-to-the-nearest-star` |
| Weather and climate | Why is a forecast for tomorrow better than for next week? | Data, modelling | `richardson-forecast-factory`, `keeling-curve-carbon-dioxide` |
| Spies and secrets | Send a friend a shifted-alphabet message, then break one without the key | Letter frequencies: `y7-data-charts` | `caesar-shift-of-three`, `enigma-million-settings` |
| Magic and puzzles | Think of a number: why does the trick always work? | `algebra-basics` | Big Ideas `think-of-a-number` |
| Medicine | How did someone show that dirty water spread cholera? | Rates and fair comparison | `john-snow-water-company-rates` |
| Forensics | How tall was someone, from one bone? How long ago did a drink cool? | Straight-line graphs, cooling curves | `newton-cooling-cup-of-tea` |
| Building and architecture | How can you find a tree's height without climbing it? | `similarity`, `trigonometry` | `tree-height-from-shadows` |
| Cars, bikes and travel | Why do your stopping distances grow so fast? Why do bikes have gears? | `compound-measures`, `ratio` | `stopping-distances-highway-code`, `tour-de-france-gear-ratios` |
| Planes, ships, satnav | How does a phone know where you are? | Circles, distance, time | `gps-circles-and-signals` |
| Fashion and textiles | If 22 stitches make 10 cm, how many do you need for a scarf 20 cm wide? | `ratio`, `y7-units-measures` | `knitting-gauge-scarf` |
| Photos, film and animation | How many different colours can one pixel be? | `indices` | `rgb-colour-count`, `animation-frames-per-second` |
| AI and the internet | How does a search engine decide what comes first? How does a filter guess a message is junk? | Probability, networks | `pagerank-random-surfer`, `spam-filter-word-counts` |
| Money and shopping | Why do prices end in 99? | Place value, percentages | `prices-ending-in-99` |
| Records and huge numbers | Can you fold paper 12 times? How thick would 42 folds be? | `indices` | `britney-gallivan-twelve-folds` |

Two cautions. **Gambling** appears only to show why the player loses (`lottery-odds-poor-bet`), never as a betting hook. **Brand, game and club names** are left out: "a block-building game", not a product.

## 6. History, people, and "True or legend?"

History is a door of its own: people who were stubborn, secretive, self-taught, shut out, or wrong. 106 starters are already about lives and 42 about maths in history. What is new here is a set of short **"True or legend?"** cards: the reader decides, then opens the verdict. A legend is welcome as long as the page says it is one (owner, 23 Dec 2026).

**Built (24 Dec 2026)** as `/big-ideas/true-or-legend`. The cards now live in `src/pages/big-ideas/legends.mjs`, with only three verdicts (True, Probably true, Legend) and a source each; the table below is the first draft.

| The claim | Verdict | What the card adds | Maths door |
| --- | --- | --- | --- |
| Archimedes leapt from his bath shouting "Eureka!" | Legend: written down about two centuries after his death | His real work on floating bodies and on the circle (`archimedes-squeezing-pi`) | `circles`, `compound-measures` |
| The young Gauss added 1 to 100 in seconds | Early biographers tell of a quick sum; the numbers 1 to 100 are a later detail | The pairing trick (`gauss-adding-1-to-100`) | `sequences`; Big Ideas `one-to-a-hundred` |
| Galois invented a whole theory the night before his fatal duel | Legend. True: he wrote a long letter that night setting out his ideas, and he was 20 | Years of earlier work | `quadratic-equations` (`galois-order-of-swaps`) |
| Pythagoras was first to find his theorem | False: a Babylonian tablet shows such number triples more than a thousand years earlier (whether anyone had proved it is not known) | `plimpton-322-tablet` | `pythagoras` |
| A Pythagorean was drowned for revealing that some lengths are not fractions | Legend, from writers many centuries later | Why the square root of 2 is not a fraction | `surds`; Big Ideas `root-two` |
| Newton saw an apple fall and thought about gravity | Probably true: he told the story himself in old age; the apple hitting his head was added by others | `newton-year-at-home` | A-level Mechanics `newton-second` |
| Descartes invented coordinates while watching a fly on the ceiling | Legend | `descartes-fly-on-the-ceiling` | `coordinates-graphs` |
| Einstein failed maths at school | Myth: he was strong at it | Why people like the story | `algebra-basics` |
| There is no Nobel prize for maths because of a love affair | Myth: no evidence | `why-no-nobel-prize-for-maths` | |
| The Parthenon was built on the golden ratio | No good evidence | Measure and test it yourself (`parthenon-golden-ratio-myth`) | `ratio` |
| Fermat had a wonderful proof that would not fit in the margin | Probably true that he wrote it: his own copy is lost, and we have the note from the edition his son printed in 1670. Almost certainly he had no correct proof | Over 350 years until Andrew Wiles (`wiles-fermat-last-theorem`) | `proof` |
| Florence Nightingale used a chart to change hospital policy | True in substance: her diagrams helped argue for sanitary reform | `nightingale-rose-diagram` | `y7-data-charts` |

People to lead with, across times and places: Hypatia, al-Khwarizmi (the words "algorithm" and "algebra" lead back to his name and book), Omar Khayyam, Liu Hui, Zu Chongzhi, Aryabhata, Brahmagupta, Madhava, Sophie Germain (who wrote as "Monsieur Le Blanc"), Ada Lovelace, Ramanujan, Emmy Noether, Katherine Johnson, Maryam Mirzakhani. All have starters.

## 7. Can maths prove everything? Gödel, and machines that do maths

This is the live question for a child growing up now: **if a computer can solve the problem, what is left for me?** Meet it head on.

**What has happened (as of December 2026; recheck on the day of publishing, it moves fast).** In 2024 AI systems from Google DeepMind solved four of the six International Mathematical Olympiad problems, a silver-medal score. In 2025 AI systems solved five, a gold-medal score. In 2026 two companies said their systems had scored full marks. AI has also moved on to unsolved problems. In May 2026 an AI model disproved a conjecture that Paul Erdős made in 1946, and mathematicians checked the argument. In November 2026 a mathematician working with an AI released a proof of the Riemann hypothesis, one of the most famous problems in mathematics. Proof assistants, programs that check every step of a proof written in a formal language, have accepted it. Mathematicians are still working to understand it, and the institute that offers a prize for the problem has not awarded it.

That last case is the best hook of all: a computer says it is right, and people are still working out why. Is that enough?

**What Gödel showed (1931).** Take any list of starting rules (axioms) that a computer could write out, that never contradicts itself and is strong enough to do ordinary whole-number arithmetic, with both adding and multiplying. Then:

1. there are statements about whole numbers that it can neither prove nor disprove;
2. it cannot prove, using only its own rules, that it never contradicts itself.

**What it does not show.** It does not say that maths is broken, that some truths can never be proved by any means (a stronger set of rules may prove them, and then has gaps of its own), that computers cannot do maths, or that human minds can do something machines cannot. Some thinkers have argued the last one from Gödel; most logicians do not accept the argument. The pages must say which parts are theorem and which are opinion.

**What follows for a learner.** A machine can find and check proofs, but people still choose which questions matter, which rules to start from, what a model leaves out, and whether an answer can be trusted and understood.

| Age | Hook | Maths | Course link |
| --- | --- | --- | --- |
| 11 to 13 | "This sentence is false." Is it true or false? | Statements that talk about themselves | `liar-paradox-knights-and-knaves` |
| 11 to 13 | A letter game with four rules: start with MI, can you ever make MU? | Proving something is impossible by finding what never changes (the number of Is is never a multiple of 3). From Hofstadter's *Gödel, Escher, Bach* | `factors-multiples` |
| 11 to 13 | An AI gives you an answer. How would you check it? | Estimating, testing a special case, working backwards | `y7-rounding-estimating` |
| 14 to 16 | How can a number stand for a sentence? | Gödel numbering with primes (`godel-numbers-for-words`) | `indices`; A-level `proof-contradiction` |
| 16 and up | Which is stronger: "true" or "provable"? | Formal systems, induction, infinity (`cantor-diagonal-bigger-infinity`) | Further Pure `induction`; A-level `proof-logic` |
| 16 and up | Goldbach: checked for enormous numbers, never proved. Could it be unprovable? | What checking can and cannot settle (`goldbach-conjecture-publisher-prize`) | A-level `proof-methods` |

## 8. Alan Turing: one life, nearly every door

Turing connects codes, computers, AI, biology and running, so he suits a "follow one person" trail.

| Area of his work | Hook | Maths | Where it goes |
| --- | --- | --- | --- |
| What can be computed (1936) | Can one program tell whether any other program will ever stop? He proved it cannot | Proof by contradiction; the halting problem (as we now call it), a close cousin of Gödel's result | A-level `proof-contradiction` |
| The universal machine (1936) | Act as a machine: follow a rule table with coins on a paper strip | Algorithms, functions | `y7-sequences`, `functions-graphs` |
| Breaking Enigma (from 1939) | How many settings would you have to try? Why is trying them all hopeless? | Counting, and ruling out settings by contradiction. He designed the Bombe, building on Polish mathematicians' work, and Gordon Welchman improved it | `probability-basics`; `enigma-million-settings` |
| Weighing evidence (Banburismus) | How sure are you now, after one more clue? | Probability and logarithms | `conditional-probability`; A-level `exponentials-logs` |
| Secret speech (the "Delilah" system) | How can a voice be hidden? | Sampling a wave, modular arithmetic | A-level `trig-graphs`; Further Pure `modular-arithmetic` |
| Designing computers (1945 onwards) | Why do computers count in twos? | Binary and memory | Big Ideas `binary-cards` |
| Rounding errors (1948) | A tiny error each step: can it grow? | Matrices and error | `bounds`; Further Pure `matrices-arithmetic` |
| Machine intelligence (1950) | If you could only send messages, how would you tell a person from a machine? | What a fair test is | `captcha-are-you-a-robot` |
| A chess program on paper | What should a machine count to choose a move? | Scoring and trees of possibilities | `probability-basics` |
| Patterns in living things (1952) | How might a leopard get its spots? | Turing's idea: two chemicals spreading and reacting | `turing-patterns-stripes-spots`; A-level `differential-equations` |
| Statistics and primes (his student fellowship work on the bell curve; later, computer checks on the Riemann hypothesis, for which a computer-checked proof was announced in November 2026) | Why does the bell shape appear so often? | The normal distribution, primes | A-level Statistics `normal`; `y9-statistics-compare` |
| Running | He ran a marathon in under 3 hours. What pace is that? | Speed | `compound-measures`; `turing-marathon-pace` |

**True or legend?** "Turing broke Enigma on his own": false, thousands of people worked at Bletchley Park and Polish codebreakers made the first breaks. "He built Colossus": false, Tommy Flowers led that. "The Apple logo is a tribute to him": a legend, denied by its designer.

**His life** is told honestly and suited to the age: he was gay when that was a crime in Britain, was convicted in 1952 and punished, and died in 1954. The government apologised in 2009 and a royal pardon followed in 2013.

## 9. Joining it to the courses

One list, used in every direction.

### 9.1 The single source

A new module, `src/site/connections.mjs`: each entry has an id, the door (a subject or interest), the age band, one hook question, one line of honest use, the course topic ids, and optionally a starter slug and a Big Ideas page. The build fails on an unknown topic, starter or page, so a link cannot rot. Sections 4 and 5 are its first draft.

### 9.2 On each topic page: "Where you will see this"

Near the top, two or three lines: the hook question, a fold with the answer or a first step, and "Read the story". Generated from the list, never typed into pages. KS3 first, then GCSE, then A level. It is skippable and never blocks the method. For later courses it leads with the modelling situation (mechanics and statistics are the natural showcases).

### 9.3 "Start from what you like"

One page inside Big Ideas (already in the menu, so no new menu entry): large buttons for the doors (games, sport, animals, music, art, codes, space, money, history, and so on). Each opens three hooks, each with "the maths behind this" links. Works with no script; no account, nothing saved or sent.

### 9.4 Back from the stories

Each connected starter gets a "Learn the maths" line linking to its topics, so a child who arrives for the story can carry on.

### 9.5 Making it engaging, not only informative

- **Predict, then reveal** on every hook.
- **Do something:** fold, measure, clap, code a message, count spirals.
- **Small interactives** where moving something is the point (a code wheel, a ball's path, a loot-drop simulator), as extras over a page that works without them.
- **Investigations** for a week or a holiday, building on `y9-investigations`: "Is our class typical?", "Design the best drinks carton".
- **For teachers and families:** the lesson plans take their opening hook from the same list, and the Parents page suggests "ask about what they like".

## 10. Stages

Each stage is its own PR or few, and is useful on its own.

**E1 is built (23 Dec 2026).** The list is `src/site/connections.mjs`; `scripts/build-course-connections.mjs` puts each entry above the plan on its topic page and links its story back. To add a topic, add an entry: the question must not repeat one on the topic page or in the story, and someone other than the author checks it. The box is headed with the interest ("Like electronics?") and the guess comes first. Still to try with children.

**E3 is built (23 Dec 2026)** at `/big-ideas/what-do-you-like.html`, linked from the Big Ideas hub. Its doors and hooks are one list, `src/pages/big-ideas/doors.mjs`: eight interests with three guesses each, every guess leading to a KS3 topic and, where there is one, a story. To add a hook, add an entry; the question must not repeat one on its topic page or in its story, and someone other than the author checks it. The two-way story links of E2 cover the ten pilot topics; the door page's story links go one way. Still to try with children.

| Stage | What | Done when |
| --- | --- | --- |
| E1 Pilot | `connections.mjs`, the build check, "Where you will see this" on ten topics across KS3, GCSE and A level | A ux-designer says it reads as a reason, not a lecture; every claim checked by a second reviewer |
| E2 Stories join up | "Learn the maths" links on connected starters | Every connection with a story links both ways |
| E3 Door page | "Start from what you like" in Big Ideas | Each door has at least three hooks |
| E4 True or legend? | The cards in section 6, as a Big Ideas page or a starter set | Each verdict has a named book or institution source |
| E5 Gödel, AI and Turing | The pages from sections 7 and 8: a Gödel and AI trail and a Turing trail in Big Ideas | A reviewer checks every theorem statement; the AI facts are rechecked on the day; the two starters in section 13 are corrected first |
| E6 Roll out | Every live topic has a line; the build requires one | No topic without one |
| E7 Deepen | Interactives and investigations, chosen by what children in E1 to E3 liked | |

**Testing with children.** The site has no analytics and will not add any. After E1 and E3, the pages are tried with a few 11 to 13 year olds: which door they pick, whether they open the answer, whether they go on to the topic. Nothing may claim a page was tested with children until it has been.

## 11. Rules that apply

Everything in `CLAUDE.md`. In particular: the maths accuracy gate (a reviewer other than the author checks every claim, history included); no invented facts; legends labelled; no external links and no third-party requests from course pages; sources named as plain text; no data collected; every new page passes the accessibility checks; no personal reference to the author. War, disease and injustice come into several stories; they are told plainly, without gore.

## 12. Choices made here that the owner may change

1. The door page lives in Big Ideas, not as a new menu entry.
2. "Where you will see this" sits near the top of a topic page, above the method.
3. No brand, game or club names.
4. Ten topics are piloted before rolling out.

## Sources for section 3

- Harp, S. F. and Mayer, R. E. (1998). How seductive details do their damage: a theory of cognitive interest in science learning. *Journal of Educational Psychology*, 90(3), 414 to 434.
- Hulleman, C. S. and Harackiewicz, J. M. (2009). Promoting interest and performance in high school science classes. *Science*, 326, 1410 to 1412.
- Walkington, C. A. (2013). Using adaptive learning technologies to personalize instruction to student interests: the impact of relevant contexts on performance and learning outcomes. *Journal of Educational Psychology*, 105(4), 932 to 945.

## 13. Existing starters to correct

Found while checking this plan. Each is a small fix in `src/starters/content/`. Both were corrected on 23 December 2026, along with four other starters that spoke of the Riemann hypothesis or the other Millennium problems as unsolved.

1. `riemann-hypothesis-prime-counts` says nobody has a proof. A computer-checked proof was announced in November 2026.
2. `liar-paradox-knights-and-knaves` says Gödel showed that maths can never prove everything that is true. Better: no single set of rules for arithmetic can prove everything that is true, unless the rules contradict themselves.

# Part two: questions, more interests and the wonder thread

Status: stage F1 is built and stage F2 is started (section 18); the rest is a plan (owner's request, 25 Dec 2026; the owner asked for it to be recorded here). Part one put one hook above a topic page. Part two is about the questions themselves, the interests part one missed, and a pure-maths thread given equal weight.

Success (owner, 25 Dec 2026): pupils are hooked into mathematics through their other interests and see how widely it applies, while the wonder of pure mathematics is kept and emphasised, with results such as "all of the natural numbers fit into the interval (0, 1)".

## 14. The idea

- **Two faces to every topic.** Each topic gets a short "Out in the world" set (the maths used in other subjects and interests) and one "Just because" question (a pure result worth knowing for its own sake).
- **A bridge between them.** A recurring line shows pure maths that was found for wonder and used later, such as primes and internet security, or conic sections and orbits.
- **Pure maths is a door too.** "Puzzles and ideas" sits beside football and music as an interest in its own right, so it is never the thing a reader reaches only after the useful part.

## 15. How questions link to subjects

1. **One list of contexts.** A new `src/site/contexts.mjs` holds every school subject, subject beyond school, interest and "pure". Hooks (`connections.mjs`), questions and starters all use its ids, and the build fails on an unknown one.
2. **Tag what exists.** Course pages already mention football, chess, horses, bikes or gaming about 490 times across 86 files (counted 25 Dec 2026). A script proposes a `data-context` tag for each question set in a context and a person confirms it. The same pass reports the gaps: which interests are thin in which courses.
3. **Interest trails.** The build generates one page per context, listing its questions from Year 7 to A level, its stories and its pure idea. A football fan sees the path from goal difference to modelling goals. The door page of stage E3 (`/big-ideas/what-do-you-like.html`, eight interests so far) becomes the way in to the trails, and its list of doors takes its ids from the same list of contexts.
4. **New questions only where the tagging shows gaps.** They follow section 3: the context must be what makes the maths necessary, not decoration.

Existing questions are not reworded once for each interest ("the same question in a football coat"): every variant would need its own accuracy check, and question ids are frozen. Tagging and trails give the reader a choice of door with far less risk. A picker of interests, kept on the device only, is left to the last stage.

## 16. Ladders for the interests part one missed

| Interest | Ages 11 to 13 | GCSE | A level and beyond | Pure idea underneath |
| --- | --- | --- | --- | --- |
| Chess | How many squares of every size are on the board? | Grains doubling on each square | Rating systems use exponentials and logarithms | Remove two opposite corners: can dominoes cover the rest? |
| Cycling | Gear ratios; speed from cadence and wheel size | The gradient of a hill as a percentage and as an angle | A banked track as circular motion | Why a ratio is a single number |
| Horse riding | Heights in hands; circles in an arena | Counting strides between jumps; scores as percentages | A jump as a projectile, and where the model fails | Circumference and &pi; |
| Gaming | Has one character touched another? | A 1 in 100 drop, tried 100 times | Rotations as matrices | Counting paths |
| Football | League points and goal difference | The angle a goal offers from different spots | Goals in a match as a distribution | Negative numbers |
| Medicine | A dose worked out from body mass | A positive test for a rare illness | The half-life of a medicine; trials | Conditional probability |
| Philosophy | "This sentence is false" | What counts as proof | Zeno's race as a geometric series | Infinity |
| Religion | Why Easter moves; lunar and solar calendars | Star patterns and symmetry | Orders of ringing bells as permutations | Symmetry groups |

Figures from the real world (stride lengths, doses, arena sizes, rating formulas) need a named source before use. None are fixed here.

## 17. The wonder thread

One "Just because" question for each topic, climbing with age and linked to a Big Ideas page:

- **Fractions (ages 11 to 13):** give every counting number its own fraction between 0 and 1: 1/2, 1/3, 1/4 and so on. They all fit. Now name a number in there that nobody used.
- **Primes:** there is no largest prime.
- **Decimals:** 0.999... equals 1.
- **Surds (GCSE):** the square root of 2 is not a fraction.
- **Series (A level):** 1/2 + 1/4 + 1/8 + ... gets as close to 1 as you like and never passes it, but 1 + 1/2 + 1/3 + ... grows without limit.
- **Beyond A level, the question turned on its head:** the counting numbers fit into (0, 1). Can the numbers in (0, 1) fit into the counting numbers? (No: Cantor's diagonal argument.)

## 18. Stages

| Stage | What | Done when |
| --- | --- | --- |
| F1 | `contexts.mjs`; tag existing questions; the gap report | Every question set in a context is tagged, and the tags are checked by a second person |
| F2 | Interest trail pages, entered from Big Ideas | Each interest in section 16 has a trail with at least three levels |
| F3 | Pilot both faces on the ten topics that already have a hook | A second reviewer has checked every answer and fact; a ux-designer says it reads as an invitation |
| F4 | The wonder thread across each course, with new Big Ideas pages where one is missing | Every pilot topic links to one |
| F5 | Roll out course by course, one topic in each PR | The build requires each topic to have questions from two kinds of context and one wonder question |
| F6 | Optional: a picker of interests, kept on the device only | Only if trying the pages with children suggests it helps |

**F1, the tools, are built (26 Dec 2026); the tagging itself is under way, course by course.** The list is `src/site/contexts.mjs`: school subjects, subjects beyond school, interests (some with a wider parent, so a football question is a sport question too) and "pure". Each hook in `connections.mjs` and each door in `doors.mjs` names its `context`. A question names its contexts in `data-context` on its `<div class="q">`, with a space between two. The build stops on an id that is not in the list.

To tag a course:

1. `node scripts/question-contexts.mjs propose <course> <file>` writes a line for each untagged question whose words suggest a context (`scripts/question-context-clues.mjs`). The words only suggest: many suggestions are wrong, and they miss some questions, so add `--every-question` to get a line for every untagged question.
2. A person reads every line and corrects the middle column, leaving it empty where the question has no real context. A second person checks the file. A dice, a coin, a spinner or a bag of counters is not a context, and neither is a name ("Sam has 12 sweets"): tag a question only when it is set in the subject or interest.
3. `node scripts/question-contexts.mjs apply <file>` writes the tags into the pages. Nothing else changes a page.

Then add the course to `COURSES_ALREADY_REVIEWED` in `scripts/question-context-clues.mjs`. KS3 was tagged first (26 Dec 2026): 486 of its 2,972 questions are set in a context, 191 of them money. It has one football question, two about video games, none about chess, horses, history, religion or philosophy.

The other ten courses were tagged the same way (26 Dec 2026), each read once in full and checked by a second reader, so every course but KS1 is now in `COURSES_ALREADY_REVIEWED`. Across the eleven courses 3,078 questions are set in a context: GCSE 912, KS2 525, KS3 486, A-level Statistics 325, Further Mechanics 293, Further Statistics 256, A-level Mechanics 151, A-level Pure 72, Further Pure 32, Beyond A-level 16, University Maths 10. Money is the commonest context (632 questions), then cars, trains, ships and planes. The gaps stage F2 has to fill: no question anywhere about chess, philosophy, archaeology, religious studies or artificial intelligence; one each about horse riding, economics and law; 23 about football, 24 about video games and 23 about music, most of them in GCSE; and 62 about history, 59 of them in KS2. `node scripts/question-contexts.mjs report` prints the whole table.

`node scripts/question-contexts.mjs report` prints the gaps: for each context and course, the questions tagged and, in brackets, the suggestions not yet looked at. The Mechanics books are physics throughout, so "physics" is not suggested there question by question. KS1 has no tags. Starters do not name a context yet (stage F2 needs them to).

**F2 is started (26 Dec 2026): four trails are built.** A trail is a page in Big Ideas, `/big-ideas/trail-<id>.html`, that follows one interest through the courses, level by level (no trail reaches every course: it lists what is there). The one list is `src/pages/big-ideas/trails.mjs`, and `scripts/build-big-ideas-trails.mjs` fills each page at the end of the build from the questions tagged with the trail's context: for each level (ages 7 to 11, ages 11 to 14, GCSE, A level and beyond) the course pages that ask about it, with how many questions each has. A question tagged with a narrower context counts on a wider trail. "What do you like?" lists the trails, and the strand's own sitemap holds them.

- **What is typed, and what is not.** No question is typed into a trail. A level may show one question to try; it must be the exact words of a tagged question on the page it names, or the build stops, so it cannot drift from the course. A trail prints no answer: the reader answers on the course page. What is written for a trail is its heading and opening lines (`trail-<id>.html`) and "the idea underneath", a short pure-maths claim with a link to a Big Ideas page where there is one. Someone other than the author checks that claim.
- **Three levels or the build stops.** A trail needs tagged questions at three levels or more.
- **Built so far:** cycling, football, video games, and medicine and health (each already had questions at three levels or more), then chess.
- **Chess (28 Dec 2026):** no question was tagged chess (a few mention a chess club in passing, tagged as games), so six were written first, two at each of three levels, each about the board or the game itself: KS3 (a knight's moves in coordinates; the first square of the rice story to pass 1000 grains), GCSE (square 64 against square 60 with the index laws; the chance a rook attacks a piece put down at random) and A-level Pure (the last square against all the others, as a geometric series; a rating model turned round with logarithms). Each is the last question of its page's "Push it!" section, so no saved tick moves, and each was checked by someone other than its author. The rating model is given in the question as "a model" and names no organisation.
- **Still to do for F2:** horse riding, philosophy and religion (section 16) have no questions, or one, so each needs new questions first (section 15, point 4): written into course topics where the context makes the maths necessary, each with its own accuracy check, then tagged. Starters do not name a context yet, so a trail does not list stories.

To add a trail: add an entry to `trails.mjs` and a `trail-<id>.html` beside it with the same heading. Nothing else changes.

## 19. Rules and cautions

Section 11 applies, with part one's choices: no brand, club, game or player names; no gambling (riding yes, racing odds no). The accuracy gate covers the facts of a context as well as the answers.

- **Medicine:** no question asks about the reader's own body or weight.
- **Religion:** practices are described across faiths even-handedly and never judged.
- **Reading load:** a context adds words, so KS2 gets short contexts and KS1 is left out.

## 20. Choices made here that the owner may change

1. Existing questions are not reworded for each interest (section 15).
2. "Out in the world" sits after the last Check-your-knowledge set, and "Just because" is the last thing on the page.
3. KS2 is included and KS1 is not.
