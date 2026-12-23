// The one source of the University Maths section (/university/): every subject of a maths degree, when it is usually
// met, what it needs and what it is about. The map, its diagram, the year lists and the "needs" and "leads to" lines on
// every subject page are generated from this list (scripts/university-map.mjs). Plan: docs/university-maths-plan.md,
// sections 4 and 5. The years and labels were checked against published module lists in docs/university-maths-syllabus.md.
//
// "Leads to" is never written: it is the reverse of `needs`. The build fails on an unknown subject, a cycle, or a
// subject that needs one usually met later. A subject has a page of its own when src/pages/university/<id>.html exists;
// until then its name links to its paragraph on the map. Ids are permanent once released (addresses, saved progress).
//
// id:       lower-case, hyphenated; the name of every file that belongs to the subject
// years:    [first, last]: the years it is usually met in. Universities differ, so this is a range, never a promise
// band:     optional: the band of the map it is shown in, when that is not the one its years give
// status:   an id in STATUSES
// strand:   an id in STRANDS (the area of maths)
// needs:    the subjects it stands on, by id
// question: the question the subject answers, in one sentence (plain text: it is also shown in search results)
// about:    the paragraph on the map (HTML entities allowed)
// Never name a university, a grade, a salary or a statistic here (plan, section 8).

export const STRANDS = {
  'uni-foundations': { name: 'Foundations and logic', short: 'Foundations' },
  'uni-analysis': { name: 'Analysis', short: 'Analysis' },
  'uni-algebra': { name: 'Algebra and number', short: 'Algebra' },
  'uni-geometry': { name: 'Geometry and topology', short: 'Geometry' },
  'uni-applied': { name: 'Applied mathematics', short: 'Applied' },
  'uni-probability': { name: 'Probability and statistics', short: 'Probability' },
  'uni-computation': { name: 'Computation and discrete maths', short: 'Computation' },
};

export const STATUSES = {
  core: 'usually compulsory',
  'often-core': 'often compulsory',
  option: 'usually optional',
};

/** The bands of the map, in order. A subject belongs to the first band whose `holds` accepts its years. */
export const BANDS = {
  1: { name: 'Year 1', holds: ([first]) => first === 1 },
  2: { name: 'Year 2', holds: ([first, last]) => first === 2 && last === 2 },
  3: { name: 'Year 2 or 3', holds: ([first, last]) => first === 2 && last > 2 },
  4: { name: 'Years 3 and 4', holds: ([first]) => first >= 3 },
};

export const SUBJECTS = [
  // ---------- usually started in year 1 ----------
  {
    id: 'foundations', title: 'Foundations and proof', years: [1, 1], status: 'core', strand: 'uni-foundations', needs: [],
    question: 'How do you say something exactly, and be sure that it is true?',
    about: 'The language everything else is written in: statements, sets, functions, and the standard ways to prove something. It is short, it comes first, and every later subject uses it. It may be a course of its own or the opening weeks of another.',
  },
  {
    id: 'analysis', title: 'Analysis', years: [1, 2], status: 'core', strand: 'uni-analysis', needs: ['foundations'],
    question: 'What does it mean to get closer and closer to something, and why does calculus work?',
    about: 'Add up infinitely many numbers and the answer can be finite. Add up others that shrink to nothing and the total still grows for ever. Analysis explains why. It gives an exact meaning to a limit, then uses it to prove facts about sequences, infinite sums and continuous functions that school takes on trust. It is met in year 1 at many universities and year 2 at some.',
  },
  {
    id: 'linear-algebra', title: 'Linear algebra', years: [1, 1], status: 'core', strand: 'uni-algebra', needs: ['foundations'],
    question: 'What do equations, arrows and matrices have in common?',
    about: 'It starts from simultaneous equations and matrices, and finds the idea behind them: spaces where you can add and scale, and the maps that respect adding and scaling. The same idea turns up in computer graphics, physics, statistics and search engines, which makes this one of the most widely used subjects in the degree. The first course may be called vectors and matrices.',
  },
  {
    id: 'calculus', title: 'Calculus and differential equations', years: [1, 1], status: 'core', strand: 'uni-applied', needs: [],
    question: 'How do you describe and predict anything that changes?',
    about: 'The working side of calculus, carried on from school. It covers methods for differential equations, and calculus with several variables at once: slopes in every direction, integrals over areas and volumes, and vector calculus. Some of this is met in year 1 and some in year 2. It is the toolkit for applied maths, and often includes a first look at mathematical modelling.',
  },
  {
    id: 'groups', title: 'Groups', years: [1, 3], status: 'often-core', strand: 'uni-algebra', needs: ['foundations'],
    question: 'What is symmetry, and how do you calculate with it?',
    about: 'The symmetries of a square, the shuffles of a pack of cards and the integers under addition all obey the same four rules. Anything that does is called a group, and one proof covers them all at once. It is often the first subject built entirely from a short list of rules. It is met in year 1 at some universities and later at others.',
  },
  {
    id: 'probability-statistics', title: 'Probability and statistics', years: [1, 2], status: 'core', strand: 'uni-probability', needs: ['calculus', 'foundations'],
    question: 'How do you reason about chance, and what can data tell you?',
    about: 'Probability starts from a few rules and builds up random variables, their averages and spreads, and the reasons why long-run averages settle down. Statistics runs the other way, from data back to the process that made it. School methods return, this time with the reasons behind them.',
  },
  {
    id: 'mechanics', title: 'Mechanics', years: [1, 3], status: 'option', strand: 'uni-applied', needs: ['calculus'],
    question: 'How do forces decide the way things move?',
    about: 'Newton&rsquo;s laws written as differential equations, with vectors throughout: orbits, rotation, vibrations, and sometimes a first look at relativity. From one law of gravity you can work out the shape of a planet&rsquo;s path. It is often optional, and some degrees leave it out.',
  },
  {
    id: 'programming', title: 'Programming and computation', years: [1, 2], status: 'often-core', strand: 'uni-computation', needs: [],
    question: 'How do you get a computer to do mathematics, and when should you trust it?',
    about: 'Writing short programs to calculate, draw, experiment and test a guess. The skill is used later in statistics, numerical work and projects, and it is a good way to find out what might be true before trying to prove it. It starts in year 1 at some universities and year 2 at others.',
  },

  // ---------- usually year 2 ----------
  {
    id: 'further-analysis', title: 'Further analysis', years: [2, 2], status: 'often-core', strand: 'uni-analysis', needs: ['analysis'],
    question: 'When may you swap a limit with an integral or an infinite sum?',
    about: 'The second half of the story that analysis begins. It defines the integral exactly, proves the link between differentiation and integration, and studies sequences of functions. The central idea, uniform convergence, is a condition that makes it safe to integrate an infinite sum of functions one term at a time.',
  },
  {
    id: 'further-linear-algebra', title: 'Further linear algebra', years: [2, 2], status: 'often-core', strand: 'uni-algebra', needs: ['linear-algebra'],
    question: 'What is the best way to look at a linear map?',
    about: 'The same map can be written as many different matrices, and a good choice of axes makes it far clearer. The course proves which maps can be made diagonal, what to do with the ones that cannot, and how lengths and angles work in spaces of any dimension.',
  },
  {
    id: 'rings-fields', title: 'Rings and fields', years: [2, 3], band: 2, status: 'option', strand: 'uni-algebra', needs: ['groups'],
    question: 'Why do integers and polynomials behave so alike?',
    about: 'Rings are systems where you can add, subtract and multiply; fields are those where you can also divide by anything except zero. Integers and polynomials both form rings, which is why both have factors, remainders and an idea of prime. The subject opens the way to number theory, Galois theory and codes.',
  },
  {
    id: 'metric-spaces-topology', title: 'Metric spaces and topology', years: [2, 3], band: 2, status: 'often-core', strand: 'uni-geometry', needs: ['analysis'],
    question: 'How much of geometry is left when you forget distances and angles?',
    about: 'It takes ideas such as closeness and continuity away from the number line and applies them to any collection of points, even a collection of functions. Topology then drops distance altogether and studies what survives stretching and bending without tearing. It is needed for much of later analysis and geometry.',
  },
  {
    id: 'mathematical-methods', title: 'Differential equations and mathematical methods', years: [2, 2], status: 'often-core', strand: 'uni-applied', needs: ['calculus', 'linear-algebra'],
    question: 'How do you solve the equations that describe heat, waves and vibration?',
    about: 'A larger toolkit for applied maths. It includes systems of differential equations, a first meeting with partial differential equations, and Fourier series, which build a repeating shape, even one with corners, out of smooth sine waves.',
  },
  {
    id: 'statistical-inference', title: 'Statistical inference', years: [2, 2], status: 'option', strand: 'uni-probability', needs: ['probability-statistics'],
    question: 'How sure can you be of a conclusion drawn from data?',
    about: 'The theory behind estimates, confidence intervals and tests. Instead of being handed a method, you ask what makes one method better than another, and prove it. It leads to every kind of statistical modelling.',
  },
  {
    id: 'optimisation', title: 'Optimisation and operational research', years: [2, 3], band: 2, status: 'option', strand: 'uni-computation', needs: ['linear-algebra', 'calculus'],
    question: 'What is the best choice when there are rules you must keep to?',
    about: 'Finding the largest or smallest value of something under constraints: the cheapest route, the best timetable, the strongest shape. Operational research applies this to planning, transport and queues. The same ideas are used to train machine learning systems.',
  },
  {
    id: 'mathematical-modelling', title: 'Mathematical modelling', years: [2, 2], status: 'often-core', strand: 'uni-applied', needs: ['calculus'],
    question: 'How do you turn a messy real question into mathematics?',
    about: 'You decide what matters, write equations, solve them, compare the result with the real world, and improve. It is often done in groups, with a report or a talk at the end. Modelling is a large part of degrees with an applied or career focus.',
  },

  // ---------- year 2 at some universities, year 3 at others ----------
  {
    id: 'complex-analysis', title: 'Complex analysis', years: [2, 3], status: 'often-core', strand: 'uni-analysis', needs: ['analysis', 'calculus'],
    question: 'What happens to calculus when the variable is a complex number?',
    about: 'Something surprising: if a complex function can be differentiated once throughout a region, it can be differentiated as many times as you like. The results that follow are short and powerful, and give the values of real integrals that ordinary methods cannot reach. It is used in number theory, fluid flow and engineering.',
  },
  {
    id: 'numerical-analysis', title: 'Numerical analysis', years: [2, 3], status: 'option', strand: 'uni-computation', needs: ['analysis', 'linear-algebra', 'programming'],
    question: 'How good is an approximate answer, and how fast can you get it?',
    about: 'Many equations from the real world have no exact solution that can be written down. This subject designs methods that get close, and proves how large the error can be. Weather forecasts and engineering simulations depend on it.',
  },
  {
    id: 'number-theory', title: 'Number theory', years: [2, 3], status: 'option', strand: 'uni-algebra', needs: ['foundations', 'groups'],
    question: 'What patterns are hidden in the whole numbers?',
    about: 'Primes, remainders, and equations whose solutions must be whole numbers. Some of its questions can be explained to a child and took centuries to answer; others are still open. It is also behind much of the encryption used online.',
  },
  {
    id: 'stochastic-processes', title: 'Stochastic processes', years: [2, 3], status: 'option', strand: 'uni-probability', needs: ['probability-statistics', 'linear-algebra'],
    question: 'How do you study something random that changes over time?',
    about: 'Queues, random walks, populations and games of chance, where the next step depends on luck. The first examples are usually Markov chains, whose future depends only on where they are now and not on how they got there.',
  },
  {
    id: 'statistical-modelling', title: 'Statistical modelling', years: [2, 3], status: 'option', strand: 'uni-probability', needs: ['probability-statistics', 'linear-algebra'],
    question: 'Which things are connected, and by how much?',
    about: 'Building, fitting and checking models that explain one quantity using others, beginning with straight lines and going far beyond them. There is usually work with real data on a computer, and asking whether a model is any good matters as much as fitting it.',
  },
  {
    id: 'combinatorics', title: 'Graph theory and combinatorics', years: [2, 3], status: 'option', strand: 'uni-computation', needs: ['foundations'],
    question: 'How many ways are there, and must a pattern always appear?',
    about: 'Clever counting, and networks of dots joined by lines, which mathematicians call graphs. Among any six people there are always three who all know each other or three who are all strangers: this subject proves it, and asks what happens with more. It has close links to computer science.',
  },
  {
    id: 'fluid-dynamics', title: 'Fluid dynamics', years: [2, 3], status: 'option', strand: 'uni-applied', needs: ['calculus'],
    question: 'How do air and water flow?',
    about: 'Vector calculus applied to flowing liquids and gases: rivers, wings, waves and blood. The main equations have been known since the nineteenth century, and basic questions about their solutions are still unanswered.',
  },
  {
    id: 'quantum-mechanics', title: 'Quantum mechanics', years: [2, 3], status: 'option', strand: 'uni-applied', needs: ['linear-algebra', 'calculus'],
    question: 'What are the rules for very small things?',
    about: 'The physics of atoms and particles, treated as mathematics. The state of a particle is a vector in a very large space and each quantity you can measure is a linear map, so linear algebra does much of the work.',
  },
  {
    id: 'electromagnetism-relativity', title: 'Electromagnetism and relativity', years: [2, 3], status: 'option', strand: 'uni-applied', needs: ['calculus', 'mechanics'],
    question: 'What is light, and why can nothing overtake it?',
    about: 'Four equations of vector calculus describe electricity, magnetism and light. Taking them seriously leads to special relativity, where time and length depend on who is measuring. They may be taught as one course or two.',
  },
  {
    id: 'mathematical-biology', title: 'Mathematical biology', years: [2, 3], status: 'option', strand: 'uni-applied', needs: ['calculus'],
    question: 'Can equations describe living things?',
    about: 'Models of populations, the spread of disease, nerve signals and the patterns on animal coats. The mathematics is mostly differential equations, and the skill is to find a model that is small enough to understand and still says something true.',
  },
  {
    id: 'financial-mathematics', title: 'Financial mathematics', years: [2, 3], status: 'option', strand: 'uni-probability', needs: ['probability-statistics', 'calculus'],
    question: 'What is a fair price for something whose value is uncertain?',
    about: 'Interest, risk and the pricing of contracts that depend on future prices. It uses probability and differential equations, and later courses use random processes that move continuously.',
  },

  // ---------- mostly options, in year 3 or 4 ----------
  {
    id: 'galois-theory', title: 'Galois theory', years: [3, 4], status: 'option', strand: 'uni-algebra', needs: ['rings-fields', 'groups', 'linear-algebra'],
    question: 'Why is there no formula for solving every equation of degree five?',
    about: 'There are formulae for the roots of quadratics, cubics and quartics, but none that uses only arithmetic and roots for every quintic. The reason is found by attaching a group of symmetries to each equation. It also settles ancient questions about ruler and compass constructions.',
  },
  {
    id: 'representation-theory', title: 'Representation theory', years: [3, 4], status: 'option', strand: 'uni-algebra', needs: ['groups', 'further-linear-algebra'],
    question: 'What can matrices tell you about a group?',
    about: 'An abstract group is hard to see, so you study the ways it can act as matrices. Questions about symmetry become questions in linear algebra, which can be calculated. It is used in number theory, chemistry and particle physics.',
  },
  {
    id: 'measure-theory', title: 'Measure theory', years: [3, 4], status: 'option', strand: 'uni-analysis', needs: ['further-analysis'],
    question: 'What is the size of a set, however strange the set is?',
    about: 'It gives an exact meaning to length, area and volume for very complicated sets, and builds a more flexible kind of integral from it. The same theory is the foundation of modern probability, where the size of a set is a probability.',
  },
  {
    id: 'functional-analysis', title: 'Functional analysis', years: [3, 4], status: 'option', strand: 'uni-analysis', needs: ['metric-spaces-topology', 'further-linear-algebra'],
    question: 'What if every point in your space is a whole function?',
    about: 'Linear algebra in infinitely many dimensions, held together by analysis. A function is treated as one point in a space, and differentiation or integration as a map. It supports the theory of differential equations and quantum mechanics.',
  },
  {
    id: 'differential-geometry', title: 'Differential geometry', years: [3, 4], status: 'option', strand: 'uni-geometry', needs: ['calculus', 'linear-algebra', 'metric-spaces-topology'],
    question: 'How do you measure bending from the inside?',
    about: 'Calculus on curves and curved surfaces. One famous result says that someone living on a surface could work out how curved it is without ever leaving it. The same ideas in more dimensions are the language of general relativity.',
  },
  {
    id: 'partial-differential-equations', title: 'Partial differential equations', years: [3, 4], status: 'option', strand: 'uni-analysis', needs: ['mathematical-methods', 'further-analysis'],
    question: 'When does an equation about change have a solution, and only one?',
    about: 'Earlier courses find solutions; this one asks whether they exist, whether there is only one, and how it behaves. Heat, waves and electric fields are the guiding examples, and each behaves in its own way.',
  },
  {
    id: 'dynamical-systems', title: 'Dynamical systems', years: [3, 4], status: 'option', strand: 'uni-applied', needs: ['mathematical-methods'],
    question: 'What happens in the long run?',
    about: 'Many differential equations cannot be solved, but you can still find out whether things settle down, repeat, or never do either. This is where chaos is studied: exact rules with no luck in them, whose results still cannot be predicted far ahead in practice.',
  },
  {
    id: 'logic-set-theory', title: 'Logic and set theory', years: [3, 4], status: 'option', strand: 'uni-foundations', needs: ['foundations'],
    question: 'Are there true statements that a given set of rules can never prove?',
    about: 'Mathematics turned on itself. Proofs become objects to study, and you learn what a system of rules can and cannot prove. It also compares sizes of infinity, and shows that some infinite sets are larger than others.',
  },
  {
    id: 'coding-cryptography', title: 'Coding and cryptography', years: [3, 4], status: 'option', strand: 'uni-computation', needs: ['rings-fields', 'linear-algebra'],
    question: 'How do you send a message so that it arrives correctly, and stays private?',
    about: 'Two different jobs. Coding theory adds extra symbols so that errors can be spotted or corrected; cryptography keeps the message secret. Neither is the same as writing programs. Both use algebra and number theory that was first studied for its own sake.',
  },
  {
    id: 'machine-learning', title: 'Mathematics of machine learning', years: [3, 4], status: 'option', strand: 'uni-probability', needs: ['statistical-inference', 'optimisation', 'linear-algebra'],
    question: 'Why does learning from examples work, and when does it fail?',
    about: 'The probability, linear algebra and optimisation behind systems that learn from data. The aim is to understand the methods and to prove what they can promise, as well as to use them.',
  },
  {
    id: 'algebraic-topology', title: 'Algebraic topology', years: [3, 4], status: 'option', strand: 'uni-geometry', needs: ['metric-spaces-topology', 'groups'],
    question: 'How do you prove that a ring doughnut can never be bent into a ball?',
    about: 'It attaches a group to each shape, in such a way that two shapes that can be bent into each other get matching groups. If the groups differ, the shapes really are different. It is a famous example of one part of maths solving problems in another.',
  },
  {
    id: 'algebraic-geometry', title: 'Algebraic geometry', years: [3, 4], status: 'option', strand: 'uni-geometry', needs: ['rings-fields'],
    question: 'What shapes do polynomial equations make?',
    about: 'A circle is the set of solutions of one polynomial equation. This subject studies the solutions of any set of polynomial equations, and turns questions about shapes into questions about rings, and back again.',
  },
  {
    id: 'advanced-number-theory', title: 'Algebraic and analytic number theory', years: [3, 4], status: 'option', strand: 'uni-algebra', needs: ['number-theory', 'rings-fields', 'complex-analysis'],
    question: 'What can algebra and calculus tell you about primes?',
    about: 'Algebraic number theory studies larger number systems, where a number may split into primes in more than one way. Analytic number theory uses complex analysis to study how the primes are spread out. They are usually separate courses.',
  },
  {
    id: 'general-relativity', title: 'General relativity', years: [3, 4], status: 'option', strand: 'uni-applied', needs: ['electromagnetism-relativity', 'calculus'],
    question: 'What is gravity?',
    about: 'Einstein&rsquo;s answer is that matter curves space and time, and that falling things follow the straightest paths there are. The course develops the geometry it needs and uses it to study the bending of light, black holes and the universe as a whole.',
  },
  {
    id: 'advanced-probability', title: 'Advanced probability', years: [3, 4], status: 'option', strand: 'uni-probability', needs: ['measure-theory', 'stochastic-processes'],
    question: 'What does chance look like when time runs smoothly?',
    about: 'Probability rebuilt on measure theory. It includes martingales, which are models of fair games, and Brownian motion, a random path with no breaks that has no slope anywhere. It is needed for research in probability and for the deeper parts of finance.',
  },
  {
    id: 'advanced-analysis', title: 'Advanced analysis', years: [4, 4], status: 'option', strand: 'uni-analysis', needs: ['functional-analysis', 'measure-theory', 'partial-differential-equations'],
    question: 'How do you study solutions that nobody can write down?',
    about: 'Specialist courses that lead towards research, often on partial differential equations. A solution is found as a point in a space of functions, and much of the effort goes into proving how smooth it is.',
  },
  {
    id: 'project', title: 'A project or dissertation', years: [3, 4], status: 'often-core', strand: 'uni-foundations', needs: [],
    needsNote: 'whatever the topic you choose stands on',
    question: 'Can you learn a piece of mathematics on your own and explain it to others?',
    about: 'A long piece of work on one topic, with a supervisor to advise you. It is usually about understanding known mathematics well and explaining it clearly, not about discovering something new. It is a chance to follow the question that interests you most.',
  },
];
