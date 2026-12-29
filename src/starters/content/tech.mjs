// Lesson starters on codes and computers (docs/starters.md).

/** @type {import('../load.mjs').Starter[]} */
export const STARTERS = [
  {
    slug: 'caesar-shift-of-three',
    title: 'Julius Caesar’s secret shift',
    hook: 'Could you read a secret message if every letter had been moved three places along the alphabet?',
    theme: 'tech',
    topics: ['number', 'logic'],
    level: 'ks3',
    story: [
      'Julius Caesar (100 to 44 BC) was a Roman general who sent orders that enemies might try to steal. The Roman writer Suetonius, writing over 150 years later, says Caesar protected his secret letters by moving every letter three places along the alphabet.',
      'So A became D, B became E, and so on. At the end of the alphabet you wrap round to the start. Suetonius says the emperor Augustus used a shift of just one place.',
      'Anyone who knows the rule reads the message at once. Anyone who does not sees nonsense. This is the start of <em>cryptography</em>, the science of secret writing. A shift of three is still called a Caesar cipher.',
    ],
    task: {
      prompt: 'Use Caesar’s shift of 3. (a) Write <strong>MATHS</strong> in code. (b) Decode <strong>ZHOO GRQH</strong>.',
      parts: [
        'Write <strong>XYZ</strong> in code. What happens?',
        'A spy does not know the shift. How many different shifts (not counting a shift of 0) might they have to try? If each try takes 10 seconds, how long could it take?',
      ],
      answer: '(a) M→P, A→D, T→W, H→K, S→V, so MATHS becomes <strong>PDWKV</strong>. (b) Move each letter back three places: Z→W, H→E, O→L, O→L, G→D, R→O, Q→N, H→E. The message is <strong>WELL DONE</strong>. Wrapping round: XYZ becomes <strong>ABC</strong>. There are 25 shifts worth trying (1 to 25). At 10 seconds each, 25 &times; 10 = 250 seconds, a little over 4 minutes at the very most. The code is easy to break.',
    },
    figure: {
      "kind": "svg",
      "viewBox": "0 0 560 215",
      "title": "Caesar’s shift of three",
      "desc": "Two strips of letters, one above the other. The top strip is the alphabet from A to Z. Under each letter is its code letter, three places further on: D under A, E under B, F under C, and so on up to Z under W. The code letters under X, Y and Z are shown as question marks.",
      "body": "<g font-size=\"23\"><rect x=\"40\" y=\"20\" width=\"40\" height=\"36\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"60\" y=\"46\" text-anchor=\"middle\">A</text><rect x=\"40\" y=\"56\" width=\"40\" height=\"36\" class=\"st-soft\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"60\" y=\"82\" text-anchor=\"middle\" font-weight=\"bold\">D</text><rect x=\"80\" y=\"20\" width=\"40\" height=\"36\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"100\" y=\"46\" text-anchor=\"middle\">B</text><rect x=\"80\" y=\"56\" width=\"40\" height=\"36\" class=\"st-soft\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"100\" y=\"82\" text-anchor=\"middle\" font-weight=\"bold\">E</text><rect x=\"120\" y=\"20\" width=\"40\" height=\"36\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"140\" y=\"46\" text-anchor=\"middle\">C</text><rect x=\"120\" y=\"56\" width=\"40\" height=\"36\" class=\"st-soft\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"140\" y=\"82\" text-anchor=\"middle\" font-weight=\"bold\">F</text><rect x=\"160\" y=\"20\" width=\"40\" height=\"36\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"180\" y=\"46\" text-anchor=\"middle\">D</text><rect x=\"160\" y=\"56\" width=\"40\" height=\"36\" class=\"st-soft\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"180\" y=\"82\" text-anchor=\"middle\" font-weight=\"bold\">G</text><rect x=\"200\" y=\"20\" width=\"40\" height=\"36\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"220\" y=\"46\" text-anchor=\"middle\">E</text><rect x=\"200\" y=\"56\" width=\"40\" height=\"36\" class=\"st-soft\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"220\" y=\"82\" text-anchor=\"middle\" font-weight=\"bold\">H</text><rect x=\"240\" y=\"20\" width=\"40\" height=\"36\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"260\" y=\"46\" text-anchor=\"middle\">F</text><rect x=\"240\" y=\"56\" width=\"40\" height=\"36\" class=\"st-soft\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"260\" y=\"82\" text-anchor=\"middle\" font-weight=\"bold\">I</text><rect x=\"280\" y=\"20\" width=\"40\" height=\"36\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"300\" y=\"46\" text-anchor=\"middle\">G</text><rect x=\"280\" y=\"56\" width=\"40\" height=\"36\" class=\"st-soft\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"300\" y=\"82\" text-anchor=\"middle\" font-weight=\"bold\">J</text><rect x=\"320\" y=\"20\" width=\"40\" height=\"36\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"340\" y=\"46\" text-anchor=\"middle\">H</text><rect x=\"320\" y=\"56\" width=\"40\" height=\"36\" class=\"st-soft\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"340\" y=\"82\" text-anchor=\"middle\" font-weight=\"bold\">K</text><rect x=\"360\" y=\"20\" width=\"40\" height=\"36\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"380\" y=\"46\" text-anchor=\"middle\">I</text><rect x=\"360\" y=\"56\" width=\"40\" height=\"36\" class=\"st-soft\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"380\" y=\"82\" text-anchor=\"middle\" font-weight=\"bold\">L</text><rect x=\"400\" y=\"20\" width=\"40\" height=\"36\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"420\" y=\"46\" text-anchor=\"middle\">J</text><rect x=\"400\" y=\"56\" width=\"40\" height=\"36\" class=\"st-soft\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"420\" y=\"82\" text-anchor=\"middle\" font-weight=\"bold\">M</text><rect x=\"440\" y=\"20\" width=\"40\" height=\"36\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"460\" y=\"46\" text-anchor=\"middle\">K</text><rect x=\"440\" y=\"56\" width=\"40\" height=\"36\" class=\"st-soft\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"460\" y=\"82\" text-anchor=\"middle\" font-weight=\"bold\">N</text><rect x=\"480\" y=\"20\" width=\"40\" height=\"36\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"500\" y=\"46\" text-anchor=\"middle\">L</text><rect x=\"480\" y=\"56\" width=\"40\" height=\"36\" class=\"st-soft\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"500\" y=\"82\" text-anchor=\"middle\" font-weight=\"bold\">O</text><rect x=\"520\" y=\"20\" width=\"40\" height=\"36\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"540\" y=\"46\" text-anchor=\"middle\">M</text><rect x=\"520\" y=\"56\" width=\"40\" height=\"36\" class=\"st-soft\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"540\" y=\"82\" text-anchor=\"middle\" font-weight=\"bold\">P</text><line x1=\"20\" y1=\"30\" x2=\"20\" y2=\"72\" stroke=\"currentColor\" stroke-width=\"2\"/><polygon points=\"20,82 15.1,73 25,73\" fill=\"currentColor\"/><rect x=\"40\" y=\"120\" width=\"40\" height=\"36\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"60\" y=\"146\" text-anchor=\"middle\">N</text><rect x=\"40\" y=\"156\" width=\"40\" height=\"36\" class=\"st-soft\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"60\" y=\"182\" text-anchor=\"middle\" font-weight=\"bold\">Q</text><rect x=\"80\" y=\"120\" width=\"40\" height=\"36\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"100\" y=\"146\" text-anchor=\"middle\">O</text><rect x=\"80\" y=\"156\" width=\"40\" height=\"36\" class=\"st-soft\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"100\" y=\"182\" text-anchor=\"middle\" font-weight=\"bold\">R</text><rect x=\"120\" y=\"120\" width=\"40\" height=\"36\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"140\" y=\"146\" text-anchor=\"middle\">P</text><rect x=\"120\" y=\"156\" width=\"40\" height=\"36\" class=\"st-soft\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"140\" y=\"182\" text-anchor=\"middle\" font-weight=\"bold\">S</text><rect x=\"160\" y=\"120\" width=\"40\" height=\"36\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"180\" y=\"146\" text-anchor=\"middle\">Q</text><rect x=\"160\" y=\"156\" width=\"40\" height=\"36\" class=\"st-soft\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"180\" y=\"182\" text-anchor=\"middle\" font-weight=\"bold\">T</text><rect x=\"200\" y=\"120\" width=\"40\" height=\"36\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"220\" y=\"146\" text-anchor=\"middle\">R</text><rect x=\"200\" y=\"156\" width=\"40\" height=\"36\" class=\"st-soft\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"220\" y=\"182\" text-anchor=\"middle\" font-weight=\"bold\">U</text><rect x=\"240\" y=\"120\" width=\"40\" height=\"36\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"260\" y=\"146\" text-anchor=\"middle\">S</text><rect x=\"240\" y=\"156\" width=\"40\" height=\"36\" class=\"st-soft\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"260\" y=\"182\" text-anchor=\"middle\" font-weight=\"bold\">V</text><rect x=\"280\" y=\"120\" width=\"40\" height=\"36\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"300\" y=\"146\" text-anchor=\"middle\">T</text><rect x=\"280\" y=\"156\" width=\"40\" height=\"36\" class=\"st-soft\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"300\" y=\"182\" text-anchor=\"middle\" font-weight=\"bold\">W</text><rect x=\"320\" y=\"120\" width=\"40\" height=\"36\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"340\" y=\"146\" text-anchor=\"middle\">U</text><rect x=\"320\" y=\"156\" width=\"40\" height=\"36\" class=\"st-soft\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"340\" y=\"182\" text-anchor=\"middle\" font-weight=\"bold\">X</text><rect x=\"360\" y=\"120\" width=\"40\" height=\"36\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"380\" y=\"146\" text-anchor=\"middle\">V</text><rect x=\"360\" y=\"156\" width=\"40\" height=\"36\" class=\"st-soft\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"380\" y=\"182\" text-anchor=\"middle\" font-weight=\"bold\">Y</text><rect x=\"400\" y=\"120\" width=\"40\" height=\"36\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"420\" y=\"146\" text-anchor=\"middle\">W</text><rect x=\"400\" y=\"156\" width=\"40\" height=\"36\" class=\"st-soft\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"420\" y=\"182\" text-anchor=\"middle\" font-weight=\"bold\">Z</text><rect x=\"440\" y=\"120\" width=\"40\" height=\"36\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"460\" y=\"146\" text-anchor=\"middle\">X</text><rect x=\"440\" y=\"156\" width=\"40\" height=\"36\" class=\"st-soft\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"460\" y=\"182\" text-anchor=\"middle\" font-weight=\"bold\">?</text><rect x=\"480\" y=\"120\" width=\"40\" height=\"36\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"500\" y=\"146\" text-anchor=\"middle\">Y</text><rect x=\"480\" y=\"156\" width=\"40\" height=\"36\" class=\"st-soft\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"500\" y=\"182\" text-anchor=\"middle\" font-weight=\"bold\">?</text><rect x=\"520\" y=\"120\" width=\"40\" height=\"36\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"540\" y=\"146\" text-anchor=\"middle\">Z</text><rect x=\"520\" y=\"156\" width=\"40\" height=\"36\" class=\"st-soft\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"540\" y=\"182\" text-anchor=\"middle\" font-weight=\"bold\">?</text><line x1=\"20\" y1=\"130\" x2=\"20\" y2=\"172\" stroke=\"currentColor\" stroke-width=\"2\"/><polygon points=\"20,182 15.1,173 25,173\" fill=\"currentColor\"/></g>",
      "caption": "Top row: the real letter. Shaded row: its code letter."
    },
    push: {
      "prompt": "Code a message with a shift of 3, then code the result again. Which second shift gets the original back? Which single shift is its own undo?",
      "answer": "A second shift of 23 gets it back, because 3 + 23 = 26, once round the alphabet. A shift of 13 undoes itself, because 13 + 13 = 26."
    },
    discuss: 'A secret that anyone can break with 25 tries is hardly secret. Why might it still have worked well in Caesar’s time? How would you make it harder to break?',
    notes: 'Suetonius describes the shift in his Life of Julius Caesar (chapter 56) and of Augustus (chapter 88). He does not say how often Caesar used it. Students enjoy making a cipher wheel from two paper discs, or simply writing the alphabet twice on a strip of paper and sliding it.',
    sources: [
      'Suetonius, The Twelve Caesars, translated by Robert Graves, Penguin Classics: Julius Caesar 56 and Augustus 88',
      'Simon Singh, The Code Book, Fourth Estate, 1999',
    ],
  },
  {
    slug: 'al-kindi-counting-letters',
    title: 'Al-Kindi and the most common letter',
    hook: 'How can counting letters help you crack a secret code?',
    theme: 'tech',
    topics: ['statistics', 'number'],
    level: 'ks3',
    story: [
      'In the 9th century Baghdad was one of the greatest centres of learning in the world. One of its scholars, Abu Yusuf Ya’qub al-Kindi (about 801 to 873), wrote on maths, medicine, music and philosophy. He also wrote a short book on how to read secret messages without being told the key.',
      'His big idea was simple. In any language, some letters turn up far more than others. If one symbol is the most common in a coded message, it probably stands for the most common letter in that language. This is called <em>frequency analysis</em>, and it breaks any code that swaps each letter for another.',
      'In English, about 12.7 letters in every 100 are E. About 9.1 in every 100 are T. Only about 1 in every 1000 is Q.',
    ],
    task: {
      prompt: 'A coded message of 200 letters was made by shifting every letter the same number of places along the alphabet. The letter Q appears 25 times, more than any other letter. (a) What percentage of the message is Q? (b) If Q stands for E, how many places was each letter shifted? (c) Decode the word <strong>YMFTE</strong>.',
      answer: '(a) 25 &divide; 200 = 0.125, so 12.5%. That is very close to the 12.7% for E, so Q is very likely E. (b) E is the 5th letter and Q is the 17th, so the shift was 17 &minus; 5 = 12 places. (c) Move each letter back 12 places, wrapping round if needed: Y→M, M→A, F→T, T→H, E→S. The word is <strong>MATHS</strong>.',
    },
    figure: {
      kind: 'photo',
      src: 'al-kindi-manuscript.jpg',
      width: 327,
      height: 328,
      alt: 'A page of an old Arabic manuscript: lines of closely written handwriting in dark ink on pale paper.',
      caption: 'The first page of al-Kindi’s book on reading secret messages.',
      credit: 'Unknown copyist, via Wikimedia Commons (File:Al-kindi cryptographic.png), public domain',
      licence: 'public domain',
    },
    push: {
      "prompt": "In the message with the 12-place shift, which letter would you expect to be the second most common? (Think about T.)",
      "answer": "F. T is the second most common letter in English, and 12 places after T, wrapping round, is F. A short message may not follow the pattern exactly."
    },
    discuss: 'Why does a longer coded message make frequency analysis easier? What could a code-maker do to defeat it?',
    notes: 'The percentages come from counts of ordinary English text and vary a little from book to book, so a short message will not match exactly. A good extension: students count the letters in a paragraph of their own and see how close they get to 12.7% for E.',
    sources: [
      'MacTutor History of Mathematics archive, University of St Andrews: Al-Kindi biography',
      'Simon Singh, The Code Book, Fourth Estate, 1999, chapter 2',
      'Robert Lewand, Cryptological Mathematics, Mathematical Association of America, 2000 (English letter frequencies)',
    ],
  },
  {
    slug: 'babington-plot-cipher-of-mary',
    title: 'The cipher that Mary trusted',
    hook: 'How many ways are there to scramble the alphabet?',
    theme: 'tech',
    topics: ['number', 'logic'],
    level: 'ks3',
    story: [
      'Mary, Queen of Scots (1542 to 1587) was held in England for almost twenty years by her cousin, Queen Elizabeth I. Some of Mary’s supporters wanted her to be queen of England instead.',
      'In 1586 a young man named Anthony Babington wrote to Mary in secret, and she replied. The letters were written in a cipher that swapped letters for symbols. Mary believed nobody could read them.',
      'But Elizabeth’s spymaster, Sir Francis Walsingham, had the letters copied as they passed through. His codebreaker, Thomas Phelippes, cracked the cipher by counting symbols, the method of al-Kindi from seven hundred years earlier. The deciphered letters were used as evidence when Mary was put on trial.',
    ],
    task: {
      prompt: 'Mary’s cipher gave each letter its own symbol. (a) Four letters A, B, C, D are to be matched with four different symbols, one each. In how many different ways can this be done? (b) How many ways for five letters? (c) For all 26 letters the number is 26 &times; 25 &times; 24 &times; &hellip; &times; 2 &times; 1. Use a calculator to find it. (d) Why did Phelippes not need to try them all?',
      answer: '(a) The first letter has 4 symbols to choose from, the next 3, then 2, then 1: 4 &times; 3 &times; 2 &times; 1 = <strong>24</strong>. (b) 5 &times; 4 &times; 3 &times; 2 &times; 1 = <strong>120</strong>. (c) About <strong>4.03 &times; 10<sup>26</sup></strong>, that is 403 followed by 24 zeros, far too many to try one by one. (d) Letters are not equally likely. He could find the commonest symbols, guess they stood for E and T, and use the guesses to work out the rest. Each correct guess shrinks the problem enormously.',
    },
    figure: {
      kind: 'photo',
      src: 'babington-cipher.jpg',
      width: 575,
      height: 740,
      alt: 'Two old handwritten papers from 1586. At the top, several lines written entirely in strange symbols. Below, a page in brown ink setting out the letters of the alphabet in a row with a symbol written under each one.',
      caption: 'The cipher that Mary and Babington used: each letter had its own symbol. Kept at The National Archives.',
      credit: 'Thomas Phelippes and Anthony Babington, 1586, The National Archives SP 12/193/54, via Wikimedia Commons (File:Babington postscript.jpg), public domain',
      licence: 'public domain',
    },
    push: {
      "prompt": "A computer tries one thousand million (10<sup>9</sup>) of those 4.03 &times; 10<sup>26</sup> matchings every second. About how long would it take to try them all? (A year is about 3.2 &times; 10<sup>7</sup> seconds.)",
      "answer": "About 13 thousand million years, close to the age of the universe. 4.03 &times; 10<sup>26</sup> &divide; 10<sup>9</sup> = 4.03 &times; 10<sup>17</sup> seconds, and dividing by 3.2 &times; 10<sup>7</sup> gives about 1.3 &times; 10<sup>10</sup> years. Yet counting letters cracks it in an afternoon."
    },
    discuss: 'Walsingham’s men read other people’s private letters in secret. When, if ever, is that fair? How does it compare with what happens online today?',
    notes: 'Mary’s cipher also had symbols for whole words and for meaningless extra letters, to make it harder. It still fell to frequency analysis. The story has a sad ending, which you may prefer to leave out: the task and the starter stand without it.',
    sources: [
      'Simon Singh, The Code Book, Fourth Estate, 1999, chapter 1',
      'The National Archives, Kew: State Papers relating to Mary, Queen of Scots, including the deciphered Babington letters',
    ],
  },
  {
    slug: 'enigma-million-settings',
    title: 'Enigma: how many settings?',
    hook: 'A machine with three wheels and a keyboard fooled the world for years. How many ways could it be set up?',
    theme: 'tech',
    topics: ['number', 'probability'],
    level: 'ks3',
    story: [
      'In the 1930s the German armed forces sent secret messages using the Enigma machine. It looked like a typewriter in a wooden box. You pressed a letter, and a different letter lit up.',
      'Inside were rotors, wheels that turned after each key press, so the same letter was scrambled differently each time. The person receiving the message needed an identical machine set up in exactly the same way. The settings were changed every day.',
      'The Germans thought Enigma was unbreakable. But at the end of 1932 a Polish mathematician, Marian Rejewski, used pure maths, with help from documents obtained by French intelligence, to work out how it was wired. With his colleagues Henryk Zygalski and Jerzy Różycki he went on to read Enigma messages for years. In July 1939 they passed their methods to Britain and France. At Bletchley Park in England, thousands of people went on breaking Enigma messages through the war.',
    ],
    task: {
      prompt: 'The army’s Enigma had three rotors, chosen from a box of five and put into the machine in any order. Each rotor could start at any of its 26 positions. (a) In how many different orders can three rotors be chosen from five? (b) How many starting positions are there for the three rotors? (c) How many set-ups is that in all? (d) If a codebreaker picked one set-up at random, what would the chance of being right be?',
      answer: '(a) First rotor: 5 choices, second: 4, third: 3, so 5 &times; 4 &times; 3 = <strong>60</strong>. (b) 26 &times; 26 &times; 26 = <strong>17,576</strong>. (c) 60 &times; 17,576 = <strong>1,054,560</strong>, about a million. (d) 1 in 1,054,560, about one in a million.',
    },
    figure: {
      kind: 'photo',
      src: 'enigma-machine.jpg',
      width: 700,
      height: 763,
      alt: 'An Enigma machine in its black box with the lid open. It has a keyboard like a typewriter, a panel of round letter lamps above the keys, three numbered rotor wheels behind them, and a board of plug sockets with cables on the front.',
      caption: 'A German army Enigma machine. The three rotors are behind the lamps.',
      credit: 'Alessandro Nassiri, Museo della Scienza e della Tecnologia Leonardo da Vinci, via Wikimedia Commons (File:Enigma (crittografia) - Museo scienza e tecnologia Milano.jpg), resized, licensed CC BY-SA 4.0, creativecommons.org/licenses/by-sa/4.0',
      licence: 'CC BY-SA',
    },
    push: {
      "prompt": "The front of the machine had a plugboard. One cable joins two of the 26 letters. In how many ways can one cable be plugged in? Two cables?",
      "answer": "One cable: 26 &times; 25 &divide; 2 = 325 ways. Two cables: 325 ways for the first, then 24 &times; 23 &divide; 2 = 276 for the second, and the order of the two cables does not matter: 325 &times; 276 &divide; 2 = 44,850. With ten cables there are about 150 million million."
    },
    discuss: 'Rejewski broke Enigma before the war, using ideas from pure maths. What does that say about studying maths that has no obvious use yet?',
    notes: 'This count leaves out two things that made Enigma far harder: the ring settings and a plugboard with cables. With ten cables the plugboard alone gave roughly 150 million million possibilities. Another weakness, which helped codebreakers: Enigma never turned a letter into itself.',
    sources: [
      'Simon Singh, The Code Book, Fourth Estate, 1999, chapter 4',
      'Bletchley Park Trust: Enigma and the codebreakers',
      'Marian Rejewski, How Polish Mathematicians Deciphered the Enigma, Annals of the History of Computing, 1981',
    ],
  },
  {
    slug: 'navajo-code-talkers',
    title: 'The Navajo code talkers',
    hook: 'What if the best code in the world was a language, not a machine?',
    theme: 'tech',
    topics: ['ratio', 'number'],
    level: 'ks3',
    story: [
      'In the Second World War the US Marines needed to send secret radio messages across the Pacific. Machine codes were slow to use and could be broken. In 1942 a plan was tried: use the Navajo language, which very few people outside the Navajo Nation could speak.',
      'The first 29 Navajo recruits built the code. Some words stood for letters: A was <em>ant</em>, B was <em>bear</em>, C was <em>cat</em>, D was <em>deer</em> and E was <em>elk</em>, each said as its Navajo word. Other words stood for whole things: a submarine was an <em>iron fish</em>, and a fighter plane was a <em>hummingbird</em>.',
      'About 400 Navajo served as code talkers. The Marines say the code was never broken. It stayed secret until 1968.',
    ],
    task: {
      prompt: '(a) Decode this message, which is spelled using the animal words for letters: <strong>bear, elk, ant, deer</strong>. (b) Imagine a message of 60 words, each word averaging 5 letters. Spelling it letter by letter takes one code word per letter. Saying each code word takes 2 seconds. How many code words, and how long? (c) Using a single code word for each ordinary word instead, how long? What is the ratio of the two times?',
      answer: '(a) B, E, A, D: <strong>BEAD</strong>. (b) 60 &times; 5 = 300 code words, and 300 &times; 2 = 600 seconds, which is <strong>10 minutes</strong>. (c) 60 code words take 60 &times; 2 = 120 seconds, <strong>2 minutes</strong>. The ratio of the times is 10 : 2 = <strong>5 : 1</strong>. That is why the code talkers also had a vocabulary of whole-word code words: in a battle, minutes matter.',
    },
    figure: {
      "kind": "svg",
      "viewBox": "0 0 560 220",
      "title": "The message to decode",
      "desc": "Four cards in a row holding the words bear, elk, ant and deer. Under each card is an empty box for a letter.",
      "body": "<g font-size=\"24\"><rect x=\"20\" y=\"30\" width=\"118\" height=\"70\" rx=\"10\" class=\"st-soft\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"79\" y=\"74\" text-anchor=\"middle\" font-size=\"30\" font-weight=\"bold\">bear</text><line x1=\"79\" y1=\"104\" x2=\"79\" y2=\"129\" stroke=\"currentColor\" stroke-width=\"2\"/><polygon points=\"79,135 83.8,125.1 74.2,125.1\" fill=\"currentColor\"/><rect x=\"52\" y=\"140\" width=\"54\" height=\"60\" rx=\"6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"79\" y=\"180\" text-anchor=\"middle\" font-size=\"30\">?</text><rect x=\"154\" y=\"30\" width=\"118\" height=\"70\" rx=\"10\" class=\"st-soft\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"213\" y=\"74\" text-anchor=\"middle\" font-size=\"30\" font-weight=\"bold\">elk</text><line x1=\"213\" y1=\"104\" x2=\"213\" y2=\"129\" stroke=\"currentColor\" stroke-width=\"2\"/><polygon points=\"213,135 217.8,125.1 208.2,125.1\" fill=\"currentColor\"/><rect x=\"186\" y=\"140\" width=\"54\" height=\"60\" rx=\"6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"213\" y=\"180\" text-anchor=\"middle\" font-size=\"30\">?</text><rect x=\"288\" y=\"30\" width=\"118\" height=\"70\" rx=\"10\" class=\"st-soft\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"347\" y=\"74\" text-anchor=\"middle\" font-size=\"30\" font-weight=\"bold\">ant</text><line x1=\"347\" y1=\"104\" x2=\"347\" y2=\"129\" stroke=\"currentColor\" stroke-width=\"2\"/><polygon points=\"347,135 351.8,125.1 342.2,125.1\" fill=\"currentColor\"/><rect x=\"320\" y=\"140\" width=\"54\" height=\"60\" rx=\"6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"347\" y=\"180\" text-anchor=\"middle\" font-size=\"30\">?</text><rect x=\"422\" y=\"30\" width=\"118\" height=\"70\" rx=\"10\" class=\"st-soft\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"481\" y=\"74\" text-anchor=\"middle\" font-size=\"30\" font-weight=\"bold\">deer</text><line x1=\"481\" y1=\"104\" x2=\"481\" y2=\"129\" stroke=\"currentColor\" stroke-width=\"2\"/><polygon points=\"481,135 485.8,125.1 476.2,125.1\" fill=\"currentColor\"/><rect x=\"454\" y=\"140\" width=\"54\" height=\"60\" rx=\"6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"481\" y=\"180\" text-anchor=\"middle\" font-size=\"30\">?</text></g>"
    },
    push: {
      "prompt": "Suppose only half of the 60 words have their own code word, and the other half must be spelled out. How long does the message take to say?",
      "answer": "6 minutes. The 30 words with code words take 30 &times; 2 = 60 seconds. The other 30 words have 150 letters, taking 150 &times; 2 = 300 seconds. That is 360 seconds in all."
    },
    discuss: 'A spoken language that few outsiders know is hard to break, even if the enemy hears every word. What could still go wrong with a code like this?',
    notes: 'The task numbers are made up to show the idea: real messages and speeds varied. The letter words above are given in English; the code talkers said the Navajo word for each animal.',
    sources: [
      'Naval History and Heritage Command, US Navy: Navajo Code Talkers',
      'National Museum of the American Indian, Smithsonian Institution: Native Words, Native Warriors',
    ],
  },
  {
    slug: 'morse-code-short-for-common-letters',
    title: 'Why E is just one dot in Morse code',
    hook: 'Why does the most common letter get the shortest code?',
    theme: 'tech',
    topics: ['statistics', 'number'],
    level: 'ks3',
    story: [
      'On 24 May 1844 Samuel Morse tapped a message along a telegraph wire from Washington to Baltimore: “What hath God wrought”. The message was sent as short and long pulses, dots and dashes, and each letter had its own pattern. It is called Morse code.',
      'Look at the patterns. E is a single dot. T is a single dash. Q is dash, dash, dot, dash, four signals. The story goes that Morse’s assistant, Alfred Vail, visited a printer and counted how many pieces of type it held for each letter, to see which letters were used most. The common letters got the shortest codes.',
      'Short codes for common letters mean short messages overall. It was clever use of statistics, long before computers.',
    ],
    task: {
      prompt: 'About 12.7 letters in every 100 in English are E (one signal in Morse), and about 0.1 in every 100 are Q (four signals). Imagine Morse had swapped them, giving E four signals and Q one. (a) In 1000 letters there are about 127 Es and 1 Q. How many extra signals would the swap cost? (b) Count the signals in <strong>EAT</strong> (E is •, A is •−, T is −) and in <strong>QUIZ</strong> (Q is −−•−, U is ••−, I is ••, Z is −−••). Find the mean number of signals per letter for each word.',
      answer: '(a) With the real code the 127 Es take 127 &times; 1 = 127 signals. After the swap they take 127 &times; 4 = 508, which is 381 more. The single Q would take 1 signal instead of 4, a saving of 3. The swap costs 381 &minus; 3 = <strong>378 extra signals</strong> in every 1000 letters. (b) EAT: 1 + 2 + 1 = 4 signals, mean 4 &divide; 3 = <strong>1.33</strong>. QUIZ: 4 + 3 + 2 + 4 = 13 signals, mean 13 &divide; 4 = <strong>3.25</strong>. Words made of common letters are quick to send; words of rare letters are slow.',
    },
    figure: {
      "kind": "svg",
      "viewBox": "0 0 560 300",
      "title": "Some Morse code",
      "desc": "Dots and dashes for seven letters. E is one dot. T is one dash. A is dot, dash. I is dot, dot. U is dot, dot, dash. Q is dash, dash, dot, dash. Z is dash, dash, dot, dot.",
      "body": "<g font-size=\"24\"><text x=\"40\" y=\"45\" text-anchor=\"middle\" font-size=\"32\" font-weight=\"bold\">E</text><circle cx=\"98\" cy=\"37\" r=\"8\" fill=\"currentColor\"/><text x=\"40\" y=\"115\" text-anchor=\"middle\" font-size=\"32\" font-weight=\"bold\">T</text><rect x=\"90\" y=\"100\" width=\"40\" height=\"14\" rx=\"4\" fill=\"currentColor\"/><text x=\"40\" y=\"185\" text-anchor=\"middle\" font-size=\"32\" font-weight=\"bold\">A</text><circle cx=\"98\" cy=\"177\" r=\"8\" fill=\"currentColor\"/><rect x=\"118\" y=\"170\" width=\"40\" height=\"14\" rx=\"4\" fill=\"currentColor\"/><text x=\"40\" y=\"255\" text-anchor=\"middle\" font-size=\"32\" font-weight=\"bold\">I</text><circle cx=\"98\" cy=\"247\" r=\"8\" fill=\"currentColor\"/><circle cx=\"126\" cy=\"247\" r=\"8\" fill=\"currentColor\"/><text x=\"320\" y=\"45\" text-anchor=\"middle\" font-size=\"32\" font-weight=\"bold\">U</text><circle cx=\"378\" cy=\"37\" r=\"8\" fill=\"currentColor\"/><circle cx=\"406\" cy=\"37\" r=\"8\" fill=\"currentColor\"/><rect x=\"426\" y=\"30\" width=\"40\" height=\"14\" rx=\"4\" fill=\"currentColor\"/><text x=\"320\" y=\"115\" text-anchor=\"middle\" font-size=\"32\" font-weight=\"bold\">Q</text><rect x=\"370\" y=\"100\" width=\"40\" height=\"14\" rx=\"4\" fill=\"currentColor\"/><rect x=\"422\" y=\"100\" width=\"40\" height=\"14\" rx=\"4\" fill=\"currentColor\"/><circle cx=\"482\" cy=\"107\" r=\"8\" fill=\"currentColor\"/><rect x=\"502\" y=\"100\" width=\"40\" height=\"14\" rx=\"4\" fill=\"currentColor\"/><text x=\"320\" y=\"185\" text-anchor=\"middle\" font-size=\"32\" font-weight=\"bold\">Z</text><rect x=\"370\" y=\"170\" width=\"40\" height=\"14\" rx=\"4\" fill=\"currentColor\"/><rect x=\"422\" y=\"170\" width=\"40\" height=\"14\" rx=\"4\" fill=\"currentColor\"/><circle cx=\"482\" cy=\"177\" r=\"8\" fill=\"currentColor\"/><circle cx=\"510\" cy=\"177\" r=\"8\" fill=\"currentColor\"/></g>",
      "caption": "A round mark is a dot, a long mark is a dash."
    },
    portraits: [
      {
        "src": "samuel-morse.jpg",
        "width": 450,
        "height": 649,
        "alt": "An oval black-and-white photograph of Samuel Morse from about 1840: a man with thick, swept-back hair, a high white collar and a patterned neck scarf, looking straight at the camera.",
        "credit": "Unidentified photographer, Smithsonian Institution, via Wikimedia Commons (File:Samuel Morse 1840.jpg), resized, public domain",
        "licence": "public domain",
        "caption": "Samuel Morse, about 1840"
      }
    ],
    push: {
      "prompt": "How many different letters could you code using at most four signals, each a dot or a dash? Is that enough for the alphabet?",
      "answer": "30: there are 2 codes of length 1, 4 of length 2, 8 of length 3 and 16 of length 4, and 2 + 4 + 8 + 16 = 30. Enough for 26 letters, with 4 to spare. Three signals would give only 14."
    },
    discuss: 'Morse put the common letters first. How else might you design a code to send messages quickly? What would you do about mistakes?',
    notes: 'Morse code as used today is a later international version of the original, and E, T, A, I and U are the same in both (Q and Z differ in the original American code). Historians say Vail’s trip to the printer is well told, but you may want to say “the story goes”.',
    sources: [
      'Tom Standage, The Victorian Internet, Weidenfeld and Nicolson, 1998',
      'Smithsonian National Museum of American History: Samuel F. B. Morse and the telegraph',
      'Robert Lewand, Cryptological Mathematics, Mathematical Association of America, 2000 (English letter frequencies)',
    ],
  },
  {
    slug: 'leibniz-binary-fingers',
    title: 'Counting to 1023 on your fingers',
    hook: 'You can count to 1023 on ten fingers. Here is how.',
    theme: 'tech',
    topics: ['number', 'sequences'],
    level: 'ks3',
    story: [
      'Gottfried Leibniz (1646 to 1716), a German mathematician, built one of the first calculating machines that could multiply. In a paper for the Paris Academy of Sciences, dated 1703, he explained a number system with just two digits, 0 and 1. He loved that every number could be written with only two symbols.',
      'Today every computer uses it. A tiny switch is either off (0) or on (1), so two digits fit it perfectly. This is <em>binary</em>. Each place is worth double the one to its right: 1, 2, 4, 8, 16 and so on.',
      'You can use your fingers as switches: a finger up is 1, and a finger down is 0.',
    ],
    task: {
      prompt: 'Give your fingers values. On your right hand, thumb to little finger: 1, 2, 4, 8, 16. On your left hand, little finger to thumb: 32, 64, 128, 256, 512. A finger up adds its value. (a) What is the biggest number one hand can show? (b) The title says two hands reach 1023. Check it by adding. (c) Which fingers are up to show 37?',
      parts: ['Why is the biggest number 1023 and not 1024?'],
      answer: '(a) 1 + 2 + 4 + 8 + 16 = <strong>31</strong>. (b) 1 + 2 + 4 + &hellip; + 512 = <strong>1023</strong>. (c) 37 = 32 + 4 + 1, so raise the right thumb (1), the right middle finger (4) and the left little finger (32). In binary that is 100101. The 1024 comes from counting: there are 2<sup>10</sup> = 1024 patterns of up and down, but one of them is all fingers down, which shows 0. So the patterns show 0 to 1023.',
    },
    figure: {
      "kind": "svg",
      "viewBox": "0 0 560 270",
      "title": "A value for every finger",
      "desc": "Two hands held up with the palms facing you. On the left hand the thumb is worth 512, the first finger 256, the middle finger 128, the ring finger 64 and the little finger 32. On the right hand the little finger is worth 16, the ring finger 8, the middle finger 4, the first finger 2 and the thumb 1.",
      "body": "<g font-size=\"23\"><rect x=\"50\" y=\"125\" width=\"26\" height=\"75\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" rx=\"13\"/><text x=\"63\" y=\"117\" text-anchor=\"middle\" font-weight=\"bold\">512</text><path d=\"M 75 152 L 75 68 A 13 13 0 0 1 101 68 L 101 152\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"82\" y=\"47\" text-anchor=\"middle\" font-weight=\"bold\">256</text><path d=\"M 110 152 L 110 53 A 13 13 0 0 1 136 53 L 136 152\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"123\" y=\"32\" text-anchor=\"middle\" font-weight=\"bold\">128</text><path d=\"M 145 152 L 145 68 A 13 13 0 0 1 171 68 L 171 152\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"158\" y=\"47\" text-anchor=\"middle\" font-weight=\"bold\">64</text><path d=\"M 180 152 L 180 93 A 13 13 0 0 1 206 93 L 206 152\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"193\" y=\"72\" text-anchor=\"middle\" font-weight=\"bold\">32</text><rect x=\"484\" y=\"125\" width=\"26\" height=\"75\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" rx=\"13\"/><text x=\"497\" y=\"117\" text-anchor=\"middle\" font-weight=\"bold\">1</text><path d=\"M 459 152 L 459 68 A 13 13 0 0 1 485 68 L 485 152\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"472\" y=\"47\" text-anchor=\"middle\" font-weight=\"bold\">2</text><path d=\"M 424 152 L 424 53 A 13 13 0 0 1 450 53 L 450 152\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"437\" y=\"32\" text-anchor=\"middle\" font-weight=\"bold\">4</text><path d=\"M 389 152 L 389 68 A 13 13 0 0 1 415 68 L 415 152\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"402\" y=\"47\" text-anchor=\"middle\" font-weight=\"bold\">8</text><path d=\"M 354 152 L 354 93 A 13 13 0 0 1 380 93 L 380 152\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"367\" y=\"72\" text-anchor=\"middle\" font-weight=\"bold\">16</text><rect x=\"70\" y=\"150\" width=\"140\" height=\"80\" rx=\"20\" class=\"st-soft\" stroke=\"currentColor\" stroke-width=\"2\"/><rect x=\"350\" y=\"150\" width=\"140\" height=\"80\" rx=\"20\" class=\"st-soft\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"140\" y=\"258\" text-anchor=\"middle\">left hand</text><text x=\"420\" y=\"258\" text-anchor=\"middle\">right hand</text></g>",
      "caption": "Palms facing you. A finger up adds its value."
    },
    push: {
      prompt: "Put up exactly three fingers on your right hand. How many different numbers can you show? Now use both hands with exactly four fingers up: what are the smallest and the largest numbers?",
      answer: "Ten numbers: 7, 11, 13, 14, 19, 21, 22, 25, 26 and 28. (Three up means two down, and there are 10 ways to choose two fingers from five.) With four fingers up on two hands, the smallest is 1 + 2 + 4 + 8 = 15 and the largest is 512 + 256 + 128 + 64 = 960.",
    },
    discuss: 'Computers use binary because switches have two states. Would a computer with ten-state switches be better? Why do humans use ten digits?',
    notes: 'Try it live: ask a volunteer to show 5, 12, 21, 100. Take care with the finger worth 4: choose another ordering if you prefer. Leibniz’s paper is Explication de l’arithmétique binaire.',
    sources: [
      'MacTutor History of Mathematics archive, University of St Andrews: Gottfried Leibniz biography',
      'G. W. Leibniz, Explication de l’arithmétique binaire, Mémoires de l’Académie Royale des Sciences, Paris, volume for 1703 (printed 1705)',
    ],
  },
  {
    slug: 'first-barcode-check-digit',
    title: 'The first barcode and its check digit',
    hook: 'How does a till know a barcode has been scanned wrongly?',
    theme: 'tech',
    topics: ['number', 'logic'],
    level: 'ks3',
    story: [
      'On 26 June 1974, in a supermarket in Troy, Ohio, a cashier scanned a pack of chewing gum. The till beeped. It was the first time a product had been sold using a barcode scanner. The Smithsonian museum in Washington now keeps the scanner from that store.',
      'A scanner reads black and white stripes as numbers. But a crease or smudge could make it misread a digit, and you could be charged for the wrong thing. So the last digit of a barcode is a <em>check digit</em>, worked out from all the others. If the numbers do not agree, the till refuses the code.',
      'Here is the rule for a 13-digit barcode. Multiply the first 12 digits by 1, 3, 1, 3 and so on, starting at the left. Add the results. The check digit is what you must add to reach the next multiple of 10.',
    ],
    task: {
      prompt: '(a) The first 12 digits of a barcode are <strong>4 0 0 6 3 8 1 3 3 3 9 3</strong>. Work out the check digit. (b) A scanner swaps the last two of these twelve digits, reading 4 0 0 6 3 8 1 3 3 3 <strong>3 9</strong>. What check digit would that need? Would the till notice that something is wrong?',
      answer: '(a) Multiply by 1, 3, 1, 3, &hellip;: 4, 0, 0, 18, 3, 24, 1, 9, 3, 9, 9, 9. These add to 89. The next multiple of 10 is 90, so the check digit is <strong>1</strong>. (b) The last two digits are now 3 (times 1) and 9 (times 3): 3 + 27 = 30, instead of 9 + 9 = 18. The total is 89 &minus; 18 + 30 = 101, which needs a check digit of 9. But the barcode still prints 1. They disagree, so the till spots the error.',
    },
    figure: {
      "kind": "svg",
      "viewBox": "0 0 560 145",
      "title": "Twelve barcode digits and their multipliers",
      "desc": "Thirteen boxes in a row. The first twelve hold the digits 4, 0, 0, 6, 3, 8, 1, 3, 3, 3, 9, 3. Above them the multipliers alternate: times 1, times 3, times 1, times 3, and so on. The thirteenth box, the check digit, holds a question mark.",
      "body": "<g font-size=\"23\"><rect x=\"20\" y=\"60\" width=\"40\" height=\"44\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"40\" y=\"91\" text-anchor=\"middle\" font-size=\"24\">4</text><text x=\"40\" y=\"45\" text-anchor=\"middle\">×1</text><rect x=\"60\" y=\"60\" width=\"40\" height=\"44\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"80\" y=\"91\" text-anchor=\"middle\" font-size=\"24\">0</text><text x=\"80\" y=\"45\" text-anchor=\"middle\">×3</text><rect x=\"100\" y=\"60\" width=\"40\" height=\"44\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"120\" y=\"91\" text-anchor=\"middle\" font-size=\"24\">0</text><text x=\"120\" y=\"45\" text-anchor=\"middle\">×1</text><rect x=\"140\" y=\"60\" width=\"40\" height=\"44\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"160\" y=\"91\" text-anchor=\"middle\" font-size=\"24\">6</text><text x=\"160\" y=\"45\" text-anchor=\"middle\">×3</text><rect x=\"180\" y=\"60\" width=\"40\" height=\"44\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"200\" y=\"91\" text-anchor=\"middle\" font-size=\"24\">3</text><text x=\"200\" y=\"45\" text-anchor=\"middle\">×1</text><rect x=\"220\" y=\"60\" width=\"40\" height=\"44\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"240\" y=\"91\" text-anchor=\"middle\" font-size=\"24\">8</text><text x=\"240\" y=\"45\" text-anchor=\"middle\">×3</text><rect x=\"260\" y=\"60\" width=\"40\" height=\"44\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"280\" y=\"91\" text-anchor=\"middle\" font-size=\"24\">1</text><text x=\"280\" y=\"45\" text-anchor=\"middle\">×1</text><rect x=\"300\" y=\"60\" width=\"40\" height=\"44\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"320\" y=\"91\" text-anchor=\"middle\" font-size=\"24\">3</text><text x=\"320\" y=\"45\" text-anchor=\"middle\">×3</text><rect x=\"340\" y=\"60\" width=\"40\" height=\"44\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"360\" y=\"91\" text-anchor=\"middle\" font-size=\"24\">3</text><text x=\"360\" y=\"45\" text-anchor=\"middle\">×1</text><rect x=\"380\" y=\"60\" width=\"40\" height=\"44\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"400\" y=\"91\" text-anchor=\"middle\" font-size=\"24\">3</text><text x=\"400\" y=\"45\" text-anchor=\"middle\">×3</text><rect x=\"420\" y=\"60\" width=\"40\" height=\"44\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"440\" y=\"91\" text-anchor=\"middle\" font-size=\"24\">9</text><text x=\"440\" y=\"45\" text-anchor=\"middle\">×1</text><rect x=\"460\" y=\"60\" width=\"40\" height=\"44\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"480\" y=\"91\" text-anchor=\"middle\" font-size=\"24\">3</text><text x=\"480\" y=\"45\" text-anchor=\"middle\">×3</text><rect x=\"500\" y=\"60\" width=\"40\" height=\"44\" fill=\"none\" stroke-width=\"3\" class=\"st-accent\"/><text x=\"520\" y=\"91\" text-anchor=\"middle\" font-size=\"24\" font-weight=\"bold\">?</text><text x=\"540\" y=\"130\" text-anchor=\"end\">check digit</text></g>"
    },
    push: {
      prompt: "Find the weak spot. The till usually notices when two neighbouring digits are swapped, but some swaps slip through. Which pairs of different digits can change places without being spotted?",
      answer: "Digits that differ by 5: 0 and 5, 1 and 6, 2 and 7, 3 and 8, 4 and 9. One digit counts once and its neighbour counts three times, so a swap changes the total by twice the difference between them. Twice 5 is 10, and the check cannot see a change of 10.",
    },
    discuss: 'Check digits catch accidents but not cheating. Could someone make up a barcode that passes the check? What does that tell you about what check digits are for?',
    notes: 'Swapping two neighbouring digits is caught unless the two digits differ by exactly 5 (for example 1 and 6), because the total then changes by a multiple of 10. The twelve digits used here are a standard teaching example of a valid code.',
    sources: [
      'Smithsonian National Museum of American History: Supermarket Scanner (object record), Marsh Supermarket, Troy, Ohio, 26 June 1974',
      'GS1: how the check digit of an EAN-13 barcode is calculated',
    ],
  },
  {
    slug: 'isbn-the-missing-digit',
    title: 'The smudged digit in a book number',
    hook: 'A digit in a book’s number has been smudged. Can you find it without seeing the book?',
    theme: 'tech',
    topics: ['number', 'algebra'],
    level: 'ks3',
    story: [
      'Every book has an ISBN, short for International Standard Book Number. It names exactly one book in one edition, in any language. The system began in the late 1960s, and it became an international standard in 1970.',
      'Until 2006 an ISBN had ten digits. The last is a check digit. Multiply the first digit by 10, the second by 9, the third by 8, and so on down to the last digit times 1. Add up the results. The total must be a multiple of 11, or there is a mistake somewhere.',
      'Sometimes the check digit has to be 10. It is then written as X, the Roman numeral for ten. Since 2007 ISBNs have 13 digits and a different check, the same as the one on a barcode.',
    ],
    task: {
      prompt: '(a) Show that the ISBN <strong>0-306-40615-2</strong> passes the check. (b) A different copy is smudged: <strong>0-306-?0615-2</strong>. Find the missing digit.',
      answer: '(a) Multiply the digits 0, 3, 0, 6, 4, 0, 6, 1, 5, 2 by 10, 9, 8, 7, 6, 5, 4, 3, 2, 1: 0, 27, 0, 42, 24, 0, 24, 3, 10, 2. The total is 132 = 11 &times; 12, a multiple of 11. (b) The missing digit is multiplied by 6. The rest of the digits give 132 &minus; 24 = 108. So 108 + 6 &times; (digit) must be a multiple of 11. The multiples of 11 near 108 are 110, 121, 132, 143, &hellip;. Only 132 works with a whole digit: 6 &times; (digit) = 24, so the digit is <strong>4</strong>.',
    },
    figure: {
      "kind": "svg",
      "viewBox": "0 0 560 125",
      "title": "The smudged book number and its multipliers",
      "desc": "Ten boxes in a row holding the digits 0, 3, 0, 6, a question mark, 0, 6, 1, 5 and 2. Above them are the multipliers, counting down from times 10 on the left to times 1 on the right. The question mark sits under times 6.",
      "body": "<g font-size=\"23\"><rect x=\"30\" y=\"60\" width=\"50\" height=\"44\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"55\" y=\"91\" text-anchor=\"middle\" font-size=\"24\">0</text><text x=\"55\" y=\"45\" text-anchor=\"middle\">×10</text><rect x=\"80\" y=\"60\" width=\"50\" height=\"44\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"105\" y=\"91\" text-anchor=\"middle\" font-size=\"24\">3</text><text x=\"105\" y=\"45\" text-anchor=\"middle\">×9</text><rect x=\"130\" y=\"60\" width=\"50\" height=\"44\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"155\" y=\"91\" text-anchor=\"middle\" font-size=\"24\">0</text><text x=\"155\" y=\"45\" text-anchor=\"middle\">×8</text><rect x=\"180\" y=\"60\" width=\"50\" height=\"44\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"205\" y=\"91\" text-anchor=\"middle\" font-size=\"24\">6</text><text x=\"205\" y=\"45\" text-anchor=\"middle\">×7</text><rect x=\"230\" y=\"60\" width=\"50\" height=\"44\" fill=\"none\" stroke-width=\"3\" class=\"st-accent\"/><text x=\"255\" y=\"91\" text-anchor=\"middle\" font-size=\"24\" font-weight=\"bold\">?</text><text x=\"255\" y=\"45\" text-anchor=\"middle\">×6</text><rect x=\"280\" y=\"60\" width=\"50\" height=\"44\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"305\" y=\"91\" text-anchor=\"middle\" font-size=\"24\">0</text><text x=\"305\" y=\"45\" text-anchor=\"middle\">×5</text><rect x=\"330\" y=\"60\" width=\"50\" height=\"44\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"355\" y=\"91\" text-anchor=\"middle\" font-size=\"24\">6</text><text x=\"355\" y=\"45\" text-anchor=\"middle\">×4</text><rect x=\"380\" y=\"60\" width=\"50\" height=\"44\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"405\" y=\"91\" text-anchor=\"middle\" font-size=\"24\">1</text><text x=\"405\" y=\"45\" text-anchor=\"middle\">×3</text><rect x=\"430\" y=\"60\" width=\"50\" height=\"44\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"455\" y=\"91\" text-anchor=\"middle\" font-size=\"24\">5</text><text x=\"455\" y=\"45\" text-anchor=\"middle\">×2</text><rect x=\"480\" y=\"60\" width=\"50\" height=\"44\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"505\" y=\"91\" text-anchor=\"middle\" font-size=\"24\">2</text><text x=\"505\" y=\"45\" text-anchor=\"middle\">×1</text></g>"
    },
    push: {
      "prompt": "The first nine digits of another ISBN are <strong>0-8044-2957</strong>. What is the check digit?",
      "answer": "X. Multiplying by 10 down to 2 gives 0, 72, 0, 28, 24, 10, 36, 15, 14, a total of 199. The next multiple of 11 is 209, so the check digit must add 10, written X."
    },
    discuss: 'Why do you think the check uses 11, which can give an X, and not 10? (Hint: think about which numbers 11 can and cannot divide.)',
    notes: 'Eleven is prime, so a single wrong digit, or two neighbouring digits swapped, can never leave the total a multiple of 11. With 10 as the divisor, some errors would slip through. The ISBN above is a well-known worked example.',
    sources: [
      'International ISBN Agency: ISBN Users’ Manual',
      'ISO 2108: International Standard Book Number (ISBN)',
    ],
  },
  {
    slug: 'qr-code-versions',
    title: 'QR codes that survive a tear',
    hook: "How can a QR code still work when part of it is torn off or covered in mud?",
    theme: 'tech',
    topics: ['algebra', 'sequences'],
    level: 'ks3',
    story: [
      'In 1994 Masahiro Hara, an engineer at the Japanese company Denso Wave, invented the QR code. A car factory needed a better way to track parts, and ordinary barcodes held far too little. QR stands for “quick response”.',
      'A QR code is a square grid of black and white squares called <em>modules</em>. The smallest, version 1, is 21 modules wide and 21 tall. Each bigger version is 4 modules wider and taller than the one before.',
      'QR codes still work when part of them is dirty, torn or covered by a logo. That is because extra repair information is hidden in the pattern. At its strongest setting a QR code can lose about 30% of its data and still be read.',
    ],
    task: {
      prompt: '(a) How many modules are in a version 1 code (21 &times; 21)? And in version 2 (25 &times; 25)? (b) Write a formula for the width of version <em>n</em>. (c) The biggest code, version 40, has what width? How many modules does it have?',
      answer: '(a) 21 &times; 21 = <strong>441</strong> modules. 25 &times; 25 = <strong>625</strong>. (b) Each version adds 4, starting from 21 for version 1, so the width is 21 + 4(<em>n</em> &minus; 1) = <strong>4<em>n</em> + 17</strong>. Check: <em>n</em> = 2 gives 25. (c) Version 40 has width 4 &times; 40 + 17 = <strong>177</strong>. That is 177 &times; 177 = <strong>31,329</strong> modules.',
    },
    figure: {
      "kind": "svg",
      "viewBox": "0 0 560 280",
      "title": "The layout of the smallest QR code",
      "desc": "A square, 21 modules wide and 21 modules tall. Three of its corners, top left, top right and bottom left, each hold a large square made of a black ring round a black centre. A note says the three corner squares show which way up the code is.",
      "body": "<g font-size=\"23\"><rect x=\"70\" y=\"55\" width=\"210\" height=\"210\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><rect x=\"75\" y=\"60\" width=\"60\" height=\"60\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"10\"/><rect x=\"90\" y=\"75\" width=\"30\" height=\"30\" fill=\"currentColor\"/><rect x=\"215\" y=\"60\" width=\"60\" height=\"60\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"10\"/><rect x=\"230\" y=\"75\" width=\"30\" height=\"30\" fill=\"currentColor\"/><rect x=\"75\" y=\"200\" width=\"60\" height=\"60\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"10\"/><rect x=\"90\" y=\"215\" width=\"30\" height=\"30\" fill=\"currentColor\"/><path d=\"M 70 35 L 70 43 M 70 39 L 280 39 M 280 35 L 280 43\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"175\" y=\"31\" text-anchor=\"middle\">21 modules</text><path d=\"M 50 55 L 58 55 M 54 55 L 54 265 M 50 265 L 58 265\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"0\" y=\"0\" text-anchor=\"middle\" transform=\"translate(46 160) rotate(-90)\">21 modules</text><text x=\"305\" y=\"140\" text-anchor=\"start\">The three corner</text><text x=\"305\" y=\"165\" text-anchor=\"start\">squares show which</text><text x=\"305\" y=\"190\" text-anchor=\"start\">way up it is.</text></g>",
      "caption": "Version 1. The data squares are left out."
    },
    push: {
      "prompt": "Which is the first version with more than 10,000 modules?",
      "answer": "Version 21. The width is 4n + 17, and 100 &times; 100 = 10,000, so we need 4n + 17 > 100, that is n > 20.75. Version 21 is 101 modules wide: 10,201 modules."
    },
    discuss: 'Can you trust a QR code stuck on a poster? What should you check before you scan or tap?',
    notes: 'Some modules are fixed. The three big squares in the corners help the scanner find the code and which way up it is, so not every module holds data. The repair information uses an idea called a Reed-Solomon code.',
    sources: [
      'Denso Wave: the history of the QR code',
      'ISO/IEC 18004: QR Code bar code symbology specification',
    ],
  },
  {
    slug: 'rsa-two-primes-multiplied',
    title: 'RSA: easy to multiply, hard to undo',
    hook: 'Multiplying two numbers is quick. Is there a task where undoing it takes forever?',
    theme: 'tech',
    topics: ['number'],
    level: 'ks3',
    story: [
      'Whenever you shop online, secret codes protect your payment. Many of them rely on a surprising fact: it is easy to multiply two big prime numbers (numbers that only 1 and themselves divide into, like 7 or 13) together, but very hard to take the answer apart again.',
      'In 1977 three scientists at MIT in the USA, Ron Rivest, Adi Shamir and Leonard Adleman, turned this into a code named RSA after their initials. Anyone can use a public number to lock a message, but only someone who knows the two secret primes can unlock it.',
      'Years later it emerged that a British mathematician, Clifford Cocks, working in secret at GCHQ, had found the same idea in 1973. It was kept secret until 1997. Real RSA numbers have hundreds of digits.',
    ],
    task: {
      prompt: '(a) Work out 61 &times; 53. (b) Now go backwards. 3233 is the product of two primes, both between 50 and 70. The primes there are 53, 59, 61 and 67. Find the two. (c) Try 8633, the product of two primes between 80 and 100. The primes there are 83, 89 and 97.',
      answer: '(a) 61 &times; 53 = 3050 + 183 = <strong>3233</strong>. (b) Try each prime: 3233 &divide; 59 is about 54.8, not whole; 3233 &divide; 67 is about 48.25, not whole; 3233 &divide; 53 = 61 exactly. So 3233 = <strong>53 &times; 61</strong>. (c) 8633 &divide; 83 is about 104.01, not whole; 8633 &divide; 89 = 97 exactly. So 8633 = <strong>89 &times; 97</strong>. Going forwards takes one sum. Going backwards means trying primes one by one. With hundreds of digits, this takes longer than anyone could wait.',
    },
    figure: {
      "kind": "svg",
      "viewBox": "0 0 560 250",
      "title": "One way is easy, the other is hard",
      "desc": "Two rows. In the top row, 61 times 53 leads along an arrow to a question mark, labelled easy. In the bottom row, 8633 leads along an arrow to two question marks multiplied together, labelled hard.",
      "body": "<g font-size=\"24\"><rect x=\"30\" y=\"30\" width=\"170\" height=\"60\" rx=\"10\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"115\" y=\"70\" text-anchor=\"middle\" font-size=\"30\">61 × 53</text><line x1=\"215\" y1=\"60\" x2=\"339\" y2=\"60\" stroke=\"currentColor\" stroke-width=\"4\"/><polygon points=\"345,60 335.1,55.2 335.1,64.8\" fill=\"currentColor\"/><text x=\"280\" y=\"42\" text-anchor=\"middle\">easy</text><rect x=\"360\" y=\"30\" width=\"170\" height=\"60\" rx=\"10\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"445\" y=\"70\" text-anchor=\"middle\" font-size=\"30\">?</text><rect x=\"30\" y=\"150\" width=\"170\" height=\"60\" rx=\"10\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"115\" y=\"190\" text-anchor=\"middle\" font-size=\"30\">8633</text><line x1=\"215\" y1=\"180\" x2=\"339\" y2=\"180\" stroke=\"currentColor\" stroke-width=\"2\" stroke-dasharray=\"6 5\"/><polygon points=\"345,180 335.1,175.2 335.1,184.8\" fill=\"currentColor\"/><text x=\"280\" y=\"162\" text-anchor=\"middle\">hard</text><rect x=\"360\" y=\"150\" width=\"170\" height=\"60\" rx=\"10\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"445\" y=\"190\" text-anchor=\"middle\" font-size=\"30\">? × ?</text><text x=\"280\" y=\"240\" text-anchor=\"middle\">with huge numbers, nearly impossible</text></g>"
    },
    portraits: [
      {
        "src": "clifford-cocks.jpg",
        "width": 400,
        "height": 600,
        "alt": "A portrait photograph of Clifford Cocks, smiling, in a dark suit, white shirt and light blue tie, against a plain grey background.",
        "credit": "The Royal Society, via Wikimedia Commons (File:Clifford-Cocks-FRS.jpg), resized, licensed CC BY-SA 4.0, creativecommons.org/licenses/by-sa/4.0",
        "licence": "CC BY-SA",
        "caption": "Clifford Cocks"
      }
    ],
    push: {
      "prompt": "Here is a sneaky route. Notice that 8633 = 93<sup>2</sup> &minus; 4<sup>2</sup>, which is (93 &minus; 4)(93 + 4). Now find the two primes that multiply to make 10,403.",
      "answer": "101 and 103. 10,403 = 10,404 &minus; 1 = 102<sup>2</sup> &minus; 1<sup>2</sup> = (102 &minus; 1)(102 + 1). This works when the two primes are close together, so real RSA keys use primes that are far apart."
    },
    discuss: 'Cocks’s discovery stayed secret for 24 years. Should governments keep discoveries like this secret? Who gains and who loses?',
    notes: 'Rivest, Shamir and Adleman published their method in Communications of the ACM in 1978. Real keys use primes of hundreds of digits each. A computer can still multiply them in a blink.',
    sources: [
      'Simon Singh, The Code Book, Fourth Estate, 1999, chapter 6',
      'R. L. Rivest, A. Shamir and L. Adleman, A Method for Obtaining Digital Signatures and Public-Key Cryptosystems, Communications of the ACM, 1978',
    ],
  },
  {
    slug: 'pagerank-random-surfer',
    title: 'PageRank and the random surfer',
    hook: 'If you clicked links at random forever, which web page would you visit most?',
    theme: 'tech',
    topics: ['probability', 'number'],
    level: 'gcse',
    story: [
      'In the 1990s two students at Stanford University in California, Larry Page and Sergey Brin, wanted a better way to rank web pages in a search. Their idea was to treat each link as a vote: a page is important if important pages link to it.',
      'To measure it, they imagined a <em>random surfer</em> who clicks a link at random on every page. The pages the surfer visits most often are the most important. The score is called PageRank, partly named after Larry Page. Their company, Google, was set up in 1998.',
      'The real web has billions of pages, but the idea works on a tiny web too. The real PageRank also gives the surfer a small chance of jumping to a random page, so they never get stuck.',
    ],
    task: {
      prompt: 'A tiny web has three pages. Page A links to B and C. Page B links to C. Page C links to A. A surfer starts on A and, at each step, clicks one of the links on the page at random, all equally likely. (a) Where could they be after one click, and with what probabilities? (b) After two clicks? (c) After three clicks? (d) Which page do you think they visit most often in the long run?',
      answer: '(a) From A: B with probability ½, C with probability ½. (b) From B the surfer must go to C; from C the surfer must go to A. So after two clicks: C has ½ &times; 1 = ½, and A has ½ &times; 1 = ½, and B has 0. (c) From A (probability ½) they go to B or C with ¼ each; from C (probability ½) they go to A. So A ½, B ¼, C ¼. (d) A and C tie as the most visited. In the long run the chances stop changing from click to click. Every visit to A comes from C, so A = C. Half of A&rsquo;s visitors go to B, so B = A &divide; 2. The three add to 1: A + A &divide; 2 + A = 2.5 &times; A = 1, so A = 0.4. The surfer is on A 40% of the time, on C 40% and on B only 20%. B has just one link in (from A, which sends only half its visitors that way).',
    },
    figure: {
      "kind": "svg",
      "viewBox": "0 0 560 280",
      "title": "A tiny web of three pages",
      "desc": "Three pages, A, B and C, drawn as circles with arrows for links. A has two arrows out, one to B and one to C. B has one arrow out, to C. C has one arrow out, back to A. The surfer starts on A.",
      "body": "<g font-size=\"23\"><defs><marker id=\"pr-arrow\" viewBox=\"0 0 10 10\" refX=\"9\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0 0L10 5L0 10z\" fill=\"currentColor\"/></marker></defs><path d=\"M134 188.8Q195 135 256 81.2\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" marker-end=\"url(#pr-arrow)\"/><path d=\"M304 81.2Q365 135 426 188.8\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" marker-end=\"url(#pr-arrow)\"/><path d=\"M141.1 202.7Q280 170 418.9 202.7\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" marker-end=\"url(#pr-arrow)\"/><path d=\"M418.9 217.3Q280 250 141.1 217.3\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" marker-end=\"url(#pr-arrow)\"/><circle cx=\"110\" cy=\"210\" r=\"30\" class=\"st-soft\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"110\" y=\"216\" text-anchor=\"middle\"><tspan font-weight=\"bold\">A</tspan></text><circle cx=\"280\" cy=\"60\" r=\"30\" class=\"st-soft\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"280\" y=\"66\" text-anchor=\"middle\"><tspan font-weight=\"bold\">B</tspan></text><circle cx=\"450\" cy=\"210\" r=\"30\" class=\"st-soft\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"450\" y=\"216\" text-anchor=\"middle\"><tspan font-weight=\"bold\">C</tspan></text><text x=\"110\" y=\"262\" text-anchor=\"middle\"><tspan>start</tspan></text></g>"
    },
    push: {
      "prompt": "Add one link from C to B, so C now links to A and B. Which page is now visited most in the long run?",
      "answer": "C, with B second. Let A = a. Then A = C &divide; 2 gives C = 2a. B = A &divide; 2 + C &divide; 2 = 1.5a. Check: C = A &divide; 2 + B = 2a. The total is 4.5a = 1, so A = 2/9, B = 1/3 and C = 4/9. One new link lifts B above A."
    },
    discuss: 'If importance comes from links, how could someone cheat? How could a search engine try to stop them?',
    notes: 'The long-run answer comes from asking that the probabilities stay the same after a click: A = C, B = A/2 and C = A/2 + B, and the three add to 1. Students can discover it by continuing the table for several more clicks.',
    sources: [
      'Sergey Brin and Lawrence Page, The Anatomy of a Large-Scale Hypertextual Web Search Engine, 1998',
      'Lawrence Page, Sergey Brin, Rajeev Motwani and Terry Winograd, The PageRank Citation Ranking: Bringing Order to the Web, Stanford, 1999',
    ],
  },
  {
    slug: 'huffman-coding-shorter-files',
    title: 'Huffman and the exam he dodged',
    hook: 'How do computers squeeze a file smaller without losing anything?',
    theme: 'tech',
    topics: ['statistics', 'number'],
    level: 'ks3',
    story: [
      'Every photo, song or video you send is squeezed to make it smaller. One neat method began with a student and an exam. In 1951 David Huffman was a graduate student at MIT. His professor, Robert Fano, let the class choose: sit the final exam, or write a paper on finding the most efficient code.',
      'The story goes that Huffman was about to give up and revise for the exam when the answer came to him, better than his professor’s own method.',
      'His idea works like Morse code: give common letters short codes and rare letters long ones. One rule matters. No code may be the start of another, or the receiver could not tell where each letter ends. Huffman coding is still used inside many file types, including ZIP files and JPEG pictures.',
    ],
    task: {
      prompt: 'A message of 100 letters uses only A, B, C and D. A appears 50 times, B 25 times, C 15 times and D 10 times. A plain code gives each letter 2 bits (0s and 1s). Huffman gives A = <strong>0</strong>, B = <strong>10</strong>, C = <strong>110</strong>, D = <strong>111</strong>. (a) How many bits does the plain code need for the message? (b) And the Huffman code? (c) What percentage is saved? (d) Decode <strong>0111010</strong>.',
      answer: '(a) 100 &times; 2 = <strong>200 bits</strong>. (b) 50 &times; 1 + 25 &times; 2 + 15 &times; 3 + 10 &times; 3 = 50 + 50 + 45 + 30 = <strong>175 bits</strong>. (c) Saving 25 bits out of 200 is 25 &divide; 200 = <strong>12.5%</strong>. (d) Read from the left: 0 = A, then 111 = D, then 0 = A, then 10 = B. The message is <strong>ADAB</strong>. Only one way to read it works, because no code starts another.',
    },
    figure: {
      "kind": "svg",
      "viewBox": "0 0 560 250",
      "title": "Huffman’s code as a tree",
      "desc": "A branching diagram read from the top. At each fork the left branch is labelled 0 and the right branch is labelled 1. The first fork leads left to A. Going right leads to a second fork: left to B, right to a third fork, which leads left to C and right to D.",
      "body": "<g font-size=\"23\"><line x1=\"280\" y1=\"30\" x2=\"180\" y2=\"82\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"280\" y1=\"30\" x2=\"380\" y2=\"90\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"380\" y1=\"90\" x2=\"300\" y2=\"142\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"380\" y1=\"90\" x2=\"460\" y2=\"150\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"460\" y1=\"150\" x2=\"400\" y2=\"202\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"460\" y1=\"150\" x2=\"520\" y2=\"202\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"220\" y=\"48\" text-anchor=\"middle\">0</text><text x=\"340\" y=\"50\" text-anchor=\"middle\">1</text><text x=\"328\" y=\"108\" text-anchor=\"middle\">0</text><text x=\"432\" y=\"112\" text-anchor=\"middle\">1</text><text x=\"418\" y=\"170\" text-anchor=\"middle\">0</text><text x=\"504\" y=\"170\" text-anchor=\"middle\">1</text><circle cx=\"280\" cy=\"30\" r=\"5\" fill=\"currentColor\"/><circle cx=\"380\" cy=\"90\" r=\"5\" fill=\"currentColor\"/><circle cx=\"460\" cy=\"150\" r=\"5\" fill=\"currentColor\"/><rect x=\"162\" y=\"82\" width=\"36\" height=\"36\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"180\" y=\"108\" text-anchor=\"middle\" font-weight=\"bold\">A</text><rect x=\"282\" y=\"142\" width=\"36\" height=\"36\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"300\" y=\"168\" text-anchor=\"middle\" font-weight=\"bold\">B</text><rect x=\"382\" y=\"202\" width=\"36\" height=\"36\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"400\" y=\"228\" text-anchor=\"middle\" font-weight=\"bold\">C</text><rect x=\"502\" y=\"202\" width=\"36\" height=\"36\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"520\" y=\"228\" text-anchor=\"middle\" font-weight=\"bold\">D</text></g>",
      "caption": "Start at the top. Follow the 0s and 1s until you reach a letter, then start again."
    },
    push: {
      "prompt": "A student invents the codes A = 0, B = 1, C = 00. What goes wrong when the receiver gets <strong>001</strong>?",
      "answer": "It could be AAB or CB, so nobody can tell. The code for A is the start of the code for C, which Huffman’s rule forbids."
    },
    discuss: 'Huffman coding squeezes a file without losing anything. A different kind of squeezing, as in a JPEG photo, throws away detail you will not notice. When is each one the right choice?',
    notes: 'To build the codes, repeatedly join the two least common items: D and C (10 + 15 = 25), then that with B (25 + 25 = 50), then with A. Each step adds one bit to the codes inside it. Huffman published his method in 1952.',
    sources: [
      'Gary Stix, Profile: David A. Huffman, Scientific American, September 1991',
      'D. A. Huffman, A Method for the Construction of Minimum-Redundancy Codes, Proceedings of the IRE, 1952',
    ],
  },
  {
    slug: 'first-digital-photo-pixels',
    title: 'The first digital photo: 176 by 176',
    hook: 'The first digital photograph had fewer pixels than the icon on your phone. How many?',
    theme: 'tech',
    topics: ['number', 'ratio'],
    level: 'ks3',
    story: [
      'A screen is a grid of tiny coloured dots called <em>pixels</em>. Zoom in far enough on any digital photo and you will see them as squares.',
      'The first digital photograph was made in 1957 by Russell Kirsch and his team at the US National Bureau of Standards. They built a scanner to turn a printed photograph into numbers a computer could store. The picture was of Kirsch’s baby son, Walden, and it was just 176 pixels wide and 176 pixels tall.',
      'Today a phone camera may take pictures 4000 pixels wide and 3000 tall. A full HD television screen is 1920 pixels wide and 1080 tall.',
    ],
    task: {
      prompt: '(a) How many pixels were in Kirsch’s photo (176 &times; 176)? (b) How many pixels in a 4000 &times; 3000 phone photo? About how many times as many as Kirsch’s? (c) Write the ratio 1920 : 1080 in its simplest form. Do the same for 4000 : 3000.',
      answer: '(a) 176 &times; 176 = <strong>30,976</strong> pixels. (b) 4000 &times; 3000 = 12,000,000 pixels, a “12 megapixel” photo. 12,000,000 &divide; 30,976 is about <strong>387</strong>, so nearly 400 times as many. (c) Divide 1920 and 1080 by 120: 1920 : 1080 = <strong>16 : 9</strong>. Divide 4000 and 3000 by 1000: 4000 : 3000 = <strong>4 : 3</strong>. That is why a phone photo has a different shape from a television picture.',
    },
    figure: {
      "kind": "svg",
      "viewBox": "0 0 560 330",
      "title": "Three pictures, to the same scale",
      "desc": "Three rectangles drawn to the same scale. The largest is a phone photo, 4000 by 3000 pixels. A smaller one inside it is a full HD screen, 1920 by 1080. The tiny square in the corner is Kirsch’s photo, 176 by 176.",
      "body": "<g font-size=\"24\"><rect x=\"20\" y=\"15\" width=\"400\" height=\"300\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><rect x=\"20\" y=\"207\" width=\"192\" height=\"108\" class=\"st-soft\" stroke=\"currentColor\" stroke-width=\"2\"/><rect x=\"20\" y=\"297.4\" width=\"17.6\" height=\"17.6\" class=\"st-accent-fill\"/><text x=\"220\" y=\"60\" text-anchor=\"middle\" font-weight=\"bold\">4000 × 3000</text><text x=\"116\" y=\"190\" text-anchor=\"middle\">1920 × 1080</text><line x1=\"235\" y1=\"280\" x2=\"48\" y2=\"303.3\" stroke=\"currentColor\" stroke-width=\"2\"/><polygon points=\"42,304 52.4,307.5 51.2,298\" fill=\"currentColor\"/><text x=\"215\" y=\"262\">Kirsch: 176 × 176</text><text x=\"430\" y=\"45\">phone</text><text x=\"430\" y=\"225\">HD screen</text><line x1=\"212\" y1=\"220\" x2=\"425\" y2=\"220\" stroke=\"currentColor\" stroke-width=\"1\" stroke-dasharray=\"6 5\"/></g>",
      "caption": "Each pixel is shown at the same tiny size."
    },
    push: {
      "prompt": "If every pixel were a 1 mm square, how big would each of the three pictures be?",
      "answer": "Kirsch’s photo would be 17.6 cm square, smaller than a sheet of paper. The HD picture would be 1.92 m by 1.08 m, about a door. The phone photo would be 4 m by 3 m, about a small room’s wall."
    },
    discuss: 'Does a photo with more pixels always look better? What else matters about a picture?',
    notes: 'Kirsch’s picture was made on the SEAC computer, one of the first in the US. Practical version: draw a 10 &times; 10 grid and colour squares to make a picture, then repeat on a 20 &times; 20 grid and compare the detail.',
    sources: [
      'National Institute of Standards and Technology: the first digital image, Russell Kirsch, 1957',
    ],
  },
  {
    slug: 'gps-circles-and-signals',
    title: 'How your phone finds you',
    hook: 'Your phone knows where you are in a field with no signs. Where does it get that from?',
    theme: 'tech',
    topics: ['geometry', 'ratio'],
    level: 'ks3',
    story: [
      'GPS uses a fleet of about 30 satellites, orbiting (circling) Earth at a height of about 20,200 kilometres. Each one constantly broadcasts its position and the exact time the signal left.',
      'Radio signals travel at the speed of light, nearly 300,000 kilometres every second. Your phone notes how long each signal took to arrive, and so how far away each satellite is. One distance puts you somewhere on a sphere around that satellite. Two spheres overlap in a circle. Three overlap at two points, and a fourth satellite helps to correct your phone’s clock.',
      'All this needs astonishing clocks. The satellites carry atomic clocks, and Einstein’s theory of relativity is needed to keep them right.',
    ],
    task: {
      prompt: 'Try it on a flat map, with towers instead of satellites. Tower A is at (0, 0) and tower B is at (6, 0), and you are 5 km from each. (a) Where could you be? (Hint: you must be halfway across, so draw a right-angled triangle with a hypotenuse of 5 km.) (b) A third tower C at (3, 10) is 6 km from you. Where are you now?',
      parts: [
        'A signal comes from a satellite directly overhead, 20,200 km away. Light travels at 300,000 km every second. How long does the signal take?',
        'Your phone’s clock is wrong by one millionth of a second (0.000001 s). How far wrong is the distance it works out?',
      ],
      answer: '(a) You are on the line halfway between the towers, x = 3, because the distances to A and B are equal. The triangle from the midpoint (3, 0) to A has sides 3 and 5, so the height is 4 (a 3-4-5 triangle). So you are at <strong>(3, 4) or (3, &minus;4)</strong>. (b) Tower C at (3, 10) is 6 km from (3, 4) but 14 km from (3, &minus;4), so you are at <strong>(3, 4)</strong>. Time: 20,200 &divide; 300,000 = about <strong>0.067 seconds</strong>, one fifteenth of a second. Clock error: 300,000 km/s &times; 0.000001 s = 0.3 km = <strong>300 metres</strong>.',
    },
    figure: {
      "kind": "svg",
      "viewBox": "0 0 560 270",
      "title": "Three towers on a grid",
      "desc": "A pair of x and y axes with marks every 1 km. Tower A is at the origin (0, 0), tower B at (6, 0) on the x axis, and tower C at (3, 10), high above the middle of A and B.",
      "body": "<g font-size=\"23\"><line x1=\"220\" y1=\"226\" x2=\"220\" y2=\"234\" stroke=\"currentColor\" stroke-width=\"1\"/><line x1=\"240\" y1=\"226\" x2=\"240\" y2=\"234\" stroke=\"currentColor\" stroke-width=\"1\"/><line x1=\"260\" y1=\"226\" x2=\"260\" y2=\"234\" stroke=\"currentColor\" stroke-width=\"1\"/><line x1=\"280\" y1=\"226\" x2=\"280\" y2=\"234\" stroke=\"currentColor\" stroke-width=\"1\"/><line x1=\"300\" y1=\"226\" x2=\"300\" y2=\"234\" stroke=\"currentColor\" stroke-width=\"1\"/><line x1=\"320\" y1=\"226\" x2=\"320\" y2=\"234\" stroke=\"currentColor\" stroke-width=\"1\"/><line x1=\"340\" y1=\"226\" x2=\"340\" y2=\"234\" stroke=\"currentColor\" stroke-width=\"1\"/><line x1=\"360\" y1=\"226\" x2=\"360\" y2=\"234\" stroke=\"currentColor\" stroke-width=\"1\"/><line x1=\"196\" y1=\"210\" x2=\"204\" y2=\"210\" stroke=\"currentColor\" stroke-width=\"1\"/><line x1=\"196\" y1=\"190\" x2=\"204\" y2=\"190\" stroke=\"currentColor\" stroke-width=\"1\"/><line x1=\"196\" y1=\"170\" x2=\"204\" y2=\"170\" stroke=\"currentColor\" stroke-width=\"1\"/><line x1=\"196\" y1=\"150\" x2=\"204\" y2=\"150\" stroke=\"currentColor\" stroke-width=\"1\"/><line x1=\"196\" y1=\"130\" x2=\"204\" y2=\"130\" stroke=\"currentColor\" stroke-width=\"1\"/><line x1=\"196\" y1=\"110\" x2=\"204\" y2=\"110\" stroke=\"currentColor\" stroke-width=\"1\"/><line x1=\"196\" y1=\"90\" x2=\"204\" y2=\"90\" stroke=\"currentColor\" stroke-width=\"1\"/><line x1=\"196\" y1=\"70\" x2=\"204\" y2=\"70\" stroke=\"currentColor\" stroke-width=\"1\"/><line x1=\"196\" y1=\"50\" x2=\"204\" y2=\"50\" stroke=\"currentColor\" stroke-width=\"1\"/><line x1=\"196\" y1=\"30\" x2=\"204\" y2=\"30\" stroke=\"currentColor\" stroke-width=\"1\"/><line x1=\"160\" y1=\"230\" x2=\"380\" y2=\"230\" stroke=\"currentColor\" stroke-width=\"1.5\"/><line x1=\"200\" y1=\"250\" x2=\"200\" y2=\"10\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"388\" y=\"224\" text-anchor=\"start\"><tspan>x</tspan></text><text x=\"212\" y=\"26\" text-anchor=\"start\"><tspan>y</tspan></text><circle cx=\"200\" cy=\"230\" r=\"6\" class=\"st-accent-fill\" fill=\"currentColor\"/><circle cx=\"320\" cy=\"230\" r=\"6\" class=\"st-accent-fill\" fill=\"currentColor\"/><circle cx=\"260\" cy=\"30\" r=\"6\" class=\"st-accent-fill\" fill=\"currentColor\"/><text x=\"190\" y=\"256\" text-anchor=\"end\"><tspan>A (0, 0)</tspan></text><text x=\"330\" y=\"256\" text-anchor=\"start\"><tspan>B (6, 0)</tspan></text><text x=\"272\" y=\"35\" text-anchor=\"start\"><tspan>C (3, 10)</tspan></text></g>"
    },
    push: {
      "prompt": "Using only towers A and B, what happens if you are 3 km from each? And if you are 2 km from each?",
      "answer": "3 km each: exactly one place, (3, 0), because the two circles only touch. 2 km each: nowhere, since the towers are 6 km apart and 2 + 2 is less than 6, so your measurements must be wrong."
    },
    discuss: 'GPS can tell your phone where you are, and tell others too. What are the good and bad sides of being easy to locate?',
    notes: 'Without allowing for relativity, the satellite clocks would drift by about 38 millionths of a second a day, which would put positions out by more than 10 km a day. That is a good fact for the board: tiny errors in time become big errors in distance.',
    sources: [
      'GPS.gov: how GPS works, and the space segment',
      'Neil Ashby, Relativity in the Global Positioning System, Living Reviews in Relativity, 2003',
      'Neil Ashby, Relativity and the Global Positioning System, Physics Today, May 2002',
    ],
  },
  {
    slug: 'how-a-computer-adds-in-binary',
    title: 'How a computer adds',
    hook: 'A computer is only switches. How can switches add numbers?',
    theme: 'tech',
    topics: ['number', 'logic'],
    level: 'ks3',
    story: [
      'A computer has no idea what a number is. Inside are billions of tiny switches, each either on or off. Yet it can add. How?',
      'In 1854 George Boole, a professor in Cork in Ireland, wrote a book on the laws of thought, in which statements are true or false and can be joined with words like AND and OR. In 1937 Claude Shannon, a student at MIT, saw that switches could do Boole’s logic: two switches in a row act as AND, side by side as OR.',
      'So switches can add. To add two binary digits, use two rules. The digit to write is 1 only if <em>exactly one</em> of the two digits is 1. The digit to carry is 1 only if <em>both</em> digits are 1.',
    ],
    task: {
      prompt: '(a) Use the rules to fill in 0 + 0, 0 + 1, 1 + 0 and 1 + 1: what digit do you write, and what do you carry? (b) Add 1011 and 0110 in binary, carrying as you do in a column sum. (c) Check by changing them to ordinary numbers.',
      parts: ['Add 111 and 1 in binary. What do you notice about the carries?'],
      answer: '(a) 0 + 0: write 0, carry 0. 0 + 1: write 1, carry 0. 1 + 0: write 1, carry 0. 1 + 1: write 0, carry 1 (that is 10 in binary, two). (b) From the right: 1 + 0 = 1. 1 + 1 = 0, carry 1. 0 + 1 + 1 (the carry) = 0, carry 1. 1 + 0 + 1 (the carry) = 0, carry 1. The last carry becomes a new digit: <strong>10001</strong>. (c) 1011 is 11 and 0110 is 6; 11 + 6 = 17 and 10001 = 16 + 1 = 17. It matches. Also, 111 + 1 = <strong>1000</strong> (7 + 1 = 8): the carry ripples all the way along.',
    },
    figure: {
      "kind": "svg",
      "viewBox": "0 0 560 230",
      "title": "1011 + 0110, set out in columns",
      "desc": "A column addition. The top number is 1 0 1 1 and the number under it is 0 1 1 0. There is a row of empty boxes above for the carries and a row of five empty boxes below the line for the answer.",
      "body": "<g font-size=\"23\"><text x=\"150\" y=\"57\" text-anchor=\"end\">carry</text><rect x=\"168\" y=\"38\" width=\"24\" height=\"24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><rect x=\"162\" y=\"182\" width=\"36\" height=\"36\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><rect x=\"218\" y=\"38\" width=\"24\" height=\"24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><rect x=\"212\" y=\"182\" width=\"36\" height=\"36\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><rect x=\"268\" y=\"38\" width=\"24\" height=\"24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><rect x=\"262\" y=\"182\" width=\"36\" height=\"36\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><rect x=\"318\" y=\"38\" width=\"24\" height=\"24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><rect x=\"312\" y=\"182\" width=\"36\" height=\"36\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><rect x=\"368\" y=\"38\" width=\"24\" height=\"24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><rect x=\"362\" y=\"182\" width=\"36\" height=\"36\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"230\" y=\"110\" text-anchor=\"middle\" font-size=\"30\">1</text><text x=\"280\" y=\"110\" text-anchor=\"middle\" font-size=\"30\">0</text><text x=\"330\" y=\"110\" text-anchor=\"middle\" font-size=\"30\">1</text><text x=\"380\" y=\"110\" text-anchor=\"middle\" font-size=\"30\">1</text><text x=\"230\" y=\"155\" text-anchor=\"middle\" font-size=\"30\">0</text><text x=\"280\" y=\"155\" text-anchor=\"middle\" font-size=\"30\">1</text><text x=\"330\" y=\"155\" text-anchor=\"middle\" font-size=\"30\">1</text><text x=\"380\" y=\"155\" text-anchor=\"middle\" font-size=\"30\">0</text><text x=\"130\" y=\"155\" text-anchor=\"middle\" font-size=\"30\">+</text><line x1=\"120\" y1=\"168\" x2=\"410\" y2=\"168\" stroke=\"currentColor\" stroke-width=\"2\"/></g>"
    },
    portraits: [
      {
        "src": "claude-shannon.jpg",
        "width": 284,
        "height": 400,
        "alt": "A black-and-white photograph of Claude Shannon: a man with grey swept-back hair, in a dark jacket and tie, leaning forward on his arms and looking at the camera, with racks of electronic equipment behind him.",
        "caption": "Claude Shannon",
        "credit": "Konrad Jacobs, Oberwolfach Photo Collection, via Wikimedia Commons (File:ClaudeShannon MFO3807.jpg), licensed CC BY-SA 2.0 Germany, creativecommons.org/licenses/by-sa/2.0/de",
        "licence": "CC BY-SA"
      }
    ],
    push: {
      "prompt": "Add 1011 to itself. Compare the answer with 1011. What does doubling do to a binary number?",
      "answer": "1011 + 1011 = 10110. Doubling moves every digit one place to the left and puts a 0 at the end, as multiplying by 10 does in ordinary numbers. (11 + 11 = 22.)"
    },
    discuss: 'Switches do the work, but someone had to decide what the switches should do. Is a computer clever, or just very fast?',
    notes: 'Shannon’s thesis used relay switches; modern chips use transistors, but the logic is the same. The rules above are the XOR and AND gates.',
    sources: [
      'MacTutor History of Mathematics archive, University of St Andrews: George Boole biography',
      'Claude Shannon, A Symbolic Analysis of Relay and Switching Circuits, MIT master’s thesis, 1937',
      'Jimmy Soni and Rob Goodman, A Mind at Play, Simon and Schuster, 2017',
    ],
  },
  {
    slug: 'moores-law-doubling-chips',
    title: 'Moore’s law: doubling every two years',
    hook: 'A chip in 1971 had 2,300 switches. If that doubled every two years, what would it be in 2011?',
    theme: 'tech',
    topics: ['sequences', 'number'],
    level: 'ks3',
    story: [
      'In 1965 Gordon Moore, who later helped to found the chip company Intel, wrote a short magazine article. He noticed that the number of components that could be fitted on a computer chip had been doubling about every year. He guessed it would continue for ten years.',
      'In 1975 he changed it to doubling about every two years. People call this Moore’s law, though it is not a law of nature, just a trend that the industry managed to keep up for decades.',
      'In 1971 Intel’s first microprocessor, the 4004, had about 2,300 transistors, tiny switches. Doubling grows astonishingly fast. Remember that 2<sup>10</sup> = 1024, which is close to 1000.',
    ],
    task: {
      prompt: 'Suppose the number of transistors on a chip doubled every two years, starting at 2,300 in 1971. (a) How many doublings happen in 40 years? (b) Use 2<sup>10</sup> being about 1000 to estimate 2<sup>20</sup>. (c) Estimate the number of transistors in 2011.',
      parts: ['Now suppose that, instead of doubling, the number only grew by 2,300 every two years. How many transistors in 2011?'],
      answer: '(a) 40 &divide; 2 = <strong>20 doublings</strong>. (b) 2<sup>20</sup> = 2<sup>10</sup> &times; 2<sup>10</sup>, about 1000 &times; 1000 = a million (exactly 1,048,576). (c) 2,300 &times; about a million is about <strong>2.4 billion</strong> (exactly 2,300 &times; 1,048,576 = 2,411,724,800). Adding 2,300 each time: 2,300 + 20 &times; 2,300 = <strong>48,300</strong>. Doubling gives about 50,000 times as many as adding the same amount each time.',
    },
    figure: {
      kind: 'photo',
      src: 'intel-4004.jpg',
      width: 800,
      height: 533,
      alt: 'A small computer chip from 1971: a white ceramic block with a gold lid marked C4004, and a row of gold legs along each long side.',
      caption: 'The Intel 4004 of 1971, with about 2,300 transistors.',
      credit: 'Thomas Nguyen, via Wikimedia Commons (File:Intel C4004.jpg), resized, licensed CC BY-SA 4.0, creativecommons.org/licenses/by-sa/4.0',
      licence: 'CC BY-SA',
    },
    push: {
      "prompt": "Suppose the doubling had happened every year, as Moore first saw, not every two years. How many times more transistors would that give by 2011?",
      "answer": "About a million times more. There would be 40 doublings, not 20, and 2<sup>40</sup> &divide; 2<sup>20</sup> = 2<sup>20</sup> &asymp; 1,000,000."
    },
    discuss: 'Nothing can double for ever. What might stop chips shrinking? What do you think will come next?',
    notes: 'Real chips in 2011 held a few billion transistors, so the trend held up well. Transistors are now only a few atoms wide, and the doubling has slowed in recent years. Compare with the rice-on-a-chessboard puzzle.',
    sources: [
      'Gordon E. Moore, Cramming more components onto integrated circuits, Electronics, 19 April 1965',
      'Computer History Museum: the Intel 4004 microprocessor, 1971',
    ],
  },
  {
    slug: 'spam-filter-word-counts',
    title: 'How a spam filter learns',
    hook: 'An email contains the word “free”. How likely is it to be spam?',
    theme: 'tech',
    topics: ['statistics', 'probability', 'ratio'],
    level: 'ks3',
    story: [
      '<em>Spam</em> is unwanted email sent in huge numbers: adverts, tricks and scams. Nobody wants to sort it by hand, so email programs do it for us.',
      'In August 2002 the programmer Paul Graham published an essay called “A Plan for Spam”. His idea was to let the computer count. Take lots of emails that people have already sorted into spam and not spam. For each word, count how often it turns up in each pile. Some words are much more common in spam.',
      'When a new email arrives, the filter looks at its words and works out how likely it is to be spam. Filters like this spread quickly, and counting words is still part of how many of them work.',
    ],
    task: {
      prompt: 'A filter learns from 1000 sorted emails: 400 are spam and 600 are not. The word “free” appears in 120 of the spam emails and in 30 of the others. (a) What percentage of the spam emails contain “free”? And of the others? (b) Write the ratio of spam to not-spam among all the emails that contain “free”, in its simplest form. (c) A new email contains “free”. Based on these counts, what is the probability that it is spam?',
      answer: '(a) 120 &divide; 400 = 0.3, so <strong>30%</strong> of spam. 30 &divide; 600 = 0.05, so <strong>5%</strong> of the others. (b) 120 : 30 = <strong>4 : 1</strong>. (c) 120 + 30 = 150 emails contain “free”, and 120 of them are spam: 120 &divide; 150 = <strong>0.8</strong>, or 80%. So “free” is a strong clue, but 1 in 5 of these emails is not spam at all.',
    },
    figure: {
      "kind": "svg",
      "viewBox": "0 0 560 225",
      "title": "Emails that contain the word free",
      "desc": "Two bars. The first stands for 400 spam emails, with a filled part for the 120 that contain the word free. The second stands for 600 emails that are not spam, with a small filled part for the 30 that contain the word free.",
      "body": "<g font-size=\"23\"><text x=\"40\" y=\"32\" text-anchor=\"start\">400 spam emails</text><rect x=\"40\" y=\"40\" width=\"240\" height=\"40\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><rect x=\"40\" y=\"40\" width=\"72\" height=\"40\" class=\"st-accent-fill\"/><text x=\"40\" y=\"104\" text-anchor=\"start\">120 contain “free”</text><text x=\"40\" y=\"142\" text-anchor=\"start\">600 emails that are not spam</text><rect x=\"40\" y=\"150\" width=\"360\" height=\"40\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><rect x=\"40\" y=\"150\" width=\"18\" height=\"40\" class=\"st-accent-fill\"/><text x=\"40\" y=\"214\" text-anchor=\"start\">30 contain “free”</text></g>"
    },
    push: {
      "prompt": "The word “meeting” appears in 8 of the spam emails and 240 of the others. A new email contains “meeting”. How likely is it to be spam?",
      "answer": "About 3%: 8 &divide; (8 + 240) = 8 &divide; 248. Some words are evidence <em>against</em> spam."
    },
    discuss: 'Which is worse: a spam email that gets through, or a real email from a friend that is wrongly thrown away? How should that change how careful the filter is?',
    notes: 'The counts are made up. Real filters combine the clues from many words, not just one. Graham argued that wrongly binning a real email is far worse than letting a spam through, which links well to the discussion question.',
    sources: [
      'Paul Graham, A Plan for Spam, essay, August 2002',
    ],
  },
  {
    slug: 'passwords-how-many-combinations',
    title: 'How many passwords are there?',
    hook: 'A 4-digit PIN can be guessed in a blink. How much harder is a 12-character password?',
    theme: 'tech',
    topics: ['number', 'algebra'],
    level: 'ks3',
    story: [
      'A computer can try millions of guesses every second, so a password has to be hard to guess. In 2019 the UK’s National Cyber Security Centre looked at passwords from accounts that had been hacked. The most common was “123456”, used on more than 23 million accounts.',
      'Passwords like that fall at once, because attackers try the most popular ones first. But what about passwords that look random? Then it is all about counting. Every extra character multiplies the number of possibilities.',
      'Imagine a hacker’s computer that can try one billion passwords every second.',
    ],
    task: {
      prompt: '(a) How many different 4-digit PINs are there? And 6-digit? (b) How many passwords of 8 lower-case letters are there (26<sup>8</sup>)? (c) How long would the hacker’s computer take to try them all? (d) Now allow capitals, lower-case letters and digits, 62 characters. How many passwords of length 8 (62<sup>8</sup> = 218,340,105,584,896)? How long to try them all? (e) 62<sup>12</sup> is about 3.2 &times; 10<sup>21</sup>. Estimate the time for 12 characters.',
      answer: '(a) 10 &times; 10 &times; 10 &times; 10 = <strong>10,000</strong>; for six digits, <strong>1,000,000</strong>. (b) 26<sup>8</sup> = <strong>208,827,064,576</strong>, about 209 billion. (c) 208.8 billion &divide; 1 billion per second is about 209 seconds, around <strong>3.5 minutes</strong>. (d) 218,340,105,584,896 &divide; 1 billion = about 218,340 seconds. A day has 86,400 seconds, and 218,340 &divide; 86,400 is about 2.5, so about <strong>2.5 days</strong>. (e) 3.2 &times; 10<sup>21</sup> &divide; 10<sup>9</sup> = 3.2 &times; 10<sup>12</sup> seconds. A year is about 3.2 &times; 10<sup>7</sup> seconds, so the time is about 10<sup>5</sup> years: <strong>about 100,000 years</strong>.',
    },
    figure: {
      "kind": "svg",
      "viewBox": "0 0 560 240",
      "title": "Counting the choices",
      "desc": "Four boxes in a row for a PIN, each with 10 choices, joined by multiplication signs. Below, eight smaller boxes for a lower-case password, each with 26 choices.",
      "body": "<g font-size=\"24\"><text x=\"280\" y=\"30\" text-anchor=\"middle\">a 4-digit PIN</text><rect x=\"110\" y=\"45\" width=\"70\" height=\"60\" rx=\"8\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"145\" y=\"85\" text-anchor=\"middle\" font-size=\"30\" font-weight=\"bold\">10</text><text x=\"190\" y=\"84\" text-anchor=\"middle\">×</text><rect x=\"200\" y=\"45\" width=\"70\" height=\"60\" rx=\"8\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"235\" y=\"85\" text-anchor=\"middle\" font-size=\"30\" font-weight=\"bold\">10</text><text x=\"280\" y=\"84\" text-anchor=\"middle\">×</text><rect x=\"290\" y=\"45\" width=\"70\" height=\"60\" rx=\"8\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"325\" y=\"85\" text-anchor=\"middle\" font-size=\"30\" font-weight=\"bold\">10</text><text x=\"370\" y=\"84\" text-anchor=\"middle\">×</text><rect x=\"380\" y=\"45\" width=\"70\" height=\"60\" rx=\"8\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"415\" y=\"85\" text-anchor=\"middle\" font-size=\"30\" font-weight=\"bold\">10</text><text x=\"280\" y=\"150\" text-anchor=\"middle\">8 lower-case letters</text><rect x=\"12\" y=\"165\" width=\"52\" height=\"56\" rx=\"8\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"38\" y=\"202\" text-anchor=\"middle\" font-size=\"26\">26</text><text x=\"72\" y=\"201\" text-anchor=\"middle\" font-size=\"22\">×</text><rect x=\"80\" y=\"165\" width=\"52\" height=\"56\" rx=\"8\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"106\" y=\"202\" text-anchor=\"middle\" font-size=\"26\">26</text><text x=\"140\" y=\"201\" text-anchor=\"middle\" font-size=\"22\">×</text><rect x=\"148\" y=\"165\" width=\"52\" height=\"56\" rx=\"8\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"174\" y=\"202\" text-anchor=\"middle\" font-size=\"26\">26</text><text x=\"208\" y=\"201\" text-anchor=\"middle\" font-size=\"22\">×</text><rect x=\"216\" y=\"165\" width=\"52\" height=\"56\" rx=\"8\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"242\" y=\"202\" text-anchor=\"middle\" font-size=\"26\">26</text><text x=\"276\" y=\"201\" text-anchor=\"middle\" font-size=\"22\">×</text><rect x=\"284\" y=\"165\" width=\"52\" height=\"56\" rx=\"8\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"310\" y=\"202\" text-anchor=\"middle\" font-size=\"26\">26</text><text x=\"344\" y=\"201\" text-anchor=\"middle\" font-size=\"22\">×</text><rect x=\"352\" y=\"165\" width=\"52\" height=\"56\" rx=\"8\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"378\" y=\"202\" text-anchor=\"middle\" font-size=\"26\">26</text><text x=\"412\" y=\"201\" text-anchor=\"middle\" font-size=\"22\">×</text><rect x=\"420\" y=\"165\" width=\"52\" height=\"56\" rx=\"8\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"446\" y=\"202\" text-anchor=\"middle\" font-size=\"26\">26</text><text x=\"480\" y=\"201\" text-anchor=\"middle\" font-size=\"22\">×</text><rect x=\"488\" y=\"165\" width=\"52\" height=\"56\" rx=\"8\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"514\" y=\"202\" text-anchor=\"middle\" font-size=\"26\">26</text></g>",
      "caption": "Each box shows how many choices there are."
    },
    push: {
      "prompt": "Which is harder to guess: 8 characters chosen from 62, or 12 lower-case letters? (Work out 26<sup>12</sup>, roughly.)",
      "answer": "The 12 lower-case letters, by a long way. 26<sup>12</sup> &asymp; 9.5 &times; 10<sup>16</sup>, but 62<sup>8</sup> &asymp; 2.2 &times; 10<sup>14</sup>, about 440 times fewer. Length beats fancy characters."
    },
    discuss: 'People choose passwords they can remember, which makes them easier to guess. How could you make one that is hard to guess and easy to remember?',
    notes: 'These figures assume a hacker tries every possibility. Real attackers try common words and patterns first, which is why a long random password beats a short “clever” one. The speed of one billion a second is only an example.',
    sources: [
      'National Cyber Security Centre (UK): Top 100,000 passwords breach analysis, April 2019',
      'National Cyber Security Centre (UK): Three random words guidance',
    ],
  },
  {
    slug: 'captcha-are-you-a-robot',
    title: 'CAPTCHA: prove you are not a robot',
    hook: 'A robot guesses at random. What are its chances of passing a test made for humans?',
    theme: 'tech',
    topics: ['probability', 'number'],
    level: 'ks3',
    story: [
      'Have you ever picked all the squares with traffic lights, or typed in some wobbly letters? That is a CAPTCHA. The name stands for “Completely Automated Public Turing test to tell Computers and Humans Apart”. The idea came from Luis von Ahn, Manuel Blum and colleagues at Carnegie Mellon University in the USA around 2000, and their paper on it appeared in 2003.',
      'Early ones showed stretched words that people could read and software could not. Later, a version called reCAPTCHA showed words from old scanned books and newspapers. Millions of people’s answers helped to turn them into text that computers could search. Google bought reCAPTCHA in 2009.',
      'A CAPTCHA only works if a robot is very unlikely to pass by luck. That is a question about probability.',
    ],
    task: {
      prompt: 'A grid has 9 squares. Each square is either right to click or not, and a robot guesses each square independently, with a probability of 1/2 of choosing correctly. (a) What is the probability that the robot gets all 9 right? (b) A different CAPTCHA shows 6 random capital letters. A robot guessing every letter at random has a 1/26 chance for each. What is the chance of getting all 6? (c) A robot tries the grid test 1000 times. About how many times will it pass? Is the test safe?',
      answer: '(a) (1/2)<sup>9</sup> = 1/512, about <strong>0.2%</strong>. (b) 1/26<sup>6</sup> = 1 in 308,915,776, about <strong>1 in 309 million</strong>. (c) 1000 &divide; 512 is about <strong>2</strong>. A robot that can try 1000 times in a few seconds would pass about twice. So the grid test is only safe if sites also limit the number of tries or look at other signs.',
    },
    figure: {
      "kind": "svg",
      "viewBox": "0 0 560 300",
      "title": "A grid test",
      "desc": "A three by three grid of nine empty squares, with a question mark in each, standing for squares that are either right or wrong to click.",
      "body": "<g font-size=\"24\"><rect x=\"165\" y=\"20\" width=\"70\" height=\"70\" rx=\"6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"200\" y=\"66\" text-anchor=\"middle\" font-size=\"30\">?</text><rect x=\"245\" y=\"20\" width=\"70\" height=\"70\" rx=\"6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"280\" y=\"66\" text-anchor=\"middle\" font-size=\"30\">?</text><rect x=\"325\" y=\"20\" width=\"70\" height=\"70\" rx=\"6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"360\" y=\"66\" text-anchor=\"middle\" font-size=\"30\">?</text><rect x=\"165\" y=\"100\" width=\"70\" height=\"70\" rx=\"6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"200\" y=\"146\" text-anchor=\"middle\" font-size=\"30\">?</text><rect x=\"245\" y=\"100\" width=\"70\" height=\"70\" rx=\"6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"280\" y=\"146\" text-anchor=\"middle\" font-size=\"30\">?</text><rect x=\"325\" y=\"100\" width=\"70\" height=\"70\" rx=\"6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"360\" y=\"146\" text-anchor=\"middle\" font-size=\"30\">?</text><rect x=\"165\" y=\"180\" width=\"70\" height=\"70\" rx=\"6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"200\" y=\"226\" text-anchor=\"middle\" font-size=\"30\">?</text><rect x=\"245\" y=\"180\" width=\"70\" height=\"70\" rx=\"6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"280\" y=\"226\" text-anchor=\"middle\" font-size=\"30\">?</text><rect x=\"325\" y=\"180\" width=\"70\" height=\"70\" rx=\"6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"360\" y=\"226\" text-anchor=\"middle\" font-size=\"30\">?</text><text x=\"280\" y=\"288\" text-anchor=\"middle\">each: click it or not?</text></g>",
      "caption": "A robot guesses every square."
    },
    push: {
      "prompt": "How many yes-or-no squares would a grid need so that a guessing robot passes less than once in a million tries?",
      "answer": "20 squares. 2<sup>19</sup> = 524,288 is not enough, but 2<sup>20</sup> = 1,048,576 is more than a million."
    },
    discuss: 'Computers are getting better at passing these tests. What could replace them? What would be fair to people who find the tests hard?',
    notes: 'Real robots do not guess at random: they use software that recognises images, which is the real difficulty for CAPTCHAs. This task shows only why the test must have enough possible answers.',
    sources: [
      'Luis von Ahn, Manuel Blum, Nicholas Hopper and John Langford, CAPTCHA: Using Hard AI Problems for Security, Eurocrypt, 2003',
      'Luis von Ahn and others, reCAPTCHA: Human-Based Character Recognition via Web Security Measures, Science, 2008',
    ],
  },
  {
    slug: 'shannon-twenty-questions-bits',
    title: 'Shannon and twenty questions',
    hook: 'How many yes-or-no questions do you need to find any number from 1 to 100?',
    theme: 'tech',
    topics: ['logic', 'number', 'sequences'],
    level: 'ks3',
    story: [
      'Claude Shannon (1916 to 2001) worked at Bell Labs in the USA. People remember that he liked to ride a unicycle down the corridors while juggling.',
      'In 1948 he published a paper that began <em>information theory</em>. He asked: how do you measure information? His answer was to count the yes-or-no questions needed to find it out. One yes-or-no answer is one <em>bit</em>, short for “binary digit”, a word he credited to his colleague John Tukey.',
      'Think of the game Twenty Questions. A good question cuts the possibilities in half. A bad one cuts off very few.',
    ],
    task: {
      prompt: 'Someone has thought of a whole number from 1 to 100. You may ask only yes-or-no questions. (a) Suggest a good first question. (b) What is the smallest number of questions that is certain to work? (c) How big a range of numbers could twenty questions cover?',
      answer: '(a) &ldquo;Is it 50 or less?&rdquo; cuts the 100 possibilities into two halves of 50. (b) Keep halving: 100 → 50 → 25 → 13 → 7 → 4 → 2 → 1. That takes <strong>7 questions</strong> in the worst case. This works because 2<sup>6</sup> = 64 is too small, but 2<sup>7</sup> = 128 is enough. (c) Each question doubles what you can cover, so twenty questions cover 2<sup>20</sup> = <strong>1,048,576</strong> numbers, a range from 1 to just over a million.',
    },
    figure: {
      "kind": "svg",
      "viewBox": "0 0 560 170",
      "title": "The numbers from 1 to 100",
      "desc": "A number line from 1 to 100, with a question mark above it, showing the unknown number is somewhere on the line.",
      "body": "<g font-size=\"24\"><line x1=\"40\" y1=\"100\" x2=\"520\" y2=\"100\" stroke=\"currentColor\" stroke-width=\"4\"/><line x1=\"40\" y1=\"90\" x2=\"40\" y2=\"110\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"88\" y1=\"90\" x2=\"88\" y2=\"110\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"136\" y1=\"90\" x2=\"136\" y2=\"110\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"184\" y1=\"90\" x2=\"184\" y2=\"110\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"232\" y1=\"90\" x2=\"232\" y2=\"110\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"280\" y1=\"90\" x2=\"280\" y2=\"110\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"328\" y1=\"90\" x2=\"328\" y2=\"110\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"376\" y1=\"90\" x2=\"376\" y2=\"110\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"424\" y1=\"90\" x2=\"424\" y2=\"110\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"472\" y1=\"90\" x2=\"472\" y2=\"110\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"520\" y1=\"90\" x2=\"520\" y2=\"110\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"40\" y=\"145\" text-anchor=\"middle\">1</text><text x=\"520\" y=\"145\" text-anchor=\"middle\">100</text><text x=\"280\" y=\"55\" text-anchor=\"middle\">where is the number?</text></g>",
      "caption": "What would you ask first?"
    },
    portraits: [
      {
        "src": "claude-shannon.jpg",
        "width": 284,
        "height": 400,
        "alt": "A black-and-white photograph of Claude Shannon: a man with grey swept-back hair, in a dark jacket and tie, leaning forward on his arms and looking at the camera, with racks of electronic equipment behind him.",
        "credit": "Konrad Jacobs, Oberwolfach Photo Collection, via Wikimedia Commons (File:ClaudeShannon MFO3807.jpg), licensed CC BY-SA 2.0 Germany, creativecommons.org/licenses/by-sa/2.0/de",
        "licence": "CC BY-SA",
        "caption": "Claude Shannon"
      }
    ],
    push: {
      "prompt": "There are about 8 thousand million people in the world. How many yes-or-no questions could pin down one of them?",
      "answer": "Only 33. 2<sup>32</sup> is about 4.3 thousand million, which is not enough, but 2<sup>33</sup> is about 8.6 thousand million. (This assumes every question splits the people left exactly in half.)"
    },
    discuss: 'Why is “Is it 1? Is it 2? Is it 3?&hellip;” such a poor way to play? Does the same idea explain how a computer searches a sorted list?',
    notes: 'Play a real game first: one student picks a number from 1 to 100 and the class asks questions. Then see whether the class can find a strategy that never needs more than 7. The same halving idea is how a computer searches a sorted list, called a binary search.',
    sources: [
      'Claude E. Shannon, A Mathematical Theory of Communication, Bell System Technical Journal, 1948',
      'Jimmy Soni and Rob Goodman, A Mind at Play, Simon and Schuster, 2017',
    ],
  },
  {
    slug: 'colossus-tape-speed',
    title: 'Colossus: 5000 letters a second',
    hook: 'A machine at Bletchley Park read 5000 letters every second. How long would that take you?',
    theme: 'tech',
    topics: ['ratio', 'number'],
    level: 'ks3',
    story: [
      'In the Second World War, Germany’s top commanders sent their most secret messages using a machine called the Lorenz cipher. The codebreakers at Bletchley Park in England worked out how it scrambled messages, but finding each day’s settings by hand was painfully slow.',
      'Tommy Flowers, an engineer from the Post Office, built a machine to help. It was called Colossus, and the first one was working at Bletchley Park early in 1944. It is often called the world’s first electronic digital computer that could be programmed.',
      'The message was punched as holes on a loop of paper tape, and Colossus read it again and again at about 5000 characters every second, testing different settings each time. By the end of the war ten of them were in use. They were kept secret for about thirty years.',
    ],
    task: {
      prompt: 'Colossus read about 5000 characters every second. A message tape is 10,000 characters long. (a) How long does one run of the tape take? (b) Testing a set of settings takes one run. How long for 1000 runs, in minutes? (c) A person checking by hand might manage 1 character every second. Write the ratio of Colossus’s speed to the person’s. (d) How long would the person take for those 1000 runs? Give your answer in days.',
      answer: '(a) 10,000 &divide; 5000 = <strong>2 seconds</strong>. (b) 1000 &times; 2 = 2000 seconds, and 2000 &divide; 60 is about <strong>33 minutes</strong>. (c) 5000 : 1. (d) 1000 runs &times; 10,000 characters = 10,000,000 characters, so 10,000,000 seconds. Divide by 60 &times; 60 &times; 24 = 86,400 seconds in a day: about <strong>116 days</strong>. Colossus did it before lunch.',
    },
    figure: {
      kind: 'photo',
      src: 'colossus.jpg',
      width: 800,
      height: 533,
      alt: 'A black-and-white photograph from the 1940s. Two women work at Colossus, a machine that fills the room: tall metal racks covered in valves, switches and plugs, with loops of paper tape running over wheels on a frame at the right.',
      caption: 'A Colossus at Bletchley Park, worked by Dorothy Du Boisson and Elsie Booker.',
      credit: 'Unknown photographer, The National Archives FO 850/234, via Wikimedia Commons (File:Colossus.jpg), resized, public domain',
      licence: 'public domain',
    },
    push: {
      "prompt": "Two of the wheels of the Lorenz machine had 41 and 31 settings. If each pair of settings takes one run of 2 seconds, how long to try every pair?",
      "answer": "About 42 minutes: 41 &times; 31 = 1,271 pairs, and 1,271 &times; 2 = 2,542 seconds. Testing all 12 wheels together would be hopeless, so the codebreakers attacked them a few at a time."
    },
    discuss: 'The people who built and ran Colossus could not tell anyone what they had done for decades. How do you think that felt? Why might the secret have been kept so long?',
    notes: 'The tape length and number of runs are made up for the task. Later models (Mark 2, working from 1 June 1944, just before D-Day) handled several characters at once and were faster still. Do not confuse Lorenz with Enigma: different machine, different method.',
    sources: [
      'IEEE Computer Society, Computer Pioneers: Thomas H. (Tommy) Flowers',
      'B. Jack Copeland and others, Colossus: The Secrets of Bletchley Park’s Codebreaking Computers, Oxford University Press, 2006',
    ],
  },
  {
    slug: 'sorting-swaps-and-pairs',
    title: 'How many swaps to sort a row?',
    hook: 'You can sort any list by swapping neighbours. How many swaps would a list of 100 need?',
    theme: 'tech',
    topics: ['number', 'sequences', 'statistics'],
    level: 'ks3',
    story: [
      'Computers spend huge amounts of time sorting: names into order, search results by score, trains by time. In 1959 the British computer scientist Tony Hoare was working in Moscow when he invented a very fast method called <em>quicksort</em>, published in 1961. It is still widely used.',
      'The simplest method is slower. Take a row of numbers and swap neighbours that are in the wrong order, again and again, until the whole row is in order. It always works. But how many swaps does it take?',
      'There is a neat answer, and it does not need any computer.',
    ],
    task: {
      prompt: 'Sort the row <strong>5 3 1 4 2</strong> into increasing order, swapping only neighbouring numbers. (a) Find a way with as few swaps as you can. (b) Call a pair of numbers <em>out of order</em> if the bigger one comes first. How many pairs are out of order in 5 3 1 4 2? (c) How many swaps for 5 4 3 2 1? (d) For 100 cards in reverse order?',
      parts: ['Sorting also makes the median easy to find. What is the median of 5, 3, 1, 4, 2?'],
      answer: '(a) One way takes 7 swaps: 5 3 1 4 2 → 3 5 1 4 2 → 3 1 5 4 2 → 1 3 5 4 2 → 1 3 4 5 2 → 1 3 4 2 5 → 1 3 2 4 5 → 1 2 3 4 5. (b) The out-of-order pairs are 5 with 3, 1, 4 and 2 (four pairs), 3 with 1 and 2 (two), and 4 with 2 (one): <strong>7</strong>. Each swap of neighbours fixes exactly one such pair, so 7 swaps is the fewest possible. (c) In 5 4 3 2 1 every pair is out of order: 4 + 3 + 2 + 1 = <strong>10</strong>. (d) 99 + 98 + &hellip; + 1 = 100 &times; 99 &divide; 2 = <strong>4950</strong>. The median is <strong>3</strong>, the middle of 1 2 3 4 5.',
    },
    figure: {
      "kind": "svg",
      "viewBox": "0 0 560 140",
      "title": "Five cards in a row: 5, 3, 1, 4, 2",
      "desc": "Five cards in a row showing the numbers 5, 3, 1, 4 and 2. Small double-headed arrows between neighbouring cards show that only neighbours may swap.",
      "body": "<g font-size=\"23\"><rect x=\"65\" y=\"20\" width=\"70\" height=\"90\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" rx=\"8\"/><text x=\"100\" y=\"79\" text-anchor=\"middle\" font-size=\"40\" font-weight=\"bold\">5</text><rect x=\"155\" y=\"20\" width=\"70\" height=\"90\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" rx=\"8\"/><text x=\"190\" y=\"79\" text-anchor=\"middle\" font-size=\"40\" font-weight=\"bold\">3</text><rect x=\"245\" y=\"20\" width=\"70\" height=\"90\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" rx=\"8\"/><text x=\"280\" y=\"79\" text-anchor=\"middle\" font-size=\"40\" font-weight=\"bold\">1</text><rect x=\"335\" y=\"20\" width=\"70\" height=\"90\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" rx=\"8\"/><text x=\"370\" y=\"79\" text-anchor=\"middle\" font-size=\"40\" font-weight=\"bold\">4</text><rect x=\"425\" y=\"20\" width=\"70\" height=\"90\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" rx=\"8\"/><text x=\"460\" y=\"79\" text-anchor=\"middle\" font-size=\"40\" font-weight=\"bold\">2</text><line x1=\"131\" y1=\"125\" x2=\"159\" y2=\"125\" stroke=\"currentColor\" stroke-width=\"2\"/><polygon points=\"125,125 134,120.1 134,130\" fill=\"currentColor\"/><polygon points=\"165,125 156,130 156,120.1\" fill=\"currentColor\"/><line x1=\"221\" y1=\"125\" x2=\"249\" y2=\"125\" stroke=\"currentColor\" stroke-width=\"2\"/><polygon points=\"215,125 224,120.1 224,130\" fill=\"currentColor\"/><polygon points=\"255,125 246,130 246,120.1\" fill=\"currentColor\"/><line x1=\"311\" y1=\"125\" x2=\"339\" y2=\"125\" stroke=\"currentColor\" stroke-width=\"2\"/><polygon points=\"305,125 314,120.1 314,130\" fill=\"currentColor\"/><polygon points=\"345,125 336,130 336,120.1\" fill=\"currentColor\"/><line x1=\"401\" y1=\"125\" x2=\"429\" y2=\"125\" stroke=\"currentColor\" stroke-width=\"2\"/><polygon points=\"395,125 404,120.1 404,130\" fill=\"currentColor\"/><polygon points=\"435,125 426,130 426,120.1\" fill=\"currentColor\"/></g>",
      "caption": "Only neighbours may swap."
    },
    push: {
      "prompt": "Find every row of 1, 2, 3, 4, 5 that needs exactly 9 swaps.",
      "answer": "There are four: 45321, 53421, 54231 and 54312. The only row needing 10 is 54321. A row needing 9 has exactly one pair the right way round, and it must be a pair of neighbours: swap one neighbouring pair in 54321."
    },
    discuss: 'Quicksort sorts 100 cards in far fewer than 4950 steps. How might you do it faster than swapping neighbours?',
    notes: 'A practical version: five students hold number cards and swap only with a neighbour. Hoare published it in Communications of the ACM in 1961.',
    sources: [
      'C. A. R. Hoare, Algorithm 64: Quicksort, Communications of the ACM, 1961',
      'Donald Knuth, The Art of Computer Programming, Volume 3: Sorting and Searching, Addison-Wesley',
    ],
  },
  {
    slug: 'dijkstra-shortest-route',
    title: 'Dijkstra and the shortest route',
    hook: 'The shortest route to a place is not always the one with the fewest turns. How does a sat-nav know?',
    theme: 'tech',
    topics: ['number', 'logic'],
    level: 'ks3',
    story: [
      'Every time a sat-nav plans a journey, it solves a puzzle: of all the ways to get from here to there, which is shortest? In 1956 the Dutch computer scientist Edsger Dijkstra found a method.',
      'He said that it was a twenty-minute invention, worked out over a cup of coffee at a caf&eacute; in Amsterdam with his fiancée. He wanted a good demonstration for a new computer: finding the shortest route between two Dutch cities. His method was published in 1959, and versions of it still run inside route planners.',
      'The method: write 0 beside the start. Then keep taking the place with the smallest distance not yet settled. Make that distance final, and see if going through it gives its neighbours a shorter distance.',
    ],
    task: {
      prompt: 'Distances in km: A to B 4, A to C 2, C to B 1, B to D 5, C to D 8, C to E 10, D to E 2. Find the shortest route from A to E, and its length. Write the shortest known distance from A beside each place and improve it as you go.',
      parts: ['The route A, C, E has only two roads. Why is it not the best?'],
      answer: 'Start: A = 0. From A: B = 4, C = 2. Settle C (the smallest, 2). Through C: B = 2 + 1 = 3, better than 4; D = 2 + 8 = 10; E = 2 + 10 = 12. Settle B (3). Through B: D = 3 + 5 = 8, better than 10. Settle D (8). Through D: E = 8 + 2 = 10, better than 12. The shortest route is <strong>A, C, B, D, E, 10 km</strong>. The route A, C, E is only 2 roads but 12 km, longer, because the road from C to E is so long. Fewest roads does not mean shortest distance.',
    },
    figure: {
      "kind": "svg",
      "viewBox": "0 0 560 290",
      "title": "The road map, distances in km",
      "desc": "Five places joined by roads, with distances in km. A to B 4. A to C 2. C to B 1. B to D 5. C to D 8. C to E 10. D to E 2.",
      "body": "<g font-size=\"23\"><line x1=\"78.7\" y1=\"148.3\" x2=\"201.3\" y2=\"71.7\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"128\" y=\"104\" text-anchor=\"middle\"><tspan font-weight=\"bold\">4</tspan></text><line x1=\"79.2\" y1=\"170.8\" x2=\"200.8\" y2=\"239.2\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"128\" y=\"223\" text-anchor=\"middle\"><tspan font-weight=\"bold\">2</tspan></text><line x1=\"220\" y1=\"228\" x2=\"220\" y2=\"82\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"206\" y=\"160\" text-anchor=\"middle\"><tspan font-weight=\"bold\">1</tspan></text><line x1=\"242\" y1=\"60\" x2=\"378\" y2=\"60\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"310\" y=\"50\" text-anchor=\"middle\"><tspan font-weight=\"bold\">5</tspan></text><line x1=\"235.1\" y1=\"234\" x2=\"384.9\" y2=\"76\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"326\" y=\"167\" text-anchor=\"middle\"><tspan font-weight=\"bold\">8</tspan></text><line x1=\"241.9\" y1=\"247.7\" x2=\"478.1\" y2=\"222.3\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"360\" y=\"225\" text-anchor=\"middle\"><tspan font-weight=\"bold\">10</tspan></text><line x1=\"411.7\" y1=\"78.7\" x2=\"488.3\" y2=\"201.3\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"466\" y=\"140\" text-anchor=\"middle\"><tspan font-weight=\"bold\">2</tspan></text><circle cx=\"60\" cy=\"160\" r=\"22\" class=\"st-soft\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"60\" cy=\"160\" r=\"21\" fill=\"none\" stroke=\"none\"/><text x=\"60\" y=\"165\" text-anchor=\"middle\"><tspan>A</tspan></text><circle cx=\"220\" cy=\"60\" r=\"22\" class=\"st-soft\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"220\" cy=\"60\" r=\"21\" fill=\"none\" stroke=\"none\"/><text x=\"220\" y=\"65\" text-anchor=\"middle\"><tspan>B</tspan></text><circle cx=\"220\" cy=\"250\" r=\"22\" class=\"st-soft\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"220\" cy=\"250\" r=\"21\" fill=\"none\" stroke=\"none\"/><text x=\"220\" y=\"255\" text-anchor=\"middle\"><tspan>C</tspan></text><circle cx=\"400\" cy=\"60\" r=\"22\" class=\"st-soft\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"400\" cy=\"60\" r=\"21\" fill=\"none\" stroke=\"none\"/><text x=\"400\" y=\"65\" text-anchor=\"middle\"><tspan>D</tspan></text><circle cx=\"500\" cy=\"220\" r=\"22\" class=\"st-soft\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"500\" cy=\"220\" r=\"21\" fill=\"none\" stroke=\"none\"/><text x=\"500\" y=\"225\" text-anchor=\"middle\"><tspan>E</tspan></text></g>",
      "caption": "Not to scale."
    },
    push: {
      "prompt": "The road from C to E is shortened to x km. For which x does A, C, E become a shortest route?",
      "answer": "For x up to 8. A, C, E is 2 + x km, and the best other route is 10 km. At x = 8 the two tie, and below 8 the route A, C, E wins."
    },
    discuss: 'A sat-nav can also choose the fastest route, or the one without motorways. What changes in the problem when you want something other than the shortest distance?',
    notes: 'Dijkstra told this story in an interview in 2001, published in 2010. Start with a smaller network on the board if it helps: cross out each distance that is beaten.',
    sources: [
      'Philip L. Frana and Thomas J. Misa, An Interview with Edsger W. Dijkstra, Communications of the ACM, August 2010',
      'E. W. Dijkstra, A Note on Two Problems in Connexion with Graphs, Numerische Mathematik, 1959',
    ],
  },
  {
    slug: 'hamming-code-fix-a-flipped-bit',
    title: 'Hamming and the self-repairing message',
    hook: 'A message arrives with one digit flipped. Can you find it and fix it, without asking for it again?',
    theme: 'tech',
    topics: ['logic', 'number'],
    level: 'ks3',
    story: [
      'Messages get damaged on the way: a scratch on a disc, static on a phone line. Can a computer notice a mistake and repair it all by itself?',
      'In the 1940s Richard Hamming worked at Bell Labs in the USA. The story goes that an early computer ran his jobs over the weekend but stopped whenever it found an error, so he came back on Monday to find nothing done. He asked: if the machine can find an error, why can it not fix it? In 1950 he published codes that do.',
      'The trick is to add a few extra <em>check bits</em>. A bit is a 0 or a 1. A simple version puts the data in a grid and adds a bit to each row and column so that each one has an even number of 1s.',
    ],
    task: {
      prompt: 'The top-left 3 &times; 3 are data. The last column and last row are check bits, chosen so that every row and every column has an even number of 1s. This grid arrived with exactly one bit flipped:<br><strong>1 1 1 1<br>1 1 0 1<br>1 0 0 1<br>0 0 1 1</strong><br>Which bit is wrong? What should the grid be?',
      parts: ['What if the flipped bit is one of the check bits? Can the method still find it?'],
      answer: 'Count the 1s in each row: 4, 3, 2, 2. Row 2 is odd. In each column: 3, 2, 2, 4. Column 1 is odd. The mistake must be where row 2 and column 1 cross: the 1 in row 2, column 1, which should be 0. The correct grid is <strong>1 1 1 1 / 0 1 0 1 / 1 0 0 1 / 0 0 1 1</strong>. If a check bit flips, one row (or column) is odd and so is the column (or row) with the check bit in it, so the crossing still points to it. Yes, one flipped bit anywhere can be found. Two flipped bits at once would confuse it.',
    },
    figure: {
      "kind": "svg",
      "viewBox": "0 0 560 290",
      "title": "The grid that arrived",
      "desc": "A 4 by 4 grid of bits. Row 1: 1 1 1 1. Row 2: 1 1 0 1. Row 3: 1 0 0 1. Row 4: 0 0 1 1. Thick lines separate the top-left 3 by 3 block of data from the last column and last row, which are check bits.",
      "body": "<g font-size=\"23\"><line x1=\"160\" y1=\"30\" x2=\"380\" y2=\"30\" stroke=\"currentColor\" stroke-width=\"1.5\"/><line x1=\"160\" y1=\"30\" x2=\"160\" y2=\"250\" stroke=\"currentColor\" stroke-width=\"1.5\"/><line x1=\"160\" y1=\"85\" x2=\"380\" y2=\"85\" stroke=\"currentColor\" stroke-width=\"1.5\"/><line x1=\"215\" y1=\"30\" x2=\"215\" y2=\"250\" stroke=\"currentColor\" stroke-width=\"1.5\"/><line x1=\"160\" y1=\"140\" x2=\"380\" y2=\"140\" stroke=\"currentColor\" stroke-width=\"1.5\"/><line x1=\"270\" y1=\"30\" x2=\"270\" y2=\"250\" stroke=\"currentColor\" stroke-width=\"1.5\"/><line x1=\"160\" y1=\"195\" x2=\"380\" y2=\"195\" stroke=\"currentColor\" stroke-width=\"1.5\"/><line x1=\"325\" y1=\"30\" x2=\"325\" y2=\"250\" stroke=\"currentColor\" stroke-width=\"1.5\"/><line x1=\"160\" y1=\"250\" x2=\"380\" y2=\"250\" stroke=\"currentColor\" stroke-width=\"1.5\"/><line x1=\"380\" y1=\"30\" x2=\"380\" y2=\"250\" stroke=\"currentColor\" stroke-width=\"1.5\"/><line x1=\"325\" y1=\"22\" x2=\"325\" y2=\"258\" stroke=\"currentColor\" stroke-width=\"4\" class=\"st-accent\"/><line x1=\"152\" y1=\"195\" x2=\"388\" y2=\"195\" stroke=\"currentColor\" stroke-width=\"4\" class=\"st-accent\"/><text x=\"187.5\" y=\"65.5\" text-anchor=\"middle\"><tspan>1</tspan></text><text x=\"242.5\" y=\"65.5\" text-anchor=\"middle\"><tspan>1</tspan></text><text x=\"297.5\" y=\"65.5\" text-anchor=\"middle\"><tspan>1</tspan></text><text x=\"352.5\" y=\"65.5\" text-anchor=\"middle\"><tspan>1</tspan></text><text x=\"187.5\" y=\"120.5\" text-anchor=\"middle\"><tspan>1</tspan></text><text x=\"242.5\" y=\"120.5\" text-anchor=\"middle\"><tspan>1</tspan></text><text x=\"297.5\" y=\"120.5\" text-anchor=\"middle\"><tspan>0</tspan></text><text x=\"352.5\" y=\"120.5\" text-anchor=\"middle\"><tspan>1</tspan></text><text x=\"187.5\" y=\"175.5\" text-anchor=\"middle\"><tspan>1</tspan></text><text x=\"242.5\" y=\"175.5\" text-anchor=\"middle\"><tspan>0</tspan></text><text x=\"297.5\" y=\"175.5\" text-anchor=\"middle\"><tspan>0</tspan></text><text x=\"352.5\" y=\"175.5\" text-anchor=\"middle\"><tspan>1</tspan></text><text x=\"187.5\" y=\"230.5\" text-anchor=\"middle\"><tspan>0</tspan></text><text x=\"242.5\" y=\"230.5\" text-anchor=\"middle\"><tspan>0</tspan></text><text x=\"297.5\" y=\"230.5\" text-anchor=\"middle\"><tspan>1</tspan></text><text x=\"352.5\" y=\"230.5\" text-anchor=\"middle\"><tspan>1</tspan></text><text x=\"396\" y=\"112.5\" text-anchor=\"start\"><tspan>last column:</tspan></text><text x=\"396\" y=\"132.5\" text-anchor=\"start\"><tspan>check bits</tspan></text><text x=\"270\" y=\"280\" text-anchor=\"middle\"><tspan>last row: check bits</tspan></text><text x=\"146\" y=\"120.5\" text-anchor=\"end\"><tspan>data</tspan></text></g>"
    },
    push: {
      "prompt": "Some flips go completely unnoticed: every row and column still has an even number of 1s. What is the smallest number of flipped bits that can do this?",
      "answer": "Four, at the corners of a rectangle: each row and column involved changes in two places, so stays even. Two or three flips always leave at least one row or column odd."
    },
    discuss: 'Real systems add check bits to everything from phone calls to space probe pictures. How much extra data is it worth sending to be able to repair mistakes?',
    notes: 'Hamming’s own codes are more economical than a grid, using fewer check bits for the same protection. The weekend story is Hamming’s own account, retold in books, so “the story goes” is fair.',
    sources: [
      'R. W. Hamming, Error Detecting and Error Correcting Codes, Bell System Technical Journal, 1950',
      'Thomas M. Thompson, From Error-Correcting Codes through Sphere Packings to Simple Groups, Mathematical Association of America, 1983',
    ],
  },
];
