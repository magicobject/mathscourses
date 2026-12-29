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
      "Two centuries earlier the great Swiss mathematician Leonhard Euler (1707 to 1783) had found a rule linking the corners, edges and faces of solids like this one. Mathematicians call this shape a <em>truncated icosahedron</em>: take a 20-faced icosahedron and slice off each of its 12 corners. Each cut leaves a pentagon, and each triangle becomes a hexagon.",
    ],
    task: {
      prompt: "The ball has 12 pentagons and 20 hexagons. Every edge is shared by two panels, and every corner (vertex) is shared by three panels. Work out the number of faces F, edges E and vertices V.",
      parts: [
        "Check Euler's formula for solids: V &minus; E + F = 2.",
      ],
      answer: "F = 12 + 20 = 32. The panels have 12 &times; 5 + 20 &times; 6 = 60 + 120 = 180 sides in all. Each edge is counted twice, so E = 180 &divide; 2 = 90. Each vertex is counted three times, so V = 180 &divide; 3 = 60. Euler: 60 &minus; 90 + 32 = 2. It works.",
    },
    figure: {
      kind: 'svg',
      viewBox: '0 0 560 300',
      title: 'A ball made of pentagons and hexagons',
      desc: 'The front of a football: a dark pentagon in the middle, with five white hexagons round it and more dark pentagons towards the edge. Each edge is shared by two panels and three panels meet at each corner.',
      body: '<polygon points="294.3,105.9 242.5,122.8 242.5,177.2 294.3,194.1 326.3,150" class="st-accent-fill" fill="currentColor" stroke="currentColor" stroke-width="2"/><polygon points="190.7,248.6 219.3,248.6 205,204.5 167.5,177.2 158.7,204.5" class="st-accent-fill" fill="currentColor" stroke="currentColor" stroke-width="2"/><polygon points="346.1,265.4 355,238.1 308.6,238.1 271.1,265.4 294.3,282.2" class="st-accent-fill" fill="currentColor" stroke="currentColor" stroke-width="2"/><polygon points="294.3,17.8 271.1,34.6 308.6,61.9 355,61.9 346.1,34.6" class="st-accent-fill" fill="currentColor" stroke="currentColor" stroke-width="2"/><polygon points="410.2,122.8 387,105.9 372.7,150 387,194.1 410.2,177.2" class="st-accent-fill" fill="currentColor" stroke="currentColor" stroke-width="2"/><polygon points="158.7,95.5 167.5,122.8 205,95.5 219.3,51.4 190.7,51.4" class="st-accent-fill" fill="currentColor" stroke="currentColor" stroke-width="2"/><polygon points="308.6,238.1 294.3,194.1 242.5,177.2 205,204.5 219.3,248.6 271.1,265.4" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/><polygon points="167.5,177.2 205,204.5 242.5,177.2 242.5,122.8 205,95.5 167.5,122.8" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/><polygon points="372.7,150 326.3,150 294.3,194.1 308.6,238.1 355,238.1 387,194.1" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/><polygon points="355,61.9 308.6,61.9 294.3,105.9 326.3,150 372.7,150 387,105.9" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/><polygon points="219.3,51.4 205,95.5 242.5,122.8 294.3,105.9 308.6,61.9 271.1,34.6" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/><polygon points="294.3,282.2 271.1,265.4 219.3,248.6 190.7,248.6 213.9,265.4 265.7,282.2" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/><polygon points="149.8,122.8 149.8,177.2 158.7,204.5 167.5,177.2 167.5,122.8 158.7,95.5" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/><polygon points="410.2,177.2 387,194.1 355,238.1 346.1,265.4 369.3,248.6 401.3,204.5" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/><polygon points="369.3,51.4 346.1,34.6 355,61.9 387,105.9 410.2,122.8 401.3,95.5" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/><polygon points="190.7,51.4 219.3,51.4 271.1,34.6 294.3,17.8 265.7,17.8 213.9,34.6" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/><circle cx="280" cy="150" r="138" fill="none" stroke="currentColor" stroke-width="1.5"/>',
      caption: 'Only the front half can be seen.',
    },
    push: {
      prompt: 'Another ball is made of <em>p</em> pentagons and <em>h</em> hexagons, with three panels meeting at every corner. Use V &minus; E + F = 2 to find <em>p</em>. What can you say about <em>h</em>?',
      answer: 'F = <em>p</em> + <em>h</em>. There are 5<em>p</em> + 6<em>h</em> panel sides, so E = (5<em>p</em> + 6<em>h</em>) &divide; 2 and V = (5<em>p</em> + 6<em>h</em>) &divide; 3. Then V &minus; E + F = F &minus; (5<em>p</em> + 6<em>h</em>) &divide; 6 = <em>p</em> &divide; 6, because the <em>h</em> terms cancel. So <em>p</em> &divide; 6 = 2 and <em>p</em> = 12. Every ball of this kind has exactly 12 pentagons. This working does not fix <em>h</em> at all.',
    },
    portraits: [{
      src: 'leonhard-euler.jpg',
      width: 900,
      height: 1163,
      alt: 'An oil portrait of Leonhard Euler in a blue striped robe and a soft white cloth cap, turned to one side.',
      caption: 'Leonhard Euler',
      credit: 'Jakob Emanuel Handmann, 1753, Kunstmuseum Basel, via Wikimedia Commons (File:Leonhard Euler - Jakob Emanuel Handmann (Kunstmuseum Basel).jpg), public domain',
      licence: 'public domain',
    }],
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
      "The man who argued for it was Jimmy Hill, a former player who became chairman of Coventry City and a familiar face on television. But would the change have altered anything the season before? In 1980-81 Aston Villa won the First Division under the old rule. The table shows the top six.",
    ],
    task: {
      prompt: "Work out each team's points under the old rule (2 for a win, 1 for a draw) and the new rule (3 for a win, 1 for a draw). Re-rank the six teams under the new rule. (Points = wins &times; points for a win + draws &times; 1; a loss scores nothing.)",
      parts: [
        "Which teams change places? If two teams are level on points, goal difference decides.",
      ],
      answer: "Old rule: Villa 60, Ipswich 56, Arsenal 53, West Brom 52, Liverpool 51, Southampton 50. New rule: Villa 78 + 8 = 86, Ipswich 69 + 10 = 79, Arsenal 57 + 15 = 72, West Brom 60 + 12 = 72, Liverpool 51 + 17 = 68, Southampton 60 + 10 = 70. New order: Villa 86, Ipswich 79, West Brom 72 (+18), Arsenal 72 (+16), Southampton 70, Liverpool 68. West Brom move above Arsenal on goal difference, and Southampton jump above Liverpool, who drew a lot of games.",
    },
    figure: {
      kind: 'svg',
      viewBox: '0 0 560 290',
      title: 'The top six of the First Division, 1980-81',
      desc: 'A table of won, drawn, lost and goal difference after 42 games. Aston Villa 26, 8, 8, +32. Ipswich Town 23, 10, 9, +34. Arsenal 19, 15, 8, +16. West Bromwich Albion 20, 12, 10, +18. Liverpool 17, 17, 8, +20. Southampton 20, 10, 12, +20.',
      body: '<text x="16" y="30" text-anchor="start" font-size="22" font-weight="700">Team</text><text x="260" y="30" text-anchor="middle" font-size="22" font-weight="700">W</text><text x="330" y="30" text-anchor="middle" font-size="22" font-weight="700">D</text><text x="400" y="30" text-anchor="middle" font-size="22" font-weight="700">L</text><text x="500" y="30" text-anchor="middle" font-size="22" font-weight="700">GD</text><line x1="10" y1="42" x2="550" y2="42" stroke="currentColor" stroke-width="2"/><text x="16" y="74" text-anchor="start" font-size="22">Aston Villa</text><text x="260" y="74" text-anchor="middle" font-size="22">26</text><text x="330" y="74" text-anchor="middle" font-size="22">8</text><text x="400" y="74" text-anchor="middle" font-size="22">8</text><text x="500" y="74" text-anchor="middle" font-size="22">+32</text><line x1="10" y1="86" x2="550" y2="86" stroke="currentColor" stroke-width="1" stroke-opacity="0.35"/><text x="16" y="112" text-anchor="start" font-size="22">Ipswich</text><text x="260" y="112" text-anchor="middle" font-size="22">23</text><text x="330" y="112" text-anchor="middle" font-size="22">10</text><text x="400" y="112" text-anchor="middle" font-size="22">9</text><text x="500" y="112" text-anchor="middle" font-size="22">+34</text><line x1="10" y1="124" x2="550" y2="124" stroke="currentColor" stroke-width="1" stroke-opacity="0.35"/><text x="16" y="150" text-anchor="start" font-size="22">Arsenal</text><text x="260" y="150" text-anchor="middle" font-size="22">19</text><text x="330" y="150" text-anchor="middle" font-size="22">15</text><text x="400" y="150" text-anchor="middle" font-size="22">8</text><text x="500" y="150" text-anchor="middle" font-size="22">+16</text><line x1="10" y1="162" x2="550" y2="162" stroke="currentColor" stroke-width="1" stroke-opacity="0.35"/><text x="16" y="188" text-anchor="start" font-size="22">West Brom</text><text x="260" y="188" text-anchor="middle" font-size="22">20</text><text x="330" y="188" text-anchor="middle" font-size="22">12</text><text x="400" y="188" text-anchor="middle" font-size="22">10</text><text x="500" y="188" text-anchor="middle" font-size="22">+18</text><line x1="10" y1="200" x2="550" y2="200" stroke="currentColor" stroke-width="1" stroke-opacity="0.35"/><text x="16" y="226" text-anchor="start" font-size="22">Liverpool</text><text x="260" y="226" text-anchor="middle" font-size="22">17</text><text x="330" y="226" text-anchor="middle" font-size="22">17</text><text x="400" y="226" text-anchor="middle" font-size="22">8</text><text x="500" y="226" text-anchor="middle" font-size="22">+20</text><line x1="10" y1="238" x2="550" y2="238" stroke="currentColor" stroke-width="1" stroke-opacity="0.35"/><text x="16" y="264" text-anchor="start" font-size="22">Southampton</text><text x="260" y="264" text-anchor="middle" font-size="22">20</text><text x="330" y="264" text-anchor="middle" font-size="22">10</text><text x="400" y="264" text-anchor="middle" font-size="22">12</text><text x="500" y="264" text-anchor="middle" font-size="22">+20</text><line x1="10" y1="276" x2="550" y2="276" stroke="currentColor" stroke-width="1" stroke-opacity="0.35"/>',
      caption: 'W won, D drawn, L lost, GD goal difference. Each team played 42 games.',
    },
    push: {
      prompt: 'Change the rule again: a win is worth <em>w</em> points (a whole number, 1 or more) and a draw 1. Is there a value of <em>w</em> that would have made Ipswich champions instead of Villa?',
      answer: 'No. Villa have 26<em>w</em> + 8 points and Ipswich 23<em>w</em> + 10. Villa minus Ipswich is 3<em>w</em> &minus; 2, which is at least 1 when <em>w</em> is 1 or more. So Villa finish ahead whatever a win is worth.',
    },
    discuss: "Is three points for a win fairer than two? Who gains, and who loses, from the change?",
    notes: "The order of the top two does not change. Teams with many draws (Liverpool drew 17) lose out. A quick extension: under the new rule, how many draws are worth one win?",
    sources: [
      'Wikipedia: Jimmy Hill (chairman of Coventry City; three points for a win, adopted in 1981)',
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
    figure: {
      kind: 'svg',
      viewBox: '0 0 560 330',
      title: 'Seven shots and their xG values',
      desc: 'A plan of the attacking end of a pitch with the goal at the top. Seven dots mark the shots, larger for a bigger xG: 0.79 (the penalty, on the penalty spot), 0.30, 0.12, 0.08, 0.05, 0.04 and 0.02.',
      body: '<rect x="20" y="30" width="520" height="290" fill="none" stroke="currentColor" stroke-width="2"/><rect x="120" y="30" width="320" height="160" fill="none" stroke="currentColor" stroke-width="2"/><rect x="210" y="30" width="140" height="55" fill="none" stroke="currentColor" stroke-width="2"/><rect x="240" y="14" width="80" height="16" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="280" cy="190" r="3" fill="currentColor"/><circle cx="280" cy="190" r="20.2" class="st-accent-fill" fill="currentColor"/><text x="253.8" y="182" text-anchor="end" font-size="22">0.79 penalty</text><circle cx="330" cy="105" r="14.8" class="st-accent-fill" fill="currentColor"/><text x="350.8" y="113" text-anchor="start" font-size="22">0.30</text><circle cx="215" cy="120" r="11.5" class="st-accent-fill" fill="currentColor"/><text x="197.5" y="128" text-anchor="end" font-size="22">0.12</text><circle cx="160" cy="215" r="10.5" class="st-accent-fill" fill="currentColor"/><text x="143.5" y="223" text-anchor="end" font-size="22">0.08</text><circle cx="405" cy="205" r="9.6" class="st-accent-fill" fill="currentColor"/><text x="420.6" y="213" text-anchor="start" font-size="22">0.05</text><circle cx="385" cy="265" r="9.2" class="st-accent-fill" fill="currentColor"/><text x="400.2" y="273" text-anchor="start" font-size="22">0.04</text><circle cx="150" cy="285" r="8.3" class="st-accent-fill" fill="currentColor"/><text x="135.7" y="293" text-anchor="end" font-size="22">0.02</text>',
      caption: 'Bigger dot, better chance. Apart from the penalty, the shot positions are invented.',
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
      body: '<rect x="20" y="40" width="240" height="180" fill="none" stroke="currentColor" stroke-width="3"/><line x1="140" y1="40" x2="140" y2="220" stroke="currentColor" stroke-width="1.5"/><circle cx="140" cy="130" r="18" fill="none" stroke="currentColor" stroke-width="1.5"/><text x="140" y="30" text-anchor="middle" font-size="22">120 m</text><text x="268" y="136" text-anchor="start" font-size="22">90 m</text><text x="140" y="248" text-anchor="middle" font-size="22">biggest</text><rect x="340" y="130" width="180" height="90" fill="none" class="st-accent" stroke="currentColor" stroke-width="3"/><line x1="430" y1="130" x2="430" y2="220" stroke="currentColor" stroke-width="1.5"/><circle cx="430" cy="175" r="18" fill="none" stroke="currentColor" stroke-width="1.5"/><text x="430" y="120" text-anchor="middle" font-size="22">90 m</text><text x="332" y="181" text-anchor="end" font-size="22">45 m</text><text x="430" y="248" text-anchor="middle" font-size="22">smallest</text>',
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
      viewBox: '0 0 560 370',
      title: 'The penalty spot and the two posts',
      desc: 'Seen from above: the goal line runs across with two posts 7.32 m apart. A dashed line goes from the midpoint between the posts straight out, at a right angle, to the penalty spot 11 m away. Lines join the spot to each post; the one to the left post is marked with a question mark. The angle at the spot between the two lines is marked &#952;.',
      body: '<line x1="30" y1="70" x2="530" y2="70" stroke="currentColor" stroke-width="2"/><text x="530" y="58" text-anchor="end" font-size="22">goal line</text><circle cx="199.5" cy="70" r="7" fill="currentColor"/><circle cx="360.5" cy="70" r="7" fill="currentColor"/><text x="187.5" y="98" text-anchor="end" font-size="22">post</text><text x="372.5" y="98" text-anchor="start" font-size="22">post</text><line x1="199.5" y1="36" x2="360.5" y2="36" stroke="currentColor" stroke-width="1.5"/><line x1="199.5" y1="28" x2="199.5" y2="44" stroke="currentColor" stroke-width="1.5"/><line x1="360.5" y1="28" x2="360.5" y2="44" stroke="currentColor" stroke-width="1.5"/><text x="280" y="24" text-anchor="middle" font-size="22">7.32 m</text><line x1="280" y1="70" x2="280" y2="312" stroke="currentColor" stroke-width="1.5" stroke-dasharray="6 5"/><text x="272" y="140" text-anchor="end" font-size="22">11 m</text><line x1="199.5" y1="70" x2="280" y2="312" stroke="currentColor" stroke-width="3" class="st-accent"/><line x1="360.5" y1="70" x2="280" y2="312" stroke="currentColor" stroke-width="3"/><text x="222" y="210" text-anchor="end" font-size="22">?</text><circle cx="280" cy="312" r="8" fill="currentColor"/><text x="280" y="348" text-anchor="middle" font-size="22">penalty spot</text><path d="M267,274 A40,40 0 0 1 293,274" fill="none" stroke="currentColor" stroke-width="2"/><text x="306" y="266" text-anchor="start" font-size="22">&#952;</text><rect x="274" y="70" width="6" height="6" fill="none" stroke="currentColor" stroke-width="1"/>',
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
      body: '<line x1="20" y1="200" x2="540" y2="200" stroke="currentColor" stroke-width="2"/><polyline points="36,200 36,37 524,37 524,200" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="46" cy="192.5" r="7.5" class="st-accent-fill"/><text x="64" y="188" text-anchor="start" font-size="22">ball: 70 cm round</text><line x1="36" y1="222" x2="524" y2="222" stroke="currentColor" stroke-width="1"/><line x1="36" y1="214" x2="36" y2="230" stroke="currentColor" stroke-width="1"/><line x1="524" y1="214" x2="524" y2="230" stroke="currentColor" stroke-width="1"/><text x="280" y="246" text-anchor="middle" font-size="22">7.32 m</text><text x="514" y="125" text-anchor="end" font-size="22">2.44 m</text>',
      caption: 'Drawn to scale.',
    },
    discuss: "If the goal is so big compared with the ball, why are goals in football so rare?",
    notes: "With the smallest ball (68 cm), d &approx; 21.6 cm and 33 balls fit (732 &divide; 21.6 &approx; 33.8).",
    sources: [
      "International Football Association Board, Laws of the Game, Law 1: The Field of Play and Law 2: The Ball",
    ],
  },
];
