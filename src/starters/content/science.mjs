// Science and medicine starters (docs/starters.md): data handling, probability and rates first.

/** @type {import('../load.mjs').Starter[]} */
export const STARTERS = [
  {
    slug: "john-snow-water-company-rates",
    title: "John Snow and the two water companies",
    hook: "Two water companies, one city, one year: why did one have eight times as many cholera deaths?",
    theme: "science",
    topics: ["ratio", "statistics"],
    level: "ks3",
    story: [
      "In 1854 cholera struck London. Nobody knew what caused it, and most doctors blamed bad air. A doctor called John Snow thought it spread through drinking water. In the Soho outbreak he marked each death on a street map and found that most were close to one pump in Broad Street. The pump handle was removed on 8 September.",
      "Snow also compared whole districts of south London. Two companies supplied the houses, sometimes in the very same street. One company took its water from the Thames in the middle of London. The other had moved its supply upriver, away from the city's sewage.",
      "Snow counted the deaths in the first seven weeks of the epidemic for the houses each company supplied. His table helped to persuade doctors that cholera travels in water. About thirty years later, in 1883 and 1884, Robert Koch identified the germ that causes it.",
    ],
    task: {
      prompt: "Snow's table: the company that took water from the middle of London supplied 40,046 houses, and 1,263 deaths happened in them. The company with the upriver supply had 26,107 houses and 98 deaths. Why is it unfair just to compare 1,263 with 98? Work out the deaths per 10,000 houses for each company and compare them.",
      answer: "The companies supplied different numbers of houses, so you must compare <em>rates</em>. First company: 1,263 &divide; 40,046 &times; 10,000 &asymp; 315 deaths per 10,000 houses. Second company: 98 &divide; 26,107 &times; 10,000 &asymp; 38 per 10,000 (Snow printed 37). 315 &divide; 37.5 &asymp; 8.4, so the death rate was roughly 8 times as high in the houses with the dirtier supply.",
    },
    figure: {
      kind: 'photo',
      src: 'snow-cholera-map.jpg',
      width: 900,
      height: 845,
      alt: 'A street map of Soho in London from 1854. Small black bars are stacked along the streets, one for each death from cholera. The bars cluster most thickly along Broad Street, near the middle of the map.',
      caption: 'Snow&rsquo;s map of the Soho outbreak. Each black bar is one death.',
      credit: 'John Snow, via Wikimedia Commons (File:Snow-cholera-map-1.jpg), public domain',
      licence: 'public domain',
    },
    push: {
      "prompt": "Run it backwards. If the upriver company’s houses had died at the same rate as the other company’s, how many deaths would there have been in its 26,107 houses?",
      "answer": "About 823. The rate was 1,263 &divide; 40,046 = 0.03154 deaths per house, and 26,107 &times; 0.03154 &asymp; 823.4, so about 823 deaths instead of 98: more than 700 extra."
    },
    discuss: "The two groups of houses were mixed together in the same streets. Why did that make Snow's comparison so convincing?",
    notes: "The Broad Street outbreak was already easing by the time the handle was removed, so historians still argue about how much the handle mattered. The district comparison is the stronger evidence. Snow's numbers are from the table in his 1855 book for the first seven weeks of the epidemic (315 and 37 deaths per 10,000 houses).",
    sources: [
      "John Snow, On the Mode of Communication of Cholera, 2nd edition, 1855",
      "Steven Johnson, The Ghost Map, 2006",
      "UCLA Department of Epidemiology: John Snow site",
    ],
  },
  {
    slug: "semmelweis-washing-hands",
    title: "The doctor who asked colleagues to wash their hands",
    hook: "In 1847 a doctor noticed that hospital mothers were safer with midwives than with doctors. What was different?",
    theme: "science",
    topics: ["statistics", "ratio"],
    level: "ks3",
    story: [
      "In the 1840s Vienna's big hospital had two maternity clinics. In the first, doctors and medical students delivered the babies. In the second, midwives did. A fever after childbirth killed far more mothers in the first clinic, and mothers begged not to be sent there.",
      "A Hungarian doctor, Ignaz Semmelweis, tried to work out why. He noticed that the doctors often came straight from the hospital's mortuary, where they had been studying the dead. He guessed that they carried something on their hands. In May 1847 he told everyone to wash their hands in a strong chlorine solution before touching a mother.",
      "The deaths in his clinic fell sharply. But germs had not yet been discovered, and many doctors would not believe him. It was years before hand washing was accepted.",
    ],
    task: {
      prompt: "For the six years 1841 to 1846 Semmelweis counted: first clinic, 20,042 mothers and 1,989 deaths; second clinic, 17,791 mothers and 691 deaths. Find the percentage of mothers who died in each clinic. Then work out how many deaths the first clinic would have had if it had matched the second clinic's rate.",
      answer: "First clinic: 1,989 &divide; 20,042 &asymp; 9.9%. Second clinic: 691 &divide; 17,791 &asymp; 3.9%. At the second clinic's rate the first would have had 20,042 &times; 0.0388 &asymp; 778 deaths. That is about 1,989 &minus; 778 = 1,211 fewer deaths. The first clinic's rate was about 2.5 times as high.",
    },
    figure: {
      "kind": "svg",
      "viewBox": "0 0 560 250",
      "title": "The two clinics, 1841 to 1846",
      "desc": "Two bars drawn to the same scale. The first clinic, run by doctors and students, had 20,042 mothers, of whom 1,989 died. The second clinic, run by midwives, had 17,791 mothers, of whom 691 died. The shaded end of each bar shows the deaths.",
      "body": "<g font-size=\"24\"><text x=\"40\" y=\"30\" font-weight=\"bold\">First clinic: doctors</text><rect x=\"40\" y=\"44\" width=\"480\" height=\"40\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><rect x=\"472.4\" y=\"44\" width=\"47.6\" height=\"40\" class=\"st-accent-fill\"/><text x=\"40\" y=\"112\">20,042 mothers, 1,989 deaths</text><text x=\"40\" y=\"158\" font-weight=\"bold\">Second clinic: midwives</text><rect x=\"40\" y=\"172\" width=\"426.1\" height=\"40\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><rect x=\"449.5\" y=\"172\" width=\"16.6\" height=\"40\" class=\"st-accent-fill\"/><text x=\"40\" y=\"240\">17,791 mothers, 691 deaths</text></g>",
      "caption": "Shaded: mothers who died."
    },
    portraits: [
      {
        "src": "semmelweis.jpg",
        "width": 600,
        "height": 811,
        "alt": "A black and white engraving of Ignaz Semmelweis: a balding man with a large moustache, in a dark jacket, white collar and bow tie.",
        "credit": "After an engraving by Jen&#337; Doby, via Wikimedia Commons (File:Ignaz Semmelweis 1860.jpg), public domain",
        "licence": "public domain",
        "caption": "Ignaz Semmelweis"
      }
    ],
    push: {
      "prompt": "Say it another way. In each clinic, about 1 mother in how many died? Which way of saying it would make a mother more worried?",
      "answer": "First clinic: 20,042 &divide; 1,989 &asymp; 10, so about 1 in 10. Second clinic: 17,791 &divide; 691 &asymp; 26, so about 1 in 26. Both say the same as 9.9% and 3.9%; many people find &ldquo;1 in 10&rdquo; more vivid."
    },
    discuss: "Semmelweis had strong evidence but could not explain why it worked. Should doctors act on evidence they cannot explain yet?",
    notes: "Why the doctors' clinic was worse had been argued about for years (crowding, fear, the position mothers lay in). Semmelweis tested each idea in turn, which makes a good example of ruling out causes. Louis Pasteur and Robert Koch showed the role of germs in the following decades.",
    sources: [
      "Ignaz Semmelweis, The Etiology, Concept and Prophylaxis of Childbed Fever, 1861",
      "K. Codell Carter and Barbara R. Carter, Childbed Fever: A Scientific Biography of Ignaz Semmelweis, 1994",
    ],
  },
  {
    slug: "surgical-safety-checklist",
    title: "A one-page list that saved lives",
    hook: "Could a short checklist stop people dying in operations? A big study tried it in eight cities.",
    theme: "science",
    topics: ["statistics", "number"],
    level: "ks3",
    story: [
      "Operations are carried out by highly trained teams, yet things still go wrong: the wrong site, a missed allergy, a swab left inside. Pilots have used checklists for decades before take-off. The surgeon Atul Gawande wondered if the same idea would work in the operating theatre, and later wrote a book about it, The Checklist Manifesto.",
      "The World Health Organization made a one-page Surgical Safety Checklist. Before the operation the team confirms who the patient is, what is being done and whether there are allergies. Before leaving, they count the equipment. It takes about two minutes.",
      "Eight hospitals, in cities from Toronto to New Delhi and from Auckland to Seattle, measured the results. About 3,700 patients were studied before the checklist and about 4,000 after. Reported in 2009, major complications fell from 11.0% to 7.0%, and deaths from 1.5% to 0.8%.",
    ],
    task: {
      prompt: "A hospital does 2,000 operations a year. Using the study's rates, how many patients would have major complications and how many would die (a) before the checklist and (b) after it? (c) Find the percentage reduction in complications and in deaths.",
      answer: "(a) Before: 11.0% of 2,000 = 220 complications; 1.5% of 2,000 = 30 deaths. (b) After: 7.0% of 2,000 = 140 complications; 0.8% of 2,000 = 16 deaths. (c) Complications: 80 fewer out of 220, a fall of 36%. Deaths: 14 fewer out of 30, a fall of 47%, nearly half.",
    },
    figure: {
      "kind": "svg",
      "viewBox": "0 0 560 200",
      "title": "The study’s results",
      "desc": "A table of the study’s results. Before the checklist: 11.0% of patients had major complications and 1.5% died. After the checklist: 7.0% had major complications and 0.8% died.",
      "body": "<g font-size=\"24\"><rect x=\"20\" y=\"20\" width=\"520\" height=\"165\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"20\" y1=\"70\" x2=\"540\" y2=\"70\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"20\" y1=\"128\" x2=\"540\" y2=\"128\" stroke=\"currentColor\" stroke-width=\"1\"/><line x1=\"250\" y1=\"20\" x2=\"250\" y2=\"185\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"395\" y1=\"20\" x2=\"395\" y2=\"185\" stroke=\"currentColor\" stroke-width=\"1\"/><text x=\"322\" y=\"54\" text-anchor=\"middle\" font-weight=\"bold\">before</text><text x=\"467\" y=\"54\" text-anchor=\"middle\" font-weight=\"bold\">after</text><text x=\"36\" y=\"108\">complications</text><text x=\"36\" y=\"165\">deaths</text><text x=\"322\" y=\"108\" text-anchor=\"middle\">11.0%</text><text x=\"467\" y=\"108\" text-anchor=\"middle\">7.0%</text><text x=\"322\" y=\"165\" text-anchor=\"middle\">1.5%</text><text x=\"467\" y=\"165\" text-anchor=\"middle\">0.8%</text></g>",
      "caption": "Percentages of patients."
    },
    push: {
      "prompt": "Using the study’s death rates, about how many patients must be operated on with the checklist to prevent one death?",
      "answer": "Deaths fall from 1.5 to 0.8 in every 100, a difference of 0.7. So 0.7 deaths are prevented per 100 patients, and one death per 100 &divide; 0.7 &asymp; 143 patients."
    },
    discuss: "Deaths fell by 0.7 percentage points, or by 47%. Which way of saying it would a newspaper choose, and why?",
    notes: "The study compared the same hospitals before and after, with no randomly chosen control group, so other things could have changed too. Later studies found smaller or mixed effects. Both are worth knowing about before presenting this as proof.",
    sources: [
      "A. B. Haynes and others, A surgical safety checklist to reduce morbidity and mortality in a global population, New England Journal of Medicine, 2009",
      "Atul Gawande, The Checklist Manifesto, 2009",
      "World Health Organization: Surgical Safety Checklist, 2008",
    ],
  },
  {
    slug: "lind-scurvy-fair-test",
    title: "Twelve sailors and an early fair test",
    hook: "Six treatments, twelve sick sailors, one ship. How do you find out which treatment works?",
    theme: "science",
    topics: ["probability", "logic"],
    level: "ks3",
    story: [
      "On long voyages in the 1700s many sailors fell ill with scurvy, which made them weak and tired. Nobody agreed on a cure, and there were plenty of ideas.",
      "In 1747 a Scottish naval surgeon, James Lind, took twelve sailors with scurvy on HMS Salisbury. He put them together and gave them the same food. Then he split the twelve into six pairs and gave each pair a different treatment: cider; a sour acid mixture; vinegar; sea water; two oranges and a lemon each day; and a paste of spices.",
      "Within about six days one of the sailors who had oranges and lemons was fit for duty, and the other was well enough to nurse the rest. Those given cider improved a little; the others hardly at all. Today we know scurvy is caused by too little vitamin C, which citrus fruit contains. Lind's test was a model of a fair test, but the Navy did not give out lemon juice regularly until 1795.",
    ],
    task: {
      prompt: "Lind could only test two sailors on each treatment. Suppose that, whatever the treatment, each sailor had an even chance of getting better by luck. (a) What is the chance that both sailors on one treatment get better by luck alone? (b) With six treatments, how many pairs would you expect to see both get better by luck alone? What does this tell you about trusting a small test?",
      answer: "(a) 1/2 &times; 1/2 = 1/4. (b) 6 &times; 1/4 = 1.5, so you would expect one or two pairs to do well by luck alone, even if no treatment worked. Lind's result was striking because the winning pair were clearly better, and he had kept everything else the same. A test with so few people is only a hint; larger tests are needed to be sure.",
    },
    figure: {
      "kind": "svg",
      "viewBox": "0 0 560 300",
      "title": "Lind’s twelve sailors in six pairs",
      "desc": "Six boxes, each holding two stick figures. The boxes are labelled cider, acid, vinegar, sea water, citrus fruit and spice paste.",
      "body": "<g font-size=\"24\"><rect x=\"15\" y=\"10\" width=\"170\" height=\"135\" rx=\"10\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"75\" cy=\"34\" r=\"9.1\" fill=\"currentColor\"/><line x1=\"75\" y1=\"43.1\" x2=\"75\" y2=\"73\" stroke=\"currentColor\" stroke-width=\"3\"/><line x1=\"62\" y1=\"54.8\" x2=\"88\" y2=\"54.8\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"75\" y1=\"73\" x2=\"64.6\" y2=\"92.5\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"75\" y1=\"73\" x2=\"85.4\" y2=\"92.5\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"125\" cy=\"34\" r=\"9.1\" fill=\"currentColor\"/><line x1=\"125\" y1=\"43.1\" x2=\"125\" y2=\"73\" stroke=\"currentColor\" stroke-width=\"3\"/><line x1=\"112\" y1=\"54.8\" x2=\"138\" y2=\"54.8\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"125\" y1=\"73\" x2=\"114.6\" y2=\"92.5\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"125\" y1=\"73\" x2=\"135.4\" y2=\"92.5\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"100\" y=\"132\" text-anchor=\"middle\">cider</text><rect x=\"195\" y=\"10\" width=\"170\" height=\"135\" rx=\"10\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"255\" cy=\"34\" r=\"9.1\" fill=\"currentColor\"/><line x1=\"255\" y1=\"43.1\" x2=\"255\" y2=\"73\" stroke=\"currentColor\" stroke-width=\"3\"/><line x1=\"242\" y1=\"54.8\" x2=\"268\" y2=\"54.8\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"255\" y1=\"73\" x2=\"244.6\" y2=\"92.5\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"255\" y1=\"73\" x2=\"265.4\" y2=\"92.5\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"305\" cy=\"34\" r=\"9.1\" fill=\"currentColor\"/><line x1=\"305\" y1=\"43.1\" x2=\"305\" y2=\"73\" stroke=\"currentColor\" stroke-width=\"3\"/><line x1=\"292\" y1=\"54.8\" x2=\"318\" y2=\"54.8\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"305\" y1=\"73\" x2=\"294.6\" y2=\"92.5\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"305\" y1=\"73\" x2=\"315.4\" y2=\"92.5\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"280\" y=\"132\" text-anchor=\"middle\">acid</text><rect x=\"375\" y=\"10\" width=\"170\" height=\"135\" rx=\"10\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"435\" cy=\"34\" r=\"9.1\" fill=\"currentColor\"/><line x1=\"435\" y1=\"43.1\" x2=\"435\" y2=\"73\" stroke=\"currentColor\" stroke-width=\"3\"/><line x1=\"422\" y1=\"54.8\" x2=\"448\" y2=\"54.8\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"435\" y1=\"73\" x2=\"424.6\" y2=\"92.5\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"435\" y1=\"73\" x2=\"445.4\" y2=\"92.5\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"485\" cy=\"34\" r=\"9.1\" fill=\"currentColor\"/><line x1=\"485\" y1=\"43.1\" x2=\"485\" y2=\"73\" stroke=\"currentColor\" stroke-width=\"3\"/><line x1=\"472\" y1=\"54.8\" x2=\"498\" y2=\"54.8\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"485\" y1=\"73\" x2=\"474.6\" y2=\"92.5\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"485\" y1=\"73\" x2=\"495.4\" y2=\"92.5\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"460\" y=\"132\" text-anchor=\"middle\">vinegar</text><rect x=\"15\" y=\"155\" width=\"170\" height=\"135\" rx=\"10\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"75\" cy=\"179\" r=\"9.1\" fill=\"currentColor\"/><line x1=\"75\" y1=\"188.1\" x2=\"75\" y2=\"218\" stroke=\"currentColor\" stroke-width=\"3\"/><line x1=\"62\" y1=\"199.8\" x2=\"88\" y2=\"199.8\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"75\" y1=\"218\" x2=\"64.6\" y2=\"237.5\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"75\" y1=\"218\" x2=\"85.4\" y2=\"237.5\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"125\" cy=\"179\" r=\"9.1\" fill=\"currentColor\"/><line x1=\"125\" y1=\"188.1\" x2=\"125\" y2=\"218\" stroke=\"currentColor\" stroke-width=\"3\"/><line x1=\"112\" y1=\"199.8\" x2=\"138\" y2=\"199.8\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"125\" y1=\"218\" x2=\"114.6\" y2=\"237.5\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"125\" y1=\"218\" x2=\"135.4\" y2=\"237.5\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"100\" y=\"277\" text-anchor=\"middle\">sea water</text><rect x=\"195\" y=\"155\" width=\"170\" height=\"135\" rx=\"10\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"255\" cy=\"179\" r=\"9.1\" fill=\"currentColor\"/><line x1=\"255\" y1=\"188.1\" x2=\"255\" y2=\"218\" stroke=\"currentColor\" stroke-width=\"3\"/><line x1=\"242\" y1=\"199.8\" x2=\"268\" y2=\"199.8\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"255\" y1=\"218\" x2=\"244.6\" y2=\"237.5\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"255\" y1=\"218\" x2=\"265.4\" y2=\"237.5\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"305\" cy=\"179\" r=\"9.1\" fill=\"currentColor\"/><line x1=\"305\" y1=\"188.1\" x2=\"305\" y2=\"218\" stroke=\"currentColor\" stroke-width=\"3\"/><line x1=\"292\" y1=\"199.8\" x2=\"318\" y2=\"199.8\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"305\" y1=\"218\" x2=\"294.6\" y2=\"237.5\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"305\" y1=\"218\" x2=\"315.4\" y2=\"237.5\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"280\" y=\"277\" text-anchor=\"middle\">citrus fruit</text><rect x=\"375\" y=\"155\" width=\"170\" height=\"135\" rx=\"10\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"435\" cy=\"179\" r=\"9.1\" fill=\"currentColor\"/><line x1=\"435\" y1=\"188.1\" x2=\"435\" y2=\"218\" stroke=\"currentColor\" stroke-width=\"3\"/><line x1=\"422\" y1=\"199.8\" x2=\"448\" y2=\"199.8\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"435\" y1=\"218\" x2=\"424.6\" y2=\"237.5\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"435\" y1=\"218\" x2=\"445.4\" y2=\"237.5\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"485\" cy=\"179\" r=\"9.1\" fill=\"currentColor\"/><line x1=\"485\" y1=\"188.1\" x2=\"485\" y2=\"218\" stroke=\"currentColor\" stroke-width=\"3\"/><line x1=\"472\" y1=\"199.8\" x2=\"498\" y2=\"199.8\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"485\" y1=\"218\" x2=\"474.6\" y2=\"237.5\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"485\" y1=\"218\" x2=\"495.4\" y2=\"237.5\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"460\" y=\"277\" text-anchor=\"middle\">spice paste</text></g>",
      "caption": "Twelve sailors, six treatments, the same food and place for all."
    },
    portraits: [
      {
        "src": "james-lind.jpg",
        "width": 468,
        "height": 551,
        "alt": "A painted portrait of James Lind, a man in a white curled wig and a pale grey coat, with one hand resting on a pile of books.",
        "credit": "George Chalmers, via Wikimedia Commons (File:James Lind by Chalmers.jpg), public domain",
        "licence": "public domain",
        "caption": "James Lind"
      }
    ],
    push: {
      "prompt": "Suppose names are drawn from a hat to make the six pairs. Two of the sailors are friends. What is the chance that they end up with the same treatment?",
      "answer": "1 in 11. Think of one friend already placed. The other friend is equally likely to be any one of the other 11 places, and only 1 of them is in the same pair."
    },
    discuss: "Lind kept the same ship, the same food and the same stage of the illness for everyone. Why does that matter?",
    notes: "Lind's own book is the source for the treatments and the six-day result. The idea that a fair test changes only one thing is the heart of every school science practical.",
    sources: [
      "James Lind, A Treatise of the Scurvy, 1753",
      "James Lind Library: Lind J (1753), A treatise of the scurvy",
      "Jonathan Lamb, Scurvy: The Disease of Discovery, 2017",
    ],
  },
  {
    slug: "streptomycin-first-random-trial",
    title: "Sealed envelopes and a new medicine",
    hook: "There was only enough of a new medicine for some patients. How could you choose fairly?",
    theme: "science",
    topics: ["statistics", "ratio"],
    level: "ks3",
    story: [
      "In 1946 a new medicine called streptomycin looked promising against tuberculosis (TB), a serious lung illness. After the Second World War there was very little of it, so not every patient could have it.",
      "A doctor choosing who gets it might pick patients who seem likely to do well, and that would fool everyone. Instead the statistician Austin Bradford Hill suggested that chance should decide. When a suitable patient was accepted, a sealed envelope was opened to say whether they would get the drug and bed rest, or bed rest alone. Nobody could choose.",
      "In all, 107 patients took part. The results, published in 1948 in the British Medical Journal, are often called the first properly randomised trial of a medicine. After six months, 4 of the 55 patients given streptomycin had died, and 14 of the 52 who had only bed rest.",
    ],
    task: {
      prompt: "Work out the percentage of patients who died in each group. Why use percentages instead of 4 and 14? Then explain why choosing by chance is fairer than letting the doctor choose.",
      answer: "Streptomycin group: 4 &divide; 55 &asymp; 7%. Bed-rest group: 14 &divide; 52 &asymp; 27%. The groups were different sizes (55 and 52), so percentages give a fair comparison. The death rate without the drug was nearly 4 times as high (27 &divide; 7 &asymp; 3.7). Choosing by chance means the two groups are alike on average: no one can pick the healthiest patients for the drug.",
    },
    figure: {
      "kind": "svg",
      "viewBox": "0 0 560 300",
      "title": "The two groups after six months",
      "desc": "Two blocks of dots, one dot for each patient. The streptomycin group has 55 dots, 4 of them filled to show deaths. The bed-rest group has 52 dots, 14 of them filled.",
      "body": "<g font-size=\"24\"><text x=\"145\" y=\"34\" text-anchor=\"middle\" font-weight=\"bold\">streptomycin</text><text x=\"415\" y=\"34\" text-anchor=\"middle\" font-weight=\"bold\">bed rest only</text><circle cx=\"55\" cy=\"66\" r=\"9\" class=\"st-accent-fill\"/><circle cx=\"81\" cy=\"66\" r=\"9\" class=\"st-accent-fill\"/><circle cx=\"107\" cy=\"66\" r=\"9\" class=\"st-accent-fill\"/><circle cx=\"133\" cy=\"66\" r=\"9\" class=\"st-accent-fill\"/><circle cx=\"159\" cy=\"66\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"185\" cy=\"66\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"211\" cy=\"66\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"237\" cy=\"66\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"55\" cy=\"92\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"81\" cy=\"92\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"107\" cy=\"92\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"133\" cy=\"92\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"159\" cy=\"92\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"185\" cy=\"92\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"211\" cy=\"92\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"237\" cy=\"92\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"55\" cy=\"118\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"81\" cy=\"118\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"107\" cy=\"118\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"133\" cy=\"118\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"159\" cy=\"118\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"185\" cy=\"118\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"211\" cy=\"118\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"237\" cy=\"118\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"55\" cy=\"144\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"81\" cy=\"144\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"107\" cy=\"144\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"133\" cy=\"144\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"159\" cy=\"144\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"185\" cy=\"144\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"211\" cy=\"144\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"237\" cy=\"144\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"55\" cy=\"170\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"81\" cy=\"170\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"107\" cy=\"170\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"133\" cy=\"170\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"159\" cy=\"170\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"185\" cy=\"170\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"211\" cy=\"170\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"237\" cy=\"170\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"55\" cy=\"196\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"81\" cy=\"196\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"107\" cy=\"196\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"133\" cy=\"196\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"159\" cy=\"196\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"185\" cy=\"196\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"211\" cy=\"196\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"237\" cy=\"196\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"55\" cy=\"222\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"81\" cy=\"222\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"107\" cy=\"222\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"133\" cy=\"222\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"159\" cy=\"222\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"185\" cy=\"222\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"211\" cy=\"222\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"324\" cy=\"66\" r=\"9\" class=\"st-accent-fill\"/><circle cx=\"350\" cy=\"66\" r=\"9\" class=\"st-accent-fill\"/><circle cx=\"376\" cy=\"66\" r=\"9\" class=\"st-accent-fill\"/><circle cx=\"402\" cy=\"66\" r=\"9\" class=\"st-accent-fill\"/><circle cx=\"428\" cy=\"66\" r=\"9\" class=\"st-accent-fill\"/><circle cx=\"454\" cy=\"66\" r=\"9\" class=\"st-accent-fill\"/><circle cx=\"480\" cy=\"66\" r=\"9\" class=\"st-accent-fill\"/><circle cx=\"506\" cy=\"66\" r=\"9\" class=\"st-accent-fill\"/><circle cx=\"324\" cy=\"92\" r=\"9\" class=\"st-accent-fill\"/><circle cx=\"350\" cy=\"92\" r=\"9\" class=\"st-accent-fill\"/><circle cx=\"376\" cy=\"92\" r=\"9\" class=\"st-accent-fill\"/><circle cx=\"402\" cy=\"92\" r=\"9\" class=\"st-accent-fill\"/><circle cx=\"428\" cy=\"92\" r=\"9\" class=\"st-accent-fill\"/><circle cx=\"454\" cy=\"92\" r=\"9\" class=\"st-accent-fill\"/><circle cx=\"480\" cy=\"92\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"506\" cy=\"92\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"324\" cy=\"118\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"350\" cy=\"118\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"376\" cy=\"118\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"402\" cy=\"118\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"428\" cy=\"118\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"454\" cy=\"118\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"480\" cy=\"118\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"506\" cy=\"118\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"324\" cy=\"144\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"350\" cy=\"144\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"376\" cy=\"144\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"402\" cy=\"144\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"428\" cy=\"144\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"454\" cy=\"144\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"480\" cy=\"144\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"506\" cy=\"144\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"324\" cy=\"170\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"350\" cy=\"170\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"376\" cy=\"170\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"402\" cy=\"170\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"428\" cy=\"170\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"454\" cy=\"170\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"480\" cy=\"170\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"506\" cy=\"170\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"324\" cy=\"196\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"350\" cy=\"196\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"376\" cy=\"196\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"402\" cy=\"196\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"428\" cy=\"196\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"454\" cy=\"196\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"480\" cy=\"196\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"506\" cy=\"196\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"324\" cy=\"222\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"350\" cy=\"222\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"376\" cy=\"222\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"402\" cy=\"222\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"145\" y=\"275\" text-anchor=\"middle\">4 of 55 died</text><text x=\"415\" y=\"275\" text-anchor=\"middle\">14 of 52 died</text></g>",
      "caption": "One dot for each patient. Filled dots: patients who died."
    },
    push: {
      "prompt": "If the streptomycin group had died at the same rate as the bed-rest group, how many of its 55 patients would have died?",
      "answer": "About 15. The bed-rest rate is 14 &divide; 52, and 55 &times; 14 &divide; 52 &asymp; 14.8. In fact 4 died, about 11 fewer."
    },
    discuss: "Is it fair to give some patients a new medicine and others nothing, when you do not yet know whether it works?",
    notes: "Here there was not enough of the drug for everyone, which made random choice acceptable. The whole story also shows why a new medicine is tested against the best existing treatment.",
    sources: [
      "Medical Research Council, Streptomycin treatment of pulmonary tuberculosis, British Medical Journal, 1948",
      "James Lind Library: Medical Research Council (1948), the streptomycin trial",
    ],
  },
  {
    slug: "franklin-blindfold-test",
    title: "Benjamin Franklin and the blindfold test",
    hook: "A famous healer claimed an invisible force cured people. How do you test an invisible force?",
    theme: "science",
    topics: ["probability", "sequences"],
    level: "gcse",
    story: [
      "In the 1770s a doctor named Franz Mesmer claimed there was an invisible fluid, which he called animal magnetism, and that he could use it to cure illness. In Paris he was very popular.",
      "In 1784 the King of France asked a committee of scientists to look into it. It included the American ambassador Benjamin Franklin and the chemist Antoine Lavoisier. They did something clever: they blindfolded people. Some were told they were being treated when they were not. Others were treated without being told.",
      "The people reacted to what they believed was happening, not to what was done. The committee decided the effects came from imagination. It is one of the earliest tests where people did not know what was being done to them, which scientists now call a blind test.",
    ],
    task: {
      prompt: "In a blind test, a blindfolded person is told &ldquo;now&rdquo; ten times. Each time they either are or are not treated, with equal chances, and must say which. Someone who only guesses gets each one right with probability 1/2. A person gets 8 out of 10 right. How likely is 8 or more right by pure guessing?",
      parts: ["Hint: count the patterns. There is 1 way to get all 10 right and 10 ways to get exactly 9 right (choose the one that is wrong). How many ways are there to choose the 2 that are wrong?"],
      answer: "The number of ways to get exactly k right out of 10 is a row of Pascal's triangle: 1, 10, 45, 120, &hellip;. 8 right can happen in 45 ways, 9 right in 10 ways, 10 right in 1 way: 56 ways in all. There are 2<sup>10</sup> = 1,024 equally likely patterns of answers. So P(8 or more) = 56 &divide; 1,024 &asymp; 5.5%, about 1 in 18. That is suspicious but not conclusive: if 20 people each try, one of them doing this well by luck is quite likely.",
    },
    figure: {
      "kind": "svg",
      "viewBox": "0 0 560 170",
      "title": "One way to score 8 out of 10",
      "desc": "Ten boxes numbered 1 to 10, standing for ten tries. Eight of them hold a tick and two, numbers 3 and 7, hold a cross.",
      "body": "<g font-size=\"24\"><rect x=\"12\" y=\"40\" width=\"48\" height=\"60\" rx=\"6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><path d=\"M23 72 L33 84 L50 54\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"4\"/><text x=\"36\" y=\"130\" text-anchor=\"middle\">1</text><rect x=\"66\" y=\"40\" width=\"48\" height=\"60\" rx=\"6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><path d=\"M77 72 L87 84 L104 54\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"4\"/><text x=\"90\" y=\"130\" text-anchor=\"middle\">2</text><rect x=\"120\" y=\"40\" width=\"48\" height=\"60\" rx=\"6\" class=\"st-soft\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"133\" y1=\"56\" x2=\"155\" y2=\"84\" stroke=\"currentColor\" stroke-width=\"4\"/><line x1=\"155\" y1=\"56\" x2=\"133\" y2=\"84\" stroke=\"currentColor\" stroke-width=\"4\"/><text x=\"144\" y=\"130\" text-anchor=\"middle\">3</text><rect x=\"174\" y=\"40\" width=\"48\" height=\"60\" rx=\"6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><path d=\"M185 72 L195 84 L212 54\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"4\"/><text x=\"198\" y=\"130\" text-anchor=\"middle\">4</text><rect x=\"228\" y=\"40\" width=\"48\" height=\"60\" rx=\"6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><path d=\"M239 72 L249 84 L266 54\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"4\"/><text x=\"252\" y=\"130\" text-anchor=\"middle\">5</text><rect x=\"282\" y=\"40\" width=\"48\" height=\"60\" rx=\"6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><path d=\"M293 72 L303 84 L320 54\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"4\"/><text x=\"306\" y=\"130\" text-anchor=\"middle\">6</text><rect x=\"336\" y=\"40\" width=\"48\" height=\"60\" rx=\"6\" class=\"st-soft\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"349\" y1=\"56\" x2=\"371\" y2=\"84\" stroke=\"currentColor\" stroke-width=\"4\"/><line x1=\"371\" y1=\"56\" x2=\"349\" y2=\"84\" stroke=\"currentColor\" stroke-width=\"4\"/><text x=\"360\" y=\"130\" text-anchor=\"middle\">7</text><rect x=\"390\" y=\"40\" width=\"48\" height=\"60\" rx=\"6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><path d=\"M401 72 L411 84 L428 54\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"4\"/><text x=\"414\" y=\"130\" text-anchor=\"middle\">8</text><rect x=\"444\" y=\"40\" width=\"48\" height=\"60\" rx=\"6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><path d=\"M455 72 L465 84 L482 54\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"4\"/><text x=\"468\" y=\"130\" text-anchor=\"middle\">9</text><rect x=\"498\" y=\"40\" width=\"48\" height=\"60\" rx=\"6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><path d=\"M509 72 L519 84 L536 54\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"4\"/><text x=\"522\" y=\"130\" text-anchor=\"middle\">10</text><text x=\"280\" y=\"163\" text-anchor=\"middle\">right: 8, wrong: 2</text></g>",
      "caption": "One way to get 8 right. How many other ways are there?"
    },
    portraits: [
      {
        "src": "benjamin-franklin.jpg",
        "width": 600,
        "height": 739,
        "alt": "A painted portrait of Benjamin Franklin: an older man with long grey hair, in a pale grey coat and waistcoat with a white neckcloth.",
        "credit": "Joseph-Siffred Duplessis, via Wikimedia Commons (File:Benjamin Franklin by Joseph Duplessis 1778.jpg), public domain",
        "licence": "public domain",
        "caption": "Benjamin Franklin"
      }
    ],
    push: {
      "prompt": "How good must a score out of 10 be before pure guessing would manage it less than 1 time in 100?",
      "answer": "Only 10 out of 10. Getting 10 right has probability 1 &divide; 1,024, about 0.1%. Getting 9 or more has probability 11 &divide; 1,024, about 1.07%, a little more than 1 in 100."
    },
    discuss: "Why do doctors today also hide from patients whether they are getting the real medicine?",
    notes: "Most of the commission's tests were made with the methods of Mesmer's follower Charles d'Eslon. It concluded that the fluid had no effect that could be measured. It did not say that the patients felt nothing: it said that the feelings came from belief.",
    sources: [
      "Rapport des commissaires charg&eacute;s par le Roi de l'examen du magn&eacute;tisme animal, 1784",
      "James Lind Library: Franklin B and others (1784), report on animal magnetism",
    ],
  },
  {
    slug: "fisher-lady-tasting-tea",
    title: "The lady who could taste the difference",
    hook: "Can you tell whether the milk or the tea went into the cup first? How would anyone check?",
    theme: "science",
    topics: ["probability"],
    level: "gcse",
    story: [
      "The story goes that one afternoon in the 1920s, at an agricultural research station near Harpenden, the statistician Ronald Fisher offered a cup of tea to a colleague, the biologist Muriel Bristol. She turned it down. He had poured the milk in last, and she said she preferred it the other way round: she could tell the difference.",
      "Fisher thought this was rubbish, but a colleague suggested a test. Fisher described the idea in his 1935 book on designing experiments. Prepare eight cups: four with milk first, four with tea first. Serve them in random order. The lady knows there are four of each and picks which four had milk first.",
      "Could she do it by luck alone? That question, how surprising is a result if only chance is at work, became the basis of modern statistical testing. Some accounts say she picked every cup correctly.",
    ],
    task: {
      prompt: "She has to choose which 4 of the 8 cups had milk first. If she is only guessing, what is the probability of picking all four correctly? What if there were only 6 cups (3 and 3)?",
      answer: "Choose the cups one at a time. The first pick is right with probability 4/8. Then 3 milk-first cups remain among 7: 3/7. Then 2/6, then 1/5. Multiply: 4/8 &times; 3/7 &times; 2/6 &times; 1/5 = 24/1,680 = 1/70, about 1.4%. With 6 cups: 3/6 &times; 2/5 &times; 1/4 = 6/120 = 1/20 = 5%. More cups make a lucky streak less likely, so the test gets more convincing.",
    },
    figure: {
      "kind": "svg",
      "viewBox": "0 0 560 235",
      "title": "Eight cups of tea in a random order",
      "desc": "Eight cups in two rows of four, numbered 1 to 8, each marked with a question mark. Four had the milk poured first and four had the tea poured first, but nothing shows which.",
      "body": "<g font-size=\"24\"><circle cx=\"80\" cy=\"45\" r=\"30\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><path d=\"M108 33 C128 33 128 57 108 57\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"80\" y=\"54\" text-anchor=\"middle\" font-size=\"28\">?</text><text x=\"80\" y=\"105\" text-anchor=\"middle\">1</text><circle cx=\"210\" cy=\"45\" r=\"30\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><path d=\"M238 33 C258 33 258 57 238 57\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"210\" y=\"54\" text-anchor=\"middle\" font-size=\"28\">?</text><text x=\"210\" y=\"105\" text-anchor=\"middle\">2</text><circle cx=\"340\" cy=\"45\" r=\"30\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><path d=\"M368 33 C388 33 388 57 368 57\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"340\" y=\"54\" text-anchor=\"middle\" font-size=\"28\">?</text><text x=\"340\" y=\"105\" text-anchor=\"middle\">3</text><circle cx=\"470\" cy=\"45\" r=\"30\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><path d=\"M498 33 C518 33 518 57 498 57\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"470\" y=\"54\" text-anchor=\"middle\" font-size=\"28\">?</text><text x=\"470\" y=\"105\" text-anchor=\"middle\">4</text><circle cx=\"80\" cy=\"155\" r=\"30\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><path d=\"M108 143 C128 143 128 167 108 167\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"80\" y=\"164\" text-anchor=\"middle\" font-size=\"28\">?</text><text x=\"80\" y=\"215\" text-anchor=\"middle\">5</text><circle cx=\"210\" cy=\"155\" r=\"30\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><path d=\"M238 143 C258 143 258 167 238 167\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"210\" y=\"164\" text-anchor=\"middle\" font-size=\"28\">?</text><text x=\"210\" y=\"215\" text-anchor=\"middle\">6</text><circle cx=\"340\" cy=\"155\" r=\"30\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><path d=\"M368 143 C388 143 388 167 368 167\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"340\" y=\"164\" text-anchor=\"middle\" font-size=\"28\">?</text><text x=\"340\" y=\"215\" text-anchor=\"middle\">7</text><circle cx=\"470\" cy=\"155\" r=\"30\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><path d=\"M498 143 C518 143 518 167 498 167\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"470\" y=\"164\" text-anchor=\"middle\" font-size=\"28\">?</text><text x=\"470\" y=\"215\" text-anchor=\"middle\">8</text></g>",
      "caption": "4 had milk first and 4 had tea first. Which are which?"
    },
    push: {
      "prompt": "She gets exactly 3 of her 4 choices right. Is that good evidence that she can taste the difference?",
      "answer": "No, not very. There are 70 ways to choose 4 cups from 8. To get exactly 3 right you choose 3 of the 4 milk-first cups (4 ways) and 1 of the other 4 (4 ways): 16 ways. With the 1 way of getting all 4, a guesser does at least this well 17 times in 70, about 24%."
    },
    discuss: "Why did Fisher want the order of the cups to be random?",
    notes: "Fisher's own account does not name the lady, so the names come from later retellings by people who knew him; treat the afternoon itself as a story. Try the practical: eight cups, a volunteer, and a coin to decide the order.",
    sources: [
      "R. A. Fisher, The Design of Experiments, 1935",
      "David Salsburg, The Lady Tasting Tea, 2001",
      "Joan Fisher Box, R. A. Fisher: The Life of a Scientist, 1978",
    ],
  },
  {
    slug: "doll-hill-smokers-and-lung-cancer",
    title: "Doctors, patients and cigarettes",
    hook: "Lung cancer was rising fast in Britain in the 1940s. Nobody knew why. How could you find out?",
    theme: "science",
    topics: ["statistics", "ratio"],
    level: "ks3",
    story: [
      "In the 1940s deaths from lung cancer in Britain were rising quickly, and smoking was extremely common among men. Many experts blamed things like traffic fumes. In 1948 two scientists, Richard Doll and Austin Bradford Hill, set out to look for the cause, and they published their first results in 1950.",
      "They interviewed patients in 20 London hospitals. For each of 649 men with lung cancer they also found a man of about the same age in the same hospital without it, and asked both about smoking. They compared the two groups of 649.",
      "Only 2 of the men with lung cancer had never smoked regularly. Among the 649 comparison men, 27 had never smoked regularly. In 1951 Doll and Hill then asked every doctor in Britain about their smoking, and followed more than 34,000 men for the next 50 years. The link was confirmed.",
    ],
    task: {
      prompt: "Find the percentage of non-smokers in each group of 649 men. How many times as common were non-smokers in the comparison group? Why did the scientists pick comparison men of the same age from the same hospitals?",
      answer: "Lung cancer group: 2 &divide; 649 &asymp; 0.3%. Comparison group: 27 &divide; 649 &asymp; 4.2%. The groups were the same size, so 27 &divide; 2 = 13.5: non-smokers were about 13 times as common in the group without lung cancer. Matching by age and hospital makes the groups alike in other ways, so the difference is more likely to come from smoking.",
    },
    figure: {
      "kind": "svg",
      "viewBox": "0 0 560 250",
      "title": "The two groups of 649 men",
      "desc": "Two boxes. The first stands for 649 men with lung cancer and holds 2 dots, one for each man who had never smoked regularly. The second stands for 649 men without lung cancer and holds 27 such dots.",
      "body": "<g font-size=\"24\"><rect x=\"15\" y=\"70\" width=\"255\" height=\"170\" rx=\"10\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><rect x=\"290\" y=\"70\" width=\"255\" height=\"170\" rx=\"10\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"142\" y=\"30\" text-anchor=\"middle\" font-weight=\"bold\">649 men with</text><text x=\"142\" y=\"58\" text-anchor=\"middle\" font-weight=\"bold\">lung cancer</text><text x=\"417\" y=\"30\" text-anchor=\"middle\" font-weight=\"bold\">649 men</text><text x=\"417\" y=\"58\" text-anchor=\"middle\" font-weight=\"bold\">without it</text><circle cx=\"125\" cy=\"130\" r=\"10\" class=\"st-accent-fill\"/><circle cx=\"159\" cy=\"130\" r=\"10\" class=\"st-accent-fill\"/><circle cx=\"313\" cy=\"108\" r=\"10\" class=\"st-accent-fill\"/><circle cx=\"339\" cy=\"108\" r=\"10\" class=\"st-accent-fill\"/><circle cx=\"365\" cy=\"108\" r=\"10\" class=\"st-accent-fill\"/><circle cx=\"391\" cy=\"108\" r=\"10\" class=\"st-accent-fill\"/><circle cx=\"417\" cy=\"108\" r=\"10\" class=\"st-accent-fill\"/><circle cx=\"443\" cy=\"108\" r=\"10\" class=\"st-accent-fill\"/><circle cx=\"469\" cy=\"108\" r=\"10\" class=\"st-accent-fill\"/><circle cx=\"495\" cy=\"108\" r=\"10\" class=\"st-accent-fill\"/><circle cx=\"521\" cy=\"108\" r=\"10\" class=\"st-accent-fill\"/><circle cx=\"313\" cy=\"138\" r=\"10\" class=\"st-accent-fill\"/><circle cx=\"339\" cy=\"138\" r=\"10\" class=\"st-accent-fill\"/><circle cx=\"365\" cy=\"138\" r=\"10\" class=\"st-accent-fill\"/><circle cx=\"391\" cy=\"138\" r=\"10\" class=\"st-accent-fill\"/><circle cx=\"417\" cy=\"138\" r=\"10\" class=\"st-accent-fill\"/><circle cx=\"443\" cy=\"138\" r=\"10\" class=\"st-accent-fill\"/><circle cx=\"469\" cy=\"138\" r=\"10\" class=\"st-accent-fill\"/><circle cx=\"495\" cy=\"138\" r=\"10\" class=\"st-accent-fill\"/><circle cx=\"521\" cy=\"138\" r=\"10\" class=\"st-accent-fill\"/><circle cx=\"313\" cy=\"168\" r=\"10\" class=\"st-accent-fill\"/><circle cx=\"339\" cy=\"168\" r=\"10\" class=\"st-accent-fill\"/><circle cx=\"365\" cy=\"168\" r=\"10\" class=\"st-accent-fill\"/><circle cx=\"391\" cy=\"168\" r=\"10\" class=\"st-accent-fill\"/><circle cx=\"417\" cy=\"168\" r=\"10\" class=\"st-accent-fill\"/><circle cx=\"443\" cy=\"168\" r=\"10\" class=\"st-accent-fill\"/><circle cx=\"469\" cy=\"168\" r=\"10\" class=\"st-accent-fill\"/><circle cx=\"495\" cy=\"168\" r=\"10\" class=\"st-accent-fill\"/><circle cx=\"521\" cy=\"168\" r=\"10\" class=\"st-accent-fill\"/><text x=\"142\" y=\"222\" text-anchor=\"middle\">2 never smoked</text><text x=\"417\" y=\"222\" text-anchor=\"middle\">27 never smoked</text></g>",
      "caption": "Each dot is one man who had never smoked regularly."
    },
    portraits: [
      {
        "src": "richard-doll.jpg",
        "width": 600,
        "height": 781,
        "alt": "Sir Richard Doll in 2002, an elderly man with white hair, in a grey jacket, pink shirt and patterned tie, standing outside a stone building.",
        "credit": "CJ DUB, via Wikimedia Commons (File:Richard Doll.jpg), licensed CC BY-SA 2.0 CA, creativecommons.org/licenses/by-sa/2.0/ca",
        "licence": "CC BY-SA",
        "caption": "Sir Richard Doll, in 2002"
      }
    ],
    push: {
      "prompt": "Put all 1,298 men together. What fraction of the smokers had lung cancer? And of the never-smokers? Why is the first answer <em>not</em> the chance that a smoker gets lung cancer?",
      "answer": "Smokers: 647 + 622 = 1,269, of whom 647 had lung cancer, about 51%. Never-smokers: 2 of 29, about 7%. But the scientists <em>chose</em> the men so that half had lung cancer. In the whole population far fewer than half have it, so these fractions compare the groups but do not give anyone’s risk."
    },
    discuss: "A link between two things does not by itself prove that one causes the other. What more would you want to know?",
    notes: "This is a case-control study; the doctors' study that followed is a cohort study, which starts with smokers and non-smokers and waits to see who falls ill. The two kinds of evidence agreeing is what made the case strong.",
    sources: [
      "Richard Doll and A. Bradford Hill, Smoking and carcinoma of the lung, British Medical Journal, 1950",
      "Richard Doll and others, Mortality in relation to smoking: 50 years' observations on male British doctors, British Medical Journal, 2004",
      "Richard Doll, Proof of causality: deduction from epidemiological observation, Perspectives in Biology and Medicine, 2002",
    ],
  },
  {
    slug: "jenner-smallpox-300-million",
    title: "Smallpox, the milkmaids and a boy called James",
    hook: "One disease may have killed 300 million people in a single century. Then people stopped it. How?",
    theme: "science",
    topics: ["number", "ratio"],
    level: "ks3",
    story: [
      "Smallpox was one of the deadliest diseases in history. About 3 in every 10 people who caught it died, and survivors were often scarred for life.",
      "Edward Jenner was a country doctor in Gloucestershire. He had heard that milkmaids who caught cowpox, a mild illness from cows, seemed not to catch smallpox. In 1796 he tested the idea on an eight-year-old boy, James Phipps, which would never be allowed today. The boy did not catch smallpox. Jenner published his results in 1798. His method came to be called vaccination, from the Latin word for cow, <em>vacca</em>.",
      "In 1980 the World Health Organization declared smallpox wiped out, the only human disease ever to have been completely eradicated. It is estimated to have killed around 300 million people in the 20th century alone.",
    ],
    task: {
      prompt: "300 million deaths over 100 years. Work out the average number of deaths per year, per day and per minute. Round sensibly.",
      answer: "300,000,000 &divide; 100 = 3,000,000 deaths a year. 3,000,000 &divide; 365 &asymp; 8,200 a day. 8,200 &divide; 24 &asymp; 340 an hour, and 340 &divide; 60 &asymp; 5.7, so about 6 people every minute, day and night, for a hundred years.",
    },
    figure: {
      "kind": "svg",
      "viewBox": "0 0 560 170",
      "title": "From a century to a minute",
      "desc": "A chain of four boxes joined by arrows. The first says 300 million deaths in 100 years. The others say each year, each day and each minute, each with a question mark.",
      "body": "<g font-size=\"24\"><rect x=\"8\" y=\"40\" width=\"150\" height=\"90\" rx=\"8\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"83\" y=\"75\" text-anchor=\"middle\" font-weight=\"bold\">300 million</text><text x=\"83\" y=\"112\" text-anchor=\"middle\">100 years</text><rect x=\"188\" y=\"40\" width=\"100\" height=\"90\" rx=\"8\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"238\" y=\"75\" text-anchor=\"middle\" font-weight=\"bold\">?</text><text x=\"238\" y=\"112\" text-anchor=\"middle\">a year</text><rect x=\"318\" y=\"40\" width=\"96\" height=\"90\" rx=\"8\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"366\" y=\"75\" text-anchor=\"middle\" font-weight=\"bold\">?</text><text x=\"366\" y=\"112\" text-anchor=\"middle\">a day</text><rect x=\"444\" y=\"40\" width=\"110\" height=\"90\" rx=\"8\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"499\" y=\"75\" text-anchor=\"middle\" font-weight=\"bold\">?</text><text x=\"499\" y=\"112\" text-anchor=\"middle\">a minute</text><line x1=\"160\" y1=\"85\" x2=\"180\" y2=\"85\" stroke=\"currentColor\" stroke-width=\"2\"/><polygon points=\"186,85 176.1,80.2 176.1,89.8\" fill=\"currentColor\"/><line x1=\"290\" y1=\"85\" x2=\"310\" y2=\"85\" stroke=\"currentColor\" stroke-width=\"2\"/><polygon points=\"316,85 306.1,80.2 306.1,89.8\" fill=\"currentColor\"/><line x1=\"416\" y1=\"85\" x2=\"436\" y2=\"85\" stroke=\"currentColor\" stroke-width=\"2\"/><polygon points=\"442,85 432.1,80.2 432.1,89.8\" fill=\"currentColor\"/></g>",
      "caption": "How many people is that each time?"
    },
    portraits: [
      {
        "src": "jenner-phipps.jpg",
        "width": 500,
        "height": 359,
        "alt": "A painting in a gilded frame. A doctor in a dark coat sits holding the bare arm of a young boy, while a woman in a white cap holds the boy. They are in a room with a table and shelves.",
        "credit": "Ernest Board, via Wikimedia Commons (File:Jenner phipps 01.jpg), public domain",
        "licence": "public domain",
        "caption": "Edward Jenner vaccinating James Phipps: an artist’s picture, painted more than a century later"
      }
    ],
    push: {
      "prompt": "About 3 in every 10 people who caught smallpox died of it. If 300 million died, roughly how many people caught it?",
      "answer": "About 1,000 million, a billion. 300 million is 3 tenths, so one tenth is 100 million and the whole is 1,000 million. Both figures are estimates, so this is only a rough size."
    },
    discuss: "Jenner tested his idea on a child. What should scientists today do to protect people who volunteer for tests?",
    notes: "The 300 million figure is a widely quoted estimate (some put it higher), so the figures above are averages and not records. Spotting that these are averages over a century is part of the task.",
    sources: [
      "Edward Jenner, An Inquiry into the Causes and Effects of the Variolae Vaccinae, 1798",
      "World Health Organization: Smallpox, and the Declaration of Global Eradication, 1980",
      "Jenner Museum, Berkeley: Edward Jenner",
    ],
  },
  {
    slug: "r-number-how-diseases-spread",
    title: "The number everyone learned in 2020",
    hook: "What does it mean when scientists say the R number is 3? And what if it is 0.5?",
    theme: "science",
    topics: ["sequences", "number", "algebra"],
    level: "ks3",
    story: [
      "When a new illness appears, scientists ask: on average, how many other people does one ill person pass it on to? That is the <em>reproduction number</em>, R. In 2020 it was on the news every day.",
      "If R is greater than 1, each person infects more than one other, so the number of cases grows faster and faster. If R is less than 1, each person infects less than one other person on average, so the illness fades away. Measles is one of the most infectious diseases known: its R, in a population with nobody immune, is often quoted as between 12 and 18.",
      "Health services try to push R below 1 using vaccines, staying home when ill, washing hands and isolating cases.",
    ],
    task: {
      prompt: "Ten people have a new illness. Each passes it to exactly 2 new people, who each pass it on to 2 more, and so on. Write down the number of new cases in each of the next four rounds. Then start again with 320 cases and R = 0.5 (on average, every two people pass it on to one new person). Write down the new cases in the next four rounds.",
      parts: ["If one person starts with R = 3, how many new cases are there in round 10?"],
      answer: "R = 2: 20, 40, 80, 160, doubling each time. R = 0.5: 160, 80, 40, 20, halving each time, and the illness fades. Notice that R = 2 and R = 0.5 run the same numbers in opposite directions. R = 3 from one case: 3, 9, 27, &hellip;, so round 10 has 3<sup>10</sup> = 59,049 new cases.",
    },
    figure: {
      "kind": "svg",
      "viewBox": "0 0 560 260",
      "title": "How one case spreads when R is 2",
      "desc": "One person on the left passes the illness to two people in round 1. Each of those passes it to two more, making four people in round 2. Round 3 is marked with a question mark. A label says: R = 2, each person passes it to 2 more.",
      "body": "<g font-size=\"23\"><text x=\"60\" y=\"24\" text-anchor=\"middle\">start</text><text x=\"210\" y=\"24\" text-anchor=\"middle\">round 1</text><text x=\"360\" y=\"24\" text-anchor=\"middle\">round 2</text><text x=\"500\" y=\"24\" text-anchor=\"middle\">round 3</text><line x1=\"60\" y1=\"130\" x2=\"210\" y2=\"80\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"60\" y1=\"130\" x2=\"210\" y2=\"180\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"210\" y1=\"80\" x2=\"360\" y2=\"50\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"210\" y1=\"80\" x2=\"360\" y2=\"105\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"210\" y1=\"180\" x2=\"360\" y2=\"155\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"210\" y1=\"180\" x2=\"360\" y2=\"210\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"60\" cy=\"130\" r=\"12\" class=\"st-accent-fill\"/><circle cx=\"210\" cy=\"80\" r=\"12\" fill=\"currentColor\"/><circle cx=\"210\" cy=\"180\" r=\"12\" fill=\"currentColor\"/><circle cx=\"360\" cy=\"50\" r=\"12\" fill=\"currentColor\"/><circle cx=\"360\" cy=\"105\" r=\"12\" fill=\"currentColor\"/><circle cx=\"360\" cy=\"155\" r=\"12\" fill=\"currentColor\"/><circle cx=\"360\" cy=\"210\" r=\"12\" fill=\"currentColor\"/><text x=\"500\" y=\"141\" text-anchor=\"middle\" font-size=\"32\">?</text><text x=\"280\" y=\"250\" text-anchor=\"middle\">R = 2: each person passes it to 2 more</text></g>",
      "caption": "The picture starts with one person. The question starts with ten."
    },
    push: {
      "prompt": "With R = 3, starting from one case, which is the first round with more than a million new cases?",
      "answer": "Round 13. 3<sup>12</sup> = 531,441 is under a million, and 3<sup>13</sup> = 1,594,323 is over it."
    },
    discuss: "Why can a number like R = 1.1, only a little above 1, still be a serious worry?",
    notes: "R changes as people become immune or change their behaviour. R<sub>0</sub> (&ldquo;R nought&rdquo;) is the starting value when nobody is immune. This is a simplified model: real spread is slower and messier.",
    sources: [
      "Guerra and others, The basic reproduction number (R0) of measles: a systematic review, The Lancet Infectious Diseases, 2017",
      "UK Government: The R value and growth rate",
    ],
  },
  {
    slug: "herd-immunity-1-minus-1-over-r",
    title: "How many people need to be immune?",
    hook: "A disease can spread when each ill person infects more than one other. How many people must be immune to stop it?",
    theme: "science",
    topics: ["algebra", "ratio"],
    level: "ks3",
    story: [
      "Some people cannot be vaccinated: babies, or people with certain illnesses. They are protected if enough of the people around them are immune, because the disease cannot find a path through the crowd. This is called herd immunity.",
      "How many is enough? Suppose each ill person would normally infect R<sub>0</sub> others. If a fraction of the population are immune, each case meets fewer people who can catch it. The disease dies out when each case infects, on average, fewer than one other person.",
      "For measles, R<sub>0</sub> is often quoted as between 12 and 18. That is why health services aim for about 95% of children having two doses of the vaccine.",
    ],
    task: {
      prompt: "If a fraction p of people are immune, each ill person infects R<sub>0</sub> &times; (1 &minus; p) people. The disease stops spreading when this is 1 or less. (a) Take R<sub>0</sub> = 4. Work out 4 &times; (1 &minus; p) when p is 0.5, 0.7, 0.75 and 0.8. For which of these does the disease stop spreading? (b) The smallest p that works is always 1 &minus; 1/R<sub>0</sub>. Check it for R<sub>0</sub> = 4, then work out the percentage that needs to be immune when R<sub>0</sub> is 2, 12 and 18.",
      answer: "(a) 4 &times; 0.5 = 2, 4 &times; 0.3 = 1.2, 4 &times; 0.25 = 1 and 4 &times; 0.2 = 0.8. The disease stops spreading when p is 0.75 or 0.8. (b) 1 &minus; 1/4 = 0.75, which matches. R<sub>0</sub> = 2: 1 &minus; 1/2 = 50%. R<sub>0</sub> = 12: 1 &minus; 1/12 &asymp; 91.7%. R<sub>0</sub> = 18: 1 &minus; 1/18 &asymp; 94.4%. For measles the answer is over 90%, which is why it comes back quickly when vaccination falls even slightly.",
    },
    push: {
      prompt: "Turn it round. For another illness, 90% of people must be immune before it stops spreading. What is its R<sub>0</sub>?",
      answer: "10. We need 1 &minus; 1/R<sub>0</sub> = 0.9, so 1/R<sub>0</sub> = 0.1 and R<sub>0</sub> = 10.",
    },
    figure: {
      "kind": "svg",
      "viewBox": "0 0 560 260",
      "title": "One ill person and four contacts",
      "desc": "An ill person on the left is joined to four contacts. One contact is immune, drawn as a filled circle, and the dashed line towards them stops short: the illness is blocked. The other three can catch it. The diagram shows R zero equal to 4 and p equal to 0.25.",
      "body": "<g font-size=\"24\"><circle cx=\"80\" cy=\"95\" r=\"9.799999999999999\" fill=\"currentColor\"/><line x1=\"80\" y1=\"104.8\" x2=\"80\" y2=\"137\" stroke=\"currentColor\" stroke-width=\"3\"/><line x1=\"66\" y1=\"117.4\" x2=\"94\" y2=\"117.4\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"80\" y1=\"137\" x2=\"68.8\" y2=\"158\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"80\" y1=\"137\" x2=\"91.2\" y2=\"158\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"80\" y=\"195\" text-anchor=\"middle\" font-weight=\"bold\">ill</text><line x1=\"108\" y1=\"122\" x2=\"360.3\" y2=\"32\" stroke=\"currentColor\" stroke-width=\"2\"/><polygon points=\"366,30 355.1,28.8 358.3,37.8\" fill=\"currentColor\"/><line x1=\"108\" y1=\"122\" x2=\"310\" y2=\"90\" stroke=\"currentColor\" stroke-width=\"2\" stroke-dasharray=\"6 5\"/><line x1=\"108\" y1=\"122\" x2=\"360\" y2=\"149.4\" stroke=\"currentColor\" stroke-width=\"2\"/><polygon points=\"366,150 356.7,144.2 355.6,153.7\" fill=\"currentColor\"/><line x1=\"108\" y1=\"122\" x2=\"360.3\" y2=\"208.1\" stroke=\"currentColor\" stroke-width=\"2\"/><polygon points=\"366,210 358.2,202.3 355.1,211.3\" fill=\"currentColor\"/><circle cx=\"390\" cy=\"30\" r=\"18\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"390\" cy=\"90\" r=\"18\" class=\"st-accent-fill\"/><circle cx=\"390\" cy=\"150\" r=\"18\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"390\" cy=\"210\" r=\"18\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"425\" y=\"98\">immune</text><text x=\"280\" y=\"252\" text-anchor=\"middle\">here p = 0.25</text></g>",
      "caption": "One person in four is immune, so only three catch it."
    },
    discuss: "Is it fair that people who cannot be vaccinated depend on others to protect them? What does that say about our choices?",
    notes: "For older classes: R<sub>0</sub>(1 &minus; p) &le; 1 means 1 &minus; p &le; 1/R<sub>0</sub>, so p &ge; 1 &minus; 1/R<sub>0</sub>. The model assumes everyone mixes equally and that the vaccine works for everyone. Neither is exactly true, so 95% is a safe target, not an exact threshold.",
    sources: [
      "Paul Fine, Ken Eames and David Heymann, Herd immunity: a rough guide, Clinical Infectious Diseases, 2011",
      "World Health Organization: Measles fact sheet",
    ],
  },
  {
    slug: "vaccine-trial-95-percent",
    title: "What does 95% effective really mean?",
    hook: "A vaccine is 95% effective. Does that mean 5 in 100 people who have it still get ill?",
    theme: "science",
    topics: ["statistics", "ratio"],
    level: "ks3",
    story: [
      "In 2020 volunteers took part in a huge trial of a new Covid-19 vaccine made by Pfizer and BioNTech. About 43,000 adults in several countries took part.",
      "Half were given the vaccine and half were given a harmless injection of salt water, called a placebo. Chance decided who got which, and neither the volunteers nor the staff who checked on them afterwards knew.",
      "Then the scientists waited and counted how many volunteers developed Covid-19 symptoms. By the time they stopped counting, 170 had. Of these, 8 were in the vaccine group and 162 in the placebo group. The two groups were about the same size, roughly 18,000 each in this count. Scientists announced that the vaccine was about 95% effective.",
    ],
    task: {
      prompt: "(a) The groups were about equal in size. The vaccine's &ldquo;efficacy&rdquo; is how much lower the rate of illness was among the vaccinated: 1 &minus; (cases in vaccine group &divide; cases in placebo group). Calculate it. (b) About 18,200 people were in the vaccine group and 18,300 in the placebo group. What percentage of each group got ill? (c) Does 95% mean that 5% of vaccinated people got ill?",
      answer: "(a) 8 &divide; 162 &asymp; 0.049, so efficacy &asymp; 1 &minus; 0.049 = 0.951, about 95%. (b) Vaccine group: 8 &divide; 18,200 &asymp; 0.044%. Placebo group: 162 &divide; 18,300 &asymp; 0.89%. (c) No. About 0.04% of vaccinated people got ill. The 95% is how much the risk was <em>reduced</em> compared with the placebo group: 0.044 is about 5% of 0.89.",
    },
    figure: {
      "kind": "svg",
      "viewBox": "0 0 560 330",
      "title": "The cases in the two groups",
      "desc": "Two boxes. The vaccine group, about 18,200 people, holds 8 dots, one for each case of Covid-19. The placebo group, about 18,300 people, holds 162 dots.",
      "body": "<g font-size=\"24\"><rect x=\"10\" y=\"55\" width=\"205\" height=\"225\" rx=\"10\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><rect x=\"230\" y=\"55\" width=\"320\" height=\"225\" rx=\"10\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"112\" y=\"35\" text-anchor=\"middle\" font-weight=\"bold\">vaccine</text><text x=\"390\" y=\"35\" text-anchor=\"middle\" font-weight=\"bold\">placebo</text><circle cx=\"70\" cy=\"150\" r=\"6\" class=\"st-accent-fill\"/><circle cx=\"98\" cy=\"150\" r=\"6\" class=\"st-accent-fill\"/><circle cx=\"126\" cy=\"150\" r=\"6\" class=\"st-accent-fill\"/><circle cx=\"154\" cy=\"150\" r=\"6\" class=\"st-accent-fill\"/><circle cx=\"70\" cy=\"178\" r=\"6\" class=\"st-accent-fill\"/><circle cx=\"98\" cy=\"178\" r=\"6\" class=\"st-accent-fill\"/><circle cx=\"126\" cy=\"178\" r=\"6\" class=\"st-accent-fill\"/><circle cx=\"154\" cy=\"178\" r=\"6\" class=\"st-accent-fill\"/><circle cx=\"246\" cy=\"100\" r=\"6\" fill=\"currentColor\"/><circle cx=\"263\" cy=\"100\" r=\"6\" fill=\"currentColor\"/><circle cx=\"280\" cy=\"100\" r=\"6\" fill=\"currentColor\"/><circle cx=\"297\" cy=\"100\" r=\"6\" fill=\"currentColor\"/><circle cx=\"314\" cy=\"100\" r=\"6\" fill=\"currentColor\"/><circle cx=\"331\" cy=\"100\" r=\"6\" fill=\"currentColor\"/><circle cx=\"348\" cy=\"100\" r=\"6\" fill=\"currentColor\"/><circle cx=\"365\" cy=\"100\" r=\"6\" fill=\"currentColor\"/><circle cx=\"382\" cy=\"100\" r=\"6\" fill=\"currentColor\"/><circle cx=\"399\" cy=\"100\" r=\"6\" fill=\"currentColor\"/><circle cx=\"416\" cy=\"100\" r=\"6\" fill=\"currentColor\"/><circle cx=\"433\" cy=\"100\" r=\"6\" fill=\"currentColor\"/><circle cx=\"450\" cy=\"100\" r=\"6\" fill=\"currentColor\"/><circle cx=\"467\" cy=\"100\" r=\"6\" fill=\"currentColor\"/><circle cx=\"484\" cy=\"100\" r=\"6\" fill=\"currentColor\"/><circle cx=\"501\" cy=\"100\" r=\"6\" fill=\"currentColor\"/><circle cx=\"518\" cy=\"100\" r=\"6\" fill=\"currentColor\"/><circle cx=\"535\" cy=\"100\" r=\"6\" fill=\"currentColor\"/><circle cx=\"246\" cy=\"117\" r=\"6\" fill=\"currentColor\"/><circle cx=\"263\" cy=\"117\" r=\"6\" fill=\"currentColor\"/><circle cx=\"280\" cy=\"117\" r=\"6\" fill=\"currentColor\"/><circle cx=\"297\" cy=\"117\" r=\"6\" fill=\"currentColor\"/><circle cx=\"314\" cy=\"117\" r=\"6\" fill=\"currentColor\"/><circle cx=\"331\" cy=\"117\" r=\"6\" fill=\"currentColor\"/><circle cx=\"348\" cy=\"117\" r=\"6\" fill=\"currentColor\"/><circle cx=\"365\" cy=\"117\" r=\"6\" fill=\"currentColor\"/><circle cx=\"382\" cy=\"117\" r=\"6\" fill=\"currentColor\"/><circle cx=\"399\" cy=\"117\" r=\"6\" fill=\"currentColor\"/><circle cx=\"416\" cy=\"117\" r=\"6\" fill=\"currentColor\"/><circle cx=\"433\" cy=\"117\" r=\"6\" fill=\"currentColor\"/><circle cx=\"450\" cy=\"117\" r=\"6\" fill=\"currentColor\"/><circle cx=\"467\" cy=\"117\" r=\"6\" fill=\"currentColor\"/><circle cx=\"484\" cy=\"117\" r=\"6\" fill=\"currentColor\"/><circle cx=\"501\" cy=\"117\" r=\"6\" fill=\"currentColor\"/><circle cx=\"518\" cy=\"117\" r=\"6\" fill=\"currentColor\"/><circle cx=\"535\" cy=\"117\" r=\"6\" fill=\"currentColor\"/><circle cx=\"246\" cy=\"134\" r=\"6\" fill=\"currentColor\"/><circle cx=\"263\" cy=\"134\" r=\"6\" fill=\"currentColor\"/><circle cx=\"280\" cy=\"134\" r=\"6\" fill=\"currentColor\"/><circle cx=\"297\" cy=\"134\" r=\"6\" fill=\"currentColor\"/><circle cx=\"314\" cy=\"134\" r=\"6\" fill=\"currentColor\"/><circle cx=\"331\" cy=\"134\" r=\"6\" fill=\"currentColor\"/><circle cx=\"348\" cy=\"134\" r=\"6\" fill=\"currentColor\"/><circle cx=\"365\" cy=\"134\" r=\"6\" fill=\"currentColor\"/><circle cx=\"382\" cy=\"134\" r=\"6\" fill=\"currentColor\"/><circle cx=\"399\" cy=\"134\" r=\"6\" fill=\"currentColor\"/><circle cx=\"416\" cy=\"134\" r=\"6\" fill=\"currentColor\"/><circle cx=\"433\" cy=\"134\" r=\"6\" fill=\"currentColor\"/><circle cx=\"450\" cy=\"134\" r=\"6\" fill=\"currentColor\"/><circle cx=\"467\" cy=\"134\" r=\"6\" fill=\"currentColor\"/><circle cx=\"484\" cy=\"134\" r=\"6\" fill=\"currentColor\"/><circle cx=\"501\" cy=\"134\" r=\"6\" fill=\"currentColor\"/><circle cx=\"518\" cy=\"134\" r=\"6\" fill=\"currentColor\"/><circle cx=\"535\" cy=\"134\" r=\"6\" fill=\"currentColor\"/><circle cx=\"246\" cy=\"151\" r=\"6\" fill=\"currentColor\"/><circle cx=\"263\" cy=\"151\" r=\"6\" fill=\"currentColor\"/><circle cx=\"280\" cy=\"151\" r=\"6\" fill=\"currentColor\"/><circle cx=\"297\" cy=\"151\" r=\"6\" fill=\"currentColor\"/><circle cx=\"314\" cy=\"151\" r=\"6\" fill=\"currentColor\"/><circle cx=\"331\" cy=\"151\" r=\"6\" fill=\"currentColor\"/><circle cx=\"348\" cy=\"151\" r=\"6\" fill=\"currentColor\"/><circle cx=\"365\" cy=\"151\" r=\"6\" fill=\"currentColor\"/><circle cx=\"382\" cy=\"151\" r=\"6\" fill=\"currentColor\"/><circle cx=\"399\" cy=\"151\" r=\"6\" fill=\"currentColor\"/><circle cx=\"416\" cy=\"151\" r=\"6\" fill=\"currentColor\"/><circle cx=\"433\" cy=\"151\" r=\"6\" fill=\"currentColor\"/><circle cx=\"450\" cy=\"151\" r=\"6\" fill=\"currentColor\"/><circle cx=\"467\" cy=\"151\" r=\"6\" fill=\"currentColor\"/><circle cx=\"484\" cy=\"151\" r=\"6\" fill=\"currentColor\"/><circle cx=\"501\" cy=\"151\" r=\"6\" fill=\"currentColor\"/><circle cx=\"518\" cy=\"151\" r=\"6\" fill=\"currentColor\"/><circle cx=\"535\" cy=\"151\" r=\"6\" fill=\"currentColor\"/><circle cx=\"246\" cy=\"168\" r=\"6\" fill=\"currentColor\"/><circle cx=\"263\" cy=\"168\" r=\"6\" fill=\"currentColor\"/><circle cx=\"280\" cy=\"168\" r=\"6\" fill=\"currentColor\"/><circle cx=\"297\" cy=\"168\" r=\"6\" fill=\"currentColor\"/><circle cx=\"314\" cy=\"168\" r=\"6\" fill=\"currentColor\"/><circle cx=\"331\" cy=\"168\" r=\"6\" fill=\"currentColor\"/><circle cx=\"348\" cy=\"168\" r=\"6\" fill=\"currentColor\"/><circle cx=\"365\" cy=\"168\" r=\"6\" fill=\"currentColor\"/><circle cx=\"382\" cy=\"168\" r=\"6\" fill=\"currentColor\"/><circle cx=\"399\" cy=\"168\" r=\"6\" fill=\"currentColor\"/><circle cx=\"416\" cy=\"168\" r=\"6\" fill=\"currentColor\"/><circle cx=\"433\" cy=\"168\" r=\"6\" fill=\"currentColor\"/><circle cx=\"450\" cy=\"168\" r=\"6\" fill=\"currentColor\"/><circle cx=\"467\" cy=\"168\" r=\"6\" fill=\"currentColor\"/><circle cx=\"484\" cy=\"168\" r=\"6\" fill=\"currentColor\"/><circle cx=\"501\" cy=\"168\" r=\"6\" fill=\"currentColor\"/><circle cx=\"518\" cy=\"168\" r=\"6\" fill=\"currentColor\"/><circle cx=\"535\" cy=\"168\" r=\"6\" fill=\"currentColor\"/><circle cx=\"246\" cy=\"185\" r=\"6\" fill=\"currentColor\"/><circle cx=\"263\" cy=\"185\" r=\"6\" fill=\"currentColor\"/><circle cx=\"280\" cy=\"185\" r=\"6\" fill=\"currentColor\"/><circle cx=\"297\" cy=\"185\" r=\"6\" fill=\"currentColor\"/><circle cx=\"314\" cy=\"185\" r=\"6\" fill=\"currentColor\"/><circle cx=\"331\" cy=\"185\" r=\"6\" fill=\"currentColor\"/><circle cx=\"348\" cy=\"185\" r=\"6\" fill=\"currentColor\"/><circle cx=\"365\" cy=\"185\" r=\"6\" fill=\"currentColor\"/><circle cx=\"382\" cy=\"185\" r=\"6\" fill=\"currentColor\"/><circle cx=\"399\" cy=\"185\" r=\"6\" fill=\"currentColor\"/><circle cx=\"416\" cy=\"185\" r=\"6\" fill=\"currentColor\"/><circle cx=\"433\" cy=\"185\" r=\"6\" fill=\"currentColor\"/><circle cx=\"450\" cy=\"185\" r=\"6\" fill=\"currentColor\"/><circle cx=\"467\" cy=\"185\" r=\"6\" fill=\"currentColor\"/><circle cx=\"484\" cy=\"185\" r=\"6\" fill=\"currentColor\"/><circle cx=\"501\" cy=\"185\" r=\"6\" fill=\"currentColor\"/><circle cx=\"518\" cy=\"185\" r=\"6\" fill=\"currentColor\"/><circle cx=\"535\" cy=\"185\" r=\"6\" fill=\"currentColor\"/><circle cx=\"246\" cy=\"202\" r=\"6\" fill=\"currentColor\"/><circle cx=\"263\" cy=\"202\" r=\"6\" fill=\"currentColor\"/><circle cx=\"280\" cy=\"202\" r=\"6\" fill=\"currentColor\"/><circle cx=\"297\" cy=\"202\" r=\"6\" fill=\"currentColor\"/><circle cx=\"314\" cy=\"202\" r=\"6\" fill=\"currentColor\"/><circle cx=\"331\" cy=\"202\" r=\"6\" fill=\"currentColor\"/><circle cx=\"348\" cy=\"202\" r=\"6\" fill=\"currentColor\"/><circle cx=\"365\" cy=\"202\" r=\"6\" fill=\"currentColor\"/><circle cx=\"382\" cy=\"202\" r=\"6\" fill=\"currentColor\"/><circle cx=\"399\" cy=\"202\" r=\"6\" fill=\"currentColor\"/><circle cx=\"416\" cy=\"202\" r=\"6\" fill=\"currentColor\"/><circle cx=\"433\" cy=\"202\" r=\"6\" fill=\"currentColor\"/><circle cx=\"450\" cy=\"202\" r=\"6\" fill=\"currentColor\"/><circle cx=\"467\" cy=\"202\" r=\"6\" fill=\"currentColor\"/><circle cx=\"484\" cy=\"202\" r=\"6\" fill=\"currentColor\"/><circle cx=\"501\" cy=\"202\" r=\"6\" fill=\"currentColor\"/><circle cx=\"518\" cy=\"202\" r=\"6\" fill=\"currentColor\"/><circle cx=\"535\" cy=\"202\" r=\"6\" fill=\"currentColor\"/><circle cx=\"246\" cy=\"219\" r=\"6\" fill=\"currentColor\"/><circle cx=\"263\" cy=\"219\" r=\"6\" fill=\"currentColor\"/><circle cx=\"280\" cy=\"219\" r=\"6\" fill=\"currentColor\"/><circle cx=\"297\" cy=\"219\" r=\"6\" fill=\"currentColor\"/><circle cx=\"314\" cy=\"219\" r=\"6\" fill=\"currentColor\"/><circle cx=\"331\" cy=\"219\" r=\"6\" fill=\"currentColor\"/><circle cx=\"348\" cy=\"219\" r=\"6\" fill=\"currentColor\"/><circle cx=\"365\" cy=\"219\" r=\"6\" fill=\"currentColor\"/><circle cx=\"382\" cy=\"219\" r=\"6\" fill=\"currentColor\"/><circle cx=\"399\" cy=\"219\" r=\"6\" fill=\"currentColor\"/><circle cx=\"416\" cy=\"219\" r=\"6\" fill=\"currentColor\"/><circle cx=\"433\" cy=\"219\" r=\"6\" fill=\"currentColor\"/><circle cx=\"450\" cy=\"219\" r=\"6\" fill=\"currentColor\"/><circle cx=\"467\" cy=\"219\" r=\"6\" fill=\"currentColor\"/><circle cx=\"484\" cy=\"219\" r=\"6\" fill=\"currentColor\"/><circle cx=\"501\" cy=\"219\" r=\"6\" fill=\"currentColor\"/><circle cx=\"518\" cy=\"219\" r=\"6\" fill=\"currentColor\"/><circle cx=\"535\" cy=\"219\" r=\"6\" fill=\"currentColor\"/><circle cx=\"246\" cy=\"236\" r=\"6\" fill=\"currentColor\"/><circle cx=\"263\" cy=\"236\" r=\"6\" fill=\"currentColor\"/><circle cx=\"280\" cy=\"236\" r=\"6\" fill=\"currentColor\"/><circle cx=\"297\" cy=\"236\" r=\"6\" fill=\"currentColor\"/><circle cx=\"314\" cy=\"236\" r=\"6\" fill=\"currentColor\"/><circle cx=\"331\" cy=\"236\" r=\"6\" fill=\"currentColor\"/><circle cx=\"348\" cy=\"236\" r=\"6\" fill=\"currentColor\"/><circle cx=\"365\" cy=\"236\" r=\"6\" fill=\"currentColor\"/><circle cx=\"382\" cy=\"236\" r=\"6\" fill=\"currentColor\"/><circle cx=\"399\" cy=\"236\" r=\"6\" fill=\"currentColor\"/><circle cx=\"416\" cy=\"236\" r=\"6\" fill=\"currentColor\"/><circle cx=\"433\" cy=\"236\" r=\"6\" fill=\"currentColor\"/><circle cx=\"450\" cy=\"236\" r=\"6\" fill=\"currentColor\"/><circle cx=\"467\" cy=\"236\" r=\"6\" fill=\"currentColor\"/><circle cx=\"484\" cy=\"236\" r=\"6\" fill=\"currentColor\"/><circle cx=\"501\" cy=\"236\" r=\"6\" fill=\"currentColor\"/><circle cx=\"518\" cy=\"236\" r=\"6\" fill=\"currentColor\"/><circle cx=\"535\" cy=\"236\" r=\"6\" fill=\"currentColor\"/><text x=\"112\" y=\"315\" text-anchor=\"middle\">8 cases</text><text x=\"390\" y=\"315\" text-anchor=\"middle\">162 cases</text></g>",
      "caption": "One dot for each person who became ill. Each group had about 18,000 people."
    },
    push: {
      "prompt": "Run it backwards. In another trial the groups are equal, the vaccine is 90% effective and there are 110 cases altogether. How many are in each group?",
      "answer": "10 vaccinated and 100 placebo. 90% effective means the vaccine group has one tenth as many cases. That is 1 part to 10 parts, 11 parts in all, so one part is 110 &divide; 11 = 10."
    },
    discuss: "Why was it so important that neither the volunteers nor the staff checking on them knew who had the vaccine?",
    notes: "Efficacy in a trial is not the same as effectiveness in real life. The counted cases are those that happened within the trial period, so they depend on how much illness there was around.",
    sources: [
      "F. P. Polack and others, Safety and efficacy of the BNT162b2 mRNA Covid-19 vaccine, New England Journal of Medicine, 2020",
    ],
  },
  {
    slug: "positive-test-false-alarm",
    title: "A positive test: how worried should you be?",
    hook: "A test for a rare illness is right 99% of the time. You test positive. Are you 99% likely to be ill?",
    theme: "science",
    topics: ["probability", "ratio"],
    level: "gcse",
    story: [
      "No medical test is perfect. Sometimes it misses people who are ill, and sometimes it gives a false alarm to people who are healthy. When you are told a result, what you need to know is how likely it is to be right.",
      "The psychologist Gerd Gigerenzer asked doctors questions like the one below. He found that many gave answers far too high. But when the numbers were set out as counts of people, almost everyone got it right.",
      "Try it that way. Imagine 100,000 people being tested for an illness that 1 in 1,000 people have. The test spots 99 out of every 100 people who are ill, but also wrongly flags 1 in every 100 healthy people.",
    ],
    task: {
      prompt: "Of the 100,000 people, how many are ill, and how many of them test positive? How many are healthy, and how many of them test positive? Of everyone who tests positive, what fraction really are ill?",
      parts: ["What if the illness affected 1 person in 100, with the same test?"],
      answer: "Ill: 100,000 &divide; 1,000 = 100, and 99 of them test positive. Healthy: 99,900, and 1% of them, 999, test positive. Positives in all: 99 + 999 = 1,098. Fraction really ill: 99 &divide; 1,098 &asymp; 9%. Not 99%! If 1 in 100 are ill: 1,000 ill, 990 test positive; 99,000 healthy, 990 test positive. So 990 &divide; 1,980 = 50%. The rarer the illness, the more false alarms there are compared with real cases.",
    },
    figure: {
      "kind": "svg",
      "viewBox": "0 0 560 300",
      "title": "A tree of the 100,000 people tested",
      "desc": "A tree diagram. 100,000 people split into ill, a question mark, and healthy, a question mark. The branch to ill is labelled 1 in 1,000. The ill people split into test positive, a question mark, and test negative; that branch is labelled 99 in 100. The healthy people split into test positive, a question mark, and test negative; that branch is labelled 1 in 100.",
      "body": "<g font-size=\"23\"><rect x=\"6\" y=\"132\" width=\"118\" height=\"34\" rx=\"6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"65\" y=\"154\" text-anchor=\"middle\">100,000</text><line x1=\"124\" y1=\"150\" x2=\"200\" y2=\"75\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"124\" y1=\"150\" x2=\"200\" y2=\"225\" stroke=\"currentColor\" stroke-width=\"2\"/><rect x=\"200\" y=\"57\" width=\"110\" height=\"34\" rx=\"6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"255\" y=\"79\" text-anchor=\"middle\">ill: ?</text><rect x=\"200\" y=\"207\" width=\"110\" height=\"34\" rx=\"6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"255\" y=\"229\" text-anchor=\"middle\">healthy: ?</text><text x=\"150\" y=\"100\" text-anchor=\"end\">1 in 1,000</text><line x1=\"310\" y1=\"75\" x2=\"390\" y2=\"35\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"310\" y1=\"75\" x2=\"390\" y2=\"115\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"310\" y1=\"225\" x2=\"390\" y2=\"185\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"310\" y1=\"225\" x2=\"390\" y2=\"265\" stroke=\"currentColor\" stroke-width=\"2\"/><rect class=\"st-accent\" x=\"390\" y=\"17\" width=\"160\" height=\"34\" rx=\"6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"470\" y=\"39\" text-anchor=\"middle\">positive: ?</text><rect x=\"390\" y=\"97\" width=\"160\" height=\"34\" rx=\"6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"470\" y=\"119\" text-anchor=\"middle\">negative</text><rect class=\"st-accent\" x=\"390\" y=\"167\" width=\"160\" height=\"34\" rx=\"6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"470\" y=\"189\" text-anchor=\"middle\">positive: ?</text><rect x=\"390\" y=\"247\" width=\"160\" height=\"34\" rx=\"6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"470\" y=\"269\" text-anchor=\"middle\">negative</text><text x=\"376\" y=\"32\" text-anchor=\"end\">99 in 100</text><text x=\"376\" y=\"180\" text-anchor=\"end\">1 in 100</text></g>"
    },
    push: {
      "prompt": "For the illness that 1 person in 1,000 has, how rarely would the test need to raise a false alarm for a positive result to be right half the time?",
      "answer": "About 1 healthy person in 1,000. Half right means as many false alarms as true positives: 99 false alarms among 99,900 healthy people, about 0.1%, ten times fewer than 1 in 100."
    },
    discuss: "Is it a good idea to test everyone for a rare illness? What could go wrong, and what could go right?",
    notes: "Doctors use more than one test and the patient's symptoms too, which changes the numbers. This example uses the same figure for both kinds of error to keep it simple.",
    sources: [
      "Gerd Gigerenzer, Calculated Risks: How to Know When Numbers Deceive You, 2002",
      "Gerd Gigerenzer and Ulrich Hoffrage, How to improve Bayesian reasoning without instruction: frequency formats, Psychological Review, 1995",
    ],
  },
  {
    slug: "blood-groups-who-can-give",
    title: "Blood groups: who can give to whom?",
    hook: "Why can one blood group be given to anyone, while another can only receive from a few?",
    theme: "science",
    topics: ["logic", "number"],
    level: "ks3",
    story: [
      "Blood transfusions had been tried for centuries, and sometimes made patients very ill. Nobody knew why.",
      "In 1901 an Austrian doctor, Karl Landsteiner, mixed blood from his colleagues and found that some mixtures clumped together and others did not. He had discovered blood groups. He won a Nobel Prize for it in 1930.",
      "The groups A, B, AB and O depend on markers on the red blood cells. Group A has marker A, group B has marker B, group AB has both and group O has none. A person's body attacks any marker it does not have. So donated red cells are safe only if the donor has no marker that the patient lacks.",
    ],
    task: {
      prompt: "Draw a table with the four donor groups down the side and the four patient groups across the top. Fill in a tick where the donor's red cells are safe for the patient. How many of the 16 pairings are safe? Which group can give to everyone? Which can receive from everyone?",
      answer: "O has no markers, so O can give to O, A, B and AB (4 ticks). A has marker A, so it can give to A and AB (2). B can give to B and AB (2). AB can give only to AB (1). That is 4 + 2 + 2 + 1 = 9 safe pairings out of 16. Group O can give to everyone. Group AB can receive from everyone (the AB column has all four ticks).",
    },
    figure: {
      "kind": "svg",
      "viewBox": "0 0 560 300",
      "title": "A table of donor and patient blood groups",
      "desc": "An empty table. The four donor groups, O, A, B and AB, are listed down the side. The four patient groups, O, A, B and AB, are listed across the top. The sixteen boxes are blank.",
      "body": "<g font-size=\"23\"><line x1=\"20\" y1=\"50\" x2=\"20\" y2=\"290\" stroke=\"currentColor\" stroke-width=\"1.5\"/><line x1=\"140\" y1=\"50\" x2=\"140\" y2=\"290\" stroke=\"currentColor\" stroke-width=\"1.5\"/><line x1=\"240\" y1=\"50\" x2=\"240\" y2=\"290\" stroke=\"currentColor\" stroke-width=\"1.5\"/><line x1=\"340\" y1=\"50\" x2=\"340\" y2=\"290\" stroke=\"currentColor\" stroke-width=\"1.5\"/><line x1=\"440\" y1=\"50\" x2=\"440\" y2=\"290\" stroke=\"currentColor\" stroke-width=\"1.5\"/><line x1=\"540\" y1=\"50\" x2=\"540\" y2=\"290\" stroke=\"currentColor\" stroke-width=\"1.5\"/><line x1=\"20\" y1=\"50\" x2=\"540\" y2=\"50\" stroke=\"currentColor\" stroke-width=\"1.5\"/><line x1=\"20\" y1=\"90\" x2=\"540\" y2=\"90\" stroke=\"currentColor\" stroke-width=\"1.5\"/><line x1=\"20\" y1=\"140\" x2=\"540\" y2=\"140\" stroke=\"currentColor\" stroke-width=\"1.5\"/><line x1=\"20\" y1=\"190\" x2=\"540\" y2=\"190\" stroke=\"currentColor\" stroke-width=\"1.5\"/><line x1=\"20\" y1=\"240\" x2=\"540\" y2=\"240\" stroke=\"currentColor\" stroke-width=\"1.5\"/><line x1=\"20\" y1=\"290\" x2=\"540\" y2=\"290\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"340\" y=\"32\" text-anchor=\"middle\">patient&rsquo;s group</text><text x=\"80\" y=\"77\" text-anchor=\"middle\">donor</text><text x=\"190\" y=\"77\" text-anchor=\"middle\">O</text><text x=\"290\" y=\"77\" text-anchor=\"middle\">A</text><text x=\"390\" y=\"77\" text-anchor=\"middle\">B</text><text x=\"490\" y=\"77\" text-anchor=\"middle\">AB</text><text x=\"80\" y=\"122\" text-anchor=\"middle\">O</text><text x=\"80\" y=\"172\" text-anchor=\"middle\">A</text><text x=\"80\" y=\"222\" text-anchor=\"middle\">B</text><text x=\"80\" y=\"272\" text-anchor=\"middle\">AB</text></g>",
      "caption": "Copy the table. Tick each box where the donor&rsquo;s red cells are safe for the patient."
    },
    push: {
      "prompt": "Add the Rhesus factor. A Rhesus negative patient should get only Rhesus negative red cells; a positive patient can have either. With 8 groups, how many of the 64 donor and patient pairings are safe?",
      "answer": "27. The letters must be safe (9 of the 16 pairings) and so must the Rhesus factor: of the 4 Rhesus pairings, only &ldquo;positive to negative&rdquo; is unsafe, so 3 are safe. 9 &times; 3 = 27."
    },
    discuss: "Why do blood banks always want donors of group O?",
    notes: "This ignores the Rhesus factor (positive or negative), which doubles the number of groups, and it is about red cells only; plasma follows the opposite rule. Real transfusions are always checked by testing the blood first.",
    sources: [
      "The Nobel Prize in Physiology or Medicine 1930: Karl Landsteiner",
      "NHS Blood and Transplant: Blood types",
    ],
  },
  {
    slug: "bacteria-doubling-resistance",
    title: "One germ, ten hours, a billion germs",
    hook: "A single bacterium can become over a billion in ten hours. What does that mean for medicines?",
    theme: "science",
    topics: ["number", "sequences", "algebra"],
    level: "ks3",
    story: [
      "Bacteria reproduce by splitting in two. In the best conditions, with warmth and plenty of food, the common gut bacterium <em>E. coli</em> can divide about every 20 minutes. Each new bacterium then splits in two as well.",
      "In 1928 Alexander Fleming noticed that a mould had killed the bacteria around it on a dish, and so discovered penicillin. In his Nobel Prize lecture in 1945 he gave a warning: if people used the medicine carelessly, they might breed bacteria that could no longer be killed by it.",
      "With so many bacteria, a rare accident in copying their genes (a mutation) will happen somewhere. If one makes a bacterium that is not killed by the medicine, only it survives and the next generations all resist it.",
    ],
    task: {
      prompt: "A bacterium divides every 20 minutes. (a) How many are there after 1 hour? (b) After 10 hours, if it never runs out of food, there should be over a billion. How many doublings is that? Use your calculator to check. (c) Suppose 1 in every million new bacteria happens to resist a medicine. About how many resistant bacteria would you expect after 10 hours?",
      answer: "(a) 3 doublings in an hour: 2<sup>3</sup> = 8. (b) 10 hours is 30 doublings: 2<sup>30</sup> = 1,073,741,824, a little over a billion. (c) 1 in a million of about 1.07 billion is about 1,070 resistant bacteria. In real life the food runs out, so the numbers are smaller, but a handful of resistant survivors is enough to start again.",
    },
    figure: {
      kind: 'photo',
      src: 'e-coli.jpg',
      width: 900,
      height: 757,
      alt: 'A hugely magnified picture of E. coli bacteria, taken with an electron microscope. They are rod-shaped, like short sausages, and lie in a heap.',
      caption: 'E. coli bacteria under an electron microscope.',
      credit: 'National Institute of Allergy and Infectious Diseases (NIAID), via Wikimedia Commons (File:E. coli Bacteria (7316101966).jpg), public domain',
      licence: 'public domain',
    },
    push: {
      "prompt": "A dish of bacteria doubles every 20 minutes and is exactly full after 10 hours. When was it half full? When was it one eighth full?",
      "answer": "Half full after 9 hours 40 minutes, only one doubling before the end. One eighth full after 9 hours, three doublings before the end. Nearly all the growth happens at the last moment."
    },
    discuss: "Why should you finish a course of antibiotics, and why should doctors not hand them out for every illness?",
    notes: "The 1 in a million figure is invented to show the idea; real rates vary with the drug and the bacterium. The 20-minute doubling time is the minimum for E. coli in perfect conditions.",
    sources: [
      "Alexander Fleming, Penicillin, Nobel Lecture, 11 December 1945",
      "Madigan and others, Brock Biology of Microorganisms, on bacterial growth and generation time",
    ],
  },
  {
    slug: "mendel-pea-ratios",
    title: "Mendel's peas: a 3 to 1 mystery",
    hook: "Cross a round pea with a wrinkled one. Why does the next generation come out about 3 round to 1 wrinkled?",
    theme: "science",
    topics: ["probability", "ratio"],
    level: "ks3",
    story: [
      "Gregor Mendel was a monk who kept a garden at his monastery in Brno. From 1856 he spent years crossing pea plants and counting the results. He looked at one feature at a time: round or wrinkled seeds, tall or short plants, yellow or green peas.",
      "When he crossed round-seeded plants with wrinkled-seeded ones, all the next generation had round seeds. But when those plants were crossed with each other, the wrinkled seeds came back. In one experiment he counted 5,474 round seeds and 1,850 wrinkled ones.",
      "He published his results in 1866, but hardly anyone noticed. In 1900, scientists found his work and realised he had discovered the basic rules of heredity.",
    ],
    task: {
      prompt: "(a) What is the total number of seeds, and what fraction of them are round? How close is the ratio to 3 : 1? (b) If the true ratio is exactly 3 : 1, how many of the seeds would you expect to be round and wrinkled? (c) Suppose each plant of the first generation has one round gene (R) and one wrinkled gene (r). List the four equally likely ways two of them can pass on genes. A seed is round if it has at least one R.",
      answer: "(a) 5,474 + 1,850 = 7,324 seeds. Round fraction 5,474 &divide; 7,324 &asymp; 0.747, about 75%. 5,474 &divide; 1,850 &asymp; 2.96, very close to 3. (b) Round: 3/4 of 7,324 = 5,493; wrinkled: 1,831. The real counts are within 19 of this. (c) RR, Rr, rR, rr. Three of the four are round, one is wrinkled, so a 3 : 1 ratio comes from the probabilities 3/4 and 1/4.",
    },
    figure: {
      "kind": "svg",
      "viewBox": "0 0 560 290",
      "title": "A grid for the genes passed on by two parents",
      "desc": "A two by two grid. One parent can pass on R or r, shown across the top. The other parent can pass on R or r, shown down the side. Each of the four boxes has a question mark.",
      "body": "<g font-size=\"23\" transform=\"translate(0 10)\"><line x1=\"200\" y1=\"60\" x2=\"200\" y2=\"260\" stroke=\"currentColor\" stroke-width=\"1.5\"/><line x1=\"320\" y1=\"60\" x2=\"320\" y2=\"260\" stroke=\"currentColor\" stroke-width=\"1.5\"/><line x1=\"440\" y1=\"60\" x2=\"440\" y2=\"260\" stroke=\"currentColor\" stroke-width=\"1.5\"/><line x1=\"200\" y1=\"60\" x2=\"440\" y2=\"60\" stroke=\"currentColor\" stroke-width=\"1.5\"/><line x1=\"200\" y1=\"160\" x2=\"440\" y2=\"160\" stroke=\"currentColor\" stroke-width=\"1.5\"/><line x1=\"200\" y1=\"260\" x2=\"440\" y2=\"260\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"260\" y=\"48\" text-anchor=\"middle\">R</text><text x=\"380\" y=\"48\" text-anchor=\"middle\">r</text><text x=\"180\" y=\"118\" text-anchor=\"end\">R</text><text x=\"180\" y=\"218\" text-anchor=\"end\">r</text><text x=\"320\" y=\"20\" text-anchor=\"middle\">gene from one parent</text><text x=\"10\" y=\"140\">gene from</text><text x=\"10\" y=\"164\">the other</text><text x=\"10\" y=\"188\">parent</text><text x=\"260\" y=\"120\" text-anchor=\"middle\" font-size=\"26\">?</text><text x=\"380\" y=\"120\" text-anchor=\"middle\" font-size=\"26\">?</text><text x=\"260\" y=\"220\" text-anchor=\"middle\" font-size=\"26\">?</text><text x=\"380\" y=\"220\" text-anchor=\"middle\" font-size=\"26\">?</text></g>",
      "caption": "Each box is equally likely. Fill them in."
    },
    push: {
      "prompt": "Two Rr plants produce four seeds. What is the chance that all four are round? Would a wrinkled seed be certain to appear?",
      "answer": "(3/4)<sup>4</sup> = 81 &divide; 256, about 32%. So about one time in three, four seeds show no wrinkled ones at all: a 3 to 1 ratio only shows up reliably with many seeds."
    },
    discuss: "Mendel's results were ignored for 34 years. Why do you think good ideas are sometimes overlooked?",
    notes: "In 1936 the statistician Ronald Fisher argued that some of Mendel's data fitted his theory a little more closely than chance would usually allow. Historians still debate why, but nobody doubts his main discovery.",
    sources: [
      "Gregor Mendel, Versuche &uuml;ber Pflanzen-Hybriden, 1866",
      "Mendel Museum of Masaryk University, Brno",
      "R. A. Fisher, Has Mendel's work been rediscovered?, Annals of Science, 1936",
    ],
  },
  {
    slug: "carbon-14-half-life",
    title: "The atomic clock in everything that ever lived",
    hook: "How can scientists tell how old a wooden bowl is, using only a pinch of it?",
    theme: "science",
    topics: ["number", "sequences"],
    level: "ks3",
    story: [
      "All living things take in carbon, and a tiny part of it is radioactive carbon-14. It slowly decays into something else. While you are alive you keep taking in new carbon, so the proportion stays the same. When a plant or animal dies, the carbon-14 is not replaced, and what is left slowly falls.",
      "The time for half of it to decay is always the same: 5,730 years. This is called the <em>half-life</em>. The American chemist Willard Libby worked out how to use it as a clock in the late 1940s and won a Nobel Prize in 1960.",
      "In 1991 two hikers in the Alps found the body of a man frozen in the ice, now called &Ouml;tzi. Radiocarbon dating showed he had lived about 5,300 years ago.",
    ],
    task: {
      prompt: "(a) What fraction of the carbon-14 is left after 5,730 years, 11,460 years and 17,190 years? (b) A wooden bowl has only 1/8 as much carbon-14 as living wood. How old is it? (c) &Ouml;tzi is about 5,300 years old. Is the fraction of carbon-14 left a bit more or a bit less than a half?",
      answer: "(a) 1/2, then 1/4, then 1/8: it halves with each half-life. (b) 1/8 is three halvings, so 3 &times; 5,730 = 17,190 years old. (c) 5,300 years is a little less than one half-life (5,730), so a little more than half is left: about 53%.",
    },
    figure: {
      "kind": "svg",
      "viewBox": "0 0 560 280",
      "title": "How much carbon-14 is left?",
      "desc": "A bar chart with four bars. The first bar, at 0 years, is full and labelled all of it. The bars at 5,730 years, 11,460 years and 17,190 years are empty dashed outlines, each with a question mark.",
      "body": "<g font-size=\"23\"><rect x=\"70\" y=\"40\" width=\"70\" height=\"180\" class=\"st-accent-fill\"/><text x=\"105\" y=\"30\" text-anchor=\"middle\">all of it</text><rect x=\"190\" y=\"40\" width=\"70\" height=\"180\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-dasharray=\"5 4\"/><text x=\"225\" y=\"140\" text-anchor=\"middle\" font-size=\"28\">?</text><rect x=\"310\" y=\"40\" width=\"70\" height=\"180\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-dasharray=\"5 4\"/><text x=\"345\" y=\"140\" text-anchor=\"middle\" font-size=\"28\">?</text><rect x=\"430\" y=\"40\" width=\"70\" height=\"180\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-dasharray=\"5 4\"/><text x=\"465\" y=\"140\" text-anchor=\"middle\" font-size=\"28\">?</text><line x1=\"40\" y1=\"220\" x2=\"540\" y2=\"220\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"105\" y=\"244\" text-anchor=\"middle\">0</text><text x=\"225\" y=\"244\" text-anchor=\"middle\">5,730</text><text x=\"345\" y=\"244\" text-anchor=\"middle\">11,460</text><text x=\"465\" y=\"244\" text-anchor=\"middle\">17,190</text><text x=\"280\" y=\"272\" text-anchor=\"middle\">years after the plant or animal died</text></g>",
      "caption": "How tall should each dashed bar be?"
    },
    push: {
      "prompt": "After how many half-lives is less than one thousandth of the carbon-14 left? About how many years is that?",
      "answer": "10 half-lives, because 2<sup>9</sup> = 512 is not enough but 2<sup>10</sup> = 1,024 is. That is 10 &times; 5,730 = 57,300 years. This is why carbon dating stops at about 50,000 years."
    },
    discuss: "Why can carbon dating not be used to date a rock, or a bone only a hundred years old?",
    notes: "Carbon dating works up to about 50,000 years, after which too little is left to measure. The exact age is found by calibrating against tree rings, because the amount of carbon-14 in the air has varied over time.",
    sources: [
      "The Nobel Prize in Chemistry 1960: Willard F. Libby",
      "South Tyrol Museum of Archaeology, Bolzano: The Iceman",
    ],
  },
  {
    slug: "why-there-are-no-giant-ants",
    title: "Why there are no ants as big as elephants",
    hook: "Why can an ant carry many times its own weight, but a giant ant in a film could not even walk?",
    theme: "science",
    topics: ["geometry", "ratio"],
    level: "ks3",
    story: [
      "In 1638 Galileo wrote that if you made an animal bigger, its bones could not simply be scaled up. A giant, he said, would need bones much thicker for their length or they would break under his own weight.",
      "Here is the maths. Double an animal's height, width and depth. Its skin grows by 2 &times; 2 = 4 times. Its volume, and so its weight, grows by 2 &times; 2 &times; 2 = 8 times. But a leg's strength depends on how thick it is, so on its cross-section, which grows only 4 times.",
      "In 1926 the biologist J. B. S. Haldane used the same idea in an essay called On Being the Right Size. Small animals have lots of body surface compared with their weight, and big animals have much less.",
    ],
    task: {
      prompt: "Work out the surface area and volume of cubes with sides 1 cm, 2 cm, 3 cm and 10 cm. Then divide surface area by volume. What do you notice? Now imagine a huge ant 10 times as long, wide and tall as a normal one: how many times heavier would it be, and how many times larger would its leg's cross-section be? How much more weight would each square centimetre of leg have to bear?",
      answer: "Side 1: 6 cm<sup>2</sup>, 1 cm<sup>3</sup>, ratio 6. Side 2: 24, 8, ratio 3. Side 3: 54, 27, ratio 2. Side 10: 600, 1,000, ratio 0.6. The bigger the cube, the less surface it has for its volume (the ratio is 6 &divide; side). A 10 times bigger ant weighs 10 &times; 10 &times; 10 = 1,000 times as much, but its leg cross-section is only 10 &times; 10 = 100 times larger. So each square centimetre of leg bears 1,000 &divide; 100 = 10 times the load.",
    },
    figure: {
      "kind": "svg",
      "viewBox": "0 0 560 240",
      "title": "Cubes with sides of 1 cm, 2 cm and 3 cm",
      "desc": "Three cubes drawn side by side, getting bigger. Their sides are 1 centimetre, 2 centimetres and 3 centimetres long.",
      "body": "<g font-size=\"23\"><polygon points=\"40,200 80,200 80,160 40,160\" class=\"st-soft\" stroke=\"currentColor\" stroke-width=\"2\"/><polygon points=\"40,160 80,160 96,144 56,144\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><polygon points=\"80,200 96,184 96,144 80,160\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"60\" y=\"226\" text-anchor=\"middle\">1 cm</text><polygon points=\"150,200 230,200 230,120 150,120\" class=\"st-soft\" stroke=\"currentColor\" stroke-width=\"2\"/><polygon points=\"150,120 230,120 262,88 182,88\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><polygon points=\"230,200 262,168 262,88 230,120\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"190\" y=\"226\" text-anchor=\"middle\">2 cm</text><polygon points=\"330,200 450,200 450,80 330,80\" class=\"st-soft\" stroke=\"currentColor\" stroke-width=\"2\"/><polygon points=\"330,80 450,80 498,32 378,32\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><polygon points=\"450,200 498,152 498,32 450,80\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"390\" y=\"226\" text-anchor=\"middle\">3 cm</text></g>",
      "caption": "Not to scale. The fourth cube, with 10 cm sides, is not drawn."
    },
    push: {
      "prompt": "For which cube is the number of cm<sup>2</sup> of surface equal to the number of cm<sup>3</sup> of volume?",
      "answer": "The cube with side 6 cm: surface 6 &times; 6 &times; 6 = 216 cm<sup>2</sup> and volume 6 &times; 6 &times; 6 = 216 cm<sup>3</sup>. (Solve 6s<sup>2</sup> = s<sup>3</sup>, so s = 6.) The units differ, so only the numbers match."
    },
    discuss: "Why are the legs of an elephant so much thicker for their length than the legs of a spider?",
    notes: "Ants are strong for their size because they are small, not because their muscles are special. Galileo's point is made in his Two New Sciences (1638), in the discussion of bones.",
    sources: [
      "Galileo Galilei, Discorsi e dimostrazioni matematiche intorno a due nuove scienze (Two New Sciences), 1638",
      "J. B. S. Haldane, On Being the Right Size, 1926",
    ],
  },
  {
    slug: "kepler-planet-years-and-distances",
    title: "Kepler finds the rule behind the planets",
    hook: "A planet twice as far from the Sun does not take twice as long to orbit. So what is the rule?",
    theme: "science",
    topics: ["algebra", "number"],
    level: "ks3",
    story: [
      "Johannes Kepler (1571 to 1630) spent years studying measurements of Mars made by the Danish astronomer Tycho Brahe, who watched the sky with the naked eye. In 1609 Kepler showed that planets move in ovals called ellipses, not perfect circles.",
      "Ten years later, in 1619, he found another pattern. It links how long a planet takes to go once round the Sun (its &ldquo;year&rdquo;) with its distance from the Sun.",
      "Measure the year T in Earth years and the distance a in <em>astronomical units</em> (1 unit is the distance from the Earth to the Sun, about 150 million km). Kepler's rule is then <strong>T<sup>2</sup> = a<sup>3</sup></strong>.",
    ],
    task: {
      prompt: "(a) Mars is 1.52 units from the Sun and takes 1.88 years to orbit. Jupiter is 5.2 units away and takes 11.86 years. Check T<sup>2</sup> and a<sup>3</sup> for each. (b) Saturn is about 9.5 units from the Sun. Use the rule to estimate its year.",
      answer: "(a) Mars: a<sup>3</sup> = 1.52<sup>3</sup> &asymp; 3.51 and T<sup>2</sup> = 1.88<sup>2</sup> &asymp; 3.53. Jupiter: 5.2<sup>3</sup> = 140.6 and 11.86<sup>2</sup> &asymp; 140.7. Both agree closely. (b) T<sup>2</sup> = 9.5<sup>3</sup> = 857.4, so T = &radic;857.4 &asymp; 29.3 years. Saturn's year is about 29.5 Earth years.",
    },
    figure: {
      "kind": "svg",
      "viewBox": "0 0 560 240",
      "title": "Three planets",
      "desc": "A table of distance from the Sun, a, in astronomical units, and length of year, T, in Earth years. Earth: 1 and 1. Mars: 1.52 and 1.88. Jupiter: 5.2 and 11.86. Saturn: 9.5 and a question mark.",
      "body": "<g font-size=\"24\"><rect x=\"20\" y=\"15\" width=\"520\" height=\"215\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"20\" y1=\"62\" x2=\"540\" y2=\"62\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"20\" y1=\"104\" x2=\"540\" y2=\"104\" stroke=\"currentColor\" stroke-width=\"1\"/><line x1=\"20\" y1=\"146\" x2=\"540\" y2=\"146\" stroke=\"currentColor\" stroke-width=\"1\"/><line x1=\"20\" y1=\"188\" x2=\"540\" y2=\"188\" stroke=\"currentColor\" stroke-width=\"1\"/><line x1=\"200\" y1=\"15\" x2=\"200\" y2=\"230\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"370\" y1=\"15\" x2=\"370\" y2=\"230\" stroke=\"currentColor\" stroke-width=\"1\"/><text x=\"285\" y=\"48\" text-anchor=\"middle\" font-weight=\"bold\">a (units)</text><text x=\"455\" y=\"48\" text-anchor=\"middle\" font-weight=\"bold\">T (years)</text><text x=\"40\" y=\"93\">Earth</text><text x=\"285\" y=\"93\" text-anchor=\"middle\">1</text><text x=\"455\" y=\"93\" text-anchor=\"middle\">1</text><text x=\"40\" y=\"135\">Mars</text><text x=\"285\" y=\"135\" text-anchor=\"middle\">1.52</text><text x=\"455\" y=\"135\" text-anchor=\"middle\">1.88</text><text x=\"40\" y=\"177\">Jupiter</text><text x=\"285\" y=\"177\" text-anchor=\"middle\">5.2</text><text x=\"455\" y=\"177\" text-anchor=\"middle\">11.86</text><text x=\"40\" y=\"219\">Saturn</text><text x=\"285\" y=\"219\" text-anchor=\"middle\">9.5</text><text x=\"455\" y=\"219\" text-anchor=\"middle\">?</text></g>",
      "caption": "Distances are measured in Earth to Sun units."
    },
    portraits: [
      {
        "src": "kepler.jpg",
        "width": 513,
        "height": 625,
        "alt": "A black and white engraving of Johannes Kepler: a man with swept-back hair and a pointed beard, wearing a wide lace ruff collar.",
        "credit": "Unknown artist, via Wikimedia Commons (File:Johannes Kepler1.jpg), public domain",
        "licence": "public domain",
        "caption": "Johannes Kepler"
      }
    ],
    push: {
      "prompt": "Run it backwards. A planet takes 8 years to go round the Sun. How far from the Sun is it?",
      "answer": "4 units, because T<sup>2</sup> = 64 and 4<sup>3</sup> = 64."
    },
    discuss: "Kepler guessed rules and tested them for years. When is it fair to say a pattern is a law?",
    notes: "The rule works for anything orbiting the Sun, including comets, which is why Halley’s comet fits too.",
    sources: [
      "Johannes Kepler, Astronomia Nova, 1609, and Harmonices Mundi, 1619",
      "MacTutor History of Mathematics archive, University of St Andrews: Johannes Kepler biography",
      "NASA Planetary Fact Sheet",
    ],
  },
  {
    slug: "galileo-ramp-odd-numbers",
    title: "Galileo, a ramp and the odd numbers",
    hook: "A ball rolls down a slope and covers 1 unit in the first second. How far does it go in the next?",
    theme: "science",
    topics: ["sequences", "algebra"],
    level: "ks3",
    story: [
      "For nearly 2,000 years many people believed that heavy things fall faster than light ones. In the 1600s the Italian scientist Galileo Galilei wanted to test this, but a falling object moves too fast to time with the clocks of the day.",
      "So he slowed it down. He rolled balls down a long, smooth groove in a sloping board, and timed them with a water clock. He found a neat pattern: whatever the slope, the distances covered in equal stretches of time were in the ratio 1 : 3 : 5 : 7 &hellip;, the odd numbers.",
      "The story that he dropped balls from the Leaning Tower of Pisa came from a pupil years later and probably did not happen. But in 1971 an Apollo 15 astronaut dropped a hammer and a feather together on the Moon, where there is no air. They landed together.",
    ],
    task: {
      prompt: "A ball rolls 3 cm in the first second. Using the 1 : 3 : 5 : 7 pattern, how far does it roll in each of the next four seconds? What is the total distance after 1, 2, 3, 4 and 5 seconds? What pattern do the totals make?",
      answer: "Distances in each second: 3, 9, 15, 21, 27 cm. Totals: 3, 12, 27, 48, 75 cm. These are 3 &times; 1, 3 &times; 4, 3 &times; 9, 3 &times; 16, 3 &times; 25: 3 times the square numbers. So after t seconds the distance is 3t<sup>2</sup> cm, and the odd numbers are what you get when you subtract one square from the next.",
    },
    figure: {
      "kind": "svg",
      "viewBox": "0 0 560 300",
      "title": "A ball rolling down a ramp, marked every second",
      "desc": "A ball rolls down a sloping ramp from the top left. Its position is marked at the start and after 1, 2, 3, 4 and 5 seconds. The marks get further apart each second. The first gap is labelled 3 centimetres. The other four gaps are labelled with question marks.",
      "body": "<g font-size=\"23\"><line x1=\"20\" y1=\"250\" x2=\"540\" y2=\"250\" stroke=\"currentColor\" stroke-width=\"1.5\"/><line x1=\"40\" y1=\"60\" x2=\"40\" y2=\"250\" stroke=\"currentColor\" stroke-width=\"1.5\"/><line x1=\"40\" y1=\"60\" x2=\"520\" y2=\"250\" stroke=\"currentColor\" stroke-width=\"3\"/><circle cx=\"40\" cy=\"60\" r=\"8\" class=\"st-accent-fill\"/><circle cx=\"59.2\" cy=\"67.6\" r=\"8\" fill=\"currentColor\"/><circle cx=\"116.8\" cy=\"90.4\" r=\"8\" fill=\"currentColor\"/><circle cx=\"212.8\" cy=\"128.4\" r=\"8\" fill=\"currentColor\"/><circle cx=\"347.2\" cy=\"181.6\" r=\"8\" fill=\"currentColor\"/><circle cx=\"520\" cy=\"250\" r=\"8\" fill=\"currentColor\"/><text x=\"30\" y=\"40\" text-anchor=\"middle\">start</text><text x=\"74\" y=\"46\" text-anchor=\"middle\">1 s</text><text x=\"116.8\" y=\"70.4\" text-anchor=\"middle\">2 s</text><text x=\"212.8\" y=\"108.4\" text-anchor=\"middle\">3 s</text><text x=\"347.2\" y=\"161.6\" text-anchor=\"middle\">4 s</text><text x=\"520\" y=\"230\" text-anchor=\"middle\">5 s</text><line x1=\"50\" y1=\"72\" x2=\"56\" y2=\"86\" stroke=\"currentColor\" stroke-width=\"1\"/><text x=\"50\" y=\"106\">3 cm</text><text x=\"108\" y=\"130\" text-anchor=\"middle\">?</text><text x=\"165\" y=\"152\" text-anchor=\"middle\">?</text><text x=\"275\" y=\"198\" text-anchor=\"middle\">?</text><text x=\"425\" y=\"238\" text-anchor=\"middle\">?</text></g>",
      "caption": "Not to scale."
    },
    push: {
      "prompt": "How far does the ball roll during the tenth second alone?",
      "answer": "57 cm. The total after t seconds is 3t<sup>2</sup> cm, so the tenth second covers 3 &times; 100 &minus; 3 &times; 81 = 300 &minus; 243 = 57. It is also the tenth odd number, 19, times 3."
    },
    discuss: "What would the pattern look like if the ball rolled at a steady speed instead?",
    notes: "The sum of the first n odd numbers is n<sup>2</sup>, a fact the Greeks drew with square dots. Heavier and lighter balls roll the same way on a ramp, which is the real experiment. Galileo's account is in Two New Sciences.",
    sources: [
      "Galileo Galilei, Two New Sciences, 1638",
      "NASA: Apollo 15 hammer and feather drop, 2 August 1971",
      "Stillman Drake, Galileo at Work, 1978",
    ],
  },
  {
    slug: "romer-io-speed-of-light",
    title: "A moon that ran late",
    hook: "Did a moon of Jupiter run late because light takes time to travel?",
    theme: "science",
    topics: ["ratio", "number"],
    level: "ks3",
    story: [
      "In the 1600s most people thought light travelled instantly. In 1676 a Danish astronomer working in Paris, Ole R&oslash;mer, found evidence that it does not.",
      "He was timing Io, a moon of Jupiter, which goes into Jupiter's shadow every 42 and a half hours or so, a regular cosmic clock. But the times drifted. When the Earth was moving away from Jupiter, the eclipses came later than expected. When the Earth was moving towards it, they came earlier.",
      "R&oslash;mer worked out the reason: it takes time for the light to travel the extra distance. His estimate was that light needed about 22 minutes to cross the Earth's orbit. The Dutch scientist Christiaan Huygens used this to estimate the speed of light for the first time.",
    ],
    task: {
      prompt: "The Earth's orbit is about 300 million km across. (a) Use R&oslash;mer's 22 minutes to find the speed of light in km per second. (b) The true crossing time is about 16 minutes 40 seconds. What speed does that give? (c) How long does light take to reach us from the Sun, 150 million km away?",
      answer: "(a) 22 minutes = 1,320 seconds. 300,000,000 &divide; 1,320 &asymp; 227,000 km/s. (b) 16 min 40 s = 1,000 seconds. 300,000,000 &divide; 1,000 = 300,000 km/s, very close to the true speed of 299,792 km/s. (c) 150,000,000 &divide; 300,000 = 500 seconds, which is 8 minutes 20 seconds. So sunlight takes over 8 minutes to reach us.",
    },
    figure: {
      "kind": "svg",
      "viewBox": "0 0 560 275",
      "title": "Light crossing the Earth&#8217;s orbit",
      "desc": "The Sun is in the middle of a circle showing the Earth&#8217;s orbit. Jupiter is far away to the right. The Earth is drawn twice: on the side of its orbit nearest Jupiter, and on the far side. Light from Jupiter reaching the far position must cross the whole orbit, which is about 300 million km across.",
      "body": "<g font-size=\"23\"><circle cx=\"180\" cy=\"120\" r=\"100\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-dasharray=\"5 4\"/><circle cx=\"180\" cy=\"120\" r=\"16\" class=\"st-accent-fill\" fill=\"currentColor\"/><text x=\"180\" y=\"90\" text-anchor=\"middle\">Sun</text><circle cx=\"280\" cy=\"120\" r=\"7\" fill=\"currentColor\"/><circle cx=\"80\" cy=\"120\" r=\"7\" fill=\"currentColor\"/><text x=\"68\" y=\"125\" text-anchor=\"end\">Earth</text><text x=\"290\" y=\"108\">Earth</text><circle cx=\"510\" cy=\"120\" r=\"24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"510\" y=\"170\" text-anchor=\"middle\">Jupiter</text><line x1=\"486\" y1=\"120\" x2=\"288\" y2=\"120\" stroke=\"currentColor\" class=\"st-accent\" stroke-width=\"2\"/><line x1=\"80\" y1=\"256\" x2=\"280\" y2=\"256\" stroke=\"currentColor\" stroke-width=\"1\"/><line x1=\"80\" y1=\"248\" x2=\"80\" y2=\"264\" stroke=\"currentColor\" stroke-width=\"1\"/><line x1=\"280\" y1=\"248\" x2=\"280\" y2=\"264\" stroke=\"currentColor\" stroke-width=\"1\"/><text x=\"180\" y=\"246\" text-anchor=\"middle\">300 million km</text></g>",
      "caption": "Not to scale."
    },
    push: {
      "prompt": "A light-year is how far light travels in a year. Using 300,000 km per second, how many km is that? (Use 365 days.)",
      "answer": "A year is 365 &times; 24 &times; 60 &times; 60 = 31,536,000 seconds, so light travels 300,000 &times; 31,536,000 = 9,460,800,000,000 km, about 9.46 million million km."
    },
    discuss: "R&oslash;mer's number was about 25% too low, and yet he made a great discovery. What matters more: being right, or being first to have the right idea?",
    notes: "The 22 minutes to cross the Earth's orbit is the figure Huygens used in 1690; the modern value is just under 17 minutes. Seeing a star is seeing it as it was long ago, which is a nice follow-up.",
    sources: [
      "Christiaan Huygens, Trait&eacute; de la lumi&egrave;re, 1690",
      "Ole R&oslash;mer, D&eacute;monstration touchant le mouvement de la lumi&egrave;re, Journal des s&ccedil;avans, 1676",
    ],
  },
  {
    slug: "neptune-found-by-calculation",
    title: "A planet found by pencil and paper, and a rule that failed",
    hook: "Can you find a planet nobody has seen using only maths?",
    theme: "science",
    topics: ["sequences", "number"],
    level: "ks3",
    story: [
      "In the 1700s the astronomers Johann Titius and Johann Bode spotted a pattern. Start with 0, then 3, then keep doubling: 3, 6, 12, 24, 48 &hellip;. Add 4 to each number and divide by 10. You get 0.4, 0.7, 1.0, 1.6, 2.8, 5.2, 10 &hellip; Leave out 2.8, and these are close to the distances of Mercury, Venus, Earth, Mars, Jupiter and Saturn, in astronomical units (Earth to Sun = 1).",
      "In 1781 William Herschel discovered Uranus, at 19.2 units, very close to the rule's next number! There was a gap at 2.8, and in 1801 Giuseppe Piazzi found the first asteroid, Ceres, at 2.77. The rule seemed magical.",
      "But Uranus did not follow its path exactly, as though something far out was tugging on it. In 1846 Urbain Le Verrier in Paris, and John Couch Adams in England, each calculated where an unseen planet must be. On 23 September 1846 astronomers in Berlin looked where Le Verrier said, and found Neptune within about one degree. But Neptune is at 30.1 units, and not where the rule said.",
    ],
    task: {
      prompt: "Continue the sequence 3, 6, 12, 24, 48 for three more numbers. For the last two, add 4 and divide by 10 to get the rule's distances for Uranus and the next planet. Compare them with the real distances, 19.2 and 30.1. By what percentage is the rule out for each?",
      answer: "The next three numbers are 96, 192 and 384. The numbers 192 and 384 give (192 + 4) &divide; 10 = 19.6 and (384 + 4) &divide; 10 = 38.8. Uranus: 19.6 against 19.2, out by 0.4, which is 0.4 &divide; 19.2 &asymp; 2%. Neptune: 38.8 against 30.1, out by 8.7, which is 8.7 &divide; 30.1 &asymp; 29%. The rule works well for a while and then fails. It is a pattern with no known cause, not a law of nature.",
    },
    figure: {
      kind: 'photo',
      src: 'neptune.jpg',
      width: 900,
      height: 900,
      alt: 'The planet Neptune, a pale blue ball against black space, with faint bands and a few thin white streaks of cloud.',
      caption: 'Neptune, photographed by the Voyager 2 spacecraft in 1989.',
      credit: 'NASA / JPL / Voyager-ISS / Aster Cowart, via Wikimedia Commons (File:Neptune - Voyager 2 (29347980845) flatten crop.jpg), public domain',
      licence: 'public domain',
    },
    discuss: "A pattern that fits seven planets could be a coincidence, a clue or a law. How could we decide which?",
    notes: "Adams made his calculation first but it was not acted on promptly in England. The rule is still argued about, but most astronomers think it is a coincidence. The rule was published (by Titius in 1766 and Bode in 1772) before Uranus and Ceres were found, which is why it impressed people; Neptune broke it.",
    sources: [
      "Michael Hoskin, The Cambridge Illustrated History of Astronomy, 1997",
      "NASA Planetary Fact Sheet",
    ],
  },
  {
    slug: "halley-comet-gaps",
    title: "Halley's comet: a prediction from the past",
    hook: "In 1705 a scientist predicted a comet would return 53 years later. Could he be right? He would not be alive to see.",
    theme: "science",
    topics: ["statistics", "number"],
    level: "ks3",
    story: [
      "Comets were once thought to be omens that appeared at random. Edmond Halley, a friend of Isaac Newton, collected records of past comets. In 1705 he noticed that comets seen in 1531, 1607 and 1682 followed very similar paths, with gaps of about 76 years.",
      "He decided they must be the same comet, going round the Sun again and again, and he predicted its return in 1758. He died in 1742. On Christmas night 1758 a German farmer and amateur astronomer, Johann Palitzsch, saw it. It was named Halley's Comet.",
      "It has returned many times since. Its last visit was in 1986, and it is due again in 2061.",
    ],
    task: {
      prompt: "The comet appeared in 1531, 1607, 1682, 1758, 1835, 1910 and 1986. Find the six gaps between visits, then the mean, the range and the mode. Use the mean to predict the next visit. How old will you be then?",
      answer: "The gaps are 76, 75, 76, 77, 75, 76 years. Total 455 years, so the mean is 455 &divide; 6 &asymp; 75.8 years. The range is 77 &minus; 75 = 2 years and the mode is 76. The prediction is 1986 + 76 = 2062, one year later than the 2061 astronomers expect: the gaps vary because Jupiter and the other planets tug on the comet.",
    },
    figure: {
      kind: 'photo',
      src: 'halley-comet.jpg',
      width: 900,
      height: 625,
      alt: 'Halley&rsquo;s Comet in the night sky: a bright head with a long, pale tail streaming away to one side, in front of a field of stars.',
      caption: 'Halley&rsquo;s Comet on 8 March 1986, photographed from Easter Island.',
      credit: 'NASA / W. Liller, via Wikimedia Commons (File:Lspn comet halley.jpg), public domain',
      licence: 'public domain',
    },
    push: {
      "prompt": "Chinese astronomers recorded the comet in 240 BC. If it returns about every 76 years, how many times has it come back between then and 1986? (There is no year 0.)",
      "answer": "About 29 times. From 240 BC to AD 1986 is 240 + 1986 &minus; 1 = 2,225 years, and 2,225 &divide; 76 &asymp; 29.3, so 29 returns."
    },
    discuss: "Halley made a prediction he would not live to see checked. Why is a prediction that can be wrong so important in science?",
    notes: "The comet's period varies between about 74 and 79 years over its history. Records of the comet go back much further than 1531, to Chinese observations in 240 BC.",
    sources: [
      "Edmond Halley, Astronomiae Cometicae Synopsis, 1705",
      "Donald K. Yeomans, Comets: A Chronological History of Observation, Science and Myth, 1991",
    ],
  },
  {
    slug: "gps-satellite-clocks",
    title: "Why your phone needs Einstein",
    hook: "A satellite clock that is out by one millionth of a second would put your phone 300 metres off. How do satellites keep time?",
    theme: "science",
    topics: ["ratio", "number"],
    level: "ks3",
    story: [
      "Your phone finds where it is by listening to signals from satellites about 20,200 km above the Earth. Each satellite carries an atomic clock and sends the exact time. Your phone measures how long each signal took to arrive, and multiplies by the speed of light to find the distance.",
      "That needs very accurate clocks. Light travels about 30 cm in one billionth of a second, so a tiny timing error means a big error in position.",
      "Einstein's theories of relativity say that clocks do not all tick at the same rate. A satellite's clock runs faster because gravity is weaker up there, and slower because it is moving quickly. Overall the clocks gain about 38 millionths of a second every day. The designers adjusted the satellites' clocks to allow for it.",
    ],
    task: {
      prompt: "Take the speed of light as 300,000 km/s. (a) How long does a signal take to travel from a satellite directly overhead, 20,200 km away? (b) Without the correction, a satellite clock gains 38 millionths of a second (38 &times; 10<sup>&minus;6</sup> s) in a day. How far would the positions be out after a day? (c) After a week?",
      answer: "(a) 20,200 &divide; 300,000 &asymp; 0.067 seconds, about 67 milliseconds. (b) 38 &times; 10<sup>&minus;6</sup> s &times; 300,000 km/s = 11.4 km. (c) The error grows each day: 7 &times; 11.4 &asymp; 80 km. A satnav that was out by tens of kilometres within days would be useless.",
    },
    figure: {
      "kind": "svg",
      "viewBox": "0 0 560 300",
      "title": "A signal from a satellite to a phone",
      "desc": "A satellite is directly above a phone on the Earth&rsquo;s surface, 20,200 km away. A dashed line shows the radio signal travelling down at 300,000 km per second. The time it takes is marked with a question mark.",
      "body": "<g font-size=\"23\"><circle cx=\"280\" cy=\"900\" r=\"640\" class=\"st-soft\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"500\" y=\"280\" text-anchor=\"middle\">Earth</text><rect x=\"273\" y=\"236\" width=\"14\" height=\"24\" fill=\"currentColor\"/><text x=\"300\" y=\"248\">your phone</text><rect x=\"265\" y=\"30\" width=\"30\" height=\"18\" class=\"st-accent-fill\"/><rect x=\"220\" y=\"34\" width=\"40\" height=\"10\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><rect x=\"300\" y=\"34\" width=\"40\" height=\"10\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"350\" y=\"46\">satellite</text><line x1=\"280\" y1=\"52\" x2=\"280\" y2=\"232\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-dasharray=\"5 4\"/><text x=\"292\" y=\"132\">20,200 km</text><text x=\"292\" y=\"160\">signal: 300,000 km/s</text><text x=\"268\" y=\"146\" text-anchor=\"end\">time = ?</text></g>",
      "caption": "Not to scale."
    },
    portraits: [
      {
        "src": "einstein-patent-office.jpg",
        "width": 600,
        "height": 784,
        "alt": "Black-and-white portrait of a young man with thick, untidy dark hair and a moustache, wearing a checked jacket, a striped shirt and a dark tie, looking slightly to one side.",
        "caption": "Albert Einstein, in about 1904",
        "credit": "Lucien Chavan, via Wikimedia Commons (File:Einstein patentoffice.jpg), public domain",
        "licence": "public domain"
      }
    ],
    push: {
      "prompt": "To find your position to within 1 metre, how accurately must the time of a signal be known?",
      "answer": "1 m &divide; 300,000,000 m/s &asymp; 3.3 billionths of a second (3.3 nanoseconds)."
    },
    discuss: "Maths and physics that seemed to have no use in 1915 now fit in your pocket. What other discoveries might turn out useful?",
    notes: "The 45 microseconds gained from weaker gravity and 7 microseconds lost from speed give the net 38. A true GPS fix needs signals from at least four satellites, because the phone's own clock is not accurate either.",
    sources: [
      "Neil Ashby, Relativity in the Global Positioning System, Living Reviews in Relativity, 2003",
      "GPS.gov: Space Segment",
    ],
  },
  {
    slug: "hubble-expanding-universe",
    title: "Hubble and the universe that grows",
    hook: "Almost every galaxy is moving away from us, and the further away, the faster. What does that tell us?",
    theme: "science",
    topics: ["ratio", "algebra"],
    level: "ks3",
    story: [
      "Until the 1920s many astronomers thought our own galaxy, the Milky Way, was the whole universe. Using the biggest telescope in the world in California, Edwin Hubble showed in 1924 that some of the fuzzy patches called nebulae were other galaxies, far away.",
      "In 1929 he published another discovery. The light from galaxies is stretched to redder colours as they move away from us, and Hubble found that the further away a galaxy is, the faster it is moving away. Double the distance and you double the speed.",
      "The Belgian priest and astronomer Georges Lema&icirc;tre had suggested this in 1927. The simplest explanation is that space itself is stretching: the universe is expanding. Distances between galaxies are measured in megaparsecs (Mpc). One megaparsec is about 3.3 million light-years (a light-year is the distance light travels in a year, about 9.5 million million km).",
    ],
    task: {
      prompt: "A modern value is that galaxies move away (astronomers say <em>recede</em>) at about 70 km/s for every megaparsec of distance. (a) How fast is a galaxy 100 Mpc away receding? (b) How far away is a galaxy receding at 21,000 km/s? (c) Hubble's own value was about 500 km/s per Mpc. Using it, how far would a galaxy that is really receding at 7,000 km/s appear to be? What does it say about his universe?",
      answer: "(a) Speed = 70 &times; distance, so 70 &times; 100 = 7,000 km/s. (b) Distance = speed &divide; 70, so 21,000 &divide; 70 = 300 Mpc. (c) 7,000 &divide; 500 = 14 Mpc, compared with 7,000 &divide; 70 = 100 Mpc. Hubble's value made distances about 500 &divide; 70 &asymp; 7 times too small, and the universe 7 times too young. His distance measurements were out, and later astronomers corrected them.",
    },
    figure: {
      "kind": "svg",
      "viewBox": "0 0 560 250",
      "title": "Two galaxies moving away",
      "desc": "We are on the left, in the Milky Way. A galaxy 100 megaparsecs away is moving away at an unknown speed, marked with a question mark. A second galaxy, at an unknown distance marked with a question mark, is moving away at 21,000 kilometres per second.",
      "body": "<g font-size=\"24\"><circle cx=\"40\" cy=\"70\" r=\"16\" class=\"st-accent-fill\"/><text x=\"40\" y=\"120\" text-anchor=\"middle\">us</text><circle cx=\"230\" cy=\"70\" r=\"16\" class=\"st-soft\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"254\" y1=\"70\" x2=\"304\" y2=\"70\" stroke=\"currentColor\" stroke-width=\"2\"/><polygon points=\"310,70 300.1,65.2 300.1,74.8\" fill=\"currentColor\"/><text x=\"280\" y=\"45\" text-anchor=\"middle\">?</text><line x1=\"56\" y1=\"140\" x2=\"230\" y2=\"140\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"56\" y1=\"132\" x2=\"56\" y2=\"148\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"230\" y1=\"132\" x2=\"230\" y2=\"148\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"143\" y=\"172\" text-anchor=\"middle\">100 Mpc</text><circle cx=\"400\" cy=\"70\" r=\"16\" class=\"st-soft\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"424\" y1=\"70\" x2=\"539\" y2=\"70\" stroke=\"currentColor\" stroke-width=\"2\"/><polygon points=\"545,70 535.1,65.2 535.1,74.8\" fill=\"currentColor\"/><text x=\"470\" y=\"45\" text-anchor=\"middle\">21,000 km/s</text><line x1=\"56\" y1=\"205\" x2=\"400\" y2=\"205\" stroke=\"currentColor\" stroke-width=\"2\" stroke-dasharray=\"6 5\"/><line x1=\"400\" y1=\"197\" x2=\"400\" y2=\"213\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"230\" y=\"238\" text-anchor=\"middle\">? Mpc</text></g>",
      "caption": "Not to scale. 1 Mpc is about 3.3 million light-years."
    },
    push: {
      "prompt": "A galaxy is 100 Mpc away and moving off at 7,000 km/s. If it had always moved at that speed, how long ago was it next to us? (1 Mpc &asymp; 3.1 &times; 10<sup>19</sup> km; 1 year &asymp; 3.2 &times; 10<sup>7</sup> s.)",
      "answer": "About 14 billion years. Time = distance &divide; speed = 3.1 &times; 10<sup>21</sup> &divide; 7,000 &asymp; 4.4 &times; 10<sup>17</sup> s, and dividing by 3.2 &times; 10<sup>7</sup> gives about 1.4 &times; 10<sup>10</sup> years. That is close to the age astronomers give the universe, 13.8 billion years."
    },
    discuss: "If everything is moving away from us, are we at the centre of the universe? Try a balloon with dots drawn on it.",
    notes: "A good practical: draw dots on a balloon, inflate it, and measure the distances between pairs. Every dot sees the others move away, and the far ones move away the fastest.",
    sources: [
      "Edwin Hubble, A relation between distance and radial velocity among extra-galactic nebulae, Proceedings of the National Academy of Sciences, 1929",
      "Georges Lema&icirc;tre, Un univers homog&egrave;ne de masse constante, Annales de la Soci&eacute;t&eacute; Scientifique de Bruxelles, 1927",
      "NASA: the age of the universe (WMAP and Planck results)"
    ],
  },
  {
    slug: "richter-scale-powers-of-ten",
    title: "The scale where one step means ten times more",
    hook: "A magnitude 7 earthquake is only 2 more than a magnitude 5. So why is it so much worse?",
    theme: "science",
    topics: ["number", "algebra"],
    level: "ks3",
    story: [
      "In 1935 the American scientist Charles Richter, working in California, made a scale to compare the sizes of earthquakes. It uses a seismograph, a machine that draws the shaking of the ground.",
      "The scale is <em>logarithmic</em>. Each whole number step up means the recorded ground movement is 10 times as big. And the energy released goes up by about 32 times with each step.",
      "The strongest earthquake ever measured happened in Chile on 22 May 1960, with a magnitude of 9.5. Scientists now use a similar scale, called the moment magnitude scale, built to give about the same numbers. Newspapers often still call it Richter's.",
    ],
    task: {
      prompt: "(a) How many times bigger is the ground movement in a magnitude 6 earthquake than in a magnitude 4? (b) How many times bigger in the 1960 Chile earthquake (9.5) than in a magnitude 5.5? (c) Each step up releases about 32 times more energy. Roughly how many times more energy does a magnitude 7 earthquake release than a magnitude 5?",
      answer: "(a) Two steps: 10 &times; 10 = 100 times. (b) Four steps: 10<sup>4</sup> = 10,000 times. (c) Two steps of about 32: 32 &times; 32 = 1,024, so roughly 1,000 times as much energy. (More exactly, a step is 10<sup>1.5</sup> &asymp; 31.6 in energy, so two steps are exactly 10<sup>3</sup> = 1,000.)",
    },
    figure: {
      "kind": "svg",
      "viewBox": "0 0 560 200",
      "title": "Steps on the magnitude scale",
      "desc": "A number line of earthquake magnitudes from 4 to 10, with marks at whole numbers. An arrow from 4 to 5 is labelled: one step, ground moves 10 times as much. The 1960 Chile earthquake is marked at 9.5.",
      "body": "<g font-size=\"24\"><line x1=\"40\" y1=\"120\" x2=\"520\" y2=\"120\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"40\" y1=\"112\" x2=\"40\" y2=\"128\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"40\" y=\"154\" text-anchor=\"middle\">4</text><line x1=\"120\" y1=\"112\" x2=\"120\" y2=\"128\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"120\" y=\"154\" text-anchor=\"middle\">5</text><line x1=\"200\" y1=\"112\" x2=\"200\" y2=\"128\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"200\" y=\"154\" text-anchor=\"middle\">6</text><line x1=\"280\" y1=\"112\" x2=\"280\" y2=\"128\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"280\" y=\"154\" text-anchor=\"middle\">7</text><line x1=\"360\" y1=\"112\" x2=\"360\" y2=\"128\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"360\" y=\"154\" text-anchor=\"middle\">8</text><line x1=\"440\" y1=\"112\" x2=\"440\" y2=\"128\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"440\" y=\"154\" text-anchor=\"middle\">9</text><line x1=\"520\" y1=\"112\" x2=\"520\" y2=\"128\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"520\" y=\"154\" text-anchor=\"middle\">10</text><path d=\"M40 108 Q80 60 118 104\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><polygon points=\"120,108 108,101 117,94\" fill=\"currentColor\"/><text x=\"30\" y=\"48\">one step: ground moves ×10</text><circle cx=\"480\" cy=\"120\" r=\"8\" class=\"st-accent-fill\"/><text x=\"500\" y=\"90\" text-anchor=\"middle\">Chile 9.5</text><text x=\"280\" y=\"188\" text-anchor=\"middle\">magnitude</text></g>"
    },
    push: {
      "prompt": "About how many magnitude 5 earthquakes release as much energy as one magnitude 9?",
      "answer": "About a million. Four steps of about 32 gives 32<sup>4</sup> &asymp; 1,000,000. (Exactly, each step is 10<sup>1.5</sup>, so four steps are 10<sup>6</sup>.)"
    },
    discuss: "Why might scientists choose a scale where every step is a multiplication instead of an addition?",
    notes: "Other logarithmic scales students meet include decibels and pH. A good extension is to ask them to find how many magnitude 4 earthquakes release the energy of one magnitude 6 (about 1,000).",
    sources: [
      "Charles F. Richter, An instrumental earthquake magnitude scale, Bulletin of the Seismological Society of America, 1935",
      "United States Geological Survey: Earthquake magnitude, energy release, and shaking intensity",
    ],
  },
  {
    slug: "decibels-doubling-sound",
    title: "Decibels: a scale where adding means multiplying",
    hook: "A rock concert is not twice as loud as a conversation. So how much more sound power does it really have?",
    theme: "science",
    topics: ["number", "algebra"],
    level: "gcse",
    story: [
      "Your ears can cope with an enormous range of sound strengths: the loudest sound you can stand has about a million million times more power than the quietest you can hear. Writing numbers like that is awkward.",
      "So sound is measured in <em>decibels</em> (dB), a unit named after Alexander Graham Bell, the telephone pioneer. The scale is logarithmic. Every 10 dB added means 10 times as much sound power.",
      "A whisper is around 30 dB, a normal conversation around 60 dB and a rock concert around 110 dB. Very long exposure to sounds above about 85 dB can damage hearing, which is why workers wear ear defenders.",
    ],
    task: {
      prompt: "(a) How many times more sound power does a rock concert (110 dB) produce than a conversation (60 dB)? (b) Two identical machines are each 70 dB. Together their sound power is doubled. A rise of 10 &times; log(power factor) decibels multiplies the power by that factor, so doubling adds 10 &times; log 2 dB. Use the log button on your calculator to find it, and so say what the combined level is. (c) What is the difference in sound power between 120 dB and 60 dB?",
      answer: "(a) 110 &minus; 60 = 50 dB, which is five steps of 10 dB: 10<sup>5</sup> = 100,000 times the power. (b) 10 &times; log 2 = 10 &times; 0.301 &asymp; 3.0, so doubling the power adds about 3 dB: the two machines together are about 73 dB, not 140 dB. (c) 60 dB is six steps of 10 dB, so 10<sup>6</sup> = a million times the power.",
    },
    figure: {
      "kind": "svg",
      "viewBox": "0 0 560 200",
      "title": "The decibel scale",
      "desc": "A number line from 0 to 120 decibels. A whisper is marked at 30, a conversation at 60, the level that risks hearing damage at 85 and a rock concert at 110. A note says every 10 decibels more means 10 times the sound power.",
      "body": "<g font-size=\"23\"><line x1=\"40\" y1=\"120\" x2=\"520\" y2=\"120\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"40\" y1=\"120\" x2=\"40\" y2=\"128\" stroke=\"currentColor\" stroke-width=\"1.5\"/><line x1=\"80\" y1=\"120\" x2=\"80\" y2=\"128\" stroke=\"currentColor\" stroke-width=\"1.5\"/><line x1=\"120\" y1=\"120\" x2=\"120\" y2=\"128\" stroke=\"currentColor\" stroke-width=\"1.5\"/><line x1=\"160\" y1=\"120\" x2=\"160\" y2=\"128\" stroke=\"currentColor\" stroke-width=\"1.5\"/><line x1=\"200\" y1=\"120\" x2=\"200\" y2=\"128\" stroke=\"currentColor\" stroke-width=\"1.5\"/><line x1=\"240\" y1=\"120\" x2=\"240\" y2=\"128\" stroke=\"currentColor\" stroke-width=\"1.5\"/><line x1=\"280\" y1=\"120\" x2=\"280\" y2=\"128\" stroke=\"currentColor\" stroke-width=\"1.5\"/><line x1=\"320\" y1=\"120\" x2=\"320\" y2=\"128\" stroke=\"currentColor\" stroke-width=\"1.5\"/><line x1=\"360\" y1=\"120\" x2=\"360\" y2=\"128\" stroke=\"currentColor\" stroke-width=\"1.5\"/><line x1=\"400\" y1=\"120\" x2=\"400\" y2=\"128\" stroke=\"currentColor\" stroke-width=\"1.5\"/><line x1=\"440\" y1=\"120\" x2=\"440\" y2=\"128\" stroke=\"currentColor\" stroke-width=\"1.5\"/><line x1=\"480\" y1=\"120\" x2=\"480\" y2=\"128\" stroke=\"currentColor\" stroke-width=\"1.5\"/><line x1=\"520\" y1=\"120\" x2=\"520\" y2=\"128\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"40\" y=\"150\" text-anchor=\"middle\">0</text><text x=\"120\" y=\"150\" text-anchor=\"middle\">20</text><text x=\"200\" y=\"150\" text-anchor=\"middle\">40</text><text x=\"280\" y=\"150\" text-anchor=\"middle\">60</text><text x=\"360\" y=\"150\" text-anchor=\"middle\">80</text><text x=\"440\" y=\"150\" text-anchor=\"middle\">100</text><text x=\"512\" y=\"150\" text-anchor=\"middle\">120 dB</text><line x1=\"160\" y1=\"102\" x2=\"160\" y2=\"114\" stroke=\"currentColor\" stroke-width=\"1.5\"/><circle cx=\"160\" cy=\"120\" r=\"6\" fill=\"currentColor\"/><text x=\"160\" y=\"96\" text-anchor=\"middle\">whisper</text><line x1=\"280\" y1=\"102\" x2=\"280\" y2=\"114\" stroke=\"currentColor\" stroke-width=\"1.5\"/><circle cx=\"280\" cy=\"120\" r=\"6\" fill=\"currentColor\"/><text x=\"280\" y=\"96\" text-anchor=\"middle\">conversation</text><line x1=\"480\" y1=\"102\" x2=\"480\" y2=\"114\" stroke=\"currentColor\" stroke-width=\"1.5\"/><circle cx=\"480\" cy=\"120\" r=\"6\" fill=\"currentColor\"/><text x=\"480\" y=\"96\" text-anchor=\"middle\">rock concert</text><line x1=\"380\" y1=\"66\" x2=\"380\" y2=\"114\" stroke=\"currentColor\" stroke-width=\"1.5\"/><circle cx=\"380\" cy=\"120\" r=\"6\" class=\"st-accent-fill\"/><text x=\"380\" y=\"60\" text-anchor=\"middle\">risk to hearing</text><text x=\"280\" y=\"188\" text-anchor=\"middle\">every 10 dB more = 10 times the sound power</text></g>"
    },
    push: {
      "prompt": "One machine is 70 dB. How many identical machines, all running together, would make 80 dB?",
      "answer": "10 machines. An extra 10 dB means 10 times the sound power. So it takes ten machines to add only 10 dB, although two add about 3 dB."
    },
    discuss: "A chart that goes up in steps of ten times is easy to read but easy to misread. How would you explain it to a friend?",
    notes: "The quantity described here is sound intensity, or power. Our ears hear a 10 dB rise as roughly twice as loud, which is a separate point. Under the UK workplace noise rules, employers must act from 80 dB, and hearing protection becomes compulsory at 85 dB.",
    sources: [
      "Health and Safety Executive: Noise at work, the Control of Noise at Work Regulations 2005",
    ],
  },
  {
    slug: "ph-scale-lemon-coffee-water",
    title: "pH, a scale from a brewery laboratory",
    hook: "Lemon juice has a pH of 2 and coffee has a pH of 5. Is lemon juice just 3 more acidic?",
    theme: "science",
    topics: ["number", "algebra"],
    level: "ks3",
    story: [
      "In 1909 the Danish chemist S&oslash;ren S&oslash;rensen was working at the Carlsberg brewery laboratory in Copenhagen. He needed a way to measure and record how acidic a liquid is, because acidity affects how enzymes, the chemicals that drive brewing, work.",
      "He invented the pH scale. It is <em>logarithmic</em>: every step down in pH of 1 means 10 times as much acid. A pH of 7 is neutral, like pure water. Below 7 is acidic and above 7 is alkaline.",
      "Typical values: lemon juice about 2, black coffee about 5, pure water 7, and rain about 5.6, which is slightly acidic because carbon dioxide dissolves in it.",
    ],
    task: {
      prompt: "(a) How many times more acidic is lemon juice (pH 2) than black coffee (pH 5)? (b) How many times more acidic than pure water (pH 7)? (c) What pH would a liquid have if it were 1,000 times less acidic than rain at pH 5.6?",
      answer: "(a) The difference is 3 steps, so 10 &times; 10 &times; 10 = 1,000 times as acidic. (b) The difference is 5 steps, so 10<sup>5</sup> = 100,000 times as acidic. (c) Less acid means a higher pH: 3 steps up gives 5.6 + 3 = 8.6, not 5.6 &minus; 3 = 2.6.",
    },
    figure: {
      "kind": "svg",
      "viewBox": "0 0 560 200",
      "title": "The pH scale",
      "desc": "A number line from 0 to 14. Lemon juice is marked at 2, coffee at 5, rain at 5.6 and pure water at 7, which is neutral. Lower numbers are more acidic and higher numbers are more alkaline.",
      "body": "<g font-size=\"23\"><line x1=\"35\" y1=\"110\" x2=\"525\" y2=\"110\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"35\" y1=\"110\" x2=\"35\" y2=\"118\" stroke=\"currentColor\" stroke-width=\"1.5\"/><line x1=\"70\" y1=\"110\" x2=\"70\" y2=\"118\" stroke=\"currentColor\" stroke-width=\"1.5\"/><line x1=\"105\" y1=\"110\" x2=\"105\" y2=\"118\" stroke=\"currentColor\" stroke-width=\"1.5\"/><line x1=\"140\" y1=\"110\" x2=\"140\" y2=\"118\" stroke=\"currentColor\" stroke-width=\"1.5\"/><line x1=\"175\" y1=\"110\" x2=\"175\" y2=\"118\" stroke=\"currentColor\" stroke-width=\"1.5\"/><line x1=\"210\" y1=\"110\" x2=\"210\" y2=\"118\" stroke=\"currentColor\" stroke-width=\"1.5\"/><line x1=\"245\" y1=\"110\" x2=\"245\" y2=\"118\" stroke=\"currentColor\" stroke-width=\"1.5\"/><line x1=\"280\" y1=\"110\" x2=\"280\" y2=\"118\" stroke=\"currentColor\" stroke-width=\"1.5\"/><line x1=\"315\" y1=\"110\" x2=\"315\" y2=\"118\" stroke=\"currentColor\" stroke-width=\"1.5\"/><line x1=\"350\" y1=\"110\" x2=\"350\" y2=\"118\" stroke=\"currentColor\" stroke-width=\"1.5\"/><line x1=\"385\" y1=\"110\" x2=\"385\" y2=\"118\" stroke=\"currentColor\" stroke-width=\"1.5\"/><line x1=\"420\" y1=\"110\" x2=\"420\" y2=\"118\" stroke=\"currentColor\" stroke-width=\"1.5\"/><line x1=\"455\" y1=\"110\" x2=\"455\" y2=\"118\" stroke=\"currentColor\" stroke-width=\"1.5\"/><line x1=\"490\" y1=\"110\" x2=\"490\" y2=\"118\" stroke=\"currentColor\" stroke-width=\"1.5\"/><line x1=\"525\" y1=\"110\" x2=\"525\" y2=\"118\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"35\" y=\"140\" text-anchor=\"middle\">0</text><text x=\"105\" y=\"140\" text-anchor=\"middle\">2</text><text x=\"175\" y=\"140\" text-anchor=\"middle\">4</text><text x=\"245\" y=\"140\" text-anchor=\"middle\">6</text><text x=\"315\" y=\"140\" text-anchor=\"middle\">8</text><text x=\"385\" y=\"140\" text-anchor=\"middle\">10</text><text x=\"455\" y=\"140\" text-anchor=\"middle\">12</text><text x=\"525\" y=\"140\" text-anchor=\"middle\">14</text><line x1=\"105\" y1=\"90\" x2=\"105\" y2=\"104\" stroke=\"currentColor\" stroke-width=\"1.5\"/><circle cx=\"105\" cy=\"110\" r=\"6\" fill=\"currentColor\"/><text x=\"80\" y=\"84\" text-anchor=\"middle\">lemon juice</text><line x1=\"200\" y1=\"46\" x2=\"210\" y2=\"104\" stroke=\"currentColor\" stroke-width=\"1.5\"/><circle cx=\"210\" cy=\"110\" r=\"6\" fill=\"currentColor\"/><text x=\"190\" y=\"40\" text-anchor=\"middle\">coffee</text><line x1=\"231\" y1=\"66\" x2=\"231\" y2=\"104\" stroke=\"currentColor\" stroke-width=\"1.5\"/><circle cx=\"231\" cy=\"110\" r=\"6\" fill=\"currentColor\"/><text x=\"255\" y=\"60\" text-anchor=\"middle\">rain</text><line x1=\"288\" y1=\"90\" x2=\"280\" y2=\"104\" stroke=\"currentColor\" stroke-width=\"1.5\"/><circle cx=\"280\" cy=\"110\" r=\"6\" class=\"st-accent-fill\"/><text x=\"282\" y=\"84\">pure water (neutral)</text><text x=\"35\" y=\"180\">&larr; more acidic</text><text x=\"525\" y=\"180\" text-anchor=\"end\">more alkaline &rarr;</text></g>"
    },
    push: {
      "prompt": "Mix equal amounts of lemon juice (pH 2) and pure water. Is the pH now halfway, 4.5? (Halving the acid adds log 2 to the pH.)",
      "answer": "No: about 2.3. The same acid is spread through twice as much liquid, so it is half as concentrated, and the pH goes up by only log 2 &asymp; 0.3. Water adds almost no acid of its own."
    },
    discuss: "A change of 1 on the pH scale means a tenfold change. Why might a tiny change in the sea's pH matter to shellfish?",
    notes: "More strictly, pH is the negative logarithm of the concentration of hydrogen ions. For KS3 it is enough to say that one pH step means ten times as much acid.",
    sources: [
      "S. P. L. S&oslash;rensen, Enzymstudien II: &Uuml;ber die Messung und die Bedeutung der Wasserstoffionenkonzentration bei enzymatischen Prozessen, Biochemische Zeitschrift, 1909",
      "Science History Institute: S&oslash;ren S&oslash;rensen",
    ],
  },
  {
    slug: "richardson-forecast-factory",
    title: "Richardson's forecast factory",
    hook: "In 1922 a scientist imagined a hall with 64,000 people, all calculating tomorrow's weather. Why?",
    theme: "science",
    topics: ["geometry", "number", "ratio"],
    level: "ks3",
    story: [
      "Lewis Fry Richardson was an English mathematician and Quaker with a big idea: weather could be predicted by calculation. Divide the atmosphere into a grid of small blocks, he said, and work out how the pressure, temperature and wind in each block change because of its neighbours.",
      "Using real measurements from one day in 1910, he worked through the sums by hand for a six-hour forecast. The sums took him many weeks of work, and his forecast was hopelessly wrong: it predicted a huge change in air pressure in six hours when really almost nothing happened. But the method was right.",
      "In his 1922 book Richardson imagined a &ldquo;forecast factory&rdquo;: a huge hall with about 64,000 human &ldquo;computers&rdquo;, each doing the sums for one patch of the Earth, so that forecasts would be ready before the weather arrived. Today supercomputers do this job.",
    ],
    task: {
      prompt: "The Earth's surface is about 510 million km<sup>2</sup>. (a) If 64,000 people share it equally, how big is each person's patch? If it were a square, how long would its side be? (b) Modern forecast models use a grid of squares about 10 km by 10 km. How many such squares are needed to cover the Earth?",
      answer: "(a) 510,000,000 &divide; 64,000 &asymp; 7,970 km<sup>2</sup>, nearly 8,000 km<sup>2</sup>. The side of a square of that area is &radic;7,970 &asymp; 89 km. (b) Each square is 10 &times; 10 = 100 km<sup>2</sup>, so 510,000,000 &divide; 100 = 5,100,000 squares: more than five million patches, each needing many calculations for every layer of the sky.",
    },
    figure: {
      "kind": "svg",
      "viewBox": "0 0 560 270",
      "title": "Sharing out the Earth’s surface",
      "desc": "A grid of small squares standing for the surface of the Earth, 510 million square kilometres, shared between 64,000 people. One square is shaded, and its side is marked with a question mark.",
      "body": "<g font-size=\"24\"><line x1=\"40\" y1=\"20\" x2=\"40\" y2=\"220\" stroke=\"currentColor\" stroke-width=\"1\"/><line x1=\"80\" y1=\"20\" x2=\"80\" y2=\"220\" stroke=\"currentColor\" stroke-width=\"1\"/><line x1=\"120\" y1=\"20\" x2=\"120\" y2=\"220\" stroke=\"currentColor\" stroke-width=\"1\"/><line x1=\"160\" y1=\"20\" x2=\"160\" y2=\"220\" stroke=\"currentColor\" stroke-width=\"1\"/><line x1=\"200\" y1=\"20\" x2=\"200\" y2=\"220\" stroke=\"currentColor\" stroke-width=\"1\"/><line x1=\"240\" y1=\"20\" x2=\"240\" y2=\"220\" stroke=\"currentColor\" stroke-width=\"1\"/><line x1=\"280\" y1=\"20\" x2=\"280\" y2=\"220\" stroke=\"currentColor\" stroke-width=\"1\"/><line x1=\"320\" y1=\"20\" x2=\"320\" y2=\"220\" stroke=\"currentColor\" stroke-width=\"1\"/><line x1=\"360\" y1=\"20\" x2=\"360\" y2=\"220\" stroke=\"currentColor\" stroke-width=\"1\"/><line x1=\"400\" y1=\"20\" x2=\"400\" y2=\"220\" stroke=\"currentColor\" stroke-width=\"1\"/><line x1=\"40\" y1=\"20\" x2=\"400\" y2=\"20\" stroke=\"currentColor\" stroke-width=\"1\"/><line x1=\"40\" y1=\"60\" x2=\"400\" y2=\"60\" stroke=\"currentColor\" stroke-width=\"1\"/><line x1=\"40\" y1=\"100\" x2=\"400\" y2=\"100\" stroke=\"currentColor\" stroke-width=\"1\"/><line x1=\"40\" y1=\"140\" x2=\"400\" y2=\"140\" stroke=\"currentColor\" stroke-width=\"1\"/><line x1=\"40\" y1=\"180\" x2=\"400\" y2=\"180\" stroke=\"currentColor\" stroke-width=\"1\"/><line x1=\"40\" y1=\"220\" x2=\"400\" y2=\"220\" stroke=\"currentColor\" stroke-width=\"1\"/><rect x=\"200\" y=\"100\" width=\"40\" height=\"40\" class=\"st-accent-fill\"/><line x1=\"330\" y1=\"250\" x2=\"241.9\" y2=\"146.6\" stroke=\"currentColor\" stroke-width=\"2\"/><polygon points=\"238,142 240.8,152.6 248.1,146.4\" fill=\"currentColor\"/><text x=\"345\" y=\"255\">one patch</text><text x=\"420\" y=\"100\" font-weight=\"bold\">64,000</text><text x=\"420\" y=\"130\">patches</text><text x=\"420\" y=\"160\">in all</text><text x=\"150\" y=\"255\" text-anchor=\"middle\">side = ? km</text></g>",
      "caption": "Only a few of the patches are drawn."
    },
    portraits: [
      {
        "src": "lewis-fry-richardson.jpg",
        "width": 253,
        "height": 368,
        "alt": "A black and white photograph of Lewis Fry Richardson, a man with white hair and round glasses, in a jacket.",
        "credit": "NOAA, via Wikimedia Commons (File:Lewis Fry Richardson.png), public domain",
        "licence": "public domain",
        "caption": "Lewis Fry Richardson"
      }
    ],
    push: {
      "prompt": "Modern forecasts might halve the squares to 5 km by 5 km. How many squares are needed then, and how does it compare with the 10 km grid?",
      "answer": "About 20 million: 510,000,000 &divide; 25 = 20,400,000. That is 4 times as many as with 10 km squares, because halving the side quarters the area."
    },
    discuss: "Richardson's first forecast was wrong, yet his idea changed the world. What should you do when an idea fails the first time?",
    notes: "The 64,000 figure and the hall are Richardson's own picture in Weather Prediction by Numerical Process. Early electronic computers produced the first numerical forecasts in 1950.",
    sources: [
      "Lewis Fry Richardson, Weather Prediction by Numerical Process, 1922",
      "Peter Lynch, The Emergence of Numerical Weather Prediction: Richardson's Dream, 2006",
      "Met Office: How we forecast the weather",
    ],
  },
  {
    slug: "keeling-curve-carbon-dioxide",
    title: "The zigzag line that keeps climbing",
    hook: "Since 1958 one instrument on a Hawaiian mountain has been measuring the air. Its graph goes up and down, and up.",
    theme: "science",
    topics: ["statistics", "number"],
    level: "ks3",
    story: [
      "In 1958 the American scientist Charles David Keeling began measuring the amount of carbon dioxide in the air at an observatory on top of the volcano Mauna Loa in Hawaii. It was chosen because it is high above the sea and far from cities and factories.",
      "He measured it in parts per million (ppm): in 1958 there were about 315 carbon dioxide molecules in every million molecules of air. The measurements have continued every year since. The graph is called the Keeling curve.",
      "The curve zigzags: each year it dips in the northern summer, when plants take in carbon dioxide as they grow, and rises in winter. But each year's zigzag ends higher than the last. In 2023 the average was just over 420 ppm.",
    ],
    task: {
      prompt: "(a) By how much, and by what percentage, has the level risen from 315 ppm to 420 ppm? (b) The measurements span about 65 years. What was the average rise per year? (c) In recent years the level has risen by about 2.5 ppm a year. What does that tell you about how the rate has changed?",
      answer: "(a) 420 &minus; 315 = 105 ppm. 105 &divide; 315 = 1/3, so about 33%, a third higher. (b) 105 &divide; 65 &asymp; 1.6 ppm per year. (c) 2.5 is more than the 1.6 average, so the level has risen faster in recent years than in earlier ones. A graph with a rising rate bends upwards.",
    },
    figure: {
      kind: 'photo',
      src: 'keeling-curve.png',
      width: 900,
      height: 848,
      alt: 'A graph of carbon dioxide in the air at Mauna Loa from 1958 to 2025. The line zigzags up and down a little every year while climbing from bottom left to top right. A small inset shows the rise and fall within one year.',
      caption: 'The Keeling curve. Carbon dioxide is on the vertical axis. The line continues after 2023.',
      credit: 'Oeneis, data from NOAA and the Scripps Institution of Oceanography, via Wikimedia Commons (File:Mauna Loa CO2 monthly mean concentration.svg), cropped, licensed CC BY-SA 4.0, creativecommons.org/licenses/by-sa/4.0',
      licence: 'CC BY-SA',
    },
    push: {
      "prompt": "Suppose the level keeps rising by exactly 2.5 ppm a year from 420 ppm in 2023. In which year would it reach 500 ppm?",
      "answer": "2055. There are 80 ppm to go, and 80 &divide; 2.5 = 32 years, so 2023 + 32 = 2055. A real forecast is harder because the yearly rise can change."
    },
    discuss: "Why did Keeling measure at the top of a mountain, far from cities? What else would you want to control to make a fair measurement?",
    notes: "The seasonal wiggle is roughly 6 ppm from top to bottom. The zigzag is a good example of the difference between a repeating seasonal pattern and a long-term trend.",
    sources: [
      "Scripps Institution of Oceanography, UC San Diego: The Keeling Curve",
      "NOAA Global Monitoring Laboratory: Trends in atmospheric carbon dioxide, Mauna Loa",
      "Charles D. Keeling, The concentration and isotopic abundances of carbon dioxide in the atmosphere, Tellus, 1960",
    ],
  },
  {
    slug: "apollo-11-journey-time",
    title: "How long does it take to get to the Moon?",
    hook: "Apollo 11 reached the Moon in about three days. How fast is that? And how long do radio messages take?",
    theme: "science",
    topics: ["ratio", "number"],
    level: "ks3",
    story: [
      "On 16 July 1969 the Apollo 11 rocket lifted off from Florida with three astronauts: Neil Armstrong, Buzz Aldrin and Michael Collins. On 20 July Armstrong and Aldrin landed on the Moon, and Armstrong became the first person to step onto its surface.",
      "The Moon is about 384,400 km from Earth. The spacecraft took about 76 hours to reach orbit around the Moon. It did not fly in a straight line, and it moved much faster at the start, slowing down as the Earth's gravity pulled it back.",
      "Messages between Earth and the astronauts travelled by radio, which moves at the speed of light, about 300,000 km every second.",
    ],
    task: {
      prompt: "(a) Use 384,400 km and 76 hours to find Apollo 11's average speed in km per hour. (b) How long did a radio message take to travel from the Moon to Earth? How long was the wait for a reply to a question? (c) At 100 km/h, how long would a car journey to the Moon take, in days?",
      answer: "(a) 384,400 &divide; 76 &asymp; 5,060 km/h on average. (b) 384,400 &divide; 300,000 &asymp; 1.3 seconds each way, so a reply to a question took at least 2.6 seconds, a noticeable pause. (c) 384,400 &divide; 100 = 3,844 hours; &divide; 24 &asymp; 160 days, more than five months.",
    },
    figure: {
      "kind": "svg",
      "viewBox": "0 0 560 230",
      "title": "The Earth and the Moon to scale",
      "desc": "The Earth, on the left, and the much smaller Moon, on the right, drawn to scale with the distance between them. The distance is 384,400 km.",
      "body": "<g font-size=\"24\"><circle cx=\"30\" cy=\"90\" r=\"8\" class=\"st-accent-fill\"/><circle cx=\"510\" cy=\"90\" r=\"2.2\" fill=\"currentColor\"/><text x=\"30\" y=\"55\" text-anchor=\"middle\">Earth</text><text x=\"510\" y=\"55\" text-anchor=\"middle\">Moon</text><line x1=\"30\" y1=\"130\" x2=\"510\" y2=\"130\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"30\" y1=\"120\" x2=\"30\" y2=\"140\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"510\" y1=\"120\" x2=\"510\" y2=\"140\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"270\" y=\"170\" text-anchor=\"middle\">384,400 km</text><text x=\"270\" y=\"215\" text-anchor=\"middle\" font-size=\"22\">drawn to scale</text></g>",
      "caption": "Yes, the Moon really is that far away."
    },
    portraits: [
      {
        "src": "aldrin-apollo-11.jpg",
        "width": 900,
        "height": 906,
        "alt": "Astronaut Buzz Aldrin standing on the grey, dusty surface of the Moon in a white spacesuit, under a black sky. The photographer is reflected in his gold visor, and boot prints cover the ground.",
        "credit": "Neil Armstrong / NASA, via Wikimedia Commons (File:Aldrin Apollo 11 original.jpg), public domain",
        "licence": "public domain",
        "caption": "Buzz Aldrin on the Moon, 20 July 1969"
      }
    ],
    push: {
      "prompt": "The Earth is about 12,700 km across. How many Earths would fit side by side between the Earth and the Moon?",
      "answer": "About 30: 384,400 &divide; 12,700 &asymp; 30."
    },
    discuss: "Why is the pause between question and reply so awkward in a conversation? What would it be like to chat with someone on Mars?",
    notes: "The radio delay to Mars is between about 3 and 22 minutes depending on where the planets are. Average speed is total distance over total time, not the speed at any moment.",
    sources: [
      "NASA: Apollo 11 Mission Report and Apollo 11 Flight Journal",
      "NASA: Earth Fact Sheet"
    ],
  },
  {
    slug: "heartbeats-in-a-lifetime",
    title: "How many times will your heart beat?",
    hook: "Your heart has never had a day off. How many times will it beat in your lifetime?",
    theme: "science",
    topics: ["number", "ratio"],
    level: "ks3",
    story: [
      "You can feel your pulse by pressing two fingers gently on your wrist or neck. For an adult at rest, a normal heart rate is between 60 and 100 beats per minute. Children's hearts beat faster.",
      "Heart rates vary hugely between animals. A mouse's heart beats about 600 times a minute and a mouse lives around two years. An elephant's heart beats about 30 times a minute, and an elephant can live 60 years or more.",
      "Biologists have noticed that the bigger the animal, the slower the heart, and the longer the life. It makes you wonder whether each heart has a fixed number of beats to give.",
    ],
    task: {
      prompt: "Take a heart rate of 70 beats a minute. How many beats is that in an hour, a day, a year and an 80-year life? Then work out the total for a mouse (600 a minute, 2 years). How do they compare?",
      answer: "Per hour: 70 &times; 60 = 4,200. Per day: 4,200 &times; 24 = 100,800. Per year: 100,800 &times; 365 = 36,792,000, nearly 37 million. In 80 years: 36,792,000 &times; 80 &asymp; 2.94 billion. Mouse: 600 &times; 60 &times; 24 &times; 365 &times; 2 = 630,720,000, about 630 million. A human heart beats about 4.7 times as often in a lifetime as a mouse's.",
    },
    figure: {
      "kind": "svg",
      "viewBox": "0 0 560 215",
      "title": "Three hearts",
      "desc": "A table of heart rates and lifetimes. Mouse: 600 beats a minute, about 2 years. Human: 70 beats a minute, 80 years. Elephant: 30 beats a minute, 60 years.",
      "body": "<g font-size=\"24\"><rect x=\"20\" y=\"15\" width=\"520\" height=\"190\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"20\" y1=\"65\" x2=\"540\" y2=\"65\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"20\" y1=\"112\" x2=\"540\" y2=\"112\" stroke=\"currentColor\" stroke-width=\"1\"/><line x1=\"20\" y1=\"159\" x2=\"540\" y2=\"159\" stroke=\"currentColor\" stroke-width=\"1\"/><line x1=\"190\" y1=\"15\" x2=\"190\" y2=\"205\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"390\" y1=\"15\" x2=\"390\" y2=\"205\" stroke=\"currentColor\" stroke-width=\"1\"/><text x=\"290\" y=\"50\" text-anchor=\"middle\" font-size=\"22\" font-weight=\"bold\">beats a minute</text><text x=\"465\" y=\"50\" text-anchor=\"middle\" font-weight=\"bold\">years</text><text x=\"40\" y=\"97\">mouse</text><text x=\"290\" y=\"97\" text-anchor=\"middle\">600</text><text x=\"465\" y=\"97\" text-anchor=\"middle\">2</text><text x=\"40\" y=\"144\">human</text><text x=\"290\" y=\"144\" text-anchor=\"middle\">70</text><text x=\"465\" y=\"144\" text-anchor=\"middle\">80</text><text x=\"40\" y=\"191\">elephant</text><text x=\"290\" y=\"191\" text-anchor=\"middle\">30</text><text x=\"465\" y=\"191\" text-anchor=\"middle\">60</text></g>"
    },
    push: {
      "prompt": "Test the idea that every heart has the same number of beats to give. Work out an elephant’s total, using 60 years.",
      "answer": "About 950 million: 30 &times; 60 &times; 24 &times; 365 &times; 60 = 946,080,000. That is not far above the mouse’s 630 million, but a human’s 2.9 billion is three times as many. So the number is not fixed, though it is surprisingly close for two such different animals."
    },
    discuss: "Humans live much longer than the pattern for other mammals would suggest. What might have changed that?",
    notes: "The figures are typical and approximate; heart rates vary with exercise, fitness and illness. Do not turn this into health advice. Geoffrey West's book Scale discusses how heart rate and lifespan change with body size.",
    sources: [
      "British Heart Foundation: Your heart rate",
      "Geoffrey West, Scale, 2017",
    ],
  },
  {
    slug: "red-blood-cells-around-the-world",
    title: "Your blood cells laid end to end",
    hook: "Laid in a line, your red blood cells would stretch a very long way. Would they reach round the Earth?",
    theme: "science",
    topics: ["number", "ratio"],
    level: "ks3",
    story: [
      "In 1665 the English scientist Robert Hooke looked at a thin slice of cork under a microscope and saw tiny box-like spaces. They reminded him of the small rooms in a monastery, so he called them <em>cells</em>.",
      "Today we know all living things are made of cells. A human red blood cell is about 8 micrometres (8 &micro;m) across; 1 micrometre is a thousandth of a millimetre. A blood test counts about 5 million red cells in a cubic millimetre of blood, a drop about the size of a pinhead.",
      "An adult has about 5 litres of blood. One litre is 1,000,000 cubic millimetres.",
    ],
    task: {
      prompt: "(a) How many red blood cells side by side would fit across 1 mm? (b) How many red blood cells are there in 5 litres of blood? Give your answer in standard form. (c) If they were laid in a line, side by side, each 8 &micro;m across, how long would the line be in km? How many times round the Earth (40,000 km)?",
      answer: "(a) 1 mm = 1,000 &micro;m, so 1,000 &divide; 8 = 125 cells. (b) 5 litres = 5 &times; 1,000,000 = 5 &times; 10<sup>6</sup> mm<sup>3</sup>. Cells: 5 &times; 10<sup>6</sup> &times; 5 &times; 10<sup>6</sup> = 2.5 &times; 10<sup>13</sup>, about 25 million million. (c) 2.5 &times; 10<sup>13</sup> &times; 8 &micro;m = 2 &times; 10<sup>14</sup> &micro;m = 2 &times; 10<sup>8</sup> m = 200,000 km. Divided by 40,000, that is 5 times round the Earth.",
    },
    figure: {
      kind: 'photo',
      src: 'blood-cells.jpg',
      width: 600,
      height: 746,
      alt: 'Human blood seen through an electron microscope. Most of the cells are red blood cells: smooth discs, dented in the middle. A few knobbly round cells among them are white blood cells.',
      caption: 'Blood cells under an electron microscope. The smooth, dented discs are red blood cells.',
      credit: 'Bruce Wetzel and Harry Schaefer, National Cancer Institute, via Wikimedia Commons (File:SEM blood cells.jpg), public domain',
      licence: 'public domain',
    },
    push: {
      "prompt": "If you counted your red blood cells one every second, without stopping, how long would it take?",
      "answer": "About 790,000 years. 2.5 &times; 10<sup>13</sup> seconds &divide; (365 &times; 24 &times; 60 &times; 60) &asymp; 793,000 years."
    },
    discuss: "Which is harder to picture: a number as big as 25 million million, or a cell as small as 8 micrometres?",
    notes: "Counts differ between people, so these are typical figures. Red cells are not packed in a line, of course; the line is a way of grasping the scale.",
    sources: [
      "Robert Hooke, Micrographia, 1665",
      "NHS: Full blood count",
    ],
  },
  {
    slug: "voyager-to-the-nearest-star",
    title: "How long would it take to reach the nearest star?",
    hook: "Voyager 1 is one of the fastest craft leaving the Solar System. How long would it take to reach the nearest star?",
    theme: "science",
    topics: ["number", "ratio"],
    level: "ks3",
    story: [
      "Until 1838 nobody had measured the distance to any star. That year the German astronomer Friedrich Bessel used a method like holding up a finger and closing each eye in turn. By measuring how much a star seems to shift as the Earth moves around the Sun, he found a distance of about 10 light-years to the star 61 Cygni.",
      "A light-year is the distance light travels in a year, about 9.46 million million km. The nearest star other than our Sun, Proxima Centauri, is about 4.2 light-years away.",
      "The Voyager 1 spacecraft was launched in 1977 and is the most distant object humans have made. It travels at about 61,000 km per hour, and is already more than 20 billion km away. Compared with the stars, that is barely out of the front door.",
    ],
    task: {
      prompt: "(a) Work out the distance to Proxima Centauri in km, in standard form. (b) How many hours would Voyager 1 need to travel it at 61,000 km/h? (c) Convert to years (take 1 year as 8,760 hours). Roughly how many 25-year generations is that?",
      answer: "(a) 4.2 &times; 9.46 &times; 10<sup>12</sup> &asymp; 3.97 &times; 10<sup>13</sup> km. (b) 3.97 &times; 10<sup>13</sup> &divide; 61,000 &asymp; 6.5 &times; 10<sup>8</sup> hours. (c) 6.5 &times; 10<sup>8</sup> &divide; 8,760 &asymp; 74,000 years. At 25 years a generation, that is about 3,000 generations.",
    },
    figure: {
      kind: 'photo',
      src: 'voyager.jpg',
      width: 800,
      height: 626,
      alt: 'The Voyager spacecraft against a black background: a large white dish aerial on top of a many-sided body, with long booms and instruments sticking out to the sides.',
      caption: 'One of the two Voyager spacecraft (NASA photograph).',
      credit: 'NASA / JPL-Caltech, via Wikimedia Commons (File:Voyager.jpg), public domain',
      licence: 'public domain',
    },
    push: {
      "prompt": "Light takes 4.2 years to reach Proxima Centauri. Roughly how many times faster than Voyager 1 is light?",
      "answer": "About 18,000 times. Light covers 300,000 &times; 3,600 = 1,080,000,000 km in an hour, and 1,080,000,000 &divide; 61,000 &asymp; 17,700."
    },
    discuss: "Is it worth studying places we will never visit? Why do people do it?",
    notes: "Voyager 1 is not heading for Proxima Centauri; it is simply a measure of what one of our fastest craft can do (the Parker Solar Probe goes faster, but only close to the Sun). Bessel's 10.4 light-years for 61 Cygni was within about 10 per cent of the modern value of about 11.4.",
    sources: [
      "Friedrich Bessel, On the parallax of 61 Cygni, Monthly Notices of the Royal Astronomical Society, 1838",
      "NASA Jet Propulsion Laboratory: Voyager 1",
      "European Space Agency: Proxima Centauri, our nearest neighbour",
    ],
  },
  {
    slug: "rainbow-42-degrees",
    title: "Why you never see a rainbow at midday",
    hook: "Rainbows are always at the same angle. Why can you not see one at midday in summer?",
    theme: "science",
    topics: ["geometry", "logic"],
    level: "ks3",
    story: [
      "In 1637 the French scientist Ren&eacute; Descartes studied the rainbow by tracing the path of light through a single drop of water. He used a large glass flask of water as a model drop, and measured how the light bent.",
      "Light enters the drop, bounces once off the back and leaves. The strongest light comes back at about 42&deg; from the direction it came in. So the bow's red edge is a circle about 42&deg; from the point directly opposite the Sun, the &ldquo;shadow of your head&rdquo;. That point is as far <em>below</em> the horizon as the Sun is above it.",
      "Later Isaac Newton showed that white light is made up of all the colours, which explains why the rainbow is spread into bands.",
    ],
    task: {
      prompt: "The top of the rainbow is 42&deg; above the point opposite the Sun, and that point is as far below the horizon as the Sun is above it. (a) The Sun is 20&deg; above the horizon. How high is the top of the rainbow? (b) And if the Sun is 30&deg; up? (c) At noon in London in June the Sun is about 62&deg; high. What happens to the rainbow? (d) At noon in December the Sun is about 15&deg; high. What could you see?",
      answer: "(a) The opposite point is 20&deg; below the horizon, so the top of the bow is 42 &minus; 20 = 22&deg; above it. (b) 42 &minus; 30 = 12&deg;. (c) The point is 62&deg; below the horizon, and 62 is more than 42, so the whole rainbow is below the horizon and cannot be seen from the ground. (d) 42 &minus; 15 = 27&deg;: a rainbow is possible at midday in winter, up to 27&deg; high.",
    },
    figure: {
      "kind": "svg",
      "viewBox": "0 0 560 320",
      "title": "The angles of a rainbow",
      "desc": "A person stands on flat ground. A horizontal line marks the horizon. Behind the person, a line goes up to the Sun at a height marked s degrees above the horizon. In front, a dashed line goes down to the point opposite the Sun, also s degrees below the horizon. A third line goes up from the person to the top of the rainbow. The angle between the line to the opposite point and the line to the top of the rainbow is 42 degrees. The height of the top of the rainbow above the horizon is marked with a question mark.",
      "body": "<g font-size=\"23\"><line x1=\"10\" y1=\"160\" x2=\"550\" y2=\"160\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"40.4\" cy=\"111.2\" r=\"14\" class=\"st-accent-fill\" fill=\"currentColor\"/><line x1=\"150\" y1=\"160\" x2=\"53.2\" y2=\"116.9\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"40.4\" y=\"89\" text-anchor=\"middle\">Sun</text><path d=\"M95.2 135.6 A60 60 0 0 0 90 160\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"70\" y=\"152\" text-anchor=\"middle\">s</text><line x1=\"150\" y1=\"160\" x2=\"405.8\" y2=\"273.9\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-dasharray=\"5 4\"/><text x=\"399.8\" y=\"295.9\" text-anchor=\"end\">point opposite the Sun</text><path d=\"M213.9 188.5 A70 70 0 0 0 220 160\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"232\" y=\"182\">s</text><line x1=\"150\" y1=\"160\" x2=\"435.3\" y2=\"67.3\" stroke=\"currentColor\" class=\"st-accent\" stroke-width=\"3\"/><text x=\"427.3\" y=\"57.3\" text-anchor=\"end\">top of rainbow</text><path d=\"M259.6 208.8 A120 120 0 0 0 264.1 122.9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"274\" y=\"196\">42°</text><path d=\"M320 160 A170 170 0 0 0 311.7 107.5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"330.2\" y=\"136.7\">?</text><circle cx=\"150\" cy=\"152\" r=\"6\" fill=\"currentColor\"/><text x=\"150\" y=\"186\" text-anchor=\"middle\">you</text><text x=\"540\" y=\"152\" text-anchor=\"end\">horizon</text></g>",
      "caption": "Not to scale."
    },
    portraits: [
      {
        "src": "isaac-newton-1689.jpg",
        "width": 900,
        "height": 1084,
        "alt": "An oil portrait of Isaac Newton with long, curling grey hair, wearing a dark brown gown over a white shirt, one hand resting in front of him.",
        "caption": "Isaac Newton in 1689",
        "credit": "Godfrey Kneller, 1689, via Wikimedia Commons (File:Portrait of Sir Isaac Newton, 1689 (brightened).jpg), public domain",
        "licence": "public domain"
      }
    ],
    push: {
      "prompt": "From an aeroplane, with the Sun 30&deg; above the horizon, you see the whole circle of the rainbow. How far below the horizon is the bottom of the circle?",
      "answer": "72&deg; below. The centre of the circle is 30&deg; below the horizon and its radius is 42&deg;, so the bottom is 30 + 42 = 72&deg; down, and the top is 42 &minus; 30 = 12&deg; up."
    },
    discuss: "From an aeroplane or a hilltop you can sometimes see a full circle. Why can we usually see only an arc?",
    notes: "Violet comes back at about 40&deg;, so the bow is a band between 40&deg; and 42&deg;. There is often a fainter second bow outside, from two bounces, at about 51&deg;. No two people see exactly the same rainbow.",
    sources: [
      "Ren&eacute; Descartes, Les M&eacute;t&eacute;ores, 1637",
      "Met Office: How are rainbows formed?",
      "Isaac Newton, Opticks, 1704",
    ],
  },
  {
    slug: "dna-double-helix-chargaff",
    title: "Two metres of DNA in every cell",
    hook: "Every cell in your body holds about two metres of DNA, yet the cell is thinner than a hair. How?",
    theme: "science",
    topics: ["ratio", "number"],
    level: "ks3",
    story: [
      "In 1953 James Watson and Francis Crick built a model of DNA, the molecule that carries the instructions for building living things: a double helix, like a twisted ladder. They used information from other scientists, including X-ray photographs taken in 1952 by Rosalind Franklin and her student Raymond Gosling, and counts made by the chemist Erwin Chargaff.",
      "DNA is built from four chemical &ldquo;letters&rdquo;: A, C, G and T. Chargaff found in 1950 that in any sample the amount of A equals the amount of T, and the amount of G equals the amount of C. That gave Watson and Crick a clue that A pairs with T and G with C, like the rungs of the ladder.",
      "Each rung, called a base pair, takes up about 0.34 nanometres of the ladder's length. A nanometre is a billionth of a metre.",
    ],
    task: {
      prompt: "(a) In a sample of DNA, 30% of the letters are A. What percentage are T, G and C? (b) A human cell has about 6.4 billion base pairs. Taking 0.34 nm per base pair, how long would the DNA in one cell be if stretched out, in metres?",
      answer: "(a) A = 30%, so T = 30% too. That leaves 100 &minus; 60 = 40% for G and C, which are equal, so G = 20% and C = 20%. (b) 6.4 &times; 10<sup>9</sup> &times; 0.34 &times; 10<sup>&minus;9</sup> m = 6.4 &times; 0.34 &asymp; 2.2 m. About two metres of DNA is packed into a cell nucleus that is only around 6 micrometres across, hundreds of thousands of times smaller than the DNA is long.",
    },
    figure: {
      "kind": "svg",
      "viewBox": "0 0 560 300",
      "title": "DNA drawn as a ladder of paired letters",
      "desc": "A ladder with six rungs. Each rung joins two letters: A with T, G with C, T with A, C with G, A with T, and G with a question mark. The distance from one rung to the next is 0.34 nanometres.",
      "body": "<g font-size=\"23\"><line x1=\"200\" y1=\"30\" x2=\"200\" y2=\"270\" stroke=\"currentColor\" stroke-width=\"4\"/><line x1=\"360\" y1=\"30\" x2=\"360\" y2=\"270\" stroke=\"currentColor\" stroke-width=\"4\"/><line x1=\"200\" y1=\"50\" x2=\"277\" y2=\"50\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"283\" y1=\"50\" x2=\"360\" y2=\"50\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"240\" y=\"44\" text-anchor=\"middle\">A</text><text x=\"320\" y=\"44\" text-anchor=\"middle\">T</text><line x1=\"200\" y1=\"90\" x2=\"277\" y2=\"90\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"283\" y1=\"90\" x2=\"360\" y2=\"90\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"240\" y=\"84\" text-anchor=\"middle\">G</text><text x=\"320\" y=\"84\" text-anchor=\"middle\">C</text><line x1=\"200\" y1=\"130\" x2=\"277\" y2=\"130\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"283\" y1=\"130\" x2=\"360\" y2=\"130\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"240\" y=\"124\" text-anchor=\"middle\">T</text><text x=\"320\" y=\"124\" text-anchor=\"middle\">A</text><line x1=\"200\" y1=\"170\" x2=\"277\" y2=\"170\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"283\" y1=\"170\" x2=\"360\" y2=\"170\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"240\" y=\"164\" text-anchor=\"middle\">C</text><text x=\"320\" y=\"164\" text-anchor=\"middle\">G</text><line x1=\"200\" y1=\"210\" x2=\"277\" y2=\"210\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"283\" y1=\"210\" x2=\"360\" y2=\"210\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"240\" y=\"204\" text-anchor=\"middle\">A</text><text x=\"320\" y=\"204\" text-anchor=\"middle\">T</text><line x1=\"200\" y1=\"250\" x2=\"277\" y2=\"250\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"283\" y1=\"250\" x2=\"360\" y2=\"250\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"240\" y=\"244\" text-anchor=\"middle\">G</text><text x=\"320\" y=\"244\" text-anchor=\"middle\">?</text><line x1=\"380\" y1=\"90\" x2=\"380\" y2=\"130\" stroke=\"currentColor\" stroke-width=\"1.5\"/><line x1=\"374\" y1=\"90\" x2=\"386\" y2=\"90\" stroke=\"currentColor\" stroke-width=\"1.5\"/><line x1=\"374\" y1=\"130\" x2=\"386\" y2=\"130\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"392\" y=\"117\">0.34 nm</text><text x=\"10\" y=\"150\">A pairs with T</text><text x=\"10\" y=\"176\">G pairs with C</text></g>",
      "caption": "The real ladder is twisted into a spiral."
    },
    portraits: [
      {
        "src": "rosalind-franklin.jpg",
        "width": 521,
        "height": 626,
        "alt": "A black and white photograph of Rosalind Franklin bent over a microscope, looking into the eyepiece.",
        "caption": "Rosalind Franklin in 1955",
        "credit": "Henry Grant, 1955, via Wikimedia Commons (File:Rosalind Franklin.jpg), licensed CC BY-SA 4.0, creativecommons.org/licenses/by-sa/4.0",
        "licence": "CC BY-SA"
      }
    ],
    push: {
      "prompt": "In another sample of DNA, 22% of the letters are G. What percentage are A?",
      "answer": "28%. G = C = 22%, so A and T share 100 &minus; 44 = 56% equally. Notice that A and G always add up to 50%."
    },
    discuss: "Rosalind Franklin's pictures were key to the discovery, yet her part was overlooked for years. How should credit be shared in science?",
    notes: "Franklin and Gosling published their own paper in the same issue of Nature as Watson and Crick, in April 1953. The 6.4 billion figure counts both copies of a human's genome in an ordinary cell.",
    sources: [
      "J. D. Watson and F. H. C. Crick, Molecular structure of nucleic acids, Nature, 1953",
      "Erwin Chargaff, Chemical specificity of nucleic acids, Experientia, 1950",
      "Brenda Maddox, Rosalind Franklin: The Dark Lady of DNA, 2002",
    ],
  },
  {
    slug: "body-surface-area-formula",
    title: "A doctor's formula for the size of your skin",
    hook: "For some medicines, doctors need to know how big your skin is. But how can anyone measure that?",
    theme: "science",
    topics: ["algebra", "number", "ratio"],
    level: "ks3",
    story: [
      "Your skin covers a surprisingly large area: for an adult it is about 1.7 to 2 square metres. It is hard to measure directly, but for some treatments doctors use a person's body surface area to decide how much medicine to give, because it follows body size better than weight alone.",
      "In 1987 an American doctor, Robert Mosteller, published a short formula in the New England Journal of Medicine, one that could be worked out on a calculator in seconds. It is now used in hospitals around the world.",
      "The formula is: surface area in m<sup>2</sup> = &radic;(height in cm &times; mass in kg &divide; 3600).",
    ],
    task: {
      prompt: "(a) Find the surface area of an adult who is 180 cm tall with a mass of 80 kg. (b) An adult who is 160 cm tall with a mass of 50 kg. (c) A child who is 120 cm tall with a mass of 22 kg. (d) For each, find surface area per kg of mass. Which person has the most skin for their mass?",
      answer: "(a) &radic;(180 &times; 80 &divide; 3600) = &radic;4 = 2.0 m<sup>2</sup>. (b) &radic;(8,000 &divide; 3,600) = &radic;2.22 &asymp; 1.49 m<sup>2</sup>. (c) &radic;(2,640 &divide; 3,600) = &radic;0.733 &asymp; 0.86 m<sup>2</sup>. (d) (a) 2.0 &divide; 80 = 0.025 m<sup>2</sup> per kg. (b) 1.49 &divide; 50 &asymp; 0.030. (c) 0.86 &divide; 22 &asymp; 0.039. The child has the most skin for their mass, about 1.6 times as much as the first adult. Smaller bodies have more surface for their size.",
    },
    figure: {
      "kind": "svg",
      "viewBox": "0 0 560 285",
      "title": "Three people, three sizes",
      "desc": "Three stick figures of different heights. The first is 180 cm tall with a mass of 80 kg. The second is 160 cm with 50 kg. The third, a child, is 120 cm with 22 kg.",
      "body": "<g font-size=\"24\"><circle cx=\"100\" cy=\"33\" r=\"24.5\" fill=\"currentColor\"/><line x1=\"100\" y1=\"57.5\" x2=\"100\" y2=\"138\" stroke=\"currentColor\" stroke-width=\"3\"/><line x1=\"65\" y1=\"89\" x2=\"135\" y2=\"89\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"100\" y1=\"138\" x2=\"72\" y2=\"190.5\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"100\" y1=\"138\" x2=\"128\" y2=\"190.5\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"280\" cy=\"56\" r=\"21\" fill=\"currentColor\"/><line x1=\"280\" y1=\"77\" x2=\"280\" y2=\"146\" stroke=\"currentColor\" stroke-width=\"3\"/><line x1=\"250\" y1=\"104\" x2=\"310\" y2=\"104\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"280\" y1=\"146\" x2=\"256\" y2=\"191\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"280\" y1=\"146\" x2=\"304\" y2=\"191\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"460\" cy=\"100\" r=\"15.400000000000002\" fill=\"currentColor\"/><line x1=\"460\" y1=\"115.4\" x2=\"460\" y2=\"166\" stroke=\"currentColor\" stroke-width=\"3\"/><line x1=\"438\" y1=\"135.2\" x2=\"482\" y2=\"135.2\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"460\" y1=\"166\" x2=\"442.4\" y2=\"199\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"460\" y1=\"166\" x2=\"477.6\" y2=\"199\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"30\" y1=\"192\" x2=\"530\" y2=\"192\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"100\" y=\"230\" text-anchor=\"middle\" font-weight=\"bold\">180 cm</text><text x=\"100\" y=\"262\" text-anchor=\"middle\">80 kg</text><text x=\"280\" y=\"230\" text-anchor=\"middle\" font-weight=\"bold\">160 cm</text><text x=\"280\" y=\"262\" text-anchor=\"middle\">50 kg</text><text x=\"460\" y=\"230\" text-anchor=\"middle\" font-weight=\"bold\">120 cm</text><text x=\"460\" y=\"262\" text-anchor=\"middle\">22 kg</text></g>",
      "caption": "Area = √(height × mass ÷ 3600)."
    },
    push: {
      "prompt": "Run it backwards. A child has a mass of 30 kg and a surface area of exactly 1 m<sup>2</sup>. How tall is the child?",
      "answer": "120 cm. 1 = &radic;(height &times; 30 &divide; 3600), so height &times; 30 = 3600 and height = 120 cm."
    },
    discuss: "Why do you think smaller bodies lose heat more quickly? What does this say about dressing babies for the cold?",
    notes: "This is for practice with formulae only: medicine doses are always worked out and checked by doctors and pharmacists, never from a class exercise. The idea that small bodies have more surface for their weight links to the square-cube starter.",
    sources: [
      "R. D. Mosteller, Simplified calculation of body-surface area, New England Journal of Medicine, 1987",
    ],
  },
  {
    slug: "galton-ox-wisdom-of-crowds",
    title: "Guess the weight of the ox",
    hook: "A crowd at a country fair guessed an ox's weight. Individuals were wildly out. The crowd's middle guess was nearly perfect.",
    theme: "science",
    topics: ["statistics"],
    level: "ks3",
    story: [
      "In 1906 the scientist Francis Galton went to a livestock fair in Plymouth, where visitors paid a few pence to guess the weight of a fat ox after it had been prepared for sale. The nearest guess won a prize.",
      "Galton collected the tickets afterwards, and 787 were readable. He was curious about how the guesses were spread out. He found that the middle guess, the median, was 1,207 pounds. The ox's true weight was 1,198 pounds.",
      "He reported it in the journal Nature in 1907, under the title Vox Populi, Latin for &ldquo;the voice of the people&rdquo;. It is an early example of what is now called the wisdom of crowds.",
    ],
    task: {
      prompt: "(a) By what percentage was the median guess out? (b) Suppose seven people guess the mass of a cake that really has a mass of 500 g: 350, 420, 450, 480, 520, 600 and 780 g. Find the mean and median. (c) How far out was each guess? What was the average error of the individuals? How far out was the mean?",
      answer: "(a) 1,207 &minus; 1,198 = 9 pounds, and 9 &divide; 1,198 &asymp; 0.75%, less than 1%. (b) The total is 3,600, so the mean is 3,600 &divide; 7 &asymp; 514 g. The median is the middle value, 480 g. (c) The errors are 150, 80, 50, 20, 20, 100, 280 g, total 700, so the average error is 100 g, 20% of the true mass. The mean was only 14 g out, under 3%. Mixing guesses together cancels many of the errors.",
    },
    figure: {
      "kind": "svg",
      "viewBox": "0 0 560 190",
      "title": "Seven guesses at the mass of a cake",
      "desc": "A number line from 300 to 800 grams with seven dots, one for each guess: 350, 420, 450, 480, 520, 600 and 780 grams. A vertical line marks the real mass, 500 grams.",
      "body": "<g font-size=\"23\"><line x1=\"40\" y1=\"120\" x2=\"520\" y2=\"120\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"40\" y1=\"120\" x2=\"40\" y2=\"128\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"40\" y=\"150\" text-anchor=\"middle\">300</text><line x1=\"136\" y1=\"120\" x2=\"136\" y2=\"128\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"136\" y=\"150\" text-anchor=\"middle\">400</text><line x1=\"232\" y1=\"120\" x2=\"232\" y2=\"128\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"232\" y=\"150\" text-anchor=\"middle\">500</text><line x1=\"328\" y1=\"120\" x2=\"328\" y2=\"128\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"328\" y=\"150\" text-anchor=\"middle\">600</text><line x1=\"424\" y1=\"120\" x2=\"424\" y2=\"128\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"424\" y=\"150\" text-anchor=\"middle\">700</text><line x1=\"520\" y1=\"120\" x2=\"520\" y2=\"128\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"520\" y=\"150\" text-anchor=\"middle\">800</text><text x=\"280\" y=\"180\" text-anchor=\"middle\">grams</text><line x1=\"232\" y1=\"40\" x2=\"232\" y2=\"120\" class=\"st-accent\" stroke-width=\"3\"/><text x=\"242\" y=\"52\">real mass: 500 g</text><circle cx=\"88\" cy=\"104\" r=\"7\" fill=\"currentColor\"/><circle cx=\"155.2\" cy=\"104\" r=\"7\" fill=\"currentColor\"/><circle cx=\"184\" cy=\"104\" r=\"7\" fill=\"currentColor\"/><circle cx=\"212.8\" cy=\"104\" r=\"7\" fill=\"currentColor\"/><circle cx=\"251.2\" cy=\"104\" r=\"7\" fill=\"currentColor\"/><circle cx=\"328\" cy=\"104\" r=\"7\" fill=\"currentColor\"/><circle cx=\"500.8\" cy=\"104\" r=\"7\" fill=\"currentColor\"/></g>"
    },
    push: {
      "prompt": "The person who guessed 780 g writes 7,800 g by mistake. What happens to the mean and to the median?",
      "answer": "The mean jumps from about 514 g to 10,620 &divide; 7 &asymp; 1,517 g, three times the true mass. The median stays at 480 g. One wild value drags the mean a long way but not the median, which is why Galton’s middle guess is a sturdy choice."
    },
    discuss: "When is the average of many opinions more reliable than one expert? When might a crowd go wrong?",
    notes: "A crowd works best when people guess independently. If everyone copies one confident person, the errors do not cancel. Galton also promoted eugenics, a harmful idea now rejected; his statistical methods remain in use.",
    sources: [
      "Francis Galton, Vox Populi, Nature, 7 March 1907",
      "Karl Pearson, The Life, Letters and Labours of Francis Galton, 1914 to 1930",
    ],
  },
  {
    slug: "capture-recapture-counting-fish",
    title: "How many fish are in the lake?",
    hook: "You cannot drain the lake, and fish will not stand still to be counted. How can you count them?",
    theme: "science",
    topics: ["ratio", "statistics"],
    level: "ks3",
    story: [
      "Counting every animal in a wild population is nearly impossible, so scientists estimate. One method is called <em>capture and recapture</em>.",
      "First you catch some fish, mark each one harmlessly (a tiny tag) and let them go. Later, after they have mixed with the others, you catch another sample and count how many have tags. The fraction of tagged fish in the second sample tells you what fraction of the whole lake you tagged.",
      "The Danish biologist Carl Petersen tagged plaice in the 1890s to study them. In 1930 the American scientist Frederick Lincoln used a similar method with ducks. Conservationists use it today for animals from butterflies to whales.",
    ],
    task: {
      prompt: "A scientist tags 50 fish and releases them. A week later she catches 40 fish, and 5 of them have tags. (a) What fraction of the second catch is tagged? (b) Estimate the number of fish in the lake. (c) What if only 2 of the 40 had tags? (d) Suggest something that could make the estimate wrong.",
      answer: "(a) 5 &divide; 40 = 1/8. (b) The 50 tagged fish are about 1/8 of the lake, so the lake holds about 50 &times; 8 = 400 fish. (Equivalent: 50 &times; 40 &divide; 5 = 400.) (c) 2 &divide; 40 = 1/20, so about 50 &times; 20 = 1,000 fish. (d) For example: tagged fish may be easier or harder to catch; tagged fish might not have mixed in; fish may have died, been born or swum in or out.",
    },
    figure: {
      "kind": "svg",
      "viewBox": "0 0 560 308",
      "title": "The lake and the second catch",
      "desc": "On the left, the lake holds an unknown number of fish, marked with a question mark; 50 of them were tagged. On the right, the second catch of 40 fish is drawn in five rows of eight. Five of the 40 are coloured in to show they have tags.",
      "body": "<g font-size=\"23\"><rect x=\"10\" y=\"20\" width=\"250\" height=\"250\" rx=\"10\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"135\" y=\"48\" text-anchor=\"middle\">the lake</text><text x=\"135\" y=\"150\" text-anchor=\"middle\" font-size=\"40\">?</text><text x=\"135\" y=\"182\" text-anchor=\"middle\">fish in all</text><text x=\"135\" y=\"250\" text-anchor=\"middle\">50 were tagged</text><rect x=\"290\" y=\"20\" width=\"260\" height=\"250\" rx=\"10\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"420\" y=\"48\" text-anchor=\"middle\">second catch: 40 fish</text><ellipse cx=\"315\" cy=\"80\" rx=\"11\" ry=\"6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><ellipse cx=\"345\" cy=\"80\" rx=\"11\" ry=\"6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><ellipse cx=\"375\" cy=\"80\" rx=\"11\" ry=\"6\" class=\"st-accent-fill\"/><ellipse cx=\"405\" cy=\"80\" rx=\"11\" ry=\"6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><ellipse cx=\"435\" cy=\"80\" rx=\"11\" ry=\"6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><ellipse cx=\"465\" cy=\"80\" rx=\"11\" ry=\"6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><ellipse cx=\"495\" cy=\"80\" rx=\"11\" ry=\"6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><ellipse cx=\"525\" cy=\"80\" rx=\"11\" ry=\"6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><ellipse cx=\"315\" cy=\"118\" rx=\"11\" ry=\"6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><ellipse cx=\"345\" cy=\"118\" rx=\"11\" ry=\"6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><ellipse cx=\"375\" cy=\"118\" rx=\"11\" ry=\"6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><ellipse cx=\"405\" cy=\"118\" rx=\"11\" ry=\"6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><ellipse cx=\"435\" cy=\"118\" rx=\"11\" ry=\"6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><ellipse cx=\"465\" cy=\"118\" rx=\"11\" ry=\"6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><ellipse cx=\"495\" cy=\"118\" rx=\"11\" ry=\"6\" class=\"st-accent-fill\"/><ellipse cx=\"525\" cy=\"118\" rx=\"11\" ry=\"6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><ellipse cx=\"315\" cy=\"156\" rx=\"11\" ry=\"6\" class=\"st-accent-fill\"/><ellipse cx=\"345\" cy=\"156\" rx=\"11\" ry=\"6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><ellipse cx=\"375\" cy=\"156\" rx=\"11\" ry=\"6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><ellipse cx=\"405\" cy=\"156\" rx=\"11\" ry=\"6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><ellipse cx=\"435\" cy=\"156\" rx=\"11\" ry=\"6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><ellipse cx=\"465\" cy=\"156\" rx=\"11\" ry=\"6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><ellipse cx=\"495\" cy=\"156\" rx=\"11\" ry=\"6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><ellipse cx=\"525\" cy=\"156\" rx=\"11\" ry=\"6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><ellipse cx=\"315\" cy=\"194\" rx=\"11\" ry=\"6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><ellipse cx=\"345\" cy=\"194\" rx=\"11\" ry=\"6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><ellipse cx=\"375\" cy=\"194\" rx=\"11\" ry=\"6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><ellipse cx=\"405\" cy=\"194\" rx=\"11\" ry=\"6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><ellipse cx=\"435\" cy=\"194\" rx=\"11\" ry=\"6\" class=\"st-accent-fill\"/><ellipse cx=\"465\" cy=\"194\" rx=\"11\" ry=\"6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><ellipse cx=\"495\" cy=\"194\" rx=\"11\" ry=\"6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><ellipse cx=\"525\" cy=\"194\" rx=\"11\" ry=\"6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><ellipse cx=\"315\" cy=\"232\" rx=\"11\" ry=\"6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><ellipse cx=\"345\" cy=\"232\" rx=\"11\" ry=\"6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><ellipse cx=\"375\" cy=\"232\" rx=\"11\" ry=\"6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><ellipse cx=\"405\" cy=\"232\" rx=\"11\" ry=\"6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><ellipse cx=\"435\" cy=\"232\" rx=\"11\" ry=\"6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><ellipse cx=\"465\" cy=\"232\" rx=\"11\" ry=\"6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><ellipse cx=\"495\" cy=\"232\" rx=\"11\" ry=\"6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><ellipse cx=\"525\" cy=\"232\" rx=\"11\" ry=\"6\" class=\"st-accent-fill\"/><text x=\"420\" y=\"294\" text-anchor=\"middle\">5 have tags</text></g>"
    },
    push: {
      prompt: "Suppose you could see the truth: the lake really holds 250 fish, and 50 of them are tagged. How many tagged fish should the scientist expect among her 40?",
      answer: "8. One fifth of the fish are tagged (50 &divide; 250), and one fifth of 40 is 8. She might well catch 6 or 11: that is why the answer is an estimate.",
    },
    discuss: "A small change in the number of tagged fish caught (5 to 2) changed the estimate from 400 to 1,000. What does that tell you about small samples?",
    notes: "The method gives an estimate, never a certainty. Try it with a class: a bag of 100 beans, mark 20, mix and sample.",
    sources: [
      "C. G. J. Petersen, The yearly immigration of young plaice into the Limfjord from the German Sea, Report of the Danish Biological Station, 1896",
      "Frederick C. Lincoln, Calculating waterfowl abundance on the basis of banding returns, US Department of Agriculture Circular 118, 1930",
    ],
  },
  {
    slug: "arbuthnot-more-boys-than-girls",
    title: "82 years of baby boys",
    hook: "In every one of 82 years, more boys than girls were baptised in London. Could that be luck?",
    theme: "science",
    topics: ["probability", "number"],
    level: "ks3",
    story: [
      "John Arbuthnot was a Scottish doctor who treated Queen Anne and was also a mathematician. In 1710 he looked at the records of babies baptised in London every year from 1629 to 1710, 82 years in all. In every single year there were more boys than girls.",
      "He asked: if boys and girls were equally likely, like heads and tails with a fair coin, how likely would it be for boys to win 82 years in a row? Very unlikely, he said. So he concluded it was not chance.",
      "His method is often described as one of the first uses of a significance test: assume nothing special is going on, and ask how surprising the result would be.",
    ],
    task: {
      prompt: "Suppose each year was like tossing a fair coin. (a) What is the chance that boys win 3 years in a row? (b) 10 years in a row? Use 2<sup>10</sup> = 1,024. (c) Roughly, what is the chance for 82 years in a row? It is 1 in 2<sup>82</sup>, which is about 4.8 &times; 10<sup>24</sup>. (d) Why might this not be as strong an argument as Arbuthnot thought?",
      answer: "(a) (1/2)<sup>3</sup> = 1/8. (b) (1/2)<sup>10</sup> = 1/1,024, about 0.1%. (c) 1 in about 4.8 &times; 10<sup>24</sup>: about 1 in 5 million million million million. (d) Boys are slightly more likely than girls to be born, about 51 in 100. With that bias, boys winning most years is not surprising. The fair-coin assumption was the wrong comparison, so the surprise is not that large.",
    },
    figure: {
      "kind": "svg",
      "viewBox": "0 0 560 285",
      "title": "82 years in a row",
      "desc": "A grid of 82 small squares, one for each year from 1629 to 1710, all of them filled in to show that boys outnumbered girls every year.",
      "body": "<g font-size=\"24\"><rect x=\"72\" y=\"40\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"102\" y=\"40\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"132\" y=\"40\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"162\" y=\"40\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"192\" y=\"40\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"222\" y=\"40\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"252\" y=\"40\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"282\" y=\"40\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"312\" y=\"40\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"342\" y=\"40\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"372\" y=\"40\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"402\" y=\"40\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"432\" y=\"40\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"462\" y=\"40\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"72\" y=\"70\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"102\" y=\"70\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"132\" y=\"70\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"162\" y=\"70\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"192\" y=\"70\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"222\" y=\"70\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"252\" y=\"70\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"282\" y=\"70\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"312\" y=\"70\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"342\" y=\"70\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"372\" y=\"70\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"402\" y=\"70\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"432\" y=\"70\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"462\" y=\"70\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"72\" y=\"100\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"102\" y=\"100\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"132\" y=\"100\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"162\" y=\"100\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"192\" y=\"100\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"222\" y=\"100\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"252\" y=\"100\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"282\" y=\"100\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"312\" y=\"100\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"342\" y=\"100\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"372\" y=\"100\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"402\" y=\"100\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"432\" y=\"100\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"462\" y=\"100\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"72\" y=\"130\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"102\" y=\"130\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"132\" y=\"130\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"162\" y=\"130\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"192\" y=\"130\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"222\" y=\"130\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"252\" y=\"130\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"282\" y=\"130\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"312\" y=\"130\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"342\" y=\"130\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"372\" y=\"130\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"402\" y=\"130\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"432\" y=\"130\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"462\" y=\"130\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"72\" y=\"160\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"102\" y=\"160\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"132\" y=\"160\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"162\" y=\"160\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"192\" y=\"160\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"222\" y=\"160\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"252\" y=\"160\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"282\" y=\"160\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"312\" y=\"160\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"342\" y=\"160\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"372\" y=\"160\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"402\" y=\"160\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"432\" y=\"160\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"462\" y=\"160\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"72\" y=\"190\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"102\" y=\"190\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"132\" y=\"190\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"162\" y=\"190\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"192\" y=\"190\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"222\" y=\"190\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"252\" y=\"190\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"282\" y=\"190\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"312\" y=\"190\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"342\" y=\"190\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"372\" y=\"190\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><rect x=\"402\" y=\"190\" width=\"24\" height=\"24\" class=\"st-accent-fill\"/><text x=\"280\" y=\"26\" text-anchor=\"middle\" font-weight=\"bold\">1629 to 1710</text><text x=\"280\" y=\"268\" text-anchor=\"middle\">filled = more boys</text></g>",
      "caption": "One square for each year. Not one year went the other way."
    },
    portraits: [
      {
        "src": "john-arbuthnot.jpg",
        "width": 600,
        "height": 713,
        "alt": "A painted portrait of John Arbuthnot, a man in a soft brown cap and a loose brown robe over a white shirt.",
        "credit": "Godfrey Kneller, via Wikimedia Commons (File:Arbuthnot John Kneller.jpg), public domain",
        "licence": "public domain",
        "caption": "John Arbuthnot"
      }
    ],
    push: {
      "prompt": "Suppose that in each year the chance that boys win is 99%. What is the chance that they win 82 years in a row?",
      "answer": "About 44%: 0.99<sup>82</sup> &asymp; 0.44. Even with odds that lopsided, a run of 82 is less likely than not, yet far from surprising. The right comparison makes all the difference."
    },
    discuss: "Arbuthnot's sums were right but his assumption was wrong. How can we check the assumptions behind a calculation?",
    notes: "In larger populations a 51:49 split makes boys winning nearly every year very likely, so the result is mainly telling us the birth ratio is not 50:50.",
    sources: [
      "John Arbuthnot, An argument for Divine Providence, taken from the constant regularity observed in the births of both sexes, Philosophical Transactions of the Royal Society, 1710",
      "Anders Hald, A History of Probability and Statistics and Their Applications before 1750, 1990",
    ],
  },
  {
    slug: "thunder-flash-to-bang",
    title: "Counting the seconds between lightning and thunder",
    hook: "Count the seconds from a lightning flash to the thunder. Divide by 3. What have you found?",
    theme: "science",
    topics: ["ratio", "number"],
    level: "ks3",
    story: [
      "Lightning and thunder happen at the same moment, but you see the flash first. Light is so fast, about 300,000 km every second, that it seems instant. Sound is far slower: about 343 metres each second in air on a warm day, roughly 1 km in 3 seconds.",
      "That gives a rule of thumb: count the seconds between the flash and the bang, divide by 3, and you have the distance to the storm in kilometres. In miles, divide by 5.",
      "In 1822 a team of French scientists tested the speed of sound by firing cannons at two places south of Paris, about 18 km apart, at night. They timed the gap between seeing the flash and hearing the bang, and repeated it in both directions to cancel out the wind.",
    ],
    task: {
      prompt: "(a) You count 6 seconds between a flash and the thunder. How far away is the lightning, in km and in miles? (b) Using 343 m/s, check the kilometre answer. (c) How long does the light take to reach you from 2 km away?",
      answer: "(a) 6 &divide; 3 = 2 km, and 6 &divide; 5 = 1.2 miles. (b) 343 &times; 6 = 2,058 m, which is about 2.06 km, so the rule is accurate to within a few per cent. (c) 2 km &divide; 300,000 km/s &asymp; 0.0000067 s, about 7 millionths of a second, so we can safely ignore it.",
    },
    figure: {
      "kind": "svg",
      "viewBox": "0 0 560 250",
      "title": "A lightning flash and the thunder that follows",
      "desc": "Lightning strikes on the left. You stand on the right. A dashed line shows the flash of light reaching you almost at once. A solid line shows the thunder arriving 6 seconds later. The distance between the lightning and you is marked with a question mark.",
      "body": "<g font-size=\"23\"><line x1=\"20\" y1=\"200\" x2=\"540\" y2=\"200\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"70\" cy=\"50\" r=\"26\" class=\"st-soft\" stroke=\"currentColor\" stroke-width=\"1.5\"/><circle cx=\"100\" cy=\"42\" r=\"30\" class=\"st-soft\" stroke=\"currentColor\" stroke-width=\"1.5\"/><circle cx=\"132\" cy=\"52\" r=\"24\" class=\"st-soft\" stroke=\"currentColor\" stroke-width=\"1.5\"/><polygon points=\"100,72 82,128 100,128 86,198 124,112 104,112 118,72\" class=\"st-accent-fill\"/><circle cx=\"480\" cy=\"166\" r=\"8\" fill=\"currentColor\"/><line x1=\"480\" y1=\"174\" x2=\"480\" y2=\"200\" stroke=\"currentColor\" stroke-width=\"3\"/><text x=\"522\" y=\"192\" text-anchor=\"middle\">you</text><line x1=\"136\" y1=\"112\" x2=\"466\" y2=\"156\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-dasharray=\"5 4\"/><text x=\"300\" y=\"102\" text-anchor=\"middle\">flash: arrives almost at once</text><line x1=\"136\" y1=\"184\" x2=\"466\" y2=\"184\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"300\" y=\"176\" text-anchor=\"middle\">thunder: arrives 6 seconds later</text><line x1=\"100\" y1=\"216\" x2=\"480\" y2=\"216\" stroke=\"currentColor\" stroke-width=\"1.5\"/><line x1=\"100\" y1=\"208\" x2=\"100\" y2=\"224\" stroke=\"currentColor\" stroke-width=\"1.5\"/><line x1=\"480\" y1=\"208\" x2=\"480\" y2=\"224\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"290\" y=\"240\" text-anchor=\"middle\">? km</text></g>",
      "caption": "Not to scale."
    },
    push: {
      "prompt": "A first flash gives 15 seconds. Five minutes later a flash gives 9 seconds. If the storm comes straight towards you, how fast is it moving, and when will it arrive?",
      "answer": "It was 5 km away and is now 3 km: it moved 2 km in 5 minutes, which is 24 km/h. At that speed the remaining 3 km takes 7.5 minutes. In a real storm the path and speed are not so steady."
    },
    discuss: "Why might the rule for kilometres and the rule for miles both be good approximations even though they use different numbers?",
    notes: "Sound travels a little faster in warmer air, about 0.6 metres per second more for each degree Celsius. If the gap is under 30 seconds the storm is close enough to take care. Stay indoors.",
    sources: [
      "Met Office: Thunder and lightning",
      "Fran&ccedil;ois Arago, report on the Bureau des Longitudes speed of sound experiments of June 1822, in his collected works",
    ],
  },
  {
    slug: "helmholtz-nerve-speed-reaction-time",
    title: "How fast is a thought?",
    hook: "Are nerve signals instant, as people used to believe, or as slow as a car?",
    theme: "science",
    topics: ["statistics", "ratio"],
    level: "ks3",
    story: [
      "Until about 1850 many scientists believed that signals in nerves were too fast ever to be measured, perhaps as fast as light. In 1850 the German scientist Hermann von Helmholtz proved them wrong.",
      "He stimulated a frog's nerve at two points, one near the muscle and one farther away, and timed how long the muscle took to twitch. The extra distance took extra time. He found that the signal travelled at only about 30 metres per second, about the speed of a car on a motorway.",
      "In humans the fastest nerves carry signals at around 100 metres per second. Your reaction time, seeing something and then acting on it, is much longer: usually about 0.2 seconds.",
    ],
    task: {
      prompt: "Imagine eight students each catch a falling ruler, and their reaction times in seconds are 0.18, 0.21, 0.19, 0.25, 0.20, 0.22, 0.19 and 0.19. (a) Find the mean, median, mode and range. (b) A nerve signal travels 1.5 m from the brain to the foot at 100 m/s. How long is that, and what percentage of a 0.2 s reaction?",
      answer: "(a) Total 1.63, so the mean is 1.63 &divide; 8 &asymp; 0.20 s. In order: 0.18, 0.19, 0.19, 0.19, 0.20, 0.21, 0.22, 0.25. The median is (0.19 + 0.20) &divide; 2 = 0.195 s. The mode is 0.19 s. The range is 0.25 &minus; 0.18 = 0.07 s. (b) 1.5 &divide; 100 = 0.015 s, which is 0.015 &divide; 0.2 = 7.5%. Most of your reaction time is spent deciding in your brain, not travelling along nerves.",
    },
    figure: {
      "kind": "svg",
      "viewBox": "0 0 560 320",
      "title": "Catching a ruler and sending a signal",
      "desc": "A falling ruler is drawn at the top. Below it, a person with a line from brain to foot, 1.5 metres long, along which a nerve signal travels at 100 metres per second.",
      "body": "<g font-size=\"24\"><circle cx=\"110\" cy=\"45\" r=\"29.400000000000002\" fill=\"currentColor\"/><line x1=\"110\" y1=\"74.4\" x2=\"110\" y2=\"171\" stroke=\"currentColor\" stroke-width=\"3\"/><line x1=\"68\" y1=\"112.2\" x2=\"152\" y2=\"112.2\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"110\" y1=\"171\" x2=\"76.4\" y2=\"234\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"110\" y1=\"171\" x2=\"143.6\" y2=\"234\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"196\" y1=\"45\" x2=\"196\" y2=\"234\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"186\" y1=\"45\" x2=\"206\" y2=\"45\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"186\" y1=\"234\" x2=\"206\" y2=\"234\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"216\" y=\"145\">1.5 m</text><line x1=\"226\" y1=\"165\" x2=\"226\" y2=\"219\" stroke=\"currentColor\" stroke-width=\"2\"/><polygon points=\"226,225 230.8,215.1 221.2,215.1\" fill=\"currentColor\"/><text x=\"245\" y=\"205\">100 m/s</text><rect x=\"430\" y=\"40\" width=\"34\" height=\"200\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"430\" y1=\"60\" x2=\"444\" y2=\"60\" stroke=\"currentColor\" stroke-width=\"1.5\"/><line x1=\"430\" y1=\"80\" x2=\"444\" y2=\"80\" stroke=\"currentColor\" stroke-width=\"1.5\"/><line x1=\"430\" y1=\"100\" x2=\"444\" y2=\"100\" stroke=\"currentColor\" stroke-width=\"1.5\"/><line x1=\"430\" y1=\"120\" x2=\"444\" y2=\"120\" stroke=\"currentColor\" stroke-width=\"1.5\"/><line x1=\"430\" y1=\"140\" x2=\"444\" y2=\"140\" stroke=\"currentColor\" stroke-width=\"1.5\"/><line x1=\"430\" y1=\"160\" x2=\"444\" y2=\"160\" stroke=\"currentColor\" stroke-width=\"1.5\"/><line x1=\"430\" y1=\"180\" x2=\"444\" y2=\"180\" stroke=\"currentColor\" stroke-width=\"1.5\"/><line x1=\"430\" y1=\"200\" x2=\"444\" y2=\"200\" stroke=\"currentColor\" stroke-width=\"1.5\"/><line x1=\"430\" y1=\"220\" x2=\"444\" y2=\"220\" stroke=\"currentColor\" stroke-width=\"1.5\"/><line x1=\"495\" y1=\"90\" x2=\"495\" y2=\"184\" stroke=\"currentColor\" stroke-width=\"2\"/><polygon points=\"495,190 499.8,180.1 490.2,180.1\" fill=\"currentColor\"/><text x=\"447\" y=\"275\" text-anchor=\"middle\">ruler falls</text><text x=\"110\" y=\"275\" text-anchor=\"middle\">brain to foot</text></g>",
      "caption": "Not to scale."
    },
    portraits: [
      {
        "src": "helmholtz.jpg",
        "width": 338,
        "height": 440,
        "alt": "A black and white portrait photograph of Hermann von Helmholtz, an older man with short white hair and a white moustache, in a dark suit.",
        "credit": "Unknown photographer, via Wikimedia Commons (File:Hermann von Helmholtz.jpg), public domain",
        "licence": "public domain",
        "caption": "Hermann von Helmholtz"
      }
    ],
    push: {
      "prompt": "At the speed Helmholtz found for a frog’s nerve, 30 m/s, how long would the signal take to travel 1.5 m? What share of a 0.2 s reaction would that be?",
      "answer": "1.5 &divide; 30 = 0.05 s, which is a quarter (25%) of 0.2 s."
    },
    discuss: "Why would you want to repeat a reaction-time test several times, and take a mean, instead of trusting one go?",
    notes: "The data are made up, so the class can collect real values. A ruler held at the top and dropped, and caught between the thumb and finger, falls about 20 cm in 0.2 s. Reaction times lengthen when tired or distracted.",
    sources: [
      "Hermann von Helmholtz, Messungen &uuml;ber den zeitlichen Verlauf der Zuckung animalischer Muskeln und die Fortpflanzungsgeschwindigkeit der Reizung in den Nerven, 1850",
    ],
  },
  {
    slug: "wunderlich-why-98-point-6",
    title: "Where does 98.6 come from?",
    hook: "Normal body temperature is 98.6 degrees Fahrenheit. That sounds very precise. Where did it come from?",
    theme: "science",
    topics: ["algebra", "number", "statistics"],
    level: "ks3",
    story: [
      "In the 1860s a German doctor, Carl Wunderlich, in Leipzig, took the temperatures of about 25,000 patients, recording a huge number of readings. He worked out that the average was about 37 degrees Celsius, and the normal range was roughly 36.2 to 37.5 degrees.",
      "Converted to the Fahrenheit scale, used in the USA, 37 &deg;C becomes 98.6 &deg;F. That looks wonderfully exact, but it only comes from rounding a Celsius average to the nearest whole number and converting it.",
      "In 2020 researchers in California looked at records stretching back over 150 years and found that average body temperatures in the USA have fallen slowly. A 2017 study of about 35,000 patients found an average of 36.6 &deg;C.",
    ],
    task: {
      prompt: "To change Celsius to Fahrenheit, multiply by 9, divide by 5, then add 32. (a) Convert 37 &deg;C to check 98.6 &deg;F. (b) Convert Wunderlich's normal range, 36.2 &deg;C and 37.5 &deg;C, to Fahrenheit. (c) Convert today's average, 36.6 &deg;C. Why is 98.6 misleading?",
      answer: "(a) 37 &times; 9 &divide; 5 = 66.6, and 66.6 + 32 = 98.6 &deg;F. (b) 36.2 &times; 9 &divide; 5 = 65.16, plus 32 = 97.2 &deg;F. 37.5 &times; 9 &divide; 5 = 67.5, plus 32 = 99.5 &deg;F. The normal range is about 97.2 to 99.5 &deg;F. (c) 36.6 &times; 9 &divide; 5 = 65.88, plus 32 = 97.9 &deg;F. The figure 98.6 suggests more precision than the data has: a normal temperature is a range, and it varies between people and through the day.",
    },
    figure: {
      "kind": "svg",
      "viewBox": "0 0 560 220",
      "title": "The same temperatures on two scales",
      "desc": "A double scale. Above the line are Celsius temperatures 36.2, 36.6, 37.0 and 37.5. Below the line, 37.0 matches 98.6 degrees Fahrenheit and the other three are question marks.",
      "body": "<g font-size=\"24\"><line x1=\"30\" y1=\"110\" x2=\"535\" y2=\"110\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"60\" y1=\"98\" x2=\"60\" y2=\"122\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"60\" y=\"80\" text-anchor=\"middle\">36.2</text><text x=\"60\" y=\"160\" text-anchor=\"middle\" font-weight=\"bold\">?</text><line x1=\"200\" y1=\"98\" x2=\"200\" y2=\"122\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"200\" y=\"80\" text-anchor=\"middle\">36.6</text><text x=\"200\" y=\"160\" text-anchor=\"middle\" font-weight=\"bold\">?</text><line x1=\"340\" y1=\"98\" x2=\"340\" y2=\"122\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"340\" y=\"80\" text-anchor=\"middle\">37.0</text><text x=\"340\" y=\"160\" text-anchor=\"middle\" font-weight=\"bold\">98.6</text><line x1=\"515\" y1=\"98\" x2=\"515\" y2=\"122\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"515\" y=\"80\" text-anchor=\"middle\">37.5</text><text x=\"515\" y=\"160\" text-anchor=\"middle\" font-weight=\"bold\">?</text><text x=\"30\" y=\"35\" font-weight=\"bold\">°C</text><text x=\"30\" y=\"208\" font-weight=\"bold\">°F</text></g>"
    },
    portraits: [
      {
        "src": "wunderlich.jpg",
        "width": 290,
        "height": 403,
        "alt": "A black and white engraving of Carl Wunderlich, a balding man with a full dark beard, in a dark coat and bow tie.",
        "credit": "Unknown author, via Wikimedia Commons (File:Carl August Wunderlich.jpg), public domain",
        "licence": "public domain",
        "caption": "Carl Wunderlich"
      }
    ],
    push: {
      "prompt": "Is there a temperature that has the same number on both scales?",
      "answer": "Yes: &minus;40. &minus;40 &times; 9 &divide; 5 + 32 = &minus;72 + 32 = &minus;40. (Solving F = 9C &divide; 5 + 32 with F = C gives C = &minus;40.)"
    },
    discuss: "Why is it better to talk about a normal range than a single normal value?",
    notes: "Body temperature varies with the time of day, age and where you take it. This is a maths exercise, not medical advice: a person who feels unwell should see a doctor, whatever the thermometer says.",
    sources: [
      "Carl Wunderlich, Das Verhalten der Eigenw&auml;rme in Krankheiten, 1868",
      "P. A. Mackowiak and others, A critical appraisal of 98.6 degrees F, Journal of the American Medical Association, 1992",
      "Myroslava Protsiv and others, Decreasing human body temperature in the United States since the Industrial Revolution, eLife, 2020",
      "Ziad Obermeyer, Jasmeet Samra and Sendhil Mullainathan, Individual differences in normal body temperature, BMJ, 2017",
    ],
  },
  {
    slug: "newton-cooling-cup-of-tea",
    title: "Why does a cup of tea cool slower and slower?",
    hook: "A cup of tea loses a lot of heat in the first few minutes, but takes ages to reach room temperature. Why?",
    theme: "science",
    topics: ["sequences", "algebra"],
    level: "ks3",
    story: [
      "A hot drink cools quickly at first and then more and more slowly. In 1701 Isaac Newton wrote about this in a short article in the Royal Society's journal, which was published without his name.",
      "His idea: the hotter something is compared with its surroundings, the faster it loses heat. So the rate of cooling depends on the <em>gap</em> between the object's temperature and the room's. As the gap shrinks, the cooling slows down.",
      "This means the gap shrinks by the same fraction in equal times. If the gap halves in the first ten minutes, it halves again in the next ten. Newton wanted to use the idea to estimate very high temperatures, which the thermometers of his day could not measure.",
    ],
    task: {
      prompt: "Suppose a cup of tea at 90 &deg;C is in a 20 &deg;C room, and the gap between the tea and the room halves every 10 minutes. Make a table of the gap and the tea's temperature at 0, 10, 20, 30 and 40 minutes. Sketch the graph. Will the tea ever reach exactly 20 &deg;C?",
      answer: "Gap: 70, 35, 17.5, 8.75, 4.375 &deg;C. Temperature = 20 + gap: 90, 55, 37.5, 28.75, 24.4 &deg;C. The tea drops 35 &deg;C in the first ten minutes but only 4.4 &deg;C in the last ten. The graph is a curve that flattens out. The gap keeps halving but never reaches zero, so in this model the tea gets closer and closer to 20 &deg;C without quite arriving.",
    },
    figure: {
      "kind": "svg",
      "viewBox": "0 0 560 322",
      "title": "Axes for the cooling tea",
      "desc": "A blank graph. The horizontal axis is time from 0 to 40 minutes. The vertical axis is temperature from 0 to 100 degrees Celsius. One point is plotted: the tea at 90 degrees at 0 minutes. A dashed horizontal line marks the room at 20 degrees.",
      "body": "<g font-size=\"23\" transform=\"translate(0 10)\"><line x1=\"70\" y1=\"250\" x2=\"530\" y2=\"250\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"70\" y1=\"250\" x2=\"70\" y2=\"25\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"70\" y1=\"250\" x2=\"70\" y2=\"258\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"70\" y=\"276\" text-anchor=\"middle\">0</text><line x1=\"180\" y1=\"250\" x2=\"180\" y2=\"258\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"180\" y=\"276\" text-anchor=\"middle\">10</text><line x1=\"290\" y1=\"250\" x2=\"290\" y2=\"258\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"290\" y=\"276\" text-anchor=\"middle\">20</text><line x1=\"400\" y1=\"250\" x2=\"400\" y2=\"258\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"400\" y=\"276\" text-anchor=\"middle\">30</text><line x1=\"510\" y1=\"250\" x2=\"510\" y2=\"258\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"510\" y=\"276\" text-anchor=\"middle\">40</text><text x=\"300\" y=\"304\" text-anchor=\"middle\">minutes</text><line x1=\"62\" y1=\"250\" x2=\"70\" y2=\"250\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"56\" y=\"257\" text-anchor=\"end\">0</text><line x1=\"62\" y1=\"206\" x2=\"70\" y2=\"206\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"56\" y=\"213\" text-anchor=\"end\">20</text><line x1=\"62\" y1=\"162\" x2=\"70\" y2=\"162\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"56\" y=\"169\" text-anchor=\"end\">40</text><line x1=\"62\" y1=\"118\" x2=\"70\" y2=\"118\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"56\" y=\"125\" text-anchor=\"end\">60</text><line x1=\"62\" y1=\"74\" x2=\"70\" y2=\"74\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"56\" y=\"81\" text-anchor=\"end\">80</text><line x1=\"62\" y1=\"30\" x2=\"70\" y2=\"30\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"56\" y=\"37\" text-anchor=\"end\">100</text><text x=\"70\" y=\"21\" text-anchor=\"middle\">&deg;C</text><line x1=\"70\" y1=\"206\" x2=\"530\" y2=\"206\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-dasharray=\"5 4\"/><text x=\"524\" y=\"196\" text-anchor=\"end\">room: 20 &deg;C</text><circle cx=\"70\" cy=\"52\" r=\"6\" class=\"st-accent-fill\"/><text x=\"84\" y=\"52\">tea: 90 &deg;C</text></g>",
      "caption": "Copy the axes and plot your four other points."
    },
    portraits: [
      {
        "src": "isaac-newton-1689.jpg",
        "width": 900,
        "height": 1084,
        "alt": "An oil portrait of Isaac Newton with long, curling grey hair, wearing a dark brown gown over a white shirt, one hand resting in front of him.",
        "caption": "Isaac Newton in 1689",
        "credit": "Godfrey Kneller, 1689, via Wikimedia Commons (File:Portrait of Sir Isaac Newton, 1689 (brightened).jpg), public domain",
        "licence": "public domain"
      }
    ],
    push: {
      "prompt": "In this model, when is the tea first within 1 &deg;C of the room temperature? Give the nearest 10 minutes above.",
      "answer": "By 70 minutes. The gap is 70 &divide; 2<sup>n</sup> after n lots of 10 minutes. After 6 it is about 1.09 &deg;C, still too big; after 7 it is about 0.55 &deg;C. So it happens a little after 60 minutes."
    },
    discuss: "If you want your tea to stay hot as long as possible, is it better to add the cold milk straight away, or just before you drink it? Why?",
    notes: "The ten-minute halving time is made up for the exercise; real cups differ with the size of cup, lid and air movement. Adding milk early cools the tea a little at the start but means a smaller gap and slower cooling after that.",
    sources: [
      "Isaac Newton, Scala graduum caloris, Philosophical Transactions of the Royal Society, 1701",
    ],
  },
  {
    slug: "stopping-distances-highway-code",
    title: "Why 20 mph zones matter",
    hook: "At twice the speed, does a car need twice the distance to stop? It is much worse.",
    theme: "science",
    topics: ["algebra", "ratio", "sequences"],
    level: "ks3",
    story: [
      "To stop a car, the driver first has to notice a problem and press the brake. The car keeps moving during that time: the <em>thinking distance</em>. Then the brakes slow the car down over the <em>braking distance</em>.",
      "The Highway Code gives typical stopping distances on a dry road. At 20 mph: 6 m thinking and 6 m braking. At 30 mph: 9 m and 14 m. At 40 mph: 12 m and 24 m. At 50 mph: 15 m and 38 m. At 60 mph: 18 m and 55 m. At 70 mph: 21 m and 75 m.",
      "The reason for the pattern is energy. A moving car has movement energy, and the brakes must remove all of it. Double the speed and the car has four times the energy.",
    ],
    task: {
      prompt: "(a) What happens to the thinking distance each time the speed goes up by 10 mph? What rule gives it? (b) Compare the braking distances at 30 mph and 60 mph. (c) Check whether braking distance fits the rule 14 &times; (speed &divide; 30)<sup>2</sup> at 50 mph and 70 mph.",
      answer: "(a) It goes up by 3 m for each 10 mph, so it is 0.3 m for every mph (thinking distance = 0.3 &times; speed). (b) At 60 mph the braking distance is 55 m, against 14 m at 30 mph: 55 &divide; 14 &asymp; 3.9, nearly 4 times as long when the speed only doubles. (c) At 50 mph: 14 &times; (5/3)<sup>2</sup> = 14 &times; 25/9 &asymp; 38.9 m (table 38). At 70 mph: 14 &times; (7/3)<sup>2</sup> = 14 &times; 49/9 &asymp; 76.2 m (table 75). The braking distance is proportional to the speed squared.",
    },
    figure: {
      "kind": "svg",
      "viewBox": "0 0 600 300",
      "title": "Thinking and braking distances from the Highway Code",
      "desc": "A bar chart with one bar for each speed. Each bar has two parts, thinking distance then braking distance. 20 miles per hour: 6 metres and 6 metres. 30: 9 and 14. 40: 12 and 24. 50: 15 and 38. 60: 18 and 55. 70: 21 and 75.",
      "body": "<g font-size=\"23\" transform=\"translate(20 0)\"><text x=\"70\" y=\"58\" text-anchor=\"end\">20 mph</text><rect x=\"80\" y=\"40\" width=\"21.6\" height=\"22\" class=\"st-soft\" stroke=\"currentColor\" stroke-width=\"1.5\"/><rect x=\"101.6\" y=\"40\" width=\"21.6\" height=\"22\" class=\"st-accent-fill\"/><text x=\"131.2\" y=\"58\">6 m + 6 m</text><text x=\"70\" y=\"96\" text-anchor=\"end\">30 mph</text><rect x=\"80\" y=\"78\" width=\"32.4\" height=\"22\" class=\"st-soft\" stroke=\"currentColor\" stroke-width=\"1.5\"/><rect x=\"112.4\" y=\"78\" width=\"50.4\" height=\"22\" class=\"st-accent-fill\"/><text x=\"170.8\" y=\"96\">9 m + 14 m</text><text x=\"70\" y=\"134\" text-anchor=\"end\">40 mph</text><rect x=\"80\" y=\"116\" width=\"43.2\" height=\"22\" class=\"st-soft\" stroke=\"currentColor\" stroke-width=\"1.5\"/><rect x=\"123.2\" y=\"116\" width=\"86.4\" height=\"22\" class=\"st-accent-fill\"/><text x=\"217.6\" y=\"134\">12 m + 24 m</text><text x=\"70\" y=\"172\" text-anchor=\"end\">50 mph</text><rect x=\"80\" y=\"154\" width=\"54\" height=\"22\" class=\"st-soft\" stroke=\"currentColor\" stroke-width=\"1.5\"/><rect x=\"134\" y=\"154\" width=\"136.8\" height=\"22\" class=\"st-accent-fill\"/><text x=\"278.8\" y=\"172\">15 m + 38 m</text><text x=\"70\" y=\"210\" text-anchor=\"end\">60 mph</text><rect x=\"80\" y=\"192\" width=\"64.8\" height=\"22\" class=\"st-soft\" stroke=\"currentColor\" stroke-width=\"1.5\"/><rect x=\"144.8\" y=\"192\" width=\"198\" height=\"22\" class=\"st-accent-fill\"/><text x=\"350.8\" y=\"210\">18 m + 55 m</text><text x=\"70\" y=\"248\" text-anchor=\"end\">70 mph</text><rect x=\"80\" y=\"230\" width=\"75.6\" height=\"22\" class=\"st-soft\" stroke=\"currentColor\" stroke-width=\"1.5\"/><rect x=\"155.6\" y=\"230\" width=\"270\" height=\"22\" class=\"st-accent-fill\"/><text x=\"433.6\" y=\"248\">21 m + 75 m</text><rect x=\"80\" y=\"276\" width=\"16\" height=\"12\" class=\"st-soft\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"102\" y=\"289\">thinking</text><rect x=\"200\" y=\"276\" width=\"16\" height=\"12\" class=\"st-accent-fill\"/><text x=\"222\" y=\"289\">braking</text></g>",
      "caption": "Typical distances on a dry road."
    },
    push: {
      "prompt": "A child steps out 23 m ahead. At 30 mph a driver stops with nothing to spare. At 40 mph, how fast is the car still going when it reaches the child? (Assume the brakes slow the car steadily, so speed<sup>2</sup> is proportional to the braking distance still needed.)",
      "answer": "About 29 mph. At 40 mph the thinking distance uses 12 m, leaving 11 m of the 24 m needed for braking, so 13 m are still to go. Speed<sup>2</sup> is 40<sup>2</sup> &times; 13 &divide; 24, and the speed is 40 &times; &radic;(13/24) &asymp; 29 mph. Going only 10 mph faster turns a safe stop into a hard hit."
    },
    discuss: "A few miles per hour can feel like a small change. Why do road safety campaigns talk about it so much?",
    notes: "The Highway Code distances are typical values for an average car and driver on a dry road. They are longer in rain, ice, with worn tyres and when the driver is tired.",
    sources: [
      "The Highway Code, Rule 126: Stopping distances, Department for Transport and Driver and Vehicle Standards Agency",
    ],
  },
];
