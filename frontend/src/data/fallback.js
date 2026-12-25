// Bundled demo data, generated from the original prototype's src/data.js.
// Used only when the Python API is unreachable (e.g. static GitHub Pages hosting).
export const BLUEPRINTS = {
  "etea": {
    "id": "etea",
    "exam": "ETEA",
    "title": "Engineering Entrance Test",
    "route": "Pre-Engineering / ICS route",
    "accent": "etea",
    "fullPattern": [
      {
        "section": "Physics",
        "count": 40
      },
      {
        "section": "Mathematics",
        "count": 35
      },
      {
        "section": "English",
        "count": 15
      },
      {
        "section": "Chemistry",
        "count": 10
      }
    ],
    "fullQuestions": 100,
    "fullMinutes": 120,
    "negativeMarking": "None (2026 cycle \u2014 confirm in current notice)",
    "demoMinutes": 24,
    "personality": "cbt"
  },
  "nts": {
    "id": "nts",
    "exam": "NTS",
    "title": "NAT-I \u00b7 National Aptitude Test",
    "route": "NAT-IE \u00b7 Pre-Engineering group",
    "accent": "nts",
    "fullPattern": [
      {
        "section": "English",
        "count": 20
      },
      {
        "section": "Analytical Reasoning",
        "count": 20
      },
      {
        "section": "Quantitative Reasoning",
        "count": 20
      },
      {
        "section": "Subject",
        "count": 30
      }
    ],
    "fullQuestions": 90,
    "fullMinutes": 120,
    "negativeMarking": "None",
    "demoMinutes": 24,
    "personality": "omr"
  }
};

export const QUESTIONS = {
  "etea": [
    {
      "id": "e-p1",
      "section": "Physics",
      "topic": "Units & measurement",
      "stem": "The SI unit of linear momentum is:",
      "options": [
        "kg\u00b7m/s\u00b2",
        "kg\u00b7m/s",
        "N\u00b7m",
        "J/s"
      ],
      "answer": 1,
      "explain": "Momentum p = mv, so its unit is kg \u00d7 m/s.",
      "source": "Original practice \u00b7 ETEA/NTS pattern"
    },
    {
      "id": "e-p2",
      "section": "Physics",
      "topic": "Projectile motion",
      "stem": "For a projectile launched and landing at the same height, the range is maximum when the launch angle is:",
      "options": [
        "30\u00b0",
        "45\u00b0",
        "60\u00b0",
        "90\u00b0"
      ],
      "answer": 1,
      "explain": "Range R = v\u00b2sin2\u03b8/g is maximum when sin2\u03b8 = 1, i.e. \u03b8 = 45\u00b0.",
      "source": "Original practice \u00b7 ETEA/NTS pattern"
    },
    {
      "id": "e-p3",
      "section": "Physics",
      "topic": "Optics",
      "stem": "A convex lens has focal length 0.5 m. Its power is:",
      "options": [
        "0.5 D",
        "1 D",
        "2 D",
        "5 D"
      ],
      "answer": 2,
      "explain": "Power P = 1/f (metres) = 1/0.5 = 2 dioptres.",
      "source": "Original practice \u00b7 ETEA/NTS pattern"
    },
    {
      "id": "e-p4",
      "section": "Physics",
      "topic": "Current electricity",
      "stem": "A 12 V battery is connected across a 4 \u03a9 resistor. The current through the resistor is:",
      "options": [
        "0.33 A",
        "3 A",
        "8 A",
        "48 A"
      ],
      "answer": 1,
      "explain": "Ohm's law: I = V/R = 12/4 = 3 A.",
      "source": "Original practice \u00b7 ETEA/NTS pattern"
    },
    {
      "id": "e-p5",
      "section": "Physics",
      "topic": "Work & energy",
      "stem": "A force of 10 N moves a body 5 m at 60\u00b0 to the direction of motion. The work done is:",
      "options": [
        "50 J",
        "43 J",
        "25 J",
        "0 J"
      ],
      "answer": 2,
      "explain": "W = Fd\u00b7cos\u03b8 = 10 \u00d7 5 \u00d7 cos60\u00b0 = 50 \u00d7 0.5 = 25 J.",
      "source": "Original practice \u00b7 ETEA/NTS pattern"
    },
    {
      "id": "e-p6",
      "section": "Physics",
      "topic": "Oscillations",
      "stem": "For a simple pendulum with small oscillations, the time period does NOT depend on:",
      "options": [
        "Length of string",
        "Acceleration due to gravity",
        "Amplitude (small)",
        "All of these"
      ],
      "answer": 2,
      "explain": "T = 2\u03c0\u221a(l/g). For small angles it is independent of amplitude and mass.",
      "source": "Original practice \u00b7 ETEA/NTS pattern"
    },
    {
      "id": "e-p7",
      "section": "Physics",
      "topic": "Modern physics",
      "stem": "The energy of a photon of frequency f is given by:",
      "options": [
        "E = hf",
        "E = h/f",
        "E = mc\u00b2/f",
        "E = f/h"
      ],
      "answer": 0,
      "explain": "Planck's relation: E = hf, where h is Planck's constant.",
      "source": "Original practice \u00b7 ETEA/NTS pattern"
    },
    {
      "id": "e-p8",
      "section": "Physics",
      "topic": "Electrostatics",
      "stem": "When capacitors are connected in series, the equivalent capacitance:",
      "options": [
        "Increases",
        "Decreases",
        "Stays the same",
        "Becomes zero"
      ],
      "answer": 1,
      "explain": "In series, 1/C = 1/C\u2081 + 1/C\u2082 + \u2026, so C is smaller than the smallest capacitor.",
      "source": "Original practice \u00b7 ETEA/NTS pattern"
    },
    {
      "id": "e-m1",
      "section": "Mathematics",
      "topic": "Differentiation",
      "stem": "d/dx (x\u00b3) equals:",
      "options": [
        "x\u00b2",
        "3x\u00b2",
        "3x",
        "x\u2074/4"
      ],
      "answer": 1,
      "explain": "Power rule: d/dx x\u207f = n\u00b7x\u207f\u207b\u00b9, so d/dx x\u00b3 = 3x\u00b2.",
      "source": "Original practice \u00b7 ETEA/NTS pattern"
    },
    {
      "id": "e-m2",
      "section": "Mathematics",
      "topic": "Integration",
      "stem": "\u222b 2x dx equals:",
      "options": [
        "2x\u00b2 + C",
        "x\u00b2 + C",
        "x + C",
        "2 + C"
      ],
      "answer": 1,
      "explain": "\u222b2x dx = 2\u00b7x\u00b2/2 + C = x\u00b2 + C.",
      "source": "Original practice \u00b7 ETEA/NTS pattern"
    },
    {
      "id": "e-m3",
      "section": "Mathematics",
      "topic": "Trigonometry",
      "stem": "sin\u00b2\u03b8 + cos\u00b2\u03b8 equals:",
      "options": [
        "0",
        "2",
        "1",
        "tan\u03b8"
      ],
      "answer": 2,
      "explain": "This is the fundamental Pythagorean identity; it equals 1 for every \u03b8.",
      "source": "Original practice \u00b7 ETEA/NTS pattern"
    },
    {
      "id": "e-m4",
      "section": "Mathematics",
      "topic": "Logarithms",
      "stem": "If log\u2082x = 5, then x equals:",
      "options": [
        "10",
        "25",
        "32",
        "64"
      ],
      "answer": 2,
      "explain": "log\u2082x = 5 means x = 2\u2075 = 32.",
      "source": "Original practice \u00b7 ETEA/NTS pattern"
    },
    {
      "id": "e-m5",
      "section": "Mathematics",
      "topic": "Matrices",
      "stem": "The determinant of [[2, 1], [3, 4]] is:",
      "options": [
        "5",
        "11",
        "\u22125",
        "8"
      ],
      "answer": 0,
      "explain": "det = (2\u00d74) \u2212 (1\u00d73) = 8 \u2212 3 = 5.",
      "source": "Original practice \u00b7 ETEA/NTS pattern"
    },
    {
      "id": "e-m6",
      "section": "Mathematics",
      "topic": "Sequences",
      "stem": "The 10th term of the arithmetic sequence 3, 7, 11, 15, \u2026 is:",
      "options": [
        "35",
        "39",
        "43",
        "31"
      ],
      "answer": 1,
      "explain": "a\u2081\u2080 = a + 9d = 3 + 9\u00d74 = 39.",
      "source": "Original practice \u00b7 ETEA/NTS pattern"
    },
    {
      "id": "e-m7",
      "section": "Mathematics",
      "topic": "Probability",
      "stem": "A fair coin is tossed twice. The probability of getting heads both times is:",
      "options": [
        "1/2",
        "1/3",
        "1/4",
        "3/4"
      ],
      "answer": 2,
      "explain": "P(HH) = \u00bd \u00d7 \u00bd = \u00bc.",
      "source": "Original practice \u00b7 ETEA/NTS pattern"
    },
    {
      "id": "e-e1",
      "section": "English",
      "topic": "Vocabulary",
      "stem": "Choose the word closest in meaning to CANDID:",
      "options": [
        "Secretive",
        "Frank",
        "Rude",
        "Careless"
      ],
      "answer": 1,
      "explain": "Candid means truthful and straightforward \u2014 frank.",
      "source": "Original practice \u00b7 ETEA/NTS pattern"
    },
    {
      "id": "e-e2",
      "section": "English",
      "topic": "Grammar",
      "stem": "Choose the correct sentence:",
      "options": [
        "Neither of the boys are present.",
        "Neither of the boys is present.",
        "Neither of the boys were present.",
        "Neither of the boys have present."
      ],
      "answer": 1,
      "explain": "\u201cNeither\u201d is singular, so it takes \u201cis\u201d.",
      "source": "Original practice \u00b7 ETEA/NTS pattern"
    },
    {
      "id": "e-e3",
      "section": "English",
      "topic": "Active / passive",
      "stem": "Passive voice of \u201cShe wrote a letter\u201d is:",
      "options": [
        "A letter is written by her.",
        "A letter was written by her.",
        "A letter has written by her.",
        "A letter wrote by her."
      ],
      "answer": 1,
      "explain": "Past simple active becomes was/were + past participle in passive.",
      "source": "Original practice \u00b7 ETEA/NTS pattern"
    },
    {
      "id": "e-c1",
      "section": "Chemistry",
      "topic": "Acids & bases",
      "stem": "At 25 \u00b0C, the pH of a neutral solution is:",
      "options": [
        "0",
        "1",
        "7",
        "14"
      ],
      "answer": 2,
      "explain": "Neutral water at 25 \u00b0C has [H\u207a] = 10\u207b\u2077, so pH = 7.",
      "source": "Original practice \u00b7 ETEA/NTS pattern"
    },
    {
      "id": "e-c2",
      "section": "Chemistry",
      "topic": "Redox",
      "stem": "The oxidation number of oxygen in hydrogen peroxide (H\u2082O\u2082) is:",
      "options": [
        "\u22122",
        "\u22121",
        "0",
        "+1"
      ],
      "answer": 1,
      "explain": "In peroxides, oxygen has oxidation number \u22121.",
      "source": "Original practice \u00b7 ETEA/NTS pattern"
    }
  ],
  "nts": [
    {
      "id": "n-e1",
      "section": "English",
      "topic": "Vocabulary",
      "stem": "Choose the word closest in meaning to RAPID:",
      "options": [
        "Slow",
        "Swift",
        "Weak",
        "Late"
      ],
      "answer": 1,
      "explain": "Rapid means fast \u2014 swift.",
      "source": "Original practice \u00b7 ETEA/NTS pattern"
    },
    {
      "id": "n-e2",
      "section": "English",
      "topic": "Vocabulary",
      "stem": "Choose the word opposite in meaning to SCARCE:",
      "options": [
        "Rare",
        "Plentiful",
        "Costly",
        "Hidden"
      ],
      "answer": 1,
      "explain": "Scarce means in short supply; its opposite is plentiful.",
      "source": "Original practice \u00b7 ETEA/NTS pattern"
    },
    {
      "id": "n-e3",
      "section": "English",
      "topic": "Grammar",
      "stem": "He has lived in Peshawar ______ 2020.",
      "options": [
        "from",
        "since",
        "for",
        "by"
      ],
      "answer": 1,
      "explain": "Use \u201csince\u201d with a point in time (2020); \u201cfor\u201d needs a duration.",
      "source": "Original practice \u00b7 ETEA/NTS pattern"
    },
    {
      "id": "n-e4",
      "section": "English",
      "topic": "Vocabulary",
      "stem": "A METICULOUS person is one who is:",
      "options": [
        "Careless",
        "Very careful about detail",
        "Always late",
        "Very talkative"
      ],
      "answer": 1,
      "explain": "Meticulous means showing great attention to detail.",
      "source": "Original practice \u00b7 ETEA/NTS pattern"
    },
    {
      "id": "n-e5",
      "section": "English",
      "topic": "Sentence completion",
      "stem": "______ the heavy rain, the match continued.",
      "options": [
        "Because",
        "Despite",
        "Unless",
        "Therefore"
      ],
      "answer": 1,
      "explain": "\u201cDespite\u201d introduces a contrast: rain, yet the match continued.",
      "source": "Original practice \u00b7 ETEA/NTS pattern"
    },
    {
      "id": "n-a1",
      "section": "Analytical Reasoning",
      "topic": "Number series",
      "stem": "2, 6, 12, 20, 30, ______",
      "options": [
        "36",
        "40",
        "42",
        "44"
      ],
      "answer": 2,
      "explain": "Differences are 4, 6, 8, 10, so the next difference is 12: 30 + 12 = 42.",
      "source": "Original practice \u00b7 ETEA/NTS pattern"
    },
    {
      "id": "n-a2",
      "section": "Analytical Reasoning",
      "topic": "Odd one out",
      "stem": "Which one does not belong with the others?",
      "options": [
        "Apple",
        "Mango",
        "Potato",
        "Banana"
      ],
      "answer": 2,
      "explain": "Potato is a vegetable; the rest are fruits.",
      "source": "Original practice \u00b7 ETEA/NTS pattern"
    },
    {
      "id": "n-a3",
      "section": "Analytical Reasoning",
      "topic": "Coding",
      "stem": "If CAT is coded as DBU, then DOG is coded as:",
      "options": [
        "EPH",
        "FQI",
        "DPH",
        "EQH"
      ],
      "answer": 0,
      "explain": "Each letter moves one step forward: D\u2192E, O\u2192P, G\u2192H.",
      "source": "Original practice \u00b7 ETEA/NTS pattern"
    },
    {
      "id": "n-a4",
      "section": "Analytical Reasoning",
      "topic": "Logic",
      "stem": "All engineers are graduates. Ahmed is an engineer. Therefore:",
      "options": [
        "Ahmed may not be a graduate",
        "Ahmed is a graduate",
        "All graduates are engineers",
        "Ahmed is not a graduate"
      ],
      "answer": 1,
      "explain": "Ahmed belongs to the set of engineers, all of whom are graduates.",
      "source": "Original practice \u00b7 ETEA/NTS pattern"
    },
    {
      "id": "n-a5",
      "section": "Analytical Reasoning",
      "topic": "Letter series",
      "stem": "A, C, F, J, O, ______",
      "options": [
        "S",
        "T",
        "U",
        "R"
      ],
      "answer": 2,
      "explain": "Gaps grow by one: +2, +3, +4, +5, so next +6: O \u2192 U.",
      "source": "Original practice \u00b7 ETEA/NTS pattern"
    },
    {
      "id": "n-q1",
      "section": "Quantitative Reasoning",
      "topic": "Percentages",
      "stem": "15% of 200 is:",
      "options": [
        "15",
        "20",
        "30",
        "45"
      ],
      "answer": 2,
      "explain": "0.15 \u00d7 200 = 30.",
      "source": "Original practice \u00b7 ETEA/NTS pattern"
    },
    {
      "id": "n-q2",
      "section": "Quantitative Reasoning",
      "topic": "Ratio",
      "stem": "If a : b = 3 : 5 and a = 12, then b equals:",
      "options": [
        "15",
        "20",
        "18",
        "25"
      ],
      "answer": 1,
      "explain": "3 parts = 12, so 1 part = 4 and b = 5 \u00d7 4 = 20.",
      "source": "Original practice \u00b7 ETEA/NTS pattern"
    },
    {
      "id": "n-q3",
      "section": "Quantitative Reasoning",
      "topic": "Averages",
      "stem": "The average of 10, 20, 30 and 40 is:",
      "options": [
        "20",
        "25",
        "30",
        "100"
      ],
      "answer": 1,
      "explain": "Sum = 100, divided by 4 gives 25.",
      "source": "Original practice \u00b7 ETEA/NTS pattern"
    },
    {
      "id": "n-q4",
      "section": "Quantitative Reasoning",
      "topic": "Speed & distance",
      "stem": "A car covers 150 km in 3 hours. Its average speed is:",
      "options": [
        "40 km/h",
        "45 km/h",
        "50 km/h",
        "60 km/h"
      ],
      "answer": 2,
      "explain": "Speed = distance \u00f7 time = 150 \u00f7 3 = 50 km/h.",
      "source": "Original practice \u00b7 ETEA/NTS pattern"
    },
    {
      "id": "n-q5",
      "section": "Quantitative Reasoning",
      "topic": "Algebra",
      "stem": "If 3x + 5 = 20, then x equals:",
      "options": [
        "3",
        "5",
        "7",
        "15"
      ],
      "answer": 1,
      "explain": "3x = 15, so x = 5.",
      "source": "Original practice \u00b7 ETEA/NTS pattern"
    },
    {
      "id": "n-s1",
      "section": "Subject",
      "topic": "Physics",
      "stem": "The SI unit of force is:",
      "options": [
        "Joule",
        "Watt",
        "Newton",
        "Pascal"
      ],
      "answer": 2,
      "explain": "Force is measured in newtons (kg\u00b7m/s\u00b2).",
      "source": "Original practice \u00b7 ETEA/NTS pattern"
    },
    {
      "id": "n-s2",
      "section": "Subject",
      "topic": "Chemistry",
      "stem": "The atomic number of carbon is:",
      "options": [
        "4",
        "6",
        "8",
        "12"
      ],
      "answer": 1,
      "explain": "Carbon has 6 protons, so its atomic number is 6.",
      "source": "Original practice \u00b7 ETEA/NTS pattern"
    },
    {
      "id": "n-s3",
      "section": "Subject",
      "topic": "Mathematics",
      "stem": "The slope of the line y = 3x + 7 is:",
      "options": [
        "7",
        "3",
        "\u22123",
        "1/3"
      ],
      "answer": 1,
      "explain": "In y = mx + c, the slope m is 3.",
      "source": "Original practice \u00b7 ETEA/NTS pattern"
    },
    {
      "id": "n-s4",
      "section": "Subject",
      "topic": "Physics",
      "stem": "Which quantity is a vector?",
      "options": [
        "Speed",
        "Mass",
        "Velocity",
        "Temperature"
      ],
      "answer": 2,
      "explain": "Velocity has both magnitude and direction.",
      "source": "Original practice \u00b7 ETEA/NTS pattern"
    },
    {
      "id": "n-s5",
      "section": "Subject",
      "topic": "Chemistry",
      "stem": "The chemical symbol for sodium is:",
      "options": [
        "So",
        "Sd",
        "Na",
        "N"
      ],
      "answer": 2,
      "explain": "Na comes from the Latin name natrium.",
      "source": "Original practice \u00b7 ETEA/NTS pattern"
    }
  ]
};

export const PAST_PAPERS = [
  {
    "id": "pp1",
    "exam": "etea",
    "title": "ETEA Engineering \u2014 Pattern Paper A",
    "year": "2026 pattern",
    "label": "Original practice",
    "questions": 20,
    "minutes": 24
  },
  {
    "id": "pp2",
    "exam": "etea",
    "title": "ETEA Engineering \u2014 Physics-heavy Drill",
    "year": "2026 pattern",
    "label": "Original practice",
    "questions": 20,
    "minutes": 24
  },
  {
    "id": "pp3",
    "exam": "nts",
    "title": "NAT-IE \u2014 Full Pattern Paper A",
    "year": "NAT-I pattern",
    "label": "Original practice",
    "questions": 20,
    "minutes": 24
  },
  {
    "id": "pp4",
    "exam": "nts",
    "title": "NAT-I \u2014 Analytical + Quantitative Focus",
    "year": "NAT-I pattern",
    "label": "Original practice",
    "questions": 20,
    "minutes": 24
  }
];

export const TOPICS = [
  {
    "exam": "etea",
    "name": "Physics",
    "mastery": 0.62
  },
  {
    "exam": "etea",
    "name": "Mathematics",
    "mastery": 0.48
  },
  {
    "exam": "etea",
    "name": "English",
    "mastery": 0.74
  },
  {
    "exam": "etea",
    "name": "Chemistry",
    "mastery": 0.35
  },
  {
    "exam": "nts",
    "name": "Analytical Reasoning",
    "mastery": 0.55
  },
  {
    "exam": "nts",
    "name": "Quantitative Reasoning",
    "mastery": 0.41
  }
];
