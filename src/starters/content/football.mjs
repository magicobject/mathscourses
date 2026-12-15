// Football lesson starters (docs/starters.md). Some students are in a football academy.
// Facts checked against the sources named in each starter.

/** @type {import('../load.mjs').Starter[]} */
export const STARTERS = [
  {
    slug: 'telstar-ball-euler',
    title: "The Telstar ball and Euler's formula",
    hook: "The classic black-and-white football is made of 32 flat panels. How many corners and seams does it have?",
    theme: 'everyday',
    topics: ['geometry', 'number'],
    level: 'ks3',
    story: [
      "The ball used at the 1970 World Cup in Mexico was the Adidas Telstar. It was made of 32 panels: 12 black pentagons and 20 white hexagons. The black patches were meant to make the ball easier to follow on black-and-white television, which many people still watched in 1970.",
      "Its name is usually explained as short for <em>television star</em>. It also shares its name with Telstar, a communications satellite launched in 1962, which was roughly round and covered in solar panels.",
      "Mathematicians call this shape a <em>truncated icosahedron</em>: take a 20-faced icosahedron and slice off each of its 12 corners. Each cut leaves a pentagon, and each triangle becomes a hexagon.",
    ],
    task: {
      prompt: "The ball has 12 pentagons and 20 hexagons. Every edge is shared by two panels, and every corner (vertex) is shared by three panels. Work out the number of faces F, edges E and vertices V.",
      parts: [
        "Check Euler's formula for solids: V &minus; E + F = 2.",
      ],
      answer: "F = 12 + 20 = 32. The panels have 12 &times; 5 + 20 &times; 6 = 60 + 120 = 180 sides in all. Each edge is counted twice, so E = 180 &divide; 2 = 90. Each vertex is counted three times, so V = 180 &divide; 3 = 60. Euler: 60 &minus; 90 + 32 = 2. It works.",
    },
    discuss: "A real ball is round, but this shape has flat faces. Why do you think 32 panels was a good choice for a football?",
    notes: "The Telstar made the 32-panel design famous. The popular claim that the architect Buckminster Fuller designed it has no evidence behind it. A practical version: count the panels on an old-style ball.",
    sources: [
      "FIFA: The Telstar story, history of the FIFA World Cup ball",
      "E. W. Weisstein, Soccer Ball, MathWorld (Wolfram Research)",
    ],
  },
  {
    slug: 'three-points-for-a-win',
    title: "Three points for a win: would the table change?",
    hook: "In 1981 English football started giving three points for a win, not two. Would the 1980-81 table have looked different?",
    theme: 'everyday',
    topics: ['number', 'statistics'],
    level: 'ks3',
    story: [
      "Until 1981, a win in the English Football League was worth two points and a draw one. The 1980-81 season was the last played that way. From 1981-82 a win was worth three points, to reward teams that attacked and went for victory instead of settling for a draw.",
      "In 1980-81 Aston Villa won the First Division. Here are the top six, each having played 42 games (won, drawn, lost, goal difference):<br>Aston Villa 26, 8, 8, +32<br>Ipswich Town 23, 10, 9, +34<br>Arsenal 19, 15, 8, +16<br>West Bromwich Albion 20, 12, 10, +18<br>Liverpool 17, 17, 8, +20<br>Southampton 20, 10, 12, +20",
    ],
    task: {
      prompt: "Work out each team's points under the old rule (2 for a win, 1 for a draw) and the new rule (3 for a win, 1 for a draw). Re-rank the six teams under the new rule. (Points = wins &times; points for a win + draws &times; 1; a loss scores nothing.)",
      parts: [
        "Which teams change places? If two teams are level on points, goal difference decides.",
      ],
      answer: "Old rule: Villa 60, Ipswich 56, Arsenal 53, West Brom 52, Liverpool 51, Southampton 50. New rule: Villa 78 + 8 = 86, Ipswich 69 + 10 = 79, Arsenal 57 + 15 = 72, West Brom 60 + 12 = 72, Liverpool 51 + 17 = 68, Southampton 60 + 10 = 70. New order: Villa 86, Ipswich 79, West Brom 72 (+18), Arsenal 72 (+16), Southampton 70, Liverpool 68. West Brom move above Arsenal on goal difference, and Southampton jump above Liverpool, who drew a lot of games.",
    },
    discuss: "Is three points for a win fairer than two? Who gains, and who loses, from the change?",
    notes: "The order of the top two does not change. Teams with many draws (Liverpool drew 17) lose out. A quick extension: under the new rule, how many draws are worth one win?",
    sources: [
      "The Football League: First Division final table, 1980-81 season",
      "The Football League: rule change to three points for a win, 1981-82 season",
    ],
  },
  {
    slug: 'expected-goals-xg',
    title: "Expected goals: how many should they have scored?",
    hook: "A team had seven shots and scored three goals. Were they lucky? Expected goals, or xG, tries to answer that.",
    theme: 'everyday',
    topics: ['probability', 'statistics'],
    level: 'ks3',
    story: [
      "Football analysts look at thousands of past shots: where they were taken from, whether it was a header, how many defenders were in the way. From that they estimate the chance that a shot like this one is scored. That chance, a number from 0 to 1, is the shot's <em>expected goals</em> value, or xG.",
      "A shot with xG 0.1 is scored about one time in ten. Add up the xG of every shot a team takes, and you get the number of goals they would score on average from chances like those.",
      "Some shots are always the same. The data company Opta gives every penalty an xG of 0.79, because about 79% of penalties have been scored in the past.",
    ],
    task: {
      prompt: "A team's seven shots in one match had these xG values: 0.79 (a penalty), 0.30, 0.12, 0.08, 0.05, 0.04 and 0.02. Work out the team's total xG.",
      parts: [
        "The team actually scored 3 goals. Did they score more or fewer than expected, and by how much?",
        "Which single shot was the best chance? Which was the worst?",
      ],
      answer: "Total xG = 0.79 + 0.30 + 0.12 + 0.08 + 0.05 + 0.04 + 0.02 = 1.40. They scored 3, which is 1.60 more than expected: good finishing, good luck, or both. The penalty (0.79) was the best chance and the 0.02 shot (perhaps from long range) the worst.",
    },
    discuss: "If a team keeps scoring more goals than its xG, is it lucky, or does it have very good finishers? How could you tell?",
    notes: "The seven shot values are invented for the task; the penalty value is Opta's. Other data companies use slightly different penalty values. xG is an average over many shots, so one match can easily be far from it.",
    sources: [
      "Opta (Stats Perform), The Analyst: What are expected goals (xG)?",
    ],
  },
  {
    slug: 'pitch-size-laws',
    title: "How big can a football pitch be?",
    hook: "The Laws of the Game do not fix the size of a pitch. The biggest allowed pitch is more than twice the smallest. Check it.",
    theme: 'everyday',
    topics: ['geometry', 'ratio'],
    level: 'ks3',
    story: [
      "Football's rules are called the Laws of the Game, written by the International Football Association Board (IFAB). Law 1 says the pitch must be a rectangle, but it gives a range of sizes, not one size.",
      "The touchline (the length) must be between 90 m and 120 m. The goal line (the width) must be between 45 m and 90 m. For international matches the limits are tighter: length 100 m to 110 m, width 64 m to 75 m.",
      "The goal, though, is always the same: 7.32 m between the posts and 2.44 m high. Those odd numbers are 8 yards and 8 feet, because the Laws were first written in imperial units.",
    ],
    task: {
      prompt: "Work out the area of the biggest and the smallest pitch Law 1 allows. How many times bigger is the biggest?",
      parts: [
        "Do the same for international pitches.",
        "Could a pitch be square? Would it be allowed for an international match?",
      ],
      answer: "Biggest: 120 &times; 90 = 10 800 m². Smallest: 90 &times; 45 = 4050 m². Ratio 10 800 &divide; 4050 &approx; 2.67, so the biggest is more than two and a half times the smallest. International: 110 &times; 75 = 8250 m² and 100 &times; 64 = 6400 m², ratio &approx; 1.29. A 90 m &times; 90 m square fits both ranges, and it could never be an international pitch (length at least 100 m, width at most 75 m). But Law 1 also says the touchline must be longer than the goal line, so no square pitch is allowed.",
    },
    figure: {
      kind: 'svg',
      viewBox: '0 0 560 260',
      title: 'The biggest and the smallest pitch Law 1 allows',
      desc: 'Two football pitches seen from above, drawn to the same scale. The biggest is 120 m long and 90 m wide. The smallest is 90 m long and 45 m wide. Each has a halfway line and a centre circle.',
      body: '<rect x="20" y="40" width="240" height="180" fill="none" stroke="currentColor" stroke-width="3"/><line x1="140" y1="40" x2="140" y2="220" stroke="currentColor" stroke-width="1.5"/><circle cx="140" cy="130" r="18" fill="none" stroke="currentColor" stroke-width="1.5"/><text x="140" y="30" text-anchor="middle" font-size="20">120 m</text><text x="268" y="136" text-anchor="start" font-size="20">90 m</text><text x="140" y="248" text-anchor="middle" font-size="20">biggest</text><rect x="340" y="130" width="180" height="90" fill="none" class="st-accent" stroke="currentColor" stroke-width="3"/><line x1="430" y1="130" x2="430" y2="220" stroke="currentColor" stroke-width="1.5"/><circle cx="430" cy="175" r="18" fill="none" stroke="currentColor" stroke-width="1.5"/><text x="430" y="120" text-anchor="middle" font-size="20">90 m</text><text x="332" y="181" text-anchor="end" font-size="20">45 m</text><text x="430" y="248" text-anchor="middle" font-size="20">smallest</text>',
      caption: 'Both drawn to the same scale.',
    },
    discuss: "Should every pitch be the same size, like the goal? Which kind of team might like a narrow pitch?",
    notes: "The square question is a trap: the ranges allow 90 m by 90 m, but Law 1 states that the touchline must be longer than the goal line. Let the class answer from the ranges before revealing it.",
    sources: [
      "International Football Association Board, Laws of the Game, Law 1: The Field of Play",
    ],
  },
  {
    slug: 'penalty-spot-angle',
    title: "From the penalty spot: how far to the post?",
    hook: "The penalty spot is 11 m from the goal. Is the corner of the goal further away than that, and how wide is the target?",
    theme: 'everyday',
    topics: ['geometry'],
    level: 'gcse',
    story: [
      "Law 1 of the Laws of the Game places the penalty mark 11 m from the midpoint between the goalposts, which is 12 yards. The goal is 7.32 m wide between the posts.",
      "A goalkeeper standing in the middle of the line has 3.66 m to cover to each post. A penalty taker aiming just inside a post is not shooting 11 m, but a little further.",
      "The penalty area is 16.5 m (18 yards) deep, and there is an arc of radius 9.15 m (10 yards) around the spot, so that other players stay that far away when the kick is taken.",
    ],
    task: {
      prompt: "The diagram shows the goal line, the midpoint of the goal and the penalty spot 11 m away. Use Pythagoras to find the distance from the penalty spot to the foot of a post (marked ?).",
      parts: [
        "Use trigonometry to find the angle between the lines from the spot to the two posts. Hint: the dashed line splits it into two right-angled triangles; in each, tan(half the angle) = opposite &divide; adjacent = 3.66 &divide; 11.",
      ],
      answer: "Half the goal is 7.32 &divide; 2 = 3.66 m. The spot, the midpoint and the post make a right-angled triangle with shorter sides 11 m and 3.66 m. Distance = &radic;(11² + 3.66²) = &radic;(121 + 13.3956) = &radic;134.3956 &approx; 11.59 m. The dashed line splits &theta; into two equal halves. For each half, tan = 3.66 &divide; 11, so each half is about 18.4&deg;. So &theta; &approx; 36.8&deg;: the whole goal fills an angle of about 36.8&deg; from the spot.",
    },
    figure: {
      kind: 'svg',
      viewBox: '0 0 560 340',
      title: 'The penalty spot and the two posts',
      body: '<line x1="40" y1="40" x2="520" y2="40" stroke="currentColor" stroke-width="2"/><text x="520" y="30" text-anchor="end" font-size="20">goal line</text><circle cx="199.5" cy="40" r="6" fill="currentColor"/><circle cx="360.5" cy="40" r="6" fill="currentColor"/><text x="187.5" y="64" text-anchor="end" font-size="20">post</text><text x="372.5" y="64" text-anchor="start" font-size="20">post</text><line x1="199.5" y1="18" x2="360.5" y2="18" stroke="currentColor" stroke-width="1"/><text x="280" y="12" text-anchor="middle" font-size="20">7.32 m</text><line x1="280" y1="40" x2="280" y2="282" stroke="currentColor" stroke-width="1.5" stroke-dasharray="6 5"/><text x="288" y="161" text-anchor="start" font-size="20">11 m</text><line x1="199.5" y1="40" x2="280" y2="282" class="st-accent" stroke="currentColor" stroke-width="3"/><line x1="360.5" y1="40" x2="280" y2="282" stroke="currentColor" stroke-width="3"/><text x="229.5" y="161" text-anchor="end" font-size="20">?</text><circle cx="280" cy="282" r="7" fill="currentColor"/><text x="280" y="310" text-anchor="middle" font-size="20">penalty spot</text><path d="M267,244 A40,40 0 0 1 293,244" fill="none" stroke="currentColor" stroke-width="1.5"/><text x="310" y="236" text-anchor="start" font-size="20">&#952;</text><rect x="274" y="40" width="6" height="6" fill="none" stroke="currentColor" stroke-width="1"/>',
      desc: 'Seen from above: the goal line runs across the top with two posts 7.32 m apart. A dashed line goes from the midpoint between the posts straight out, at a right angle, to the penalty spot 11 m away. Lines join the spot to each post; the one to the left post is marked with a question mark. The angle at the spot between the two lines is marked &#952;.',
      caption: 'Not to scale.',
    },
    discuss: "Is a penalty from 11 m too easy or too hard? What would change if the spot were 12 m away?",
    notes: "The Pythagoras part suits KS3 students who have met it; the angle needs trigonometry. A practical version: measure the angle on a scale drawing, 1 cm for 1 m.",
    sources: [
      "International Football Association Board, Laws of the Game, Law 1: The Field of Play",
    ],
  },
  {
    slug: 'ball-across-the-goal',
    title: "How many footballs fit across a goal?",
    hook: "If you lined up footballs along the goal line from post to post, how many would fit?",
    theme: 'everyday',
    topics: ['geometry', 'ratio'],
    level: 'ks3',
    story: [
      "Law 2 of the Laws of the Game says a full-size ball must be round, with a circumference between 68 cm and 70 cm, and must weigh between 410 g and 450 g at the start of the match.",
      "Law 1 says the goal is 7.32 m wide between the posts and 2.44 m high. A goalkeeper has a lot of space to guard, but how big is the goal compared with the ball?",
    ],
    task: {
      prompt: "Take the largest ball allowed, circumference 70 cm. Use C = &pi;d to find its diameter. How many of these balls fit in a row between the posts?",
      parts: [
        "Find the area of the goal mouth in square metres.",
        "Harder: how many times bigger is the goal's area than the area of the ball's circular cross-section?",
      ],
      answer: "d = 70 &divide; &pi; &approx; 22.3 cm. 732 &divide; 22.3 &approx; 32.9, so 32 whole balls fit. Goal area = 7.32 &times; 2.44 = 17.8608 &approx; 17.9 m². Ball cross-section: radius &approx; 0.111 m, area = &pi;r² &approx; 0.039 m². 17.86 &divide; 0.039 &approx; 458, so the goal is about 460 times the ball's cross-section.",
    },
    figure: {
      kind: 'svg',
      viewBox: '0 0 560 250',
      title: 'One ball on the goal line',
      desc: 'A football goal seen from the front, 7.32 m wide and 2.44 m high. One ball, 70 cm round, sits on the goal line beside the left post. It looks very small next to the goal.',
      body: '<line x1="20" y1="200" x2="540" y2="200" stroke="currentColor" stroke-width="2"/><polyline points="36,200 36,37 524,37 524,200" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="46" cy="192.5" r="7.5" class="st-accent-fill"/><text x="64" y="188" text-anchor="start" font-size="20">ball: 70 cm round</text><line x1="36" y1="222" x2="524" y2="222" stroke="currentColor" stroke-width="1"/><line x1="36" y1="214" x2="36" y2="230" stroke="currentColor" stroke-width="1"/><line x1="524" y1="214" x2="524" y2="230" stroke="currentColor" stroke-width="1"/><text x="280" y="246" text-anchor="middle" font-size="20">7.32 m</text><text x="514" y="125" text-anchor="end" font-size="20">2.44 m</text>',
      caption: 'Drawn to scale.',
    },
    discuss: "If the goal is so big compared with the ball, why are goals in football so rare?",
    notes: "With the smallest ball (68 cm), d &approx; 21.6 cm and 33 balls fit (732 &divide; 21.6 &approx; 33.8).",
    sources: [
      "International Football Association Board, Laws of the Game, Law 1: The Field of Play and Law 2: The Ball",
    ],
  },
];
