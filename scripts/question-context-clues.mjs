// Words that suggest a question is about a context (ids from src/site/contexts.mjs). They only ever make a suggestion
// for a person to confirm or throw out (scripts/question-contexts.mjs propose): a word here never tags a question.
// "pure" has no clue words: a pure question is chosen by hand.

const words = (pattern, flags = 'i') => new RegExp(`\\b(?:${pattern})\\b`, flags);

/** The Mechanics books are physics from start to finish, so "physics" is not suggested question by question there. */
export const COURSES_THAT_ARE_PHYSICS = ['a-level-mechanics', 'further-mechanics'];

/**
 * Courses a person has been through question by question. What the clue words still pick out there was looked at and
 * turned down, so the gap report does not count it as a suggestion. Add a course when its tags are merged.
 */
export const COURSES_ALREADY_REVIEWED = [
  'ks2',
  'ks3',
  'gcse',
  'a-level',
  'a-level-statistics',
  'a-level-mechanics',
  'further-pure',
  'further-statistics',
  'further-mechanics',
  'beyond',
  'university',
];

/** @type {Readonly<Record<string, RegExp>>} */
export const CONTEXT_CLUES = {
  physics: words('speed of (?:light|sound)|forces?|accelerat\\w+|voltage|energy|density|pressure|newtons?|wavelength|frequency of|gravity|pendulum|spring|momentum|velocity'),
  chemistry: words('atoms?|molecules?|acids?|pH|concentration|chemicals?|chemist|reactions?|alloy|solution of|isotope|half-life'),
  biology: words('bacteri\\w+|species|DNA|genes?|seedlings?|plants?|heart|blood|population of|grows?|growth|yeast'),
  geography: words('population|rivers?|mountains?|cit(?:y|ies)|countr(?:y|ies)|rainfall|contours?|islands?|volcano\\w*|earthquakes?|coast\\w*|village|town'),
  history: words('Romans?|Egypt\\w*|ancient|century|medieval|Victorian|pyramids?|census|castles?|Babylon\\w*|Greeks?|in 1[0-9]{3}'),
  english: words('books?|novels?|poems?|library|authors?|chapters?|letters? of the alphabet|letters in the word|sentences?|spelling'),
  languages: words('French|Spanish|German|Italian|Latin|Mandarin|translat\\w+'),
  art: words('paint\\w*|artists?|drawings?|sketch\\w*|mosaics?|tiling|tessellat\\w+|sculptures?|gallery|posters?|picture frame|logo'),
  music: words('music\\w*|songs?|bands?|guitar\\w*|piano|drum\\w*|concerts?|choir|orchestra|playlist|beats?|rhythm|violin'),
  'drama-dance': words('danc\\w+|theatre|audience|actors?|stage|play has|school play|ballet'),
  sport: words('tennis|cricket|rugby|netball|basketball|hockey|golf|tournament|league|referee|pitch|athletes?|gym|teams?|medals?|archery|rowing|skat\\w+|ski\\w*|climb\\w+'),
  computing: words('computers?|program\\w*|algorithms?|binary|bytes?|megabytes?|gigabytes?|downloads?|files?|software|robots?|spreadsheet|app|website|pixels?'),
  'design-technology': words('wood\\w*|planks?|sheet of (?:card|metal|paper)|net of|packag\\w+|cardboard|workshop|drill\\w*|bolts?|screws?'),
  food: words('recipes?|cakes?|flour|sugar|pizzas?|bak\\w+|cook\\w*|ingredients?|biscuits?|soup|bread|pancakes?|smoothie|chef'),
  'religious-studies': words('church\\w*|mosques?|temples?|synagogues?|Easter|Ramadan|Diwali|cathedral|calendars?|bell ?ring\\w+|festival'),
  citizenship: words('votes?|voters?|voting|elections?|polls?|council|parliament|candidates?|referendum|petition'),
  money: words('prices?|costs?|pays?|paid|wages?|salary|sale|discount\\w*|interest|bank|savings?|loans?|tax|VAT|pence|pounds|budget|bill|tickets?|pocket money|deposit'),
  economics: words('inflation|exchange rate|economy|currency|euros?|dollars?|supply and demand'),
  business: words('profit\\w*|compan(?:y|ies)|factory|customers?|revenue|employees?|firm|manufactur\\w+|stall|orders?|shop\\w*|sells?|sold'),
  psychology: words('survey\\w*|questionnaires?|reaction times?|memory test|experiment\\w*|sample of \\d+ (?:people|students|adults)'),
  media: words('newspapers?|headlines?|advert\\w*|views|followers|videos?|social media|TV|television|magazine|channel'),
  engineering: words('bridges?|engineers?|gears?|machines?|engines?|pumps?|pipes?|cables?|cranes?|tunnels?|turbines?|levers?|ramp|lift'),
  electronics: words('circuits?|resistors?|batter(?:y|ies)|LEDs?|switch\\w*|capacitors?|chips?|bulbs?'),
  building: words('build\\w*|walls?|roofs?|bricks?|floors?|ladders?|towers?|houses?|fenc\\w+|paving|architects?|scaffold\\w*|skyscraper'),
  medicine: words('medicines?|doses?|drugs?|patients?|doctors?|nurses?|hospital|tablets?|vaccin\\w+|infect\\w+|disease|virus|heart rate|pulse|blood pressure|treatment|clinic|illness'),
  law: words('court|jury|speed limit|police|crime|lawyer|evidence'),
  philosophy: words('paradox\\w*|Zeno|liar'),
  archaeology: words('archaeolog\\w+|fossils?|carbon dating|excavat\\w+|ruins?'),
  codes: words('ciphers?|secret (?:code|message)|encrypt\\w*|decod\\w+|passwords?|PIN|padlock'),
  ai: new RegExp('\\b(?:AI|machine learning|neural|language model|chatbot)\\b'),
  football: words('football\\w*|goalkeepers?|penalt(?:y|ies)|goals?|striker'),
  cycling: words('cyclists?|cycl(?:es|ed|ing)|bicycles?|bikes?|velodrome'),
  'horse-riding': words('horses?|pon(?:y|ies)|riders?|gallop\\w*|canter\\w*|show ?jump\\w+'),
  athletics: words('sprint\\w*|runners?|runs|running|marathon|javelin|shot put|long jump|high jump|races?|jog\\w*|hurdl\\w+|relay'),
  swimming: words('swim\\w*|swimming pool|diver|diving'),
  games: words('board games?|card games?|pack of (?:playing )?cards|playing cards|dominoes|quiz|raffle|darts?|snooker|marbles'),
  chess: words('chess\\w*|knights?|bishops?|rooks?|pawns?'),
  gaming: words('video games?|computer games?|gamers?|console|high score|levels? up|game level|in a game'),
  animals: words('dogs?|cats?|birds?|fish|rabbits?|cows?|sheep|hens?|chickens?|bees?|ants?|spiders?|whales?|elephants?|cheetahs?|animals?|zoo|farm\\w*|pets?|insects?|frogs?|snails?|tortoises?|kittens?|pupp(?:y|ies)|ducks?'),
  nature: words('trees?|forests?|flowers?|sunflowers?|lakes?|ponds?|sea|beach|tides?|woodland|leaves|leaf'),
  space: words('planets?|stars?|moons?|rockets?|satellites?|orbits?|astronauts?|spacecraft|galax\\w+|light-?years?|comets?|Mars|Jupiter|Saturn|asteroids?|telescope'),
  weather: words('temperatures?|rain\\w*|weather|forecast\\w*|wind|snow\\w*|climate|sunshine|storms?'),
  travel: words('cars?|trains?|bus(?:es)?|planes?|aeroplanes?|aircraft|ships?|boats?|ferr(?:y|ies)|journeys?|driv\\w+|flights?|taxi|lorr(?:y|ies)|vans?|motorway|petrol|fuel|station|travel\\w*|mph|timetable|airport'),
  maps: words('bearings?|maps?|scale (?:of )?1 ?:|due (?:north|south|east|west)|compass|grid reference'),
  fashion: words('knit\\w*|fabric|cloth\\w*|dress\\w*|sew\\w*|stitch\\w*|ribbons?|wool|T-shirts?|trainers|shoe size'),
  'film-photo': words('photos?|photograph\\w*|films?|cinema|camera|animation|frames per second|screen'),
  home: words('garden\\w*|lawn|wallpaper|carpet\\w*|decorat\\w+|shed|patio|greenhouse|kitchen|bath|tap|plumber|curtains?'),
};
