// One-off generator for src/data/profiles.json (40 fictional adults).
// Run: node scripts/generate-profiles.mjs
import { writeFileSync, readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const interests = JSON.parse(
  readFileSync(resolve(root, "src/data/interests.json"), "utf8"),
);

// Verified working Unsplash photo IDs (portraits, warm/natural).
const P = [
  "photo-1531123897727-8f129e1688ce",
  "photo-1507003211169-0a1dd7228f2d",
  "photo-1531746020798-e6953c6e8e04",
  "photo-1494790108377-be9c29b29330",
  "photo-1500648767791-00dcc994a43e",
  "photo-1517841905240-472988babdf9",
  "photo-1524504388940-b1c1722653e1",
  "photo-1506794778202-cad84cf45f1d",
  "photo-1529626455594-4ff0802cfb7e",
  "photo-1544005313-94ddf0286df2",
  "photo-1438761681033-6461ffad8d80",
  "photo-1472099645785-5658abf4ff4e",
  "photo-1488426862026-3ee34a7d66df",
  "photo-1508214751196-bcfd4ca60f91",
  "photo-1492562080023-ab3db95bfbce",
  "photo-1534528741775-53994a69daeb",
  "photo-1502823403499-6ccfcf4fb453",
  "photo-1546961329-78bef0414d7c",
  "photo-1521119989659-a83eee488004",
  "photo-1489424731084-a5d8b219a5bb",
  "photo-1520813792240-56fc4a3765a7",
  "photo-1552058544-f2b08422138a",
  "photo-1487412720507-e01057596c78",
  "photo-1506277886164-e25aa3f4ef7f",
  "photo-1539571696357-5a69c17a67c6",
  "photo-1524250502761-1c6f385ec213",
  "photo-1519345182560-3f2917c472ef",
  "photo-1522075469751-3a6694fb2f61",
  "photo-1541823709867-1b206113eafd",
  "photo-1494354145959-25cb82edf23d",
  "photo-1544005316-5e0c962bff7a",
  "photo-1544723795-3fb6469f5b39",
  "photo-1567532939604-b6b5b0db2604",
  "photo-1573496359142-b8d87734a5a2",
  "photo-1560250097-0b93528c311a",
  "photo-1573497019940-1c28c88b4f3e",
  "photo-1541101767792-f9b2b1c4f127",
  "photo-1590086782957-93c06ef21604",
  "photo-1554151228-14d9def656e4",
  "photo-1552374196-c4e7ffc6e126",
  "photo-1520409364224-63400afe26e5",
  "photo-1531427186611-ecfd6d936c79",
  "photo-1527980965255-d3b416303d12",
  "photo-1569913486515-b74bf7751574",
  "photo-1580489944761-15a19d654956",
  "photo-1633332755192-727a05c4013d",
  "photo-1607746882042-944635dfe10e",
  "photo-1618077360395-f3068be8e001",
];
const u = (id, w = 900) =>
  `https://images.unsplash.com/${id}?w=${w}&q=80&auto=format&fit=crop`;

const people = [
  [
    "Abeba Tesfaye",
    27,
    "woman",
    "she/her",
    "Addis Ababa",
    "Ethiopia",
    3,
    "Architect",
    "MSc, AAiT",
    true,
    ["Amharic", "English"],
    "long-term",
    ["Coffee", "Architecture", "Hiking", "Photography", "Markets & flea finds"],
    {
      "My ideal Sunday is...":
        "Slow injera breakfast, a walk up Entoto, then a very serious nap.",
      "I'm weirdly good at...":
        "Guessing movie endings. I am right 60% of the time, which is annoyingly high.",
      "The hill I will die on is...":
        "Tea before coffee. Coffee before people.",
    },
  ],
  [
    "Kaleb Girma",
    31,
    "man",
    "he/him",
    "Addis Ababa",
    "Ethiopia",
    7,
    "Structural engineer",
    "BSc, ASTU",
    false,
    ["Amharic", "English"],
    "long-term",
    ["Running", "Cooking", "Chess", "Vinyl records", "Coffee"],
    {
      "My ideal Sunday is...":
        "Long run before the city wakes up, then cooking for whoever shows up.",
      "I'm weirdly good at...":
        "Remembering coffee orders from three years ago. Useless talent, loyal service.",
      "The hill I will die on is...":
        "Berele is the superior board game and I will not be taking questions.",
    },
  ],
  [
    "Zainab Otieno",
    24,
    "woman",
    "she/her",
    "Nairobi",
    "Kenya",
    5,
    "Journalist",
    "BA, UoN",
    true,
    ["Swahili", "English"],
    "open to see",
    ["Writing", "Street food", "Live music", "Dancing", "Travel"],
    {
      "My ideal Sunday is...":
        "Matatu to town, nyama choma with friends, home before the rain does.",
      "My most spontaneous move was...":
        "Took a bus to Kampala on a Friday because the week felt too long.",
      "The hill I will die on is...": "Story beats fact. Every time.",
    },
  ],
  [
    "Daniel Mwangi",
    29,
    "man",
    "he/him",
    "Nairobi",
    "Kenya",
    12,
    "Wildlife photographer",
    "Self-taught",
    true,
    ["Swahili", "English", "French"],
    "long-term",
    ["Photography", "Hiking", "Camping", "Dogs", "History podcasts"],
    {
      "My ideal Sunday is...":
        "In the Mara by 6am. Yes, I drive back dusty. Worth it.",
      "Best travel story I own...":
        "A cheetah once used my car as shade for 40 minutes. Best colleagues ever.",
      "I geek out on...": "Old maps. I own too many and regret none.",
    },
  ],
  [
    "Leyla Demir",
    26,
    "woman",
    "she/her",
    "Istanbul",
    "Turkey",
    4,
    "Pastry chef",
    "Culinary school",
    false,
    ["Turkish", "English"],
    "long-term",
    ["Baking", "Cats", "Jazz", "Markets & flea finds", "Wine tasting"],
    {
      "My ideal Sunday is...":
        "Feriköy flea market at 9, simit at 11, cats of Cihangir by noon.",
      "My most controversial take (food edition)...":
        "Kunefe should never, ever be served with ice cream. Fight me politely.",
      "The last thing I made with my hands...":
        "60 baklava rolls. My wrists filed a complaint.",
    },
  ],
  [
    "Marco Bellini",
    33,
    "man",
    "he/him",
    "Istanbul",
    "Turkey",
    9,
    "Marine biologist",
    "PhD candidate",
    false,
    ["Italian", "English", "Turkish"],
    "short-term",
    ["Swimming", "Wine tasting", "Vinyl records", "Cooking", "Board games"],
    {
      "I'm weirdly good at...":
        "Cooking pasta quantities for exactly one more person than invited. Convenient.",
      "Two truths and a lie...":
        "I once swam with a monk seal, I hate aioli, and I can hold my breath 4 minutes.",
      "My grandmother's best advice...":
        '"Mangia, e non fare domande." Eat, and ask no questions. Applies to most things.',
    },
  ],
  [
    "Sara Hailu",
    30,
    "woman",
    "she/her",
    "Dubai",
    "UAE",
    6,
    "Product designer",
    "BFA",
    true,
    ["Amharic", "English", "Arabic"],
    "long-term",
    ["Design", "Coffee", "Yoga", "Standup comedy", "Pottery"],
    {
      "My ideal Sunday is...":
        "Beach before it gets hot, then sketching strangers at a café (flatteringly).",
      "Green flags I look for...":
        "Kind to waiters, curious about random things, texts back like a normal human.",
      "I pretend to be cool about... but actually...":
        "Karaoke. I am not cool about it. I am a threat.",
    },
  ],
  [
    "Omar Al-Rashid",
    35,
    "man",
    "he/him",
    "Dubai",
    "UAE",
    14,
    "Startup founder",
    "MBA",
    false,
    ["Arabic", "English"],
    "open to see",
    ["Running", "Reading", "Tennis", "Coffee", "Languages"],
    {
      "The quote I live by (badly)...":
        '"Do the hard thing first." I do the easy thing first, then feel guilty. Growth.',
      "Perfect first date in my city...":
        "Old Dubai, coffee in Al Fahidi, getting lost on purpose in the alleys.",
      "A life goal of mine is...":
        "To have run one marathon on every continent. Three down, four flights to book.",
    },
  ],
  [
    "Hanna Wolde",
    25,
    "woman",
    "she/her",
    "Addis Ababa",
    "Ethiopia",
    8,
    "Medical resident",
    "MD",
    true,
    ["Amharic", "English"],
    "friendship",
    ["Reading", "Coffee", "Basketball", "Plants", "Volunteering"],
    {
      "My simple pleasures...":
        "First sip of buna when the ward is finally quiet. Sacred.",
      "My morning ritual is non-negotiable because...":
        "Coffee, podcast, ten minutes of nothing. Sanity maintenance.",
      "A random fact I love...":
        "Octopuses have three hearts and I think about this constantly.",
    },
  ],
  [
    "Yonas Alemu",
    28,
    "man",
    "he/him",
    "Addis Ababa",
    "Ethiopia",
    11,
    "Music teacher",
    "BA Music",
    false,
    ["Amharic", "English"],
    "long-term",
    ["Playing guitar", "Live music", "Dogs", "Hiking", "Standup comedy"],
    {
      "The song I know every word to...":
        "Every Ethiopian classic my dad played. All of them. In order.",
      "I'll fall for you if...":
        "You sing in the car without apologizing for it first.",
      "Perfect first date in my city...":
        "Jazz night at Fendika, then late-night fatira. Trust the process.",
    },
  ],
  [
    "Amara Nwosu",
    32,
    "woman",
    "she/her",
    "Lagos",
    "Nigeria",
    5,
    "Corporate lawyer",
    "LLB",
    false,
    ["English", "Igbo"],
    "long-term",
    ["Reading", "Wine tasting", "Yoga", "Board games", "Painting"],
    {
      "My happy place in this city...":
        "Lekki arts market on a slow Saturday, arguing about prices I will pay anyway.",
      "The hill I will die on is...":
        "Jollof is not a competition. Also we won. Peacefully.",
      "Unusual skill I'd teach you...":
        "Drafting contracts in my sleep. Useful at parties. No parties though.",
    },
  ],
  [
    "Chidi Okafor",
    30,
    "man",
    "he/him",
    "Lagos",
    "Nigeria",
    9,
    "Software engineer",
    "BSc",
    true,
    ["English", "Yoruba", "Igbo"],
    "open to see",
    ["Football (the real one)", "Chess", "Afrobeats", "Cooking", "Cycling"],
    {
      "My ideal Sunday is...":
        "Super Eagles match, small chops, absolutely no laptop. Non-negotiable.",
      "I'm weirdly good at...": "Chef-approved jollof. I said what I said.",
      "Green flags I look for...":
        "Someone who orders for the table and gets it right.",
    },
  ],
  [
    "Nour Haddad",
    27,
    "woman",
    "she/her",
    "Paris",
    "France",
    3,
    "ER nurse",
    "BSc Nursing",
    false,
    ["Arabic", "French", "English"],
    "long-term",
    ["Dogs", "Running", "Photography", "Street food", "Museums"],
    {
      "My most spontaneous move was...":
        "Adopted a dog from a patient's family. Best decision, worst logistics.",
      "Perfect first date in my city...":
        "Canal Saint-Martin, cheap wine, people-watching until it gets cold.",
      "The hobby I'd pick up tomorrow...":
        "Blacksmithing. No idea why. Strong feeling about it.",
    },
  ],
  [
    "Louis Moreau",
    34,
    "man",
    "he/him",
    "Paris",
    "France",
    7,
    "Cheese affineur",
    "Apprenticeship",
    false,
    ["French", "English"],
    "long-term",
    ["Cooking", "Cycling", "Vinyl records", "Wine tasting", "History podcasts"],
    {
      "My simple pleasures...":
        "A perfect baguette, still warm. I know exactly which boulangerie and I will gatekeep it.",
      "The hill I will die on is...":
        "Camembert before dinner is a full meal. Nutritionists disagree. They are wrong.",
      "Best travel story I own...":
        "Got adopted by an Italian family for a week because I fixed their espresso machine.",
    },
  ],
  [
    "Fatima Zahra",
    29,
    "woman",
    "she/her",
    "London",
    "UK",
    6,
    "Documentary producer",
    "MA",
    true,
    ["Arabic", "English", "French"],
    "long-term",
    ["Film photography", "Travel", "Museums", "Jazz", "Languages"],
    {
      "My ideal Sunday is...":
        "Brixton market, film roll finished, pub quiz loss with friends. Perfect record of losing.",
      "What I order at every restaurant...":
        "Whatever the chef is proud of. Chefs light up. Watch.",
      "Green flags I look for...":
        "Asks a follow-up question. Cannot overstate this one.",
    },
  ],
  [
    "James Whitfield",
    36,
    "man",
    "he/him",
    "London",
    "UK",
    10,
    "Secondary school teacher",
    "PGCE",
    false,
    ["English"],
    "long-term",
    [
      "Reading",
      "Board games",
      "Football (the real one)",
      "Cats",
      "Standup comedy",
    ],
    {
      "My most controversial take...":
        "Marking is just adult homework and we should all be angrier about it.",
      "A random fact I love...":
        "Wombats poop cubes. I teach teenagers, this gets me instant respect.",
      "We'll get along if...":
        "You have opinions about the perfect roast potato.",
    },
  ],
  [
    "Mira Kaya",
    26,
    "woman",
    "she/her",
    "London",
    "UK",
    4,
    "UX researcher",
    "MSc",
    true,
    ["Turkish", "English"],
    "friendship",
    ["Pottery", "Cycling", "Coffee", "Plants", "History podcasts"],
    {
      "I'm weirdly good at...":
        "Naming plants. My monstera is called Gerald. He is thriving.",
      "My simple pleasures...":
        "Wheel-throwing pottery with a podcast on. Humbling and meditative.",
      "Perfect first date in my city...":
        "Museum late event, then serious noodles. Talk-free art, talk-heavy noodles.",
    },
  ],
  [
    "Efe Balogun",
    31,
    "man",
    "he/him",
    "London",
    "UK",
    8,
    "Physiotherapist",
    "BSc",
    false,
    ["English", "Yoruba"],
    "open to see",
    ["Basketball", "Cooking", "Afrobeats", "Dancing", "Board games"],
    {
      "My ideal Sunday is...":
        "Pickup basketball, then cooking enough rice for a small wedding.",
      "The song I know every word to...":
        "Anything Fela. My neighbors know this. They have opinions.",
      "You should not go out with me if...":
        "You believe risotto is an acceptable rice dish. It is not rice morality, it IS rice morality.",
    },
  ],
  [
    "Ruth Abera",
    23,
    "woman",
    "she/her",
    "Addis Ababa",
    "Ethiopia",
    2,
    "Illustrator",
    "BA Fine Arts",
    false,
    ["Amharic", "English"],
    "long-term",
    ["Painting", "Cats", "Coffee", "Reading", "Vinyl records"],
    {
      "The last thing I made with my hands...":
        "A mural of Meskel flowers. It took three weeks and one fear of heights.",
      "My simple pleasures...": "Ink drying right. If you know, you know.",
      "I'll fall for you if...": "You compliment my color choices and mean it.",
    },
  ],
  [
    "Samuel Bekele",
    38,
    "man",
    "he/him",
    "Addis Ababa",
    "Ethiopia",
    15,
    "Coffee exporter",
    "BBA",
    true,
    ["Amharic", "English"],
    "long-term",
    ["Coffee", "Hiking", "Travel", "History podcasts", "Chess"],
    {
      "I geek out on...":
        "Coffee terroir. Ask me about Yirgacheffe micro-lots. I dare you. Block me after.",
      "Best travel story I own...":
        "Cupped with a fourth-generation farmer who judged my palate. Rude. Accurate.",
      "My grandmother's best advice...":
        '"Never arrive empty-handed." I show up with snacks always.',
    },
  ],
  [
    "Amina Diallo",
    28,
    "woman",
    "she/her",
    "Paris",
    "France",
    5,
    "Public health researcher",
    "MPH",
    true,
    ["French", "English", "Wolof"],
    "long-term",
    ["Volunteering", "Running", "Cooking", "Languages", "Museums"],
    {
      "My ideal Sunday is...":
        "Long run by the Seine, then cooking thieboudienne while my flatmates orbit.",
      "The meal that reminds me of home...":
        "My aunt's thieboudienne. I make it almost as well. Almost.",
      "Green flags I look for...":
        "Someone who reads the news and still believes in people.",
    },
  ],
  [
    "Tarik Öztürk",
    33,
    "man",
    "he/him",
    "Istanbul",
    "Turkey",
    3,
    "Ferry captain",
    "Maritime academy",
    false,
    ["Turkish", "English"],
    "long-term",
    ["Swimming", "Fishing", "Photography", "Street food", "Dogs"],
    {
      "My office has the best commute view...":
        "Bosphorus, both directions, seagulls judging my parking. Every day.",
      "Perfect first date in my city...":
        "Ferry to Kadıköy, midye dolma on the pier, no itinerary.",
      "The hill I will die on is...":
        "Çay in a tulip glass. Not a mug. Never a mug.",
    },
  ],
  [
    "Elif Yılmaz",
    24,
    "woman",
    "she/her",
    "Istanbul",
    "Turkey",
    6,
    "Graphic novelist",
    "BFA",
    true,
    ["Turkish", "English"],
    "open to see",
    ["Writing", "Cats", "Standup comedy", "Vinyl records", "Board games"],
    {
      "My morning ritual is non-negotiable because...":
        "Three pages of bad drawings before coffee. Clears the pipes creatively.",
      "I'm weirdly good at...":
        "Drawing people from memory. If we meet, you may be immortalized. Flattering-adjacent.",
      "The quote I live by (badly)...":
        '"Done is better than perfect." I finish things. Ugly things. Things.',
    },
  ],
  [
    "Grace Wanjiru",
    30,
    "woman",
    "she/her",
    "Nairobi",
    "Kenya",
    8,
    "Pediatric surgeon",
    "MD, FRCS",
    false,
    ["Swahili", "English"],
    "long-term",
    ["Reading", "Hiking", "Volunteering", "Wine tasting", "Plants"],
    {
      "My simple pleasures...":
        "Tea at 5am watching Ngong Hills turn pink before a shift.",
      "A life goal of mine is...":
        "A mobile surgery clinic for the counties. Halfway there, in spreadsheet form.",
      "What I order at every restaurant...":
        "Ugali, sukuma, and whatever meat is proud today.",
    },
  ],
  [
    "Ismael Toure",
    27,
    "man",
    "he/him",
    "Paris",
    "France",
    12,
    "Bartender & mixologist",
    "Hospitality diploma",
    false,
    ["French", "English"],
    "short-term",
    ["Dancing", "Live music", "Cooking", "Basketball", "Travel"],
    {
      "My ideal Sunday is...":
        "Hangover-free by luck, dancing by choice, asleep by nine by accident.",
      "I'll fall for you if...":
        "You tip well and complain about the right things.",
      "Unusual skill I'd teach you...":
        "Flair bartending. You will drop bottles. We accept this.",
    },
  ],
  [
    "Bethlehem Kebede",
    26,
    "woman",
    "she/her",
    "Dubai",
    "UAE",
    4,
    "Flight attendant",
    "Aviation academy",
    false,
    ["Amharic", "English", "Arabic"],
    "friendship",
    ["Travel", "Photography", "Languages", "Yoga", "Street food"],
    {
      "Best travel story I own...":
        "48-hour layover in Seoul, slept zero hours, would not change a thing.",
      "Green flags I look for...":
        "Packs patience. Keeps passport stamps, not grudges.",
      "My happy place in this city...":
        "Alserkal on a quiet Tuesday. Art and strong free espresso.",
    },
  ],
  [
    "Hassan Farouk",
    34,
    "man",
    "he/him",
    "Dubai",
    "UAE",
    11,
    "Civil engineer",
    "BEng",
    true,
    ["Arabic", "English"],
    "long-term",
    ["Cycling", "Chess", "Cooking", "History podcasts", "Swimming"],
    {
      "I geek out on...":
        "Desert civil engineering. Yes, sand is a nightmare. Let me explain for hours.",
      "The one thing I always pack...":
        "A chess set. Never used it on a trip. Forever hopeful.",
      "We'll get along if...":
        "You enjoy being corrected about bridges. Politely. I hope.",
    },
  ],
  [
    "Naomi Chebet",
    25,
    "woman",
    "she/her",
    "Nairobi",
    "Kenya",
    6,
    "Marathon runner",
    "Elite athlete",
    true,
    ["Swahili", "English"],
    "long-term",
    ["Running", "Cooking", "Reading", "Dogs", "Basketball"],
    {
      "My morning ritual is non-negotiable because...":
        "5am in Iten taught me: the road doesn't care about your mood. Show up anyway.",
      "My ideal Sunday is...":
        "20k easy pace, then eating everything my training plan usually forbids.",
      "Two truths and a lie...":
        "I've raced in 9 countries, I dislike ugali, and I sleep 10 hours nightly.",
    },
  ],
  [
    "Victor Adeyemi",
    29,
    "man",
    "he/him",
    "Lagos",
    "Nigeria",
    7,
    "Standup comedian",
    "Dropout (proud)",
    false,
    ["English", "Yoruba"],
    "open to see",
    ["Standup comedy", "Afrobeats", "Street food", "Board games", "Live music"],
    {
      "Perfect first date in my city...":
        "Suya spot with bad seating and great pepper. Conversation solves the rest.",
      "My happy place in this city...":
        "Aopen mic night, third slot, room that doesn't know me yet.",
      "I'm weirdly good at...":
        "Reading a room. Career requirement. Party liability.",
    },
  ],
  [
    "Selam Girmay",
    31,
    "woman",
    "she/her",
    "Addis Ababa",
    "Ethiopia",
    9,
    "University lecturer",
    "PhD",
    true,
    ["Amharic", "English"],
    "long-term",
    ["Reading", "History podcasts", "Coffee", "Museums", "Languages"],
    {
      "I geek out on...":
        "Axumite archaeology. My vacation photos are 60% stelae. My friends forgive nothing.",
      "The hill I will die on is...":
        "Addis has the best coffee ceremony anywhere. This is research-backed. My research.",
      "Green flags I look for...":
        "Listens to long answers without checking a phone.",
    },
  ],
  [
    "Noah Fischer",
    32,
    "man",
    "he/him",
    "New York",
    "USA",
    5,
    "Jazz drummer",
    "Berklee",
    false,
    ["English"],
    "open to see",
    ["Jazz", "Vinyl records", "Cooking", "Cycling", "Cats"],
    {
      "My ideal Sunday is...":
        "Practice till noon, gig at night, brunch in between as a lifestyle.",
      "I'm weirdly good at...":
        "Parallel parking a band van in Brooklyn. Also actual drumming.",
      "Perfect first date in my city...":
        "Village Vanguard on a Monday, tacos after, opinions exchanged.",
    },
  ],
  [
    "Priya Nair",
    28,
    "woman",
    "she/her",
    "New York",
    "USA",
    8,
    "Data scientist",
    "MS",
    true,
    ["English", "Malayalam"],
    "long-term",
    ["Board games", "Baking", "Reading", "Yoga", "Museums"],
    {
      "My most controversial take (food edition)...":
        "Batch-cooked dal tastes better on day three. Science agrees with me, probably.",
      "I geek out on...": "Crossword construction. My grids are mean but fair.",
      "Two truths and a lie...":
        "I've published a paper, I hate puzzles, and I make a mean sourdough.",
    },
  ],
  [
    "Karim Benali",
    30,
    "man",
    "he/him",
    "London",
    "UK",
    9,
    "Refugee rights lawyer",
    "LLM",
    false,
    ["Arabic", "English", "French"],
    "long-term",
    ["Reading", "Football (the real one)", "Cooking", "Volunteering", "Chess"],
    {
      "My grandmother's best advice...":
        '"Speak less than you know." I fail weekly. Beautiful advice though.',
      "The meal that reminds me of home...":
        "Couscous on Fridays, whole family, one enormous pot.",
      "Green flags I look for...":
        "Argues to understand, not to win. Rare. Valuable.",
    },
  ],
  [
    "Ifeoma Eze",
    26,
    "woman",
    "she/her",
    "Lagos",
    "Nigeria",
    4,
    "Fashion designer",
    "Fashion institute",
    true,
    ["Igbo", "English"],
    "long-term",
    ["Dancing", "Markets & flea finds", "Photography", "Cooking", "Travel"],
    {
      "The hill I will die on is...":
        "Ankara is acceptable at weddings, funerals, and Tuesdays. All Tuesdays.",
      "My most spontaneous move was...":
        "Made a dress overnight for an event I wasn't invited to. Got invited.",
      "What I order at every restaurant...":
        "Pepper soup. Judge the kitchen entirely by it.",
    },
  ],
  [
    "Tomas Rivera",
    35,
    "man",
    "he/him",
    "New York",
    "USA",
    13,
    "Firefighter",
    "FDNY",
    false,
    ["English", "Spanish"],
    "long-term",
    ["Rock climbing", "Cooking", "Dogs", "Volunteering", "Board games"],
    {
      "My simple pleasures...":
        "Post-shift breakfast at 7am like a victorian farmer. Eggs, all forms.",
      "Best travel story I own...":
        'Learned to make tamales from an abuela in Oaxaca who rated me "acceptable".',
      "We'll get along if...":
        "You can eat spicy food and lose at Catan gracefully.",
    },
  ],
  [
    "Makeda Haile",
    24,
    "woman",
    "she/her",
    "Addis Ababa",
    "Ethiopia",
    1,
    "Software developer",
    "BSc",
    false,
    ["Amharic", "English"],
    "long-term",
    ["Coffee", "Board games", "Plants", "Reading", "Cycling"],
    {
      "I'm weirdly good at...":
        "Rubik's cube blindfolded. Once. On camera. Never again but the video exists.",
      "My ideal Sunday is...":
        "Code side-project till noon, then flat white till socialization runs out.",
      "I'll fall for you if...":
        "You read the commit history and appreciate the honesty of it.",
    },
  ],
  [
    "Leila Farsi",
    33,
    "woman",
    "she/her",
    "Dubai",
    "UAE",
    7,
    "Oncology pharmacist",
    "PharmD",
    true,
    ["Arabic", "English", "French"],
    "long-term",
    ["Reading", "Yoga", "Wine tasting", "Painting", "Cats"],
    {
      "My happy place in this city...":
        "My balcony at dusk, paint set out, city noise politely elsewhere.",
      "Green flags I look for...":
        "Handles my work schedule without turning it into a martyrdom contest.",
      "Perfect first date in my city...":
        "Al Qudra lakes at sunset. Quiet, honest, no small talk possible near flamingos.",
    },
  ],
  [
    "Samir Choudhury",
    37,
    "man",
    "he/him",
    "New York",
    "USA",
    10,
    "Restaurant owner",
    "Culinary school",
    false,
    ["English", "Bengali"],
    "long-term",
    ["Cooking", "Street food", "Travel", "Jazz", "Dogs"],
    {
      "My ideal Sunday is...":
        "Market at 6, staff meal at 3, my own tiny dining room at 9. Just me and a book.",
      "The meal that reminds me of home...":
        "My mother's shorshe ilish. I make it on days needing rescue.",
      "I'll fall for you if...":
        "You ask the kitchen what they're proud of. Then order that.",
    },
  ],
  [
    "Tigist Ayele",
    29,
    "woman",
    "she/her",
    "Nairobi",
    "Kenya",
    10,
    "UN program officer",
    "MA",
    false,
    ["Amharic", "English", "French"],
    "long-term",
    ["Volunteering", "Languages", "Coffee", "Reading", "Dancing"],
    {
      "A life goal of mine is...":
        "Water access projects in the Horn. Slow work, right direction.",
      "The quote I live by (badly)...":
        '"Be fully here." I am, except during group chats. Nobody is.',
      "Perfect first date in my city...":
        "Karura Forest bike ride, then aggressively good mandazi.",
    },
  ],
  [
    "Adam Lawson",
    31,
    "man",
    "he/him",
    "New York",
    "USA",
    6,
    "Paramedic",
    "EMS",
    true,
    ["English"],
    "friendship",
    ["Hiking", "Photography", "Standup comedy", "Dogs", "Coffee"],
    {
      "My ideal Sunday is...":
        "Trail with the dog before the crowds, diner after, DVR westerns.",
      "You should not go out with me if...":
        "You need punctuality from a paramedic. I will be there, just dramatically.",
      "Two truths and a lie...":
        "I've delivered a baby in a taxi, I fear needles, and I make excellent chili.",
    },
  ],
  [
    "Woineset Mengistu",
    28,
    "woman",
    "she/her",
    "Addis Ababa",
    "Ethiopia",
    12,
    "Textile designer",
    "BA",
    false,
    ["Amharic", "English"],
    "open to see",
    ["Markets & flea finds", "Pottery", "Coffee", "Dogs", "Camping"],
    {
      "The last thing I made with my hands...":
        "Handwoven scarves with my aunt in Shiro Meda. Two sold instantly. One had a mistake I kept.",
      "My happy place in this city...":
        "Entoto eucalyptus at dawn, mist still deciding.",
      "My simple pleasures...":
        "Thread tension done right. Deeply boring. Deeply satisfying.",
    },
  ],
  [
    "Malik Johnson",
    26,
    "man",
    "he/him",
    "London",
    "UK",
    5,
    "Youth mentor & coach",
    "BSc",
    false,
    ["English"],
    "long-term",
    ["Basketball", "Sneakers", "Standup comedy", "Video games", "Volunteering"],
    {
      "Green flags I look for...":
        "Treats waiters, cab drivers, and losing streaks with equal grace.",
      "My ideal Sunday is...":
        "Court at 10, roast at 4, FIFA losses at 9. Structured joy.",
      "My most spontaneous move was...":
        "Bought sneakers in Istanbul I could not fit in my suitcase. Carried them on. No regrets.",
    },
  ],
];

const shuffle = (seedArr, rand) => [...seedArr].sort(() => rand() - 0.5);
let seed = 42;
const rand = () => {
  seed = (seed * 1103515245 + 12345) % 2147483648;
  return seed / 2147483648;
};

const out = people.map((p, i) => {
  const [
    name,
    age,
    gender,
    pronouns,
    city,
    country,
    distanceKm,
    job,
    education,
    verified,
    languages,
    lookingFor,
    interestsArr,
    promptMap,
  ] = p;
  const photoIds = shuffle(P, rand).slice(0, 3 + Math.floor(rand() * 3));
  const promptKeys = shuffle(Object.keys(promptMap), rand).slice(0, 3);
  return {
    id: `p${i + 1}`,
    name,
    age,
    gender,
    pronouns,
    city,
    country,
    distanceKm,
    job,
    education,
    verified,
    height: `${160 + Math.floor(rand() * 30)} cm`,
    photos: photoIds.map((id) => u(id)),
    prompts: promptKeys.map((q) => ({ q, a: promptMap[q] })),
    interests: interestsArr.slice(0, 4 + Math.floor(rand() * 3)),
    lookingFor,
    languages,
    likedMe: i % 3 === 0,
    lastActive: ["just now", "30m ago", "2h ago", "5h ago", "1d ago"][
      Math.floor(rand() * 5)
    ],
  };
});
shuffle(out, rand).forEach((p, i) => {
  p.likedMe = i < Math.floor(out.length * 0.35);
});
writeFileSync(
  resolve(root, "src/data/profiles.json"),
  JSON.stringify(out, null, 1),
);
console.log(
  "Wrote",
  out.length,
  "profiles,",
  interests.name || interests.length,
  "interests ref",
);
