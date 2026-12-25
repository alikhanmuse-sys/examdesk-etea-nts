// Single source of truth for ExamDesk's public information pages.
// Rendered in-app at hash routes (#/about, #/privacy, ...) and generated
// into crawlable static copies in frontend/public/*.html by
// scripts/generate-static-pages.mjs — edit here, then run
// `npm run generate:pages`.
//
// Paragraphs may contain [label](url) links. Keep every statement honest:
// no invented email, phone, address, publisher ID or affiliation.

export const PAGE_ORDER = ["about", "contact", "privacy", "terms", "disclaimer", "cookies"];

export const PAGES = {
  about: {
    slug: "about",
    title: "About ExamDesk",
    description:
      "ExamDesk is an independent ETEA Engineering and NTS NAT-I preparation platform with protected exam-style mocks, practice quizzes, OMR practice and instant results.",
    intro:
      "ExamDesk helps students prepare for the ETEA Engineering Entrance Test and the NTS NAT-I by practising in an environment that behaves like the real test — not like a generic quiz app.",
    sections: [
      {
        h: "What ExamDesk is",
        paras: [
          "ExamDesk is a test-preparation platform built around the two test experiences its students actually face. ETEA mocks run like the computer-based test (CBT) terminal: candidate verification, instructions, a countdown, one question at a time, Save & Next, Skip, a question tray and an instant result card. NTS papers open like the real question book — colour band and book number included — with an OMR answer sheet you fill bubble by bubble and can scan before submitting.",
          "Around those two exam personalities sits the daily practice loop: a past-paper room where every paper carries its source label, practice quizzes you can shape by subject and question count, topic repair drills aimed at your weakest subjects, and a review clinic that re-serves only the questions you missed, each with an explanation.",
        ],
      },
      {
        h: "Who it is for",
        paras: [
          "ExamDesk is made for students preparing for ETEA Engineering (the pre-engineering / ICS route in Khyber Pakhtunkhwa) and for NTS NAT-I candidates, starting with the NAT-IE pre-engineering group. It suits students who already know the syllabus and now need exam temperament: pacing under a real clock, deciding when to skip, returning to skipped questions, and filling an OMR sheet accurately under pressure.",
        ],
      },
      {
        h: "How it works",
        paras: [
          "A protected mock is the closest thing to test day. The paper opens in fullscreen, the clock is owned by the server, answers save the moment you choose them, and integrity rules apply: leaving fullscreen, switching tabs or attempting a screenshot is recorded as a strike, and three strikes submit the paper automatically. Skipped questions are listed in a tray on the right and return automatically, one by one, at the end of the paper — the submit button only unlocks once every question has an answer.",
          "Practice mode is the opposite temperament: no clock pressure, instant explanations after every answer, and a setup screen where you choose the subject and how many questions to attempt. Both modes end with the same result card — score, correct/wrong/skipped counts, a subject-by-subject split and a full answer review.",
        ],
      },
      {
        h: "Our content approach",
        paras: [
          "Every question on ExamDesk carries a source label. The current demo papers contain original practice questions written in the real ETEA and NTS pattern proportions — they are not official or recalled past-paper questions, and nothing on this site claims to be official. As the question bank grows, papers will only be labelled with a source we can prove, explanations will remain mandatory for practice questions, and patterns will be versioned by year because ETEA and NTS rules change from notice to notice.",
        ],
      },
      {
        h: "Independent, and part of LogicStack",
        paras: [
          "ExamDesk is an independent preparation platform. It is not affiliated with, endorsed by, or connected to ETEA or the National Testing Service, and using ExamDesk does not register you for any official test. Always confirm dates, patterns and rules in the current official notice.",
          "ExamDesk is a project of [LogicStack](https://logicstack.org). You can reach the team through the [Contact page](#/contact) or via [logicstack.org](https://logicstack.org).",
        ],
      },
    ],
  },

  contact: {
    slug: "contact",
    title: "Contact Us",
    description:
      "Contact the ExamDesk team through LogicStack to report a wrong answer, a technical problem, or a question about ETEA and NTS preparation on ExamDesk.",
    intro:
      "Questions, corrections and bug reports are welcome. ExamDesk is run by the LogicStack team, and the fastest route to us is through LogicStack.",
    sections: [
      {
        h: "How to reach us",
        paras: [
          "ExamDesk is a project of [LogicStack](https://logicstack.org). Please send messages through [logicstack.org](https://logicstack.org) and mention ExamDesk in your message so it reaches the right people. We do not publish a phone number or postal address for ExamDesk, and any site claiming to be our official support channel other than this website and LogicStack should be treated with caution.",
        ],
      },
      {
        h: "Reporting a wrong answer or a question error",
        paras: [
          "Answer-key accuracy matters more than anything else on a preparation platform. If you believe a question, an option or an explanation is wrong, please tell us — corrections are reviewed before the question is used again. To help us find it quickly, include as much of the following as you can:",
        ],
        list: [
          "The exam and paper (for example, ETEA Engineering demo paper or NAT-IE pattern paper)",
          "The question number and, if shown, the question ID",
          "The subject and topic shown above the question",
          "What you chose, what the result card said, and why you believe it is wrong",
          "A short description of the screen you were on — please do not try to screenshot a protected paper, as that counts as an integrity strike",
        ],
      },
      {
        h: "Technical problems",
        paras: [
          "If a mock would not start, the timer behaved oddly, your answers did not save, or a page rendered incorrectly, tell us your device, browser and what you were doing when it happened. If an unfinished protected mock is saved on your device, the home page offers to resume it — the clock keeps running, exactly as it would in the test hall, so resume as soon as you can.",
        ],
      },
      {
        h: "What we cannot help with",
        paras: [
          "ExamDesk cannot register you for an official ETEA or NTS test, change an official roll number slip, or answer questions about official results, merit lists or admissions. For those, always use the official ETEA and National Testing Service channels named in your test notice. We also cannot provide official past papers on request; the papers here are labelled practice material, as explained on the [Disclaimer page](#/disclaimer).",
        ],
      },
      {
        h: "Response expectations",
        paras: [
          "We read every message. Correction reports are prioritised because they affect other students, followed by technical problems that block a mock. General feedback about features — new subjects, more papers, Urdu support — is collected and shapes what we build next, even when we cannot reply to each suggestion individually.",
        ],
      },
    ],
  },

  privacy: {
    slug: "privacy",
    title: "Privacy Policy",
    description:
      "How ExamDesk handles candidate names, answers, integrity events, local storage and future advertising cookies. Effective 25 December 2026.",
    intro:
      "This policy explains what information ExamDesk collects when you practise or sit a protected mock, why it is collected, and the choices you have. Effective date: 25 December 2026.",
    sections: [
      {
        h: "Information you provide",
        paras: [
          "ExamDesk currently has no user accounts, so we do not ask for your email address, phone number or a password. When you start a protected mock you may type a candidate name; a roll number and, for NTS papers, a question-book colour and number are generated for the attempt. Please use the name you are comfortable seeing on your result card and watermark — it does not need to be your legal name.",
        ],
      },
      {
        h: "Attempt and integrity data",
        paras: [
          "When the ExamDesk Python API is reachable, starting a paper creates an attempt record on the server. We store the exam and mode, the questions served, each answer you save, the deadline, your score, and integrity events such as leaving fullscreen, switching tabs or attempting a screenshot, together with their timestamps. This data exists to run the exam honestly: the server owns the clock and the answer key, scoring happens on the server, and the integrity record is shown on your result card.",
          "When the API is not reachable — for example on the static demo — the same information stays in your browser instead and scoring happens locally.",
        ],
      },
      {
        h: "Local storage on your device",
        paras: [
          "ExamDesk uses your browser's local storage to autosave an unfinished protected mock so you can resume after a refresh or disconnect, and to remember small preferences. This data stays on your device until the paper is submitted or you discard it from the home page. You can clear it at any time through your browser settings; see the [Cookies Policy](#/cookies) for details.",
        ],
      },
      {
        h: "Cookies and advertising",
        paras: [
          "ExamDesk does not currently set advertising cookies. If advertising through Google AdSense is enabled in the future, Google and its partners may use cookies and similar technologies to serve and measure ads, including ads based on your prior visits to this and other websites. You will be able to opt out of personalised advertising through [Google Ads Settings](https://adssettings.google.com) and to learn about third-party choices at [aboutads.info](https://www.aboutads.info/choices/). Where consent is required, it will be requested before advertising cookies are used. This policy will be updated before any such change takes effect.",
        ],
      },
      {
        h: "How we use and share information",
        paras: [
          "Attempt data is used to run papers, calculate results, show your review, and improve question quality — for example, spotting a question that almost everyone answers the same wrong way. We do not sell personal information. Data is shared only with the infrastructure providers needed to host the website and API, and where required by law.",
        ],
      },
      {
        h: "Retention and deletion",
        paras: [
          "Attempt records are kept so results and reviews remain available and so scoring disputes can be checked. Local autosave data is removed when a paper is submitted or discarded. To request deletion of attempt data associated with a name or roll number you used, contact us through [LogicStack](https://logicstack.org) as described on the [Contact page](#/contact), including the exam, approximate date and roll number shown on the result card.",
        ],
      },
      {
        h: "Children and students",
        paras: [
          "ExamDesk is intended for students preparing for entrance and aptitude tests, who are typically in their mid-teens or older. We collect the minimum information needed to run a paper and do not knowingly collect personal information from children below the age at which they can consent to such processing in their country. If you believe a child has provided personal information, contact us and we will delete it.",
        ],
      },
      {
        h: "Changes to this policy",
        paras: [
          "If what we collect or how we use it changes — for example when accounts, payments or advertising are introduced — this page will be updated and the effective date revised before the change applies. Continued use of ExamDesk after an update means you accept the revised policy.",
        ],
      },
    ],
  },

  terms: {
    slug: "terms",
    title: "Terms of Service",
    description:
      "The rules for using ExamDesk: protected-mode conduct, acceptable use of the question bank, demo content, availability and liability.",
    intro:
      "By using ExamDesk you agree to these terms. They exist to keep practice fair, the question bank usable for everyone, and expectations honest. Effective date: 25 December 2026.",
    sections: [
      {
        h: "What ExamDesk provides",
        paras: [
          "ExamDesk provides online preparation for the ETEA Engineering Entrance Test and NTS NAT-I: protected exam-style mocks, practice quizzes with explanations, pattern papers with source labels, topic drills and result reviews. The current papers are demo papers of original practice questions in real pattern proportions. ExamDesk is an independent project of [LogicStack](https://logicstack.org) and is not affiliated with ETEA or the National Testing Service.",
        ],
      },
      {
        h: "Protected-mode rules",
        paras: [
          "A protected mock is a rehearsal under test-hall rules, and by starting one you agree to them:",
        ],
        list: [
          "Stay in fullscreen for the whole paper; leaving fullscreen blocks the paper until you return and is recorded as a strike",
          "Do not switch tabs or windows, minimise the browser, or open other material during the paper",
          "Do not take screenshots or photographs of questions; a screenshot attempt hides the question, warns you and counts as a strike",
          "Do not copy, paste or use another device or person to answer",
          "Three integrity strikes, or the clock reaching zero, submits the paper automatically",
          "The submit button unlocks only when every question has an answer; skipped questions return one by one at the end",
        ],
      },
      {
        h: "Acceptable use of the question bank",
        paras: [
          "Questions, explanations, blueprints and result materials are provided for your personal preparation. You may not scrape, bulk-download, republish, sell or redistribute the question bank, in whole or in part, or use automated tools to extract questions or answer keys. You may not attempt to bypass protected-mode integrity measures, probe the API for answer keys, or interfere with the service for other students. Accounts, if introduced later, are personal and may not be shared during a protected paper.",
        ],
      },
      {
        h: "Accuracy and official information",
        paras: [
          "We work hard on answer-key accuracy and review every correction report, but practice material can contain errors and exam patterns change. ExamDesk does not guarantee any score, admission or official outcome. Dates, patterns, syllabi and rules must always be confirmed in the current official ETEA or NTS notice, as explained in our [Disclaimer](#/disclaimer).",
        ],
      },
      {
        h: "Availability and changes",
        paras: [
          "ExamDesk is provided as available. We may update questions, patterns, features or these terms, and may suspend or discontinue parts of the service, with reasonable notice where practical. An unfinished protected mock saved on your device keeps its original deadline even if the service changes in the meantime.",
        ],
      },
      {
        h: "Liability",
        paras: [
          "To the extent permitted by law, ExamDesk and LogicStack are not liable for indirect or consequential loss arising from use of the platform, including missed official deadlines or admission outcomes. Nothing in these terms limits liability that cannot legally be limited.",
        ],
      },
      {
        h: "Contact about these terms",
        paras: [
          "Questions about these terms can be sent through [LogicStack](https://logicstack.org); see the [Contact page](#/contact) for what to include. If any part of these terms is found unenforceable, the remaining parts continue to apply.",
        ],
      },
    ],
  },

  disclaimer: {
    slug: "disclaimer",
    title: "Disclaimer",
    description:
      "ExamDesk is independent of ETEA and NTS. Demo questions are original practice, patterns change, and official notices always prevail.",
    intro:
      "Please read this before relying on anything on ExamDesk for a real test decision. Effective date: 25 December 2026.",
    sections: [
      {
        h: "No affiliation with ETEA or NTS",
        paras: [
          "ExamDesk is an independent preparation platform and a project of [LogicStack](https://logicstack.org). It is not affiliated with, endorsed by, sponsored by or connected to the Educational Testing and Evaluation Agency (ETEA), the National Testing Service (NTS), or any university or admission authority. Names such as ETEA and NAT-I are used only to describe which tests students are preparing for.",
        ],
      },
      {
        h: "Practice questions, not official papers",
        paras: [
          "The demo papers on ExamDesk contain original practice questions written in the real ETEA and NTS pattern proportions, and every paper carries a source label saying so. They are not official past papers, leaked papers or recalled questions, and a high score here does not guarantee any particular score in the real test. If a future paper is ever labelled with another source, that label will state exactly where it came from.",
        ],
      },
      {
        h: "Patterns and rules change",
        paras: [
          "Test patterns — subject counts, timing, negative marking, book colours, calculator rules and registration steps — are set by the testing bodies and can change from one notice to the next. The blueprints shown on ExamDesk reflect the patterns we modelled when they were written, including notes where a rule must be confirmed. Always verify the current pattern, dates and instructions in the official notice for your test session before relying on them.",
        ],
      },
      {
        h: "No guarantee of results",
        paras: [
          "ExamDesk is a practice tool. It can build pacing, accuracy and familiarity with the CBT terminal and OMR sheet, but admission depends on your preparation, the real paper and official merit calculations, none of which we control. Nothing on this site is a promise of marks, a merit position or admission.",
        ],
      },
      {
        h: "External links",
        paras: [
          "ExamDesk links to [LogicStack](https://logicstack.org) and may link to official information sources. We are not responsible for the content or privacy practices of external websites; check their terms when you visit them.",
        ],
      },
      {
        h: "Corrections",
        paras: [
          "If you find an error in a question, explanation or pattern description, please report it through the [Contact page](#/contact). Verified corrections are applied so the next student sees the fixed version.",
        ],
      },
    ],
  },

  cookies: {
    slug: "cookies",
    title: "Cookies Policy",
    description:
      "How ExamDesk uses local storage today, what would change if Google AdSense advertising is enabled, and how to control cookies in your browser.",
    intro:
      "This page explains the cookies and similar storage ExamDesk uses, what may change if advertising is enabled, and how you stay in control. Effective date: 25 December 2026.",
    sections: [
      {
        h: "What we use today",
        paras: [
          "ExamDesk does not currently set advertising or tracking cookies. What it does use is your browser's local storage, which behaves like a cookie that only this website can read:",
        ],
        list: [
          "Autosave of an unfinished protected mock — your answers, skipped and marked questions, deadline and strikes — so a refresh or disconnect does not lose the paper",
          "Small preferences needed to restore that paper correctly when you resume",
        ],
      },
      {
        h: "Why autosave storage is necessary",
        paras: [
          "In the real test hall the clock does not stop because your screen flickered. ExamDesk mirrors that: the deadline is fixed when the paper starts, and local storage is what lets your answers survive a refresh while the clock keeps running. The saved paper is removed when you submit or discard it from the home page. Blocking this storage in your browser may make resume unreliable.",
        ],
      },
      {
        h: "If advertising is enabled",
        paras: [
          "ExamDesk may in future show advertising through Google AdSense to support free practice. If that happens, Google and its partners may place cookies or use similar technologies to serve ads, limit how often you see the same ad, measure performance and, where you consent, personalise ads based on your visits to this and other websites. Third-party vendors, including Google, use cookies to serve ads based on a user's prior visits to this website or other websites.",
          "You can opt out of personalised advertising at [Google Ads Settings](https://adssettings.google.com), and learn about opting out of third-party vendor cookies at [aboutads.info](https://www.aboutads.info/choices/). Where consent is legally required, advertising cookies will only be used after you give it, and this policy and the [Privacy Policy](#/privacy) will be updated before ads appear.",
        ],
      },
      {
        h: "Controlling cookies and storage",
        paras: [
          "Every modern browser lets you view, block and delete cookies and site storage in its privacy settings, usually under \"Cookies and site data\" or \"Site settings\". Deleting ExamDesk's site data removes any saved unfinished paper on that device, so finish or discard a mock before clearing it. Blocking all cookies may also affect other websites you use, including sign-ins.",
        ],
      },
      {
        h: "Changes and contact",
        paras: [
          "If our use of cookies or storage changes, this page will be updated with a new effective date. Questions can be sent through [LogicStack](https://logicstack.org); see the [Contact page](#/contact).",
        ],
      },
    ],
  },
};
