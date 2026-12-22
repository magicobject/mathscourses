// "I want to know more" panel for Bearings and scale drawing (docs/extension-plan.md). Optional; nothing here is needed to pass the unit.
export const MORE = {
  deeper: `<p>A compass needle does not point to the North Pole. It points to magnetic north, which is in a different place and slowly moves over the years. The difference between magnetic north and true north depends on where you are. A map is drawn from true north, or very close to it, so a person who walks by compass has to allow for the difference.</p>
<p>Bearings on a flat page are a good model for short trips. Over a long distance the Earth is curved, and the shortest route between two faraway places usually has a bearing that changes gradually along the way. On such a route the bearing has to be changed along the way, while a drawing on a flat map keeps one bearing for the whole straight line.</p>`,
  gcse: [
    { id: 'bearings', why: 'you will meet bearings again with trigonometry and Pythagoras, and use them to find unknown distances and angles.' },
  ],
  subjects: [
    { subject: 'Aviation', note: 'A runway is numbered from its direction. A runway numbered 27 points roughly towards 270&deg; on a compass, and the other end of the same runway is numbered 09, because the back bearing differs by 180&deg;.' },
    { subject: 'Geography', note: 'Orienteering and map reading use bearings to find a path. A walker sights a landmark, reads its bearing from the compass, and then follows it.' },
    { subject: 'Computing', note: 'A navigation app can tell you the direction you are facing. It reports this as an angle clockwise from north, which is the same measure as a bearing.' },
  ],
  puzzle: {
    q: 'A walker sets off on a bearing of 000&deg; and walks 1 km. Then they turn clockwise through 72&deg; and walk another 1 km, and they keep doing this. (a) Write down the bearing of each leg. After how many legs is the walker back at the start, and what shape has been walked? (b) Now the walker turns clockwise through 144&deg; each time instead. What are the bearings of the legs, and what do you notice about the path?',
    hint: 'Add the turn to the bearing of the leg before. A bearing cannot reach 360&deg;, so when you reach or pass it, take 360&deg; away.',
    a: '(a) The bearings are 000&deg;, 072&deg;, 144&deg;, 216&deg; and 288&deg;. Adding another 72&deg; gives 360&deg;, which is 000&deg; again. After 5 legs the walker is back at the start, and the path is a regular pentagon. (b) The bearings are 000&deg;, 144&deg;, 288&deg;, then {nb:432 &minus; 360 = 72}, written 072&deg;, then 216&deg;. The next turn gives 360&deg;, which is 000&deg; again. The walker is again back at the start after 5 legs, because the five directions are spread evenly round the compass. This time the path crosses itself and draws a five-pointed star.',
  },
};
