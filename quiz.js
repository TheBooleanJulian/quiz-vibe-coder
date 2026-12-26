/*
 * Vibe Check — quiz data and pure scoring engine.
 * No dependencies. Loads as a browser global (window.VibeQuiz) or CommonJS module.
 */
(function (root, factory) {
  "use strict";
  var api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.VibeQuiz = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  var TOTAL_QUESTIONS = 10;
  var START_SCENE = "q1";
  var ARCH_ORDER = [
    "architect",
    "whisperer",
    "gremlin",
    "wrangler",
    "perfectionist",
    "alchemist",
    "guardian",
    "curious"
  ];

  var ARCHETYPES = {
    architect: {
      name: "The Systems Architect",
      short: "Systems Architect",
      code: "ARC-01",
      dex: "ARC",
      tagline: "You build the blueprint before the building.",
      description: "You don't start with code. You start with a one-page spec, a data model and a firm list of non-goals. While everyone else is racing to prompt, you're drawing the load-bearing walls. It looks like overthinking, until the demo holds together at 09:00.",
      superpower: "You turn vague ideas into small, buildable pieces.",
      kryptonite: "The plan can become a very comfortable place to live.",
      habitat: "A fresh docs folder and a schema with comments.",
      cry: "Let's define 'done' first."
    },
    whisperer: {
      name: "The Prompt Whisperer",
      short: "Prompt Whisperer",
      code: "PRM-02",
      dex: "PRM",
      tagline: "You don't write code. You write context.",
      description: "Your prompts have headings, examples and one carefully placed 'do not'. You know the model is brilliant, literal and easily distracted, a lot like a very fast intern. Half your craft is asking. The other half is knowing when to say 'try again, but smaller'.",
      superpower: "You get shockingly good output on the first try.",
      kryptonite: "A 3,000-word prompt can hide a very simple bug.",
      habitat: "A clean chat, a fresh context window and a markdown wall.",
      cry: "Context, constraints, examples. Go."
    },
    gremlin: {
      name: "The Ship Gremlin",
      short: "Ship Gremlin",
      code: "SHIP-03",
      dex: "SHIP",
      tagline: "Main is your staging environment.",
      description: "You ship first and apologise to the error logs later. While more careful people are naming variables, you already have a live URL and a friend testing it. Your superpower is momentum. Your browser history is a series of heroic recoveries.",
      superpower: "You turn 'someday' into a URL before dinner.",
      kryptonite: "'We can fix it in post' has never once been fully true.",
      habitat: "The deploy button, slightly too close to production.",
      cry: "It's fine. Push it."
    },
    wrangler: {
      name: "The Agent Wrangler",
      short: "Agent Wrangler",
      code: "AGT-04",
      dex: "AGT",
      tagline: "You herd stochastic interns for a living.",
      description: "One agent writes, another reviews, a third runs tests, and somehow you are the calmest one in the room. You've stopped measuring progress in lines of code and started measuring it in parallel workstreams. Honestly, this is less programming than shift management.",
      superpower: "You get five things moving while other people finish one prompt.",
      kryptonite: "When the agents disagree, you are the tie-breaker. Good luck.",
      habitat: "Four terminals, a task board and one ominously quiet agent.",
      cry: "You take the bug. You take the tests. I'll review."
    },
    perfectionist: {
      name: "The Pixel Perfectionist",
      short: "Pixel Perfectionist",
      code: "PXL-05",
      dex: "PXL",
      tagline: "The backend is on fire. The easing is immaculate.",
      description: "You care how it feels, not just whether it runs. The spacing is deliberate, the loading state has a personality, and the empty state is nicer than most apps' homepages. You will fix the fire, right after this animation lands.",
      superpower: "You make AI-generated things feel like someone actually cared.",
      kryptonite: "You can polish a button for longer than it takes to build the feature.",
      habitat: "The dev tools, nudging padding by one pixel.",
      cry: "It works. Now make it feel like something."
    },
    alchemist: {
      name: "The Snippet Alchemist",
      short: "Snippet Alchemist",
      code: "ALC-06",
      dex: "ALC",
      tagline: "Three tabs, one answer, zero pure ingredients.",
      description: "You don't need to know exactly why it works. You need to know that it works. A generated snippet here, a half-remembered Stack Overflow answer there, one config file you're afraid to open. Somehow, it runs. Honestly, the transmutation is kind of beautiful.",
      superpower: "You can make a stubborn API cooperate with duct tape and nerve.",
      kryptonite: "The magic stops working the moment someone asks for a code review.",
      habitat: "Tab twelve of a browser that has stopped pretending to be organised.",
      cry: "I saw something like this once. Let's try it."
    },
    guardian: {
      name: "The Safety-Rails Engineer",
      short: "Safety-Rails Engineer",
      code: "SAF-07",
      dex: "SAFE",
      tagline: "You commit before you sneeze.",
      description: "Checkpoints, preview branches, tests and rollback plans are your love language. Other people ask what could go wrong. You already have a branch for it. You may not be the loudest builder in the room, but you're the reason the demo still works after the fifth 'quick fix'.",
      superpower: "You can take big swings because you always know how to get back.",
      kryptonite: "You can spend 20 minutes protecting yourself from a 2-minute mistake.",
      habitat: "A clean git status, a green check and a tagged release.",
      cry: "Hold on. I'm making a checkpoint."
    },
    curious: {
      name: "The Curious Pair",
      short: "Curious Pair",
      code: "WHY-08",
      dex: "WHY",
      tagline: "You use AI like a patient senior, not an oracle.",
      description: "You actually want to know why the thing works. You ask the model to explain the scary file, read the diff, then ask one more question. You ship a little slower than the chaos merchants, but you're the one who can fix it tomorrow without starting over.",
      superpower: "Every bug you fix makes you genuinely better at the craft.",
      kryptonite: "One more 'quick question' can quietly eat an hour.",
      habitat: "A fresh chat, a diagram and the words 'explain it like I'm five'.",
      cry: "Wait. Why did that work?"
    }
  };

  var ROUTES = {
    plan: { key: "plan", name: "Blueprint", label: "Blueprint route", blurb: "Spec first. Chaos later." },
    ship: { key: "ship", name: "Full send", label: "Full send route", blurb: "Momentum over method." },
    ask: { key: "ask", name: "Curious", label: "Curious route", blurb: "Ask first. Ask again." }
  };

  var SCENES = {
    q1: {
      level: 1,
      route: null,
      time: "23:47",
      place: "The brief",
      title: "The idea arrives",
      body: "It's 23:47. Your phone lights up with the kind of idea that only feels possible at midnight: <strong>Fridge Oracle</strong> — snap a photo of whatever's in the fridge, get tonight's dinner. You promised a working demo by 09:00. The repo is empty. The AI is awake. So are you.",
      choices: [
        {
          label: "Write the spec first.",
          sub: "Flows, scope, non-goals. Then build.",
          next: "plan",
          beat: "You open a blank doc. The cursor blinks, supportively.",
          scores: { architect: 2, guardian: 1 }
        },
        {
          label: "Open the editor and start prompting.",
          sub: "Momentum is a kind of plan.",
          next: "ship",
          beat: "You type 'build Fridge Oracle' and hit Enter before doubt can.",
          scores: { gremlin: 2, whisperer: 1 }
        },
        {
          label: "Ask the AI what it would build.",
          sub: "Two heads beat one very tired one.",
          next: "ask",
          beat: "The AI says 'great idea' and asks eleven questions.",
          scores: { curious: 2, whisperer: 1 }
        }
      ]
    },

    /* ---------- Level 2 · 23:52 ---------- */
    q2_plan: {
      level: 2,
      route: "plan",
      time: "23:52",
      place: "The plan",
      title: "The one-page plan",
      body: "The spec is one page: <strong>photo in, dinner out, no grocery list</strong>. The AI is ready to start, but it wants to know how much detail to bring.",
      choices: [
        {
          label: "Add the data model and edge cases.",
          sub: "What happens when the fridge is empty?",
          next: "plan",
          beat: "You add a schema and a section titled 'Known gremlins'.",
          scores: { architect: 2, guardian: 1 }
        },
        {
          label: "Cut scope until it fits one prompt.",
          sub: "One screen. One photo. One dinner.",
          next: "ship",
          beat: "The spec shrinks to four bullets. It looks fast.",
          scores: { whisperer: 2, gremlin: 1 }
        },
        {
          label: "Turn the spec into questions for the AI.",
          sub: "Make it poke holes before it builds.",
          next: "ask",
          beat: "You paste the spec and ask what you're missing. It has thoughts.",
          scores: { curious: 2, architect: 1 }
        }
      ]
    },
    q2_ship: {
      level: 2,
      route: "ship",
      time: "23:52",
      place: "First contact",
      title: "First prompt, first blood",
      body: "You hit Enter. Thirty seconds later there are forty files, a database migration and a login page you never asked for. The AI calls it <strong>a solid foundation</strong>.",
      choices: [
        {
          label: "Delete the extras and re-scope.",
          sub: "One feature. No login. No 'AI-powered' banner.",
          next: "plan",
          beat: "You delete the login page. The AI seems relieved.",
          scores: { guardian: 2, architect: 1 }
        },
        {
          label: "Keep it. Add a 'Skip login' button.",
          sub: "More surface area, more demo.",
          next: "ship",
          beat: "You add a Skip button. The login page now has a Skip button.",
          scores: { alchemist: 2, gremlin: 1 }
        },
        {
          label: "Spawn a reviewer agent before you touch anything.",
          sub: "Let a second AI grade the first.",
          next: "ask",
          beat: "You spawn a reviewer agent. It reads all forty files and asks who wrote this.",
          scores: { wrangler: 2, curious: 1 }
        }
      ]
    },
    q2_ask: {
      level: 2,
      route: "ask",
      time: "23:52",
      place: "Requirements",
      title: "The AI has questions",
      body: "It asks who this is for, what success looks like at 09:00, and whether <strong>dinner</strong> includes breakfast. Fair questions, all three.",
      choices: [
        {
          label: "Write real acceptance criteria.",
          sub: "Define done before anything gets built.",
          next: "plan",
          beat: "You write: 'A fridge photo returns one plausible dinner in under 20 seconds.'",
          scores: { architect: 2, guardian: 1 }
        },
        {
          label: "Success is a demo that doesn't crash.",
          sub: "Philosophy is nice. A deadline is better.",
          next: "ship",
          beat: "You set the bar at 'doesn't crash'. It feels achievable.",
          scores: { gremlin: 2, whisperer: 1 }
        },
        {
          label: "Answer its questions with questions.",
          sub: "Make the model earn its context.",
          next: "ask",
          beat: "Six questions become twelve. The AI calls it 'a rich brief'.",
          scores: { curious: 2, whisperer: 1 }
        }
      ]
    },

    /* ---------- Level 3 · 00:06 ---------- */
    q3_plan: {
      level: 3,
      route: "plan",
      time: "00:06",
      place: "The scaffold",
      title: "The blueprint gets real",
      body: "The folder tree is agreed, the naming convention is merciful, and the AI is waiting for its first real assignment. You have three ways to break ground.",
      choices: [
        {
          label: "Schema, API contract, then code.",
          sub: "Boring, precise and mergeable.",
          next: "plan",
          beat: "You write the contract first. Future-you quietly says thanks.",
          scores: { architect: 2, guardian: 1 }
        },
        {
          label: "Skip to a clickable shell.",
          sub: "A demo you can see beats a schema you can't.",
          next: "ship",
          beat: "Twenty minutes later, a camera button exists. It's enormous.",
          scores: { perfectionist: 2, gremlin: 1 }
        },
        {
          label: "Have the AI explain the architecture back to you.",
          sub: "If it can teach it, it can build it.",
          next: "ask",
          beat: "It draws three boxes and one arrow. You understand two of them.",
          scores: { curious: 2, whisperer: 1 }
        }
      ]
    },
    q3_ship: {
      level: 3,
      route: "ship",
      time: "00:06",
      place: "The scaffold",
      title: "The prototype moves",
      body: "It runs. It's ugly. The camera button is enormous and the tab still says <strong>Untitled Project</strong>. But it runs.",
      choices: [
        {
          label: "Freeze scope, list the risky bits, write them down.",
          sub: "A tiny plan is still a plan.",
          next: "plan",
          beat: "You make a three-line plan on a sticky note. It counts.",
          scores: { guardian: 2, architect: 1 }
        },
        {
          label: "Add more features before anyone sees it.",
          sub: "It's called Fridge Oracle, not Fridge To-Do.",
          next: "ship",
          beat: "You add meal prep, then groceries, then a calorie counter. Oops.",
          scores: { gremlin: 2, alchemist: 1 }
        },
        {
          label: "Ask the AI to explain the scariest file.",
          sub: "What is useFridge, actually?",
          next: "ask",
          beat: "The scariest file is called useFridge. It is 400 lines long.",
          scores: { curious: 2, whisperer: 1 }
        }
      ]
    },
    q3_ask: {
      level: 3,
      route: "ask",
      time: "00:06",
      place: "The discovery",
      title: "The Socratic stack",
      body: "One question becomes six. The AI calls your idea <strong>feasible, but weirdly scoped</strong>, which is exactly how you feel about the evening.",
      choices: [
        {
          label: "Turn the answers into a spec.",
          sub: "Write it down so future-you believes it.",
          next: "plan",
          beat: "You turn the chat into a spec. It is surprisingly coherent.",
          scores: { architect: 2, guardian: 1 }
        },
        {
          label: "Start coding while the context is hot.",
          sub: "The conversation is the spec.",
          next: "ship",
          beat: "You tell the AI to build it. The chat is 4,000 tokens of shared understanding.",
          scores: { whisperer: 2, gremlin: 1 }
        },
        {
          label: "Ask what could go wrong.",
          sub: "Pre-mortem before prototype.",
          next: "ask",
          beat: "The AI lists nine failure modes. One of them is 'toast'.",
          scores: { guardian: 2, curious: 1 }
        }
      ]
    },

    /* ---------- Level 4 · 00:24 ---------- */
    q4_plan: {
      level: 4,
      route: "plan",
      time: "00:24",
      place: "First friction",
      title: "The camera problem",
      body: "The spec is clear: users photograph their fridge. Reality is less clear. Camera permissions, blurry leftovers, someone holding a photo of a fridge from a search results page. The spec says <strong>handle it properly</strong>.",
      choices: [
        {
          label: "Design the fallback states first.",
          sub: "No camera? Blurry? Empty? Covered.",
          next: "plan",
          beat: "You design four fallback states. The empty-fridge one is accidentally poetic.",
          scores: { guardian: 2, architect: 1 }
        },
        {
          label: "Grab the quickest photo widget and move.",
          sub: "The demo needs a photo, not a pilgrimage.",
          next: "ship",
          beat: "You paste in a drop-in camera widget. It works. You don't ask how.",
          scores: { alchemist: 2, gremlin: 1 }
        },
        {
          label: "Ask three models which approach is best.",
          sub: "A small council of stochastic elders.",
          next: "ask",
          beat: "You ask three models. You now have four opinions.",
          scores: { wrangler: 2, whisperer: 1 }
        }
      ]
    },
    q4_ship: {
      level: 4,
      route: "ship",
      time: "00:24",
      place: "First friction",
      title: "It works on your machine",
      body: "It works on your laptop. Perfect. Now someone else needs to see it, and your phone is across the room. The distance between <strong>it runs</strong> and <strong>it's live</strong> suddenly feels very long.",
      choices: [
        {
          label: "Write a quick deploy checklist.",
          sub: "Env vars, build, smoke test. Boring wins.",
          next: "plan",
          beat: "You write a six-step deploy checklist. Step four is 'panic quietly'.",
          scores: { guardian: 2, architect: 1 }
        },
        {
          label: "Push to production. It's basically staging.",
          sub: "The URL is the demo.",
          next: "ship",
          beat: "You push to production. The build log is green, so you choose to trust it.",
          scores: { gremlin: 2, wrangler: 1 }
        },
        {
          label: "Ask the AI to pre-mortem the deploy.",
          sub: "Name the errors before they arrive.",
          next: "ask",
          beat: "The AI lists seven ways the deploy could fail. You read them and deploy anyway.",
          scores: { whisperer: 2, curious: 1 }
        }
      ]
    },
    q4_ask: {
      level: 4,
      route: "ask",
      time: "00:24",
      place: "Context",
      title: "The chat gets long",
      body: "The conversation is 200 messages deep. The AI just suggested using its own previous answer as input. Somewhere around message 140, it started calling the app <strong>Fridge Oracle Pro</strong>.",
      choices: [
        {
          label: "Summarise the decisions into a fresh spec.",
          sub: "Clean chat, better brief.",
          next: "plan",
          beat: "You distil 200 messages into half a page. It feels like exhaling.",
          scores: { whisperer: 2, architect: 1 }
        },
        {
          label: "Keep going. The chaos is load-bearing.",
          sub: "It knows what it meant.",
          next: "ship",
          beat: "You keep the thread alive. It is less a chat and more a haunted house.",
          scores: { alchemist: 2, gremlin: 1 }
        },
        {
          label: "Start a second agent to review the first.",
          sub: "Two AIs enter. One issue survives.",
          next: "ask",
          beat: "You spawn a reviewer agent. It reads everything and sighs digitally.",
          scores: { wrangler: 2, curious: 1 }
        }
      ]
    }
    ,

    /* ---------- Level 5 · 00:58 ---------- */
    q5_plan: {
      level: 5,
      route: "plan",
      time: "00:58",
      place: "The taste check",
      title: "The template special",
      body: "It runs, so you finally look at it. Beige cards, a purple gradient from 2021 and a button that just says <strong>Submit</strong>. Your spec used the word 'delightful' twice.",
      choices: [
        {
          label: "Update the spec with a design system.",
          sub: "Tokens, spacing, states. No purple gradients.",
          next: "plan",
          beat: "You add a design system: three typefaces, two accents, zero purple gradients.",
          scores: { perfectionist: 2, architect: 1 }
        },
        {
          label: "Accept it. The demo gods forgive ugly.",
          sub: "Function over fonts.",
          next: "ship",
          beat: "You accept the beige. The beige accepts you.",
          scores: { gremlin: 2, alchemist: 1 }
        },
        {
          label: "Ask the AI to critique its own design.",
          sub: "It has opinions. Strong ones.",
          next: "ask",
          beat: "The AI calls its own design 'functional but emotionally flat'.",
          scores: { curious: 2, perfectionist: 1 }
        }
      ]
    },
    q5_ship: {
      level: 5,
      route: "ship",
      time: "00:58",
      place: "The taste check",
      title: "A bug appears",
      body: "The camera preview works. The vision model, however, looks at a bowl of lemons and confidently announces: <strong>three chicken breasts</strong>. The recipe card is already printing.",
      choices: [
        {
          label: "Reproduce it, log it, add a guard.",
          sub: "One test: lemons are not poultry.",
          next: "plan",
          beat: "You write a test called 'lemons are not chicken'. It fails. Then it passes.",
          scores: { guardian: 2, architect: 1 }
        },
        {
          label: "Rename it 'Creative Chef Mode'.",
          sub: "Ship the bug as a feature.",
          next: "ship",
          beat: "You add a sparkle icon and call it Creative Chef Mode. Honestly? It slaps.",
          scores: { alchemist: 2, gremlin: 1 }
        },
        {
          label: "Ask why the vision model got lemons so wrong.",
          sub: "A taxonomy problem, apparently.",
          next: "ask",
          beat: "The AI explains confidence scores for an impressive number of paragraphs.",
          scores: { curious: 2, whisperer: 1 }
        }
      ]
    },
    q5_ask: {
      level: 5,
      route: "ask",
      time: "00:58",
      place: "The taste check",
      title: "The agent wants a tool",
      body: "Somewhere between the fridge photo and the recipe, the agent has decided it needs a vector database. It has made a convincing slide. <strong>You have one fridge.</strong>",
      choices: [
        {
          label: "Scope it down to the simplest architecture.",
          sub: "A JSON file is a database if you believe.",
          next: "plan",
          beat: "You replace a vector database with a JSON file. The JSON file is honoured.",
          scores: { architect: 2, guardian: 1 }
        },
        {
          label: "Let it cook. Install the shiny thing.",
          sub: "More infra, more demo magic.",
          next: "ship",
          beat: "You let it install the shiny thing. Setup takes 40 minutes and one small piece of your soul.",
          scores: { wrangler: 2, gremlin: 1 }
        },
        {
          label: "Ask it to compare three approaches in a table.",
          sub: "Pros, cons and a recommendation.",
          next: "ask",
          beat: "It makes a comparison table. The simplest option wins. It always does.",
          scores: { whisperer: 2, curious: 1 }
        }
      ]
    },

    /* ---------- Level 6 · 01:31 ---------- */
    q6_plan: {
      level: 6,
      route: "plan",
      time: "01:31",
      place: "Scope creep",
      title: "Scope creep o'clock",
      body: "The core flow is close. Then a terrible thought arrives, wearing a helpful little hat: what if it also planned weekly meals, wrote a grocery list and tracked calories?",
      choices: [
        {
          label: "Add them all to a 'Later' list.",
          sub: "Protected scope. Protected sleep.",
          next: "plan",
          beat: "You put the ideas in a 'Later' list. You feel strangely powerful.",
          scores: { guardian: 2, architect: 1 }
        },
        {
          label: "Put a spare agent on a shiny extra.",
          sub: "A voice chef. Four personalities. One prompt.",
          next: "ship",
          beat: "The spare agent ships a voice chef with four personalities and a British accent named Nigel.",
          scores: { wrangler: 2, gremlin: 1 }
        },
        {
          label: "Ask the AI which extra earns its keep.",
          sub: "Data-driven feature creep.",
          next: "ask",
          beat: "You ask the AI to pick. It picks all three and calls it 'a phased roadmap'.",
          scores: { whisperer: 2, curious: 1 }
        }
      ]
    },
    q6_ship: {
      level: 6,
      route: "ship",
      time: "01:31",
      place: "The mess",
      title: "The demo gods demand chaos",
      body: "It works, mostly. There's no loading state, no error handling, and one button literally says <code>undefined</code>. You have time for exactly one pass before morning.",
      choices: [
        {
          label: "Fix errors and add a checkpoint tag.",
          sub: "Make failure legible, then commit.",
          next: "plan",
          beat: "You add error messages and a git tag. The tag feels like a small hug.",
          scores: { guardian: 2, architect: 1 }
        },
        {
          label: "Slap on a spinner and a nicer gradient.",
          sub: "Perceived performance is performance.",
          next: "ship",
          beat: "You add a spinner and a nicer gradient. The button still says undefined.",
          scores: { perfectionist: 2, gremlin: 1 }
        },
        {
          label: "Ask the AI to review the flow like a skeptic.",
          sub: "Red-team your own demo.",
          next: "ask",
          beat: "You ask for a ruthless review. It opens with 'Interesting choices...'.",
          scores: { curious: 2, whisperer: 1 }
        }
      ]
    },
    q6_ask: {
      level: 6,
      route: "ask",
      time: "01:31",
      place: "The review",
      title: "The review comes back",
      body: "It lists eleven issues and one compliment: <strong>nice variable names</strong>. Issue four is that the app suggests pancakes for every meal, including 'snack'. You have five hours until the demo.",
      choices: [
        {
          label: "Fix the three that matter. Ignore the rest.",
          sub: "Triage is a design skill.",
          next: "plan",
          beat: "You fix three issues and close the other eight with authority.",
          scores: { architect: 2, guardian: 1 }
        },
        {
          label: "Ask a fresh agent to rewrite it cleanly.",
          sub: "Second drafts are always better. Right?",
          next: "ship",
          beat: "A fresh agent rewrites the whole app in eleven minutes. It feels like cheating.",
          scores: { whisperer: 2, gremlin: 1 }
        },
        {
          label: "Make a second agent fix the first agent's issues.",
          sub: "Review, patch, repeat.",
          next: "ask",
          beat: "The fixer agent fixes seven issues and introduces two new ones with clean naming.",
          scores: { wrangler: 2, curious: 1 }
        }
      ]
    },

    /* ---------- Level 7 · 02:15 ---------- */
    q7_plan: {
      level: 7,
      route: "plan",
      time: "02:15",
      place: "The 2am decision",
      title: "The test suite beckons",
      body: "The core flow works. It's 02:15. A quiet voice asks whether you should write tests for an app that will be demoed once at 09:00 and then maybe never again. You know how this ends.",
      choices: [
        {
          label: "Test the money path: photo to dish.",
          sub: "One happy path, three nasty ones.",
          next: "plan",
          beat: "You test one happy path and three nasty ones. One of the nasty ones is toast.",
          scores: { guardian: 2, architect: 1 }
        },
        {
          label: "No tests. A manual click-through with snacks.",
          sub: "You are the test suite.",
          next: "ship",
          beat: "You click through it yourself while eating crackers. This counts as QA.",
          scores: { gremlin: 2, alchemist: 1 }
        },
        {
          label: "Ask the AI to write tests, then read every one.",
          sub: "Trust, but verify.",
          next: "ask",
          beat: "The AI writes 14 tests. You read all 14. Two of them test the same lie.",
          scores: { curious: 2, whisperer: 1 }
        }
      ]
    },
    q7_ship: {
      level: 7,
      route: "ship",
      time: "02:15",
      place: "The 2am decision",
      title: "A wild merge conflict appears",
      body: "While you weren't looking, two AI-generated branches both rewrote <code>RecipeCard.tsx</code>. One added the fancy layout. The other added the fancy layout, but angrier. Git is asking questions you can't answer.",
      choices: [
        {
          label: "Reset to the last good checkpoint and go small.",
          sub: "The safe commit is a warm bed.",
          next: "plan",
          beat: "You reset to the last good checkpoint. Ten minutes of work vanish. You breathe.",
          scores: { guardian: 2, architect: 1 }
        },
        {
          label: "Pick a side. We ride at dawn.",
          sub: "Conflict resolved. Context lost.",
          next: "ship",
          beat: "You pick a side and delete the evidence. Git accepts your terms.",
          scores: { gremlin: 2, alchemist: 1 }
        },
        {
          label: "Ask the AI to explain both branches, then merge.",
          sub: "Auto-merge with extra steps.",
          next: "ask",
          beat: "The AI explains both branches. You merge by vibe and keep the good button.",
          scores: { whisperer: 2, curious: 1 }
        }
      ]
    },
    q7_ask: {
      level: 7,
      route: "ask",
      time: "02:15",
      place: "The 2am decision",
      title: "The agent loop",
      body: "You turn the agent loose on a small bug. It fixes the bug, creates two more, then thanks you for <strong>the opportunity to grow together</strong>. The token meter is beginning to feel personal.",
      choices: [
        {
          label: "Stop the loop. Write a two-line task spec.",
          sub: "Constraints are a love language.",
          next: "plan",
          beat: "You stop the loop and write a two-line task spec. The agent becomes almost polite.",
          scores: { architect: 2, guardian: 1 }
        },
        {
          label: "Let it run. You'll fix it in post.",
          sub: "Post is a place.",
          next: "ship",
          beat: "You let it run and go refill your water. When you return, it has renamed the project 'ChefOS'.",
          scores: { gremlin: 2, wrangler: 1 }
        },
        {
          label: "Start a fresh agent with the lessons learned.",
          sub: "Clean context, better prompt.",
          next: "ask",
          beat: "You open a fresh agent and brief it like a new hire. It nods in Markdown.",
          scores: { wrangler: 2, whisperer: 1 }
        }
      ]
    },

    /* ---------- Level 8 · 03:04 ---------- */
    q8_plan: {
      level: 8,
      route: "plan",
      time: "03:04",
      place: "The pit",
      title: "The 03:00 bug",
      body: "A test fails in a way that feels personal: meal suggestions shift by a day for anyone east of Greenwich. You are in Singapore. It is 03:04. The bug has been here the whole time.",
      choices: [
        {
          label: "Write the failing test, then the smallest fix.",
          sub: "Red, green, zzz.",
          next: "plan",
          beat: "You write the failing test, then the smallest fix. The clock behaves. You forgive it.",
          scores: { guardian: 2, architect: 1 }
        },
        {
          label: "Hard-code UTC+8 and add 'Singapore beta' to the footer.",
          sub: "It's a feature: local-first.",
          next: "ship",
          beat: "You hard-code UTC+8 and add 'Singapore beta' to the footer. It's technically true.",
          scores: { alchemist: 2, gremlin: 1 }
        },
        {
          label: "Ask the AI to explain time zones from first principles.",
          sub: "You'll regret it, but you'll learn.",
          next: "ask",
          beat: "You ask for time zones from first principles. You get a history lesson starting in 1847.",
          scores: { curious: 2, whisperer: 1 }
        }
      ]
    },
    q8_ship: {
      level: 8,
      route: "ship",
      time: "03:04",
      place: "The pit",
      title: "It broke on the demo phone",
      body: "It works on your laptop, which is now the only device that matters less than your phone. On the phone, the camera preview is a black rectangle with a single, mocking spinner.",
      choices: [
        {
          label: "Build a rollback plan and a fallback demo.",
          sub: "Record a video. Sleep easier.",
          next: "plan",
          beat: "You record a backup demo video and tag the last good commit. Your shoulders drop an inch.",
          scores: { guardian: 2, architect: 1 }
        },
        {
          label: "Debug straight into the abyss.",
          sub: "There is no problem a 4am patch can't deepen.",
          next: "ship",
          beat: "You debug straight into the abyss. At 03:40, the spinner blinks first.",
          scores: { alchemist: 2, gremlin: 1 }
        },
        {
          label: "Read the error logs with the AI.",
          sub: "Two tired minds are better than one.",
          next: "ask",
          beat: "You read the logs with the AI. The actual error was on line two. It always is.",
          scores: { curious: 2, whisperer: 1 }
        }
      ]
    },
    q8_ask: {
      level: 8,
      route: "ask",
      time: "03:04",
      place: "The pit",
      title: "Always toast",
      body: "It isn't a code bug. One of the tests fails because the vision model looked at the fridge photo and decided the fridge itself was <strong>toast</strong>. Every ingredient is now a garnish for toast.",
      choices: [
        {
          label: "Write a regression test around the toast case.",
          sub: "Toast is now a permanent resident.",
          next: "plan",
          beat: "You add a regression test called 'the fridge is not toast'. It will protect future generations.",
          scores: { guardian: 2, architect: 1 }
        },
        {
          label: "Turn toast into the mascot.",
          sub: "Chef's kiss. Literally.",
          next: "ship",
          beat: "You give Toast a name, a tiny chef hat and a catchphrase. It is, annoyingly, charming.",
          scores: { perfectionist: 2, alchemist: 1 }
        },
        {
          label: "Open a fresh prompt and solve it properly.",
          sub: "New context, clear head.",
          next: "ask",
          beat: "You open a fresh chat and describe the problem cleanly. It works on the first try.",
          scores: { whisperer: 2, curious: 1 }
        }
      ]
    }
    ,

    /* ---------- Level 9 · 04:12 ---------- */
    q9_plan: {
      level: 9,
      route: "plan",
      time: "04:12",
      place: "Almost there",
      title: "Polish or sleep?",
      body: "The plan said 'polish for 30 minutes, then stop'. The plan did not account for one jagged button and the word <strong>Firdge</strong> in the header. Four hours until the demo. Three if you count sleep as optional.",
      choices: [
        {
          label: "Fix both, then freeze.",
          sub: "Done means done.",
          next: "plan",
          beat: "You fix the button, fix 'Firdge', and declare a feature freeze. It holds for almost nine minutes.",
          scores: { perfectionist: 2, guardian: 1 }
        },
        {
          label: "It's fine. Nobody reads empty states.",
          sub: "Ship before the sun does.",
          next: "ship",
          beat: "You leave the typo in and call it 'rustic'. It's 04:12. Standards are flexible.",
          scores: { gremlin: 2, alchemist: 1 }
        },
        {
          label: "Ask the AI to critique the UX in five bullets.",
          sub: "Fresh eyes, fast pass.",
          next: "ask",
          beat: "The AI sends five bullets. Four are about spacing. One is about hope.",
          scores: { whisperer: 2, perfectionist: 1 }
        }
      ]
    },
    q9_ship: {
      level: 9,
      route: "ship",
      time: "04:12",
      place: "Almost there",
      title: "The polish pass",
      body: "It works, it's live, and the browser tab still says <strong>Create React App</strong>. You have time for exactly one more thing before you collapse: fix the basics, add the springy card reveal, or ask the AI what matters most.",
      choices: [
        {
          label: "Fix the basics and add a smoke test.",
          sub: "Title, favicon, one test. Then rest.",
          next: "plan",
          beat: "You fix the tab title, add a favicon and one smoke test. The app feels like it has a surname now.",
          scores: { guardian: 2, architect: 1 }
        },
        {
          label: "Add the springy card reveal.",
          sub: "It's the thing people will remember.",
          next: "ship",
          beat: "You add the springy card reveal. You watch it seven times. Worth it.",
          scores: { perfectionist: 2, gremlin: 1 }
        },
        {
          label: "Ask the AI for its top three quick wins.",
          sub: "Taste-test the suggestions, keep one.",
          next: "ask",
          beat: "The AI gives you three quick wins. You keep one and quietly ignore the other two.",
          scores: { whisperer: 2, curious: 1 }
        }
      ]
    },
    q9_ask: {
      level: 9,
      route: "ask",
      time: "04:12",
      place: "Almost there",
      title: "One more question",
      body: "You have a working demo, a few loose ends and one burning question: what is actually happening inside the prompt pipeline? You could stop. You could also ask <strong>just one more question</strong>.",
      choices: [
        {
          label: "Stop and lock the release branch.",
          sub: "Curiosity is for after the demo.",
          next: "plan",
          beat: "You stop asking questions and lock the release branch. It feels like putting a bookmark in a thriller.",
          scores: { guardian: 2, architect: 1 }
        },
        {
          label: "Add one more feature while it's fresh.",
          sub: "One more feature can't hurt.",
          next: "ship",
          beat: "You add one more feature. It's 04:45 and the feature has a feature.",
          scores: { gremlin: 2, wrangler: 1 }
        },
        {
          label: "Have the AI draw you a diagram of the whole system.",
          sub: "Sleep is for people without diagrams.",
          next: "ask",
          beat: "The AI draws the whole system as a diagram. It looks like a subway map for one fridge.",
          scores: { curious: 2, whisperer: 1 }
        }
      ]
    },

    /* ---------- Level 10 · 08:15 ---------- */
    q10_plan: {
      level: 10,
      route: "plan",
      time: "08:15",
      place: "Zero hour",
      title: "The demo",
      body: "You slept for three hours. Allegedly. The client joins the call early and says the six words every builder loves and fears: <strong>Show me something fun.</strong> You have a plan, a working demo and 45 minutes.",
      choices: [
        {
          label: "Walk the exact flow you planned.",
          sub: "No surprises. Well, fewer.",
          next: null,
          beat: "You walk the planned flow, click for click. It holds. The client laughs at the right part.",
          scores: { architect: 2, guardian: 1 }
        },
        {
          label: "Open with the flashiest screen and improvise.",
          sub: "The plan is a suggestion now.",
          next: null,
          beat: "You open with the flashiest screen and improvise. A button says undefined; you call it minimal.",
          scores: { gremlin: 2, perfectionist: 1 }
        },
        {
          label: "Let them try their own fridge photo live.",
          sub: "Unscripted, but honest.",
          next: null,
          beat: "They photograph their own fridge. The app suggests 'leftover pizza'. They look genuinely impressed.",
          scores: { curious: 2, whisperer: 1 }
        }
      ]
    },
    q10_ship: {
      level: 10,
      route: "ship",
      time: "08:15",
      place: "Zero hour",
      title: "The demo",
      body: "You slept for three hours. Allegedly. The live URL is up, the database has one test fridge in it, and the client joins early: <strong>Show me something fun.</strong>",
      choices: [
        {
          label: "Rehearse the happy path once. Slowly.",
          sub: "Click carefully. Narrate confidently.",
          next: null,
          beat: "You rehearse once, slowly. Every click lands. It's the least chaotic thing you've done all night.",
          scores: { guardian: 2, architect: 1 }
        },
        {
          label: "Hand over the link and narrate it like a sports commentator.",
          sub: "No net. No brakes.",
          next: null,
          beat: "You hand over the link and narrate every click like a cup final. The app holds. Mostly.",
          scores: { alchemist: 2, gremlin: 1 }
        },
        {
          label: "Lead with the 'toast' bug as a feature.",
          sub: "Never hide your weirdest child.",
          next: null,
          beat: "You introduce Toast the mascot. The client asks if it has merch. You say 'not yet'.",
          scores: { perfectionist: 2, curious: 1 }
        }
      ]
    },
    q10_ask: {
      level: 10,
      route: "ask",
      time: "08:15",
      place: "Zero hour",
      title: "The demo",
      body: "You slept for three hours. Allegedly. The demo works, and the client is leaning in. Then they ask the question you've been circling all night: <strong>How does it actually work?</strong>",
      choices: [
        {
          label: "Explain it clearly, duct tape and all.",
          sub: "Honesty is a feature.",
          next: null,
          beat: "You explain it clearly, including the duct tape. The client says 'I understood all of that', which is new.",
          scores: { curious: 2, whisperer: 1 }
        },
        {
          label: "Demo first. Invite them to try to break it.",
          sub: "Nothing survives a curious client.",
          next: null,
          beat: "You let them poke at it. They break the empty-fridge state. You fix it live. They're delighted.",
          scores: { gremlin: 2, wrangler: 1 }
        },
        {
          label: "Pull up the architecture and walk them through it.",
          sub: "It's diagram time.",
          next: null,
          beat: "You pull up the diagram and walk them through it. They ask one good question and nod at the answer.",
          scores: { architect: 2, guardian: 1 }
        }
      ]
    }
  };

  function zeroScores() {
    var out = {};
    ARCH_ORDER.forEach(function (key) { out[key] = 0; });
    return out;
  }

  function nextSceneId(level, route) {
    return "q" + (level + 1) + "_" + route;
  }

  /* Whole-number percentages that add up to exactly 100 (largest remainder). */
  function sharePercentages(totals) {
    var total = ARCH_ORDER.reduce(function (sum, key) { return sum + (totals[key] || 0); }, 0);
    var out = {};
    if (!total) {
      ARCH_ORDER.forEach(function (key) { out[key] = 0; });
      return out;
    }
    var rows = ARCH_ORDER.map(function (key, index) {
      var exact = ((totals[key] || 0) / total) * 100;
      var floor = Math.floor(exact);
      return { key: key, index: index, floor: floor, remainder: exact - floor };
    });
    var used = rows.reduce(function (sum, row) { return sum + row.floor; }, 0);
    var left = 100 - used;
    var byRemainder = rows.slice().sort(function (a, b) {
      return b.remainder - a.remainder || a.index - b.index;
    });
    for (var i = 0; i < left; i++) byRemainder[i].floor += 1;
    rows.forEach(function (row) { out[row.key] = row.floor; });
    return out;
  }

  /* Total, then count of 2-point picks, then latest-to-earliest points, then fixed order. */
  function compareKeys(a, b, totals, primaries, byStep) {
    if (totals[a] !== totals[b]) return totals[b] - totals[a];
    if (primaries[a] !== primaries[b]) return primaries[b] - primaries[a];
    for (var i = byStep.length - 1; i >= 0; i--) {
      var pa = byStep[i][a] || 0;
      var pb = byStep[i][b] || 0;
      if (pa !== pb) return pb - pa;
    }
    return ARCH_ORDER.indexOf(a) - ARCH_ORDER.indexOf(b);
  }

  function rankArchetypes(totals, primaries, byStep) {
    var percents = sharePercentages(totals);
    var keys = ARCH_ORDER.slice().sort(function (a, b) {
      return compareKeys(a, b, totals, primaries, byStep);
    });
    return keys.map(function (key, index) {
      return {
        key: key,
        rank: index + 1,
        score: totals[key],
        primary: primaries[key],
        percent: percents[key]
      };
    });
  }

  /*
   * Walk a run. Pass the choices made so far (0, 1 or 2 per question).
   * Returns the next scene while incomplete, or the scored result after 10 picks.
   */
  function evaluate(picks) {
    if (!Array.isArray(picks)) throw new TypeError("picks must be an array");
    if (picks.length > TOTAL_QUESTIONS) {
      throw new RangeError("A run has exactly " + TOTAL_QUESTIONS + " choices");
    }

    var totals = zeroScores();
    var primaries = zeroScores();
    var byStep = [];
    var history = [];
    var sceneId = START_SCENE;

    for (var i = 0; i < picks.length; i++) {
      var scene = SCENES[sceneId];
      if (!scene) throw new Error("Unknown scene: " + sceneId);

      var choiceIndex = picks[i];
      if (typeof choiceIndex !== "number" || !Number.isInteger(choiceIndex) ||
          choiceIndex < 0 || choiceIndex >= scene.choices.length) {
        throw new RangeError("Invalid choice at step " + scene.level + ": " + choiceIndex);
      }
      var choice = scene.choices[choiceIndex];

      var stepPoints = zeroScores();
      Object.keys(choice.scores).forEach(function (key) {
        if (!(key in totals)) throw new Error("Unknown archetype in " + sceneId + ": " + key);
        var points = choice.scores[key];
        totals[key] += points;
        stepPoints[key] = points;
        if (points === 2) primaries[key] += 1;
      });
      byStep.push(stepPoints);

      history.push({
        step: scene.level,
        sceneId: sceneId,
        time: scene.time,
        place: scene.place,
        sceneTitle: scene.title,
        choiceIndex: choiceIndex,
        label: choice.label,
        sub: choice.sub,
        beat: choice.beat,
        next: choice.next || null
      });

      if (scene.level < TOTAL_QUESTIONS) {
        if (!choice.next || !ROUTES[choice.next]) {
          throw new Error("Scene " + sceneId + " has a choice without a valid next route");
        }
        sceneId = nextSceneId(scene.level, choice.next);
      }
    }

    if (picks.length === TOTAL_QUESTIONS) {
      var ranking = rankArchetypes(totals, primaries, byStep);
      return {
        complete: true,
        step: TOTAL_QUESTIONS,
        totalSteps: TOTAL_QUESTIONS,
        history: history,
        scores: totals,
        primaries: primaries,
        ranking: ranking,
        result: ranking[0].key,
        scene: null,
        sceneId: null
      };
    }

    var nextScene = SCENES[sceneId];
    if (!nextScene) throw new Error("Unknown next scene: " + sceneId);
    return {
      complete: false,
      step: picks.length,
      totalSteps: TOTAL_QUESTIONS,
      history: history,
      scene: nextScene,
      sceneId: sceneId,
      route: nextScene.route || null
    };
  }

  function encodePicks(picks) {
    if (!Array.isArray(picks) || picks.length !== TOTAL_QUESTIONS) {
      throw new RangeError("A complete run is required");
    }
    picks.forEach(function (pick, index) {
      if (!Number.isInteger(pick) || pick < 0 || pick > 2) {
        throw new RangeError("Choice " + (index + 1) + " must be 0, 1 or 2");
      }
    });
    return picks.join("");
  }

  function decodeRun(code) {
    var pattern = new RegExp("^[0-2]{" + TOTAL_QUESTIONS + "}$");
    if (typeof code !== "string" || !pattern.test(code)) return null;
    return code.split("").map(Number);
  }

  return {
    TOTAL_QUESTIONS: TOTAL_QUESTIONS,
    START_SCENE: START_SCENE,
    ARCH_ORDER: ARCH_ORDER,
    ARCHETYPES: ARCHETYPES,
    ROUTES: ROUTES,
    SCENES: SCENES,
    evaluate: evaluate,
    encodePicks: encodePicks,
    decodeRun: decodeRun,
    sharePercentages: sharePercentages
  };
});
