// Sample question bank — original practice questions written in ETEA / NTS pattern.
// These are NOT official or recalled past-paper questions. Replace/extend via the
// content pipeline described in docs/architecture.md. Every question must carry
// a source label and an explanation before it can be published to practice mode.

export const BLUEPRINTS = {
  etea: {
    id: "etea",
    exam: "ETEA",
    title: "Engineering Entrance Test",
    route: "Pre-Engineering / ICS route",
    accent: "etea",
    fullPattern: [
      { section: "Physics", count: 40 },
      { section: "Mathematics", count: 35 },
      { section: "English", count: 15 },
      { section: "Chemistry", count: 10 },
    ],
    fullQuestions: 100,
    fullMinutes: 120,
    negativeMarking: "None (2026 cycle — confirm in current notice)",
    demoMinutes: 24,
    personality: "cbt",
  },
  nts: {
    id: "nts",
    exam: "NTS",
    title: "NAT-I · National Aptitude Test",
    route: "NAT-IE · Pre-Engineering group",
    accent: "nts",
    fullPattern: [
      { section: "English", count: 20 },
      { section: "Analytical Reasoning", count: 20 },
      { section: "Quantitative Reasoning", count: 20 },
      { section: "Subject", count: 30 },
    ],
    fullQuestions: 90,
    fullMinutes: 120,
    negativeMarking: "None",
    demoMinutes: 24,
    personality: "omr",
  },
};

const q = (id, section, topic, stem, options, answer, explain) => ({
  id, section, topic, stem, options, answer, explain,
  source: "Original practice · ETEA/NTS pattern",
});

export const QUESTIONS = {
  etea: [
    // Physics (8 of 20 demo = 40%)
    q("e-p1", "Physics", "Units & measurement", "The SI unit of linear momentum is:", ["kg·m/s²", "kg·m/s", "N·m", "J/s"], 1, "Momentum p = mv, so its unit is kg × m/s."),
    q("e-p2", "Physics", "Projectile motion", "For a projectile launched and landing at the same height, the range is maximum when the launch angle is:", ["30°", "45°", "60°", "90°"], 1, "Range R = v²sin2θ/g is maximum when sin2θ = 1, i.e. θ = 45°."),
    q("e-p3", "Physics", "Optics", "A convex lens has focal length 0.5 m. Its power is:", ["0.5 D", "1 D", "2 D", "5 D"], 2, "Power P = 1/f (metres) = 1/0.5 = 2 dioptres."),
    q("e-p4", "Physics", "Current electricity", "A 12 V battery is connected across a 4 Ω resistor. The current through the resistor is:", ["0.33 A", "3 A", "8 A", "48 A"], 1, "Ohm's law: I = V/R = 12/4 = 3 A."),
    q("e-p5", "Physics", "Work & energy", "A force of 10 N moves a body 5 m at 60° to the direction of motion. The work done is:", ["50 J", "43 J", "25 J", "0 J"], 2, "W = Fd·cosθ = 10 × 5 × cos60° = 50 × 0.5 = 25 J."),
    q("e-p6", "Physics", "Oscillations", "For a simple pendulum with small oscillations, the time period does NOT depend on:", ["Length of string", "Acceleration due to gravity", "Amplitude (small)", "All of these"], 2, "T = 2π√(l/g). For small angles it is independent of amplitude and mass."),
    q("e-p7", "Physics", "Modern physics", "The energy of a photon of frequency f is given by:", ["E = hf", "E = h/f", "E = mc²/f", "E = f/h"], 0, "Planck's relation: E = hf, where h is Planck's constant."),
    q("e-p8", "Physics", "Electrostatics", "When capacitors are connected in series, the equivalent capacitance:", ["Increases", "Decreases", "Stays the same", "Becomes zero"], 1, "In series, 1/C = 1/C₁ + 1/C₂ + …, so C is smaller than the smallest capacitor."),
    // Mathematics (7 of 20 demo = 35%)
    q("e-m1", "Mathematics", "Differentiation", "d/dx (x³) equals:", ["x²", "3x²", "3x", "x⁴/4"], 1, "Power rule: d/dx xⁿ = n·xⁿ⁻¹, so d/dx x³ = 3x²."),
    q("e-m2", "Mathematics", "Integration", "∫ 2x dx equals:", ["2x² + C", "x² + C", "x + C", "2 + C"], 1, "∫2x dx = 2·x²/2 + C = x² + C."),
    q("e-m3", "Mathematics", "Trigonometry", "sin²θ + cos²θ equals:", ["0", "2", "1", "tanθ"], 2, "This is the fundamental Pythagorean identity; it equals 1 for every θ."),
    q("e-m4", "Mathematics", "Logarithms", "If log₂x = 5, then x equals:", ["10", "25", "32", "64"], 2, "log₂x = 5 means x = 2⁵ = 32."),
    q("e-m5", "Mathematics", "Matrices", "The determinant of [[2, 1], [3, 4]] is:", ["5", "11", "−5", "8"], 0, "det = (2×4) − (1×3) = 8 − 3 = 5."),
    q("e-m6", "Mathematics", "Sequences", "The 10th term of the arithmetic sequence 3, 7, 11, 15, … is:", ["35", "39", "43", "31"], 1, "a₁₀ = a + 9d = 3 + 9×4 = 39."),
    q("e-m7", "Mathematics", "Probability", "A fair coin is tossed twice. The probability of getting heads both times is:", ["1/2", "1/3", "1/4", "3/4"], 2, "P(HH) = ½ × ½ = ¼."),
    // English (3 of 20 demo = 15%)
    q("e-e1", "English", "Vocabulary", "Choose the word closest in meaning to CANDID:", ["Secretive", "Frank", "Rude", "Careless"], 1, "Candid means truthful and straightforward — frank."),
    q("e-e2", "English", "Grammar", "Choose the correct sentence:", ["Neither of the boys are present.", "Neither of the boys is present.", "Neither of the boys were present.", "Neither of the boys have present."], 1, "“Neither” is singular, so it takes “is”."),
    q("e-e3", "English", "Active / passive", "Passive voice of “She wrote a letter” is:", ["A letter is written by her.", "A letter was written by her.", "A letter has written by her.", "A letter wrote by her."], 1, "Past simple active becomes was/were + past participle in passive."),
    // Chemistry (2 of 20 demo = 10%)
    q("e-c1", "Chemistry", "Acids & bases", "At 25 °C, the pH of a neutral solution is:", ["0", "1", "7", "14"], 2, "Neutral water at 25 °C has [H⁺] = 10⁻⁷, so pH = 7."),
    q("e-c2", "Chemistry", "Redox", "The oxidation number of oxygen in hydrogen peroxide (H₂O₂) is:", ["−2", "−1", "0", "+1"], 1, "In peroxides, oxygen has oxidation number −1."),
  ],
  nts: [
    // English (5)
    q("n-e1", "English", "Vocabulary", "Choose the word closest in meaning to RAPID:", ["Slow", "Swift", "Weak", "Late"], 1, "Rapid means fast — swift."),
    q("n-e2", "English", "Vocabulary", "Choose the word opposite in meaning to SCARCE:", ["Rare", "Plentiful", "Costly", "Hidden"], 1, "Scarce means in short supply; its opposite is plentiful."),
    q("n-e3", "English", "Grammar", "He has lived in Peshawar ______ 2020.", ["from", "since", "for", "by"], 1, "Use “since” with a point in time (2020); “for” needs a duration."),
    q("n-e4", "English", "Vocabulary", "A METICULOUS person is one who is:", ["Careless", "Very careful about detail", "Always late", "Very talkative"], 1, "Meticulous means showing great attention to detail."),
    q("n-e5", "English", "Sentence completion", "______ the heavy rain, the match continued.", ["Because", "Despite", "Unless", "Therefore"], 1, "“Despite” introduces a contrast: rain, yet the match continued."),
    // Analytical Reasoning (5)
    q("n-a1", "Analytical Reasoning", "Number series", "2, 6, 12, 20, 30, ______", ["36", "40", "42", "44"], 2, "Differences are 4, 6, 8, 10, so the next difference is 12: 30 + 12 = 42."),
    q("n-a2", "Analytical Reasoning", "Odd one out", "Which one does not belong with the others?", ["Apple", "Mango", "Potato", "Banana"], 2, "Potato is a vegetable; the rest are fruits."),
    q("n-a3", "Analytical Reasoning", "Coding", "If CAT is coded as DBU, then DOG is coded as:", ["EPH", "FQI", "DPH", "EQH"], 0, "Each letter moves one step forward: D→E, O→P, G→H."),
    q("n-a4", "Analytical Reasoning", "Logic", "All engineers are graduates. Ahmed is an engineer. Therefore:", ["Ahmed may not be a graduate", "Ahmed is a graduate", "All graduates are engineers", "Ahmed is not a graduate"], 1, "Ahmed belongs to the set of engineers, all of whom are graduates."),
    q("n-a5", "Analytical Reasoning", "Letter series", "A, C, F, J, O, ______", ["S", "T", "U", "R"], 2, "Gaps grow by one: +2, +3, +4, +5, so next +6: O → U."),
    // Quantitative Reasoning (5)
    q("n-q1", "Quantitative Reasoning", "Percentages", "15% of 200 is:", ["15", "20", "30", "45"], 2, "0.15 × 200 = 30."),
    q("n-q2", "Quantitative Reasoning", "Ratio", "If a : b = 3 : 5 and a = 12, then b equals:", ["15", "20", "18", "25"], 1, "3 parts = 12, so 1 part = 4 and b = 5 × 4 = 20."),
    q("n-q3", "Quantitative Reasoning", "Averages", "The average of 10, 20, 30 and 40 is:", ["20", "25", "30", "100"], 1, "Sum = 100, divided by 4 gives 25."),
    q("n-q4", "Quantitative Reasoning", "Speed & distance", "A car covers 150 km in 3 hours. Its average speed is:", ["40 km/h", "45 km/h", "50 km/h", "60 km/h"], 2, "Speed = distance ÷ time = 150 ÷ 3 = 50 km/h."),
    q("n-q5", "Quantitative Reasoning", "Algebra", "If 3x + 5 = 20, then x equals:", ["3", "5", "7", "15"], 1, "3x = 15, so x = 5."),
    // Subject — NAT-IE mix (5)
    q("n-s1", "Subject", "Physics", "The SI unit of force is:", ["Joule", "Watt", "Newton", "Pascal"], 2, "Force is measured in newtons (kg·m/s²)."),
    q("n-s2", "Subject", "Chemistry", "The atomic number of carbon is:", ["4", "6", "8", "12"], 1, "Carbon has 6 protons, so its atomic number is 6."),
    q("n-s3", "Subject", "Mathematics", "The slope of the line y = 3x + 7 is:", ["7", "3", "−3", "1/3"], 1, "In y = mx + c, the slope m is 3."),
    q("n-s4", "Subject", "Physics", "Which quantity is a vector?", ["Speed", "Mass", "Velocity", "Temperature"], 2, "Velocity has both magnitude and direction."),
    q("n-s5", "Subject", "Chemistry", "The chemical symbol for sodium is:", ["So", "Sd", "Na", "N"], 2, "Na comes from the Latin name natrium."),
  ],
};

export const PAST_PAPERS = [
  { id: "pp1", exam: "etea", title: "ETEA Engineering — Pattern Paper A", year: "2026 pattern", label: "Original practice", questions: 20, minutes: 24 },
  { id: "pp2", exam: "etea", title: "ETEA Engineering — Physics-heavy Drill", year: "2026 pattern", label: "Original practice", questions: 20, minutes: 24 },
  { id: "pp3", exam: "nts", title: "NAT-IE — Full Pattern Paper A", year: "NAT-I pattern", label: "Original practice", questions: 20, minutes: 24 },
  { id: "pp4", exam: "nts", title: "NAT-I — Analytical + Quantitative Focus", year: "NAT-I pattern", label: "Original practice", questions: 20, minutes: 24 },
];

export const TOPICS = [
  { exam: "etea", name: "Physics", mastery: 0.62 },
  { exam: "etea", name: "Mathematics", mastery: 0.48 },
  { exam: "etea", name: "English", mastery: 0.74 },
  { exam: "etea", name: "Chemistry", mastery: 0.35 },
  { exam: "nts", name: "Analytical Reasoning", mastery: 0.55 },
  { exam: "nts", name: "Quantitative Reasoning", mastery: 0.41 },
];
