"use strict";

(function () {
  const APP_STATE_KEY = "bookverse-state";
  const USERS_KEY = "bv_users";
  const SESSION_KEY = "bv_session";
  const ONBOARDING_SEEN_KEY = "bv_onboarding_seen";
  const ADMIN_CATALOG_KEY = "bv_admin_catalog";
  const COMMUNITY_KEY = "bv_community";
  const ADMIN_METRICS_KEY = "bv_admin_metrics";
  const ORIGINAL_CATALOG = JSON.parse(JSON.stringify(window.BOOKS || []));
  const PROFANITY_WORDS = new Set([
    "asshole", "bastard", "bitch", "bullshit", "damn", "fucker",
    "fucking", "fuck", "shit", "shitty"
  ]);
  const initialState = {
    profile: null,
    shelf: [],
    progress: {},
    xp: 0,
    streak: 0,
    favorites: [],
    dnaResult: null,
    reservations: [],
    circles: [],
    notes: {},
    theme: "light"
  };
  const pageIds = new Set([
    "home", "discover", "matchmaker", "dna", "journeys", "syllabus",
    "book", "compare", "careers", "gems", "shelf", "challenges",
    "circles", "admin", "login", "profile", "access-denied", "404"
  ]);
  const protectedPages = new Set(["shelf", "challenges", "circles", "profile"]);
  const interests = [
    "Computer Science", "Artificial Intelligence", "Mathematics", "Physics",
    "Business", "Psychology", "History", "Literature", "Self-development",
    "Science & Technology", "Databases", "Operating Systems", "Cybersecurity",
    "Data Science", "Web Development"
  ];
  const DISCOVER_SUBJECT_TILES = [
    "Computer Science", "Artificial Intelligence", "Mathematics", "Physics",
    "Business", "Psychology", "History", "Literature", "Self-development",
    "Science & Technology"
  ];
  const DISCOVER_INTERESTS = [
    { label: "I love solving mysteries", subjects: ["Psychology", "History", "Science & Technology"], terms: ["problem solving", "case studies", "investigation", "historical"] },
    { label: "I want to learn coding", subjects: ["Computer Science", "Web Development"], terms: ["programming", "software engineering", "javascript", "algorithms", "coding"] },
    { label: "I want to understand human psychology", subjects: ["Psychology"], terms: ["behavior", "psychology", "decision-making"] },
    { label: "I want to improve communication", subjects: ["Business", "Psychology", "Self-development"], terms: ["communication", "persuasion", "leadership", "relationships", "writing"] },
    { label: "I want to become an entrepreneur", subjects: ["Business"], terms: ["entrepreneurship", "business models", "startup", "innovation"] },
    { label: "I want to prepare for competitive exams", subjects: ["Competitive Exams"], terms: ["competitive exams", "interview", "aptitude"] }
  ];
  const DISCOVER_PURPOSES = [
    { label: "Learn something new", value: "learn" },
    { label: "Improve academic performance", value: "academic" },
    { label: "Prepare for placements", value: "placements" },
    { label: "Develop career skills", value: "career" },
    { label: "Entertainment", value: "entertainment" },
    { label: "Personal development", value: "personal-growth" }
  ];
  const SHELF_TABS = [
    { id: "want-to-read", label: "Want to Read" },
    { id: "reading", label: "Currently Reading" },
    { id: "completed", label: "Completed" },
    { id: "favorites", label: "Favourites" },
    { id: "recommended", label: "Recommended for Me" }
  ];
  const MONTHLY_CHALLENGES = [
    { id: "technical-book", title: "Read one technical book", description: "Finish one technical title from the catalog.", target: 1, reward: 30, badge: "technical-reader" },
    { id: "new-subject", title: "Explore a new subject", description: "Start or finish a book outside your listed interests.", target: 1, reward: 20, badge: "curiosity-starter" },
    { id: "beginner-books", title: "Finish three beginner books", description: "Mark three Beginner-level books as completed.", target: 3, reward: 45, badge: "beginner-streak" },
    { id: "daily-pages", title: "Read 20 pages daily for 7 days", description: "Log at least 20 pages on seven separate days this month.", target: 7, reward: 40, badge: "daily-reader" }
  ];
  const TECHNICAL_SUBJECTS = new Set([
    "Computer Science", "Artificial Intelligence", "Mathematics", "Physics",
    "Science & Technology", "Databases", "Operating Systems", "Cybersecurity",
    "Data Science", "Web Development"
  ]);
  const CHALLENGE_BADGES = [
    { id: "first-finish", title: "First Finish", description: "Complete your first book." },
    { id: "pathfinder", title: "Pathfinder", description: "Complete a book in a reading journey." }
  ].concat(MONTHLY_CHALLENGES.map(function (challenge) {
    return {
      id: challenge.badge,
      title: challenge.title,
      description: challenge.description
    };
  }));
  const SAMPLE_LEADERBOARD = [
    { name: "Aisha · sample reader", xp: 520, streak: 12 },
    { name: "Mateo · sample reader", xp: 410, streak: 8 },
    { name: "Rin · sample reader", xp: 285, streak: 5 }
  ];
  const discoverState = {
    tab: "subject",
    subjects: [],
    interests: [],
    purposes: [],
    difficulties: [],
    availability: "all",
    maxPages: 1600,
    minRating: 0,
    search: "",
    sort: "recommended",
    view: "grid",
    mood: ""
  };
  const MATCHMAKER_QUESTIONS = [
    {
      key: "interest",
      prompt: "What are you curious about right now?",
      quickReplies: [
        { label: "Computer science & coding", value: "Computer Science programming software" },
        { label: "AI & data", value: "Artificial Intelligence data science machine learning" },
        { label: "People & psychology", value: "Psychology human behavior" },
        { label: "Business & entrepreneurship", value: "Business entrepreneurship" },
        { label: "Stories & history", value: "Literature History" }
      ]
    },
    {
      key: "level",
      prompt: "What reading level feels right for this topic?",
      quickReplies: [
        { label: "Beginner", value: "Beginner" },
        { label: "Intermediate", value: "Intermediate" },
        { label: "Advanced", value: "Advanced" },
        { label: "I’m not sure yet", value: "Not sure" }
      ]
    },
    {
      key: "knowledge",
      prompt: "What do you already know? This helps me judge the prerequisites.",
      quickReplies: [
        { label: "I’m new to this", value: "no prior knowledge" },
        { label: "I know some programming", value: "programming" },
        { label: "Python and basic math", value: "Python and basic math" },
        { label: "I have some experience", value: "some experience" }
      ]
    },
    {
      key: "goal",
      prompt: "What would you like this reading to help you do?",
      quickReplies: [
        { label: "Learn something new", value: "learn" },
        { label: "Do better academically", value: "academic" },
        { label: "Prepare for placements", value: "placements" },
        { label: "Build career skills", value: "career" },
        { label: "Read for fun", value: "entertainment" },
        { label: "Personal growth", value: "personal-growth" }
      ]
    },
    {
      key: "time",
      prompt: "How much time or reading depth are you looking for?",
      quickReplies: [
        { label: "Short · under 350 pages", value: "short" },
        { label: "Balanced · up to 650 pages", value: "balanced" },
        { label: "In-depth · any length", value: "deep" },
        { label: "No preference", value: "any" }
      ]
    },
    {
      key: "mood",
      prompt: "Finally, what kind of reading mood are you in?",
      quickReplies: [
        { label: "Curious", value: "Curious" },
        { label: "Focused", value: "Focused" },
        { label: "Inspired", value: "Inspired" },
        { label: "Relaxed", value: "Relaxed" },
        { label: "Adventurous", value: "Adventurous" }
      ]
    }
  ];
  const matchmakerSession = {
    started: false,
    busy: false,
    step: 0,
    preferences: null,
    results: [],
    readingOrder: [],
    compareIds: [],
    comparisonOpen: false
  };
  const DNA_PERSONALITIES = {
    explorer: {
      name: "The Knowledge Explorer",
      description: "You follow questions into unfamiliar territory, collecting perspectives and making surprising connections along the way.",
      strengths: ["Broad curiosity", "Connecting ideas across subjects", "Comfort with discovery"],
      subjects: ["Science & Technology", "History", "Physics", "Artificial Intelligence", "Literature"]
    },
    builder: {
      name: "The Practical Learner",
      description: "You learn by doing. Clear methods, useful examples, and ideas you can put into practice keep you engaged.",
      strengths: ["Learning through application", "Turning plans into action", "Building practical skills"],
      subjects: ["Computer Science", "Web Development", "Databases", "Operating Systems", "Business", "Cybersecurity"]
    },
    analyst: {
      name: "The Curious Researcher",
      description: "You enjoy following evidence, finding patterns, and understanding the structure behind a challenging idea.",
      strengths: ["Careful reasoning", "Noticing patterns", "Asking focused questions"],
      subjects: ["Artificial Intelligence", "Data Science", "Mathematics", "Physics", "Databases", "Computer Science"]
    },
    storyteller: {
      name: "The Creative Thinker",
      description: "You explore ideas through voices, experiences, and imaginative connections that give new perspectives room to grow.",
      strengths: ["Imaginative perspective-taking", "Sensitivity to voice and context", "Creative connections"],
      subjects: ["Literature", "History", "Psychology", "Science & Technology"]
    },
    reflector: {
      name: "The Career Builder",
      description: "You value reading that helps you reflect, set direction, and steadily develop skills for the work and life ahead.",
      strengths: ["Goal-oriented growth", "Reflection and self-direction", "Building confidence over time"],
      subjects: ["Business", "Self-development", "Competitive Exams", "Psychology", "Computer Science"]
    }
  };
  const DNA_RADAR_AXES = [
    { id: "explorer", label: "Explore" },
    { id: "analyst", label: "Research" },
    { id: "builder", label: "Practice" },
    { id: "storyteller", label: "Create" },
    { id: "reflector", label: "Career" }
  ];
  const dnaSession = { active: false, index: 0, answers: [], animating: false };
  const sections = Array.from(document.querySelectorAll(".page-section"));
  const mainContent = document.querySelector("#main-content");
  const appLoading = document.querySelector("#app-loading");
  const themeToggle = document.querySelector(".theme-toggle");
  const authNav = document.querySelector("#auth-nav");
  const adminLink = document.querySelector("#nav-admin");
  const toastRegion = document.querySelector("#toast-region");
  const onboardingModal = document.querySelector("#onboarding-modal");
  const resetModal = document.querySelector("#reset-modal");
  let state = loadThemeState();
  let users = [];
  let activeUser = null;
  let authReady = false;
  let lastRoute = "";
  let pendingRoute = "";
  let toastTimer = 0;
  let focusBeforeModal = null;
  let shelfActiveTab = "want-to-read";
  let shelfDragBookId = "";
  let shelfDragStatus = "";
  let shelfDragHandled = false;
  let shelfPointerBookId = "";
  let shelfPointerStatus = "";
  let selectedCareerId = "";
  let activeCircleId = "";
  let libraryAssistantGreeted = false;
  const recentlyUnlockedBadges = new Set();

  function readJson(key, fallback) {
    try {
      const saved = window.localStorage.getItem(key);
      return saved === null ? fallback : JSON.parse(saved);
    } catch (error) {
      console.error("Could not read " + key + " from localStorage.", error);
      return fallback;
    }
  }

  function writeJson(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      console.error("Could not save " + key + " to localStorage.", error);
      return false;
    }
  }

  function restoreAdminCatalog() {
      const saved = readJson(ADMIN_CATALOG_KEY, null);
      if (saved === null) {
        window.BOOKS = JSON.parse(JSON.stringify(ORIGINAL_CATALOG));
        return;
      }
      const valid = Array.isArray(saved) && saved.every(function (book) {
        return book && typeof book.id === "string" && typeof book.title === "string" &&
          typeof book.author === "string" && typeof book.subject === "string" &&
          book.copies && Number.isFinite(book.copies.total) &&
          Number.isFinite(book.copies.available) && Number.isFinite(book.copies.reserved);
      });
      if (!valid) {
        console.error("The saved demo catalog is invalid; restored the bundled catalog.");
        window.BOOKS = JSON.parse(JSON.stringify(ORIGINAL_CATALOG));
        return;
      }
      window.BOOKS = JSON.parse(JSON.stringify(saved));
    }

  function persistAdminCatalog(books) {
      const previous = window.BOOKS;
      window.BOOKS = books;
      if (writeJson(ADMIN_CATALOG_KEY, books)) return true;
      window.BOOKS = previous;
      return false;
    }

  function loadCommunityData() {
      const saved = readJson(COMMUNITY_KEY, {});
      if (!saved || typeof saved !== "object" || Array.isArray(saved)) {
        return { circles: [], posts: [], reviews: [], reports: [], hiddenContent: [] };
      }
      return {
        circles: Array.isArray(saved.circles) ? saved.circles : [],
        posts: Array.isArray(saved.posts) ? saved.posts : [],
        reviews: Array.isArray(saved.reviews) ? saved.reviews : [],
        reports: Array.isArray(saved.reports) ? saved.reports : [],
        hiddenContent: Array.isArray(saved.hiddenContent) ? saved.hiddenContent : []
      };
    }

  function saveCommunityData(community) {
      return writeJson(COMMUNITY_KEY, community);
    }

  function hasProfanity(value) {
      const words = normalizeMatchmakerText(value).split(" ");
      return words.some(function (word) { return PROFANITY_WORDS.has(word); });
    }

  function recordCatalogSearch(query) {
      const normalized = normalizeMatchmakerText(query);
      if (!normalized) return;
      const books = window.BOOKS || [];
      const match = books.find(function (book) {
        return normalizeMatchmakerText(book.title + " " + book.author).indexOf(normalized) !== -1;
      }) || books.find(function (book) {
        return normalized.indexOf(normalizeMatchmakerText(book.subject)) !== -1 ||
          normalizeMatchmakerText(book.subject).indexOf(normalized) !== -1;
      });
      const subject = match ? match.subject : "Other searches";
      const metrics = readJson(ADMIN_METRICS_KEY, { searches: {} });
      if (!metrics || typeof metrics !== "object" || Array.isArray(metrics)) {
        console.error("The saved demo analytics are invalid; starting fresh.");
        return;
      }
      if (!metrics.searches || typeof metrics.searches !== "object" || Array.isArray(metrics.searches)) {
        metrics.searches = {};
      }
      metrics.searches[subject] = (Number(metrics.searches[subject]) || 0) + 1;
      writeJson(ADMIN_METRICS_KEY, metrics);
  }

  function removeStoredValue(key) {
    try {
      window.localStorage.removeItem(key);
    } catch (error) {
      console.error("Could not remove " + key + " from localStorage.", error);
    }
  }

  function loadThemeState() {
    const saved = readJson(APP_STATE_KEY, {});
    if (!saved || typeof saved !== "object" || Array.isArray(saved)) {
      return { ...initialState };
    }
    return { ...initialState, theme: saved.theme === "dark" ? "dark" : "light" };
  }

  function normalizedEmail(email) {
    return String(email || "").trim().toLowerCase();
  }

  function userDataKey(email) {
    return "bv_data_" + normalizedEmail(email);
  }

  function validEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function showToast(message) {
    toastRegion.textContent = message;
    toastRegion.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toastRegion.classList.remove("is-visible");
    }, 3200);
  }

  function saveState() {
    writeJson(APP_STATE_KEY, { theme: state.theme });
    if (!activeUser) {
      window.BOOKVERSE_STATE = state;
      return;
    }

    const user = users.find(function (item) {
      return item.email === activeUser.email;
    });
    if (user && state.profile) {
      user.name = state.profile.name;
      user.profile = { ...state.profile };
      activeUser = user;
      writeJson(USERS_KEY, users);
    }

    writeJson(userDataKey(activeUser.email), {
      profile: state.profile,
      shelf: state.shelf,
      progress: state.progress,
      xp: state.xp,
      streak: state.streak,
      favorites: state.favorites,
      dnaResult: state.dnaResult,
      reservations: state.reservations,
      notes: state.notes,
      circles: state.circles
    });
    window.BOOKVERSE_STATE = state;
  }

  function applyTheme() {
    document.documentElement.dataset.theme = state.theme;
    themeToggle.setAttribute("aria-pressed", String(state.theme === "dark"));
    themeToggle.setAttribute(
      "aria-label",
      state.theme === "dark" ? "Switch to light theme" : "Switch to dark theme"
    );
    themeToggle.querySelector(".theme-icon").textContent = state.theme === "dark" ? "☀" : "☾";
    themeToggle.querySelector(".theme-label").textContent =
      state.theme === "dark" ? "Light mode" : "Dark mode";
  }

  function publicUser(user) {
    if (!user) return null;
    return {
      name: user.name,
      email: user.email,
      role: user.role,
      profile: user.profile ? { ...user.profile } : null
    };
  }

  function currentUser() {
    return publicUser(activeUser);
  }

  function createEmptyProfile(user) {
    return {
      name: user.name,
      interests: Array.isArray(user.interests) ? user.interests.slice() : [],
      readerType: user.role === "admin" ? "Librarian" : "Student",
      readingLevel: "Beginner",
      careerGoal: "",
      weeklyGoal: 90
    };
  }

  function loadUserState(user) {
    const stored = readJson(userDataKey(user.email), null);
    const saved = stored && typeof stored === "object" && !Array.isArray(stored) ? stored : {};
    const profile = saved.profile && typeof saved.profile === "object"
      ? { ...createEmptyProfile(user), ...saved.profile, name: user.name }
      : (user.profile ? { ...createEmptyProfile(user), ...user.profile, name: user.name } : createEmptyProfile(user));

    return {
      ...initialState,
      ...saved,
      profile: profile,
      shelf: Array.isArray(saved.shelf) ? saved.shelf : [],
      progress: saved.progress && typeof saved.progress === "object" ? saved.progress : {},
      xp: Number.isFinite(saved.xp) ? saved.xp : 0,
      streak: Number.isFinite(saved.streak) ? saved.streak : 0,
      favorites: Array.isArray(saved.favorites) ? saved.favorites : [],
      dnaResult: saved.dnaResult || null,
      reservations: Array.isArray(saved.reservations) ? saved.reservations : [],
      notes: saved.notes && typeof saved.notes === "object" ? saved.notes : {},
      circles: Array.isArray(saved.circles) ? saved.circles : [],
      theme: state.theme
    };
  }

  function demoStudentData() {
    return {
      profile: {
        name: "Demo Student",
        interests: ["Computer Science", "Artificial Intelligence", "Literature"],
        readerType: "Student",
        readingLevel: "Intermediate",
        careerGoal: "software-developer",
        weeklyGoal: 120
      },
      shelf: ["cs-clean-code", "ai-hands-on-ml", "self-atomic-habits"],
      favorites: ["ai-hands-on-ml"],
      progress: {
        "cs-clean-code": { status: "reading", percent: 45 },
        "ai-hands-on-ml": { status: "completed", percent: 100 },
        "self-atomic-habits": { status: "saved", percent: 0 }
      },
      xp: 240,
      streak: 7,
      dnaResult: { type: "analyst", name: "The Analyst" },
      reservations: [],
      notes: { "cs-clean-code": "Revisit the sections on meaningful names and functions." },
      circles: ["circle-code-and-coffee"]
    };
  }

  function sha256Fallback(message) {
    const constants = [
      0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
      0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
      0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
      0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
      0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
      0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
      0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
      0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
    ];
    const hash = [
      0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
      0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19
    ];
    const encoded = unescape(encodeURIComponent(message));
    const bytes = [];
    for (let i = 0; i < encoded.length; i += 1) bytes.push(encoded.charCodeAt(i));
    const bitLength = bytes.length * 8;
    bytes.push(0x80);
    while (bytes.length % 64 !== 56) bytes.push(0);
    const high = Math.floor(bitLength / 0x100000000);
    const low = bitLength >>> 0;
    [high >>> 24, high >>> 16, high >>> 8, high, low >>> 24, low >>> 16, low >>> 8, low]
      .forEach(function (byte) { bytes.push(byte & 0xff); });

    function rotateRight(value, amount) {
      return (value >>> amount) | (value << (32 - amount));
    }

    for (let offset = 0; offset < bytes.length; offset += 64) {
      const words = new Array(64);
      for (let i = 0; i < 16; i += 1) {
        const index = offset + i * 4;
        words[i] = ((bytes[index] << 24) | (bytes[index + 1] << 16) |
          (bytes[index + 2] << 8) | bytes[index + 3]) >>> 0;
      }
      for (let i = 16; i < 64; i += 1) {
        const x = words[i - 15];
        const y = words[i - 2];
        const sigma0 = rotateRight(x, 7) ^ rotateRight(x, 18) ^ (x >>> 3);
        const sigma1 = rotateRight(y, 17) ^ rotateRight(y, 19) ^ (y >>> 10);
        words[i] = (words[i - 16] + sigma0 + words[i - 7] + sigma1) >>> 0;
      }

      let a = hash[0], b = hash[1], c = hash[2], d = hash[3];
      let e = hash[4], f = hash[5], g = hash[6], h = hash[7];
      for (let i = 0; i < 64; i += 1) {
        const sum1 = rotateRight(e, 6) ^ rotateRight(e, 11) ^ rotateRight(e, 25);
        const choose = (e & f) ^ (~e & g);
        const temp1 = (h + sum1 + choose + constants[i] + words[i]) >>> 0;
        const sum0 = rotateRight(a, 2) ^ rotateRight(a, 13) ^ rotateRight(a, 22);
        const majority = (a & b) ^ (a & c) ^ (b & c);
        const temp2 = (sum0 + majority) >>> 0;
        h = g; g = f; f = e; e = (d + temp1) >>> 0;
        d = c; c = b; b = a; a = (temp1 + temp2) >>> 0;
      }
      hash[0] = (hash[0] + a) >>> 0; hash[1] = (hash[1] + b) >>> 0;
      hash[2] = (hash[2] + c) >>> 0; hash[3] = (hash[3] + d) >>> 0;
      hash[4] = (hash[4] + e) >>> 0; hash[5] = (hash[5] + f) >>> 0;
      hash[6] = (hash[6] + g) >>> 0; hash[7] = (hash[7] + h) >>> 0;
    }
    return hash.map(function (value) { return value.toString(16).padStart(8, "0"); }).join("");
  }

  // This client-side demo is not secure; real apps need a backend for authentication.
  async function hashPassword(password) {
    if (window.crypto && window.crypto.subtle && window.TextEncoder) {
      const bytes = new window.TextEncoder().encode(password);
      const digest = await window.crypto.subtle.digest("SHA-256", bytes);
      return Array.from(new Uint8Array(digest)).map(function (byte) {
        return byte.toString(16).padStart(2, "0");
      }).join("");
    }
    return sha256Fallback(password);
  }

  async function prepareUsers() {
    const existing = readJson(USERS_KEY, null);
    if (Array.isArray(existing) && existing.length) {
      users = existing.filter(function (user) {
        return user && validEmail(user.email) && user.passwordHash;
      });
    }
    if (!users.length) {
      const demos = Array.isArray(window.DEMO_USERS) ? window.DEMO_USERS : [];
      users = [];
      for (const demo of demos) {
        users.push({
          name: demo.name,
          email: normalizedEmail(demo.email),
          role: demo.role === "admin" ? "admin" : "member",
          passwordHash: await hashPassword(demo.password),
          interests: demo.interests.slice(),
          profile: createEmptyProfile(demo)
        });
      }
      writeJson(USERS_KEY, users);
    }

    const student = users.find(function (user) { return user.email === "student@bookverse.com"; });
    if (student && readJson(userDataKey(student.email), null) === null) {
      writeJson(userDataKey(student.email), demoStudentData());
    }
  }

  function storeSession(user) {
    writeJson(SESSION_KEY, { email: user.email });
    try {
      if (document.querySelector("#login-form [name=remember]").checked) {
        window.localStorage.setItem("bv_remember", user.email);
      } else {
        window.localStorage.removeItem("bv_remember");
      }
    } catch (error) {
      console.error("Could not save the remember-me preference.", error);
    }
  }

  function navigate(route) {
    const hash = "#/" + route.replace(/^\/+/, "");
    if (window.location.hash === hash) {
      routePage();
    } else {
      window.location.hash = hash;
    }
  }

  function finishAuthentication() {
    const destination = pendingRoute || "home";
    pendingRoute = "";
    navigate(destination);
  }

  async function login(email, password, options) {
    const normalized = normalizedEmail(email);
    const settings = options || {};
    if (!validEmail(normalized)) return { ok: false, error: "Enter a valid email address." };
    if (typeof password !== "string" || !password) return { ok: false, error: "Enter your password." };
    const user = users.find(function (item) { return item.email === normalized; });
    const passwordHash = await hashPassword(password);
    if (!user || user.passwordHash !== passwordHash) {
      return { ok: false, error: "Email or password didn't match." };
    }
    if (settings.demo && normalized === "student@bookverse.com" &&
        readJson(userDataKey(normalized), null) === null) {
      writeJson(userDataKey(normalized), demoStudentData());
    }

    activeUser = user;
    state = loadUserState(user);
    storeSession(user);
    saveState();
    applyTheme();
    renderAuthNav();
    renderGreeting();
    window.BOOKVERSE_STATE = state;
    if (settings.navigate !== false) {
      markOnboardingSeen();
      finishAuthentication();
    }
    return { ok: true, user: currentUser() };
  }

  async function signup(name, email, password, role, selectedInterests) {
    const normalized = normalizedEmail(email);
    const trimmedName = String(name || "").trim();
    if (trimmedName.length < 2) return { ok: false, error: "Enter your full name." };
    if (!validEmail(normalized)) return { ok: false, error: "Enter a valid email address." };
    if (typeof password !== "string" || password.length < 6) {
      return { ok: false, error: "Password must be at least 6 characters." };
    }
    if (users.some(function (user) { return user.email === normalized; })) {
      return { ok: false, error: "An account with that email already exists." };
    }
    const safeRole = role === "member" ? role : "member";
    const user = {
      name: trimmedName,
      email: normalized,
      role: safeRole,
      passwordHash: await hashPassword(password),
      interests: Array.isArray(selectedInterests) ? selectedInterests.slice() : [],
      profile: {
        name: trimmedName,
        interests: Array.isArray(selectedInterests) ? selectedInterests.slice() : [],
        readerType: "Student",
        readingLevel: "Beginner",
        careerGoal: "",
        weeklyGoal: 90
      }
    };
    users.push(user);
    writeJson(USERS_KEY, users);
    return login(normalized, password, { navigate: false });
  }

  function logout() {
    removeStoredValue(SESSION_KEY);
    pendingRoute = "";
    activeUser = null;
    state = { ...initialState, theme: state.theme };
    saveState();
    renderAuthNav();
    renderGreeting();
    window.BOOKVERSE_STATE = state;
    navigate("home");
    showToast("You have been logged out.");
  }

  function requireAuth(intendedRoute) {
    if (currentUser()) return true;
    pendingRoute = intendedRoute || currentPage();
    showToast("Please log in to continue");
    navigate("login");
    return false;
  }

  function requireAdmin() {
    const user = currentUser();
    if (!user) return requireAuth("admin");
    if (user.role === "admin") return true;
    showToast("Access denied");
    navigate("access-denied");
    return false;
  }

  function currentPage() {
    let path = window.location.hash.replace(/^#\/?/, "");
    path = path.split("?")[0];
    return path || "home";
  }

  function markOnboardingSeen() {
    writeJson(ONBOARDING_SEEN_KEY, true);
  }

  function maybeShowFirstVisitOnboarding(page) {
    if (page !== "home" || activeUser || readJson(ONBOARDING_SEEN_KEY, false) || !onboardingModal.hidden) return;
    renderInterestChips(document.querySelector("#onboarding-interests"), []);
    document.querySelector("#onboarding-level").value = "Beginner";
    document.querySelector("#onboarding-career").value = "";
    document.querySelector("[data-demo-onboarding]").hidden = false;
    openModal(onboardingModal);
  }

  function renderAuthNav() {
    while (authNav.firstChild) authNav.removeChild(authNav.firstChild);
    const user = currentUser();
    adminLink.hidden = !user || user.role !== "admin";

    if (!user) {
      const loginLink = document.createElement("a");
      loginLink.className = "auth-nav-link";
      loginLink.href = "#/login";
      loginLink.dataset.authMode = "login";
      loginLink.textContent = "Log in";
      const signupLink = document.createElement("a");
      signupLink.className = "auth-nav-link auth-nav-signup";
      signupLink.href = "#/login?mode=signup";
      signupLink.dataset.authMode = "signup";
      signupLink.textContent = "Sign up";
      authNav.append(loginLink, signupLink);
      return;
    }

    const wrapper = document.createElement("div");
    wrapper.className = "account-menu";
    const button = document.createElement("button");
    button.type = "button";
    button.className = "account-trigger";
    button.setAttribute("aria-expanded", "false");
    button.setAttribute("aria-haspopup", "true");
    button.setAttribute("aria-controls", "account-dropdown");
    button.dataset.accountToggle = "";
    const avatar = document.createElement("span");
    avatar.className = "account-avatar";
    avatar.textContent = user.name.split(/\s+/).map(function (part) { return part.charAt(0); }).join("").slice(0, 2).toUpperCase();
    const details = document.createElement("span");
    details.className = "account-details";
    const name = document.createElement("strong");
    name.textContent = user.name;
    const role = document.createElement("small");
    role.className = "role-badge";
    role.textContent = user.role === "admin" ? "LIBRARIAN" : "MEMBER";
    details.append(name, role);
    button.append(avatar, details);

    const dropdown = document.createElement("div");
    dropdown.className = "account-dropdown";
    dropdown.id = "account-dropdown";
    dropdown.hidden = true;
    const profileLink = document.createElement("a");
    profileLink.href = "#/profile";
    profileLink.textContent = "Profile";
    const shelfLink = document.createElement("a");
    shelfLink.href = "#/shelf";
    shelfLink.textContent = "My Shelf";
    const logoutButton = document.createElement("button");
    logoutButton.type = "button";
    logoutButton.dataset.logout = "";
    logoutButton.textContent = "Log out";
    dropdown.append(profileLink, shelfLink, logoutButton);
    wrapper.append(button, dropdown);
    authNav.appendChild(wrapper);
  }

  function renderGreeting() {
    const greeting = document.querySelector("#home-greeting");
    const user = currentUser();
    if (user) {
      greeting.textContent = "Welcome back, " + user.name;
      greeting.hidden = false;
    } else {
      greeting.textContent = "";
      greeting.hidden = true;
    }
  }

  function canonicalDnaId(dnaResult) {
    if (!dnaResult) return "";
    const raw = normalizeMatchmakerText(dnaResult.type || dnaResult.id || dnaResult.name);
    const ids = Object.keys(DNA_PERSONALITIES);
    return ids.find(function (id) {
      return raw === id || raw.includes(normalizeMatchmakerText(DNA_PERSONALITIES[id].name)) ||
        raw.includes(id) || (id === "explorer" && raw.includes("knowledge explorer")) ||
        (id === "builder" && raw.includes("practical learner")) ||
        (id === "analyst" && raw.includes("curious researcher")) ||
        (id === "storyteller" && raw.includes("creative thinker")) ||
        (id === "reflector" && raw.includes("career builder"));
    }) || "";
  }

  function dnaDisplayName(dnaResult) {
    const id = canonicalDnaId(dnaResult);
    return id ? DNA_PERSONALITIES[id].name : "";
  }

  function dnaShortName(dnaResult) {
    return dnaDisplayName(dnaResult).replace(/^The\s+/, "");
  }

  function recommendationDnaBoost(book, dnaResult) {
    const id = canonicalDnaId(dnaResult);
    return id && DNA_PERSONALITIES[id].subjects.indexOf(book.subject) !== -1 ? 4 : 0;
  }

  function recommendationReasons(book, profile, dnaResult) {
    const reasons = [];
    const chosenInterests = profile && Array.isArray(profile.interests) ? profile.interests : [];
    const subjectMatch = chosenInterests.find(function (interest) {
      return interest.toLowerCase() === book.subject.toLowerCase();
    });
    if (subjectMatch) reasons.push("Matches your interest in " + book.subject + ".");
    if (recommendationDnaBoost(book, dnaResult)) {
      reasons.push("Matches your " + dnaShortName(dnaResult) + " reading style in " + book.subject + ".");
    }

    const career = (window.CAREERS || []).find(function (item) {
      return profile && item.id === profile.careerGoal;
    });
    if (career && career.learningAreas.some(function (area) { return area.bookIds.includes(book.id); })) {
      reasons.push("Supports your " + career.title + " learning path.");
    }

    const hasPreferenceSignal = chosenInterests.length > 0 || Boolean(profile && profile.careerGoal) || Boolean(dnaResult);
    if (hasPreferenceSignal && profile && profile.readingLevel === book.difficulty) {
      reasons.push("Matches your " + book.difficulty.toLowerCase() + " reading level.");
    }
    if (!reasons.length) reasons.push("A reader favorite, rated " + Number(book.rating).toFixed(1) + " out of 5.");
    return reasons.slice(0, 2);
  }

  function createBookCard(book, why, className) {
    const card = document.createElement("article");
    card.className = className || "book-card";
    const cover = document.createElement("div");
    cover.className = "book-card-cover";
    cover.style.setProperty("--book-cover", book.coverColor || "#27435d");
    cover.setAttribute("aria-hidden", "true");
    const coverTitle = document.createElement("span");
    coverTitle.textContent = book.title;
    cover.appendChild(coverTitle);

    const body = document.createElement("div");
    body.className = "book-card-body";
    const heading = document.createElement("h3");
    const link = document.createElement("a");
    link.href = bookDetailHref(book.id);
    link.textContent = book.title;
    heading.appendChild(link);
    const author = document.createElement("p");
    author.className = "book-card-author";
    author.textContent = book.author;
    const badges = document.createElement("div");
    badges.className = "book-card-badges";
    if (card.classList.contains("discover-book-card")) {
      const difficultyBadge = document.createElement("span");
      difficultyBadge.className = "book-difficulty-badge";
      difficultyBadge.textContent = book.difficulty;
      const availabilityBadge = document.createElement("span");
      const availableCopies = Number(book.copies && book.copies.available) || 0;
      availabilityBadge.className = "book-availability-badge" + (availableCopies > 0 ? " is-available" : " is-checked-out");
      availabilityBadge.textContent = availableCopies > 0 ? "Available now" : "Checked out";
      badges.append(difficultyBadge, availabilityBadge);
    }
    const subject = document.createElement("p");
    subject.className = "book-card-subject";
    subject.textContent = book.subject;
    const rating = document.createElement("p");
    rating.className = "book-card-rating";
    rating.textContent = "★ " + Number(book.rating).toFixed(1) + " · " + book.difficulty;
    const reason = document.createElement("p");
    reason.className = "book-card-why";
    const reasonLabel = document.createElement("strong");
    reasonLabel.textContent = "Why this book? ";
    reason.append(reasonLabel, document.createTextNode(why));
    const availability = document.createElement("p");
    availability.className = "book-card-availability";
    availability.textContent = book.copies.available > 0
      ? book.copies.available + " available now"
      : "Currently checked out";
    if (badges.childElementCount) body.append(heading, author, badges, subject, rating, reason, availability);
    else body.append(heading, author, subject, rating, reason, availability);
    card.append(cover, body);
    return card;
  }

  function discoverSubjects() {
    return Array.from(new Set((window.BOOKS || []).map(function (book) { return book.subject; })))
      .sort(function (a, b) { return a.localeCompare(b); });
  }

  function discoverInterestMatches(book, interest) {
    const searchable = [
      book.title, book.subject, book.description,
      (book.tags || []).join(" "),
      (book.topicsCovered || []).join(" "),
      (book.learningOutcomes || []).join(" ")
    ].join(" ").toLowerCase();
    return interest.subjects.indexOf(book.subject) !== -1 ||
      interest.terms.some(function (term) { return searchable.includes(term); });
  }

  function discoverBookMatches(book) {
    const searchText = discoverState.search.trim().toLowerCase();
    if (searchText) {
      const searchable = [
        book.title, book.author, book.subject, book.description,
        (book.tags || []).join(" "),
        (book.topicsCovered || []).join(" ")
      ].join(" ").toLowerCase();
      if (!searchable.includes(searchText)) return false;
    }
    if (discoverState.subjects.length && discoverState.subjects.indexOf(book.subject) === -1) return false;
    if (discoverState.interests.length) {
      const selectedInterests = DISCOVER_INTERESTS.filter(function (item) {
        return discoverState.interests.indexOf(item.label) !== -1;
      });
      if (!selectedInterests.some(function (interest) { return discoverInterestMatches(book, interest); })) return false;
    }
    if (discoverState.purposes.length && !discoverState.purposes.some(function (purpose) {
      return (book.purposes || []).indexOf(purpose) !== -1;
    })) return false;
    if (discoverState.difficulties.length && discoverState.difficulties.indexOf(book.difficulty) === -1) return false;
    const availableCopies = Number(book.copies && book.copies.available) || 0;
    if (discoverState.availability === "available" && availableCopies <= 0) return false;
    if (discoverState.availability === "checked-out" && availableCopies > 0) return false;
    if (Number(book.pages) > discoverState.maxPages) return false;
    if ((Number(book.rating) || 0) < discoverState.minRating) return false;
    return true;
  }

  function discoverBookReason(book) {
    const reasons = [];
    if (discoverState.search) reasons.push("Matches your search for “" + discoverState.search.trim() + "”.");
    if (recommendationDnaBoost(book, state.dnaResult)) {
      reasons.push("Matches your " + dnaShortName(state.dnaResult) + " reading style in " + book.subject + ".");
    }
    if (discoverState.subjects.length) reasons.push("Matches the " + book.subject + " subject you selected.");
    if (discoverState.interests.length) {
      const interest = DISCOVER_INTERESTS.find(function (item) {
        return discoverState.interests.indexOf(item.label) !== -1 && discoverInterestMatches(book, item);
      });
      if (interest) reasons.push("Fits your interest: " + interest.label.toLowerCase() + ".");
    }
    if (discoverState.purposes.length) {
      const purpose = DISCOVER_PURPOSES.find(function (item) {
        return discoverState.purposes.indexOf(item.value) !== -1 && (book.purposes || []).indexOf(item.value) !== -1;
      });
      if (purpose) reasons.push("Supports your goal to " + purpose.label.toLowerCase() + ".");
    }
    if (discoverState.difficulties.indexOf(book.difficulty) !== -1) {
      reasons.push("Matches your " + book.difficulty.toLowerCase() + " difficulty selection.");
    }
    if (discoverState.mood && (book.moods || []).indexOf(discoverState.mood) !== -1) {
      reasons.push("A good fit for a " + discoverState.mood.toLowerCase() + " reading mood.");
    }
    if (!reasons.length) reasons.push("A reader favorite, rated " + Number(book.rating).toFixed(1) + " out of 5.");
    return reasons.slice(0, 2).join(" ");
  }

  function discoverSortedBooks() {
    const books = (window.BOOKS || []).filter(discoverBookMatches);
    books.sort(function (a, b) {
      if (discoverState.mood) {
        const aMood = (a.moods || []).indexOf(discoverState.mood) !== -1 ? 1 : 0;
        const bMood = (b.moods || []).indexOf(discoverState.mood) !== -1 ? 1 : 0;
        if (aMood !== bMood) return bMood - aMood;
      }
      if (discoverState.sort === "title") return a.title.localeCompare(b.title);
      if (discoverState.sort === "pages-asc") return Number(a.pages) - Number(b.pages);
      if (discoverState.sort === "pages-desc") return Number(b.pages) - Number(a.pages);
      if (discoverState.sort === "available") {
        return (Number(b.copies.available) > 0) - (Number(a.copies.available) > 0) ||
          Number(b.rating) - Number(a.rating);
      }
      if (discoverState.sort === "rating") return Number(b.rating) - Number(a.rating);
      const aScore = recommendationInterestBoost(a, state.profile, state.dnaResult) + (Number(a.rating) || 0) * 0.1;
      const bScore = recommendationInterestBoost(b, state.profile, state.dnaResult) + (Number(b.rating) || 0) * 0.1;
      return bScore - aScore || Number(b.rating) - Number(a.rating);
    });
    return books;
  }

  function makeDiscoverButton(label, className, attribute, value, pressed) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = className;
    button.textContent = label;
    button.dataset[attribute] = value;
    button.setAttribute("aria-pressed", String(pressed));
    return button;
  }

  function renderDiscoverControls() {
    const activeElement = document.activeElement;
    const activeId = activeElement && activeElement.id;
    const focusAttributes = [
      "data-discover-tab", "data-discover-subject-tile", "data-discover-interest",
      "data-discover-purpose", "data-discover-difficulty", "data-discover-mood",
      "data-discover-view"
    ];
    const focusAttribute = focusAttributes.find(function (attribute) {
      return activeElement && activeElement.hasAttribute(attribute);
    });
    const focusValue = focusAttribute ? activeElement.getAttribute(focusAttribute) : null;
    const subjects = discoverSubjects();
    const subjectTiles = document.querySelector("#discover-subject-tiles");
    subjectTiles.replaceChildren();
    DISCOVER_SUBJECT_TILES.forEach(function (subject) {
      const count = (window.BOOKS || []).filter(function (book) { return book.subject === subject; }).length;
      if (!count) return;
      const tile = makeDiscoverButton(subject, "discover-subject-tile", "discoverSubjectTile", subject,
        discoverState.subjects.indexOf(subject) !== -1);
      const label = document.createElement("strong");
      label.textContent = subject;
      const quantity = document.createElement("span");
      quantity.textContent = count + (count === 1 ? " book" : " books");
      tile.replaceChildren(label, quantity);
      subjectTiles.appendChild(tile);
    });

    const interestList = document.querySelector("#discover-interest-chips");
    interestList.replaceChildren();
    DISCOVER_INTERESTS.forEach(function (interest) {
      interestList.appendChild(makeDiscoverButton(
        interest.label, "discover-choice", "discoverInterest", interest.label,
        discoverState.interests.indexOf(interest.label) !== -1
      ));
    });

    const purposeList = document.querySelector("#discover-purpose-options");
    purposeList.replaceChildren();
    DISCOVER_PURPOSES.forEach(function (purpose) {
      purposeList.appendChild(makeDiscoverButton(
        purpose.label, "discover-choice", "discoverPurpose", purpose.value,
        discoverState.purposes.indexOf(purpose.value) !== -1
      ));
    });

    const difficultyList = document.querySelector("#discover-difficulty-options");
    const difficulties = ["Beginner", "Intermediate", "Advanced"];
    difficultyList.replaceChildren();
    difficulties.forEach(function (difficulty) {
      difficultyList.appendChild(makeDiscoverButton(
        difficulty, "discover-choice", "discoverDifficulty", difficulty,
        discoverState.difficulties.indexOf(difficulty) !== -1
      ));
    });

    const moodList = document.querySelector("#discover-mood-options");
    moodList.replaceChildren();
    (window.MOODS || []).forEach(function (mood) {
      moodList.appendChild(makeDiscoverButton(
        mood.name, "mood-choice", "discoverMood", mood.name, discoverState.mood === mood.name
      ));
    });
    if (discoverState.mood) {
      moodList.appendChild(makeDiscoverButton("Clear mood", "mood-choice mood-clear", "discoverMood", "", false));
    }

    const subjectFilters = document.querySelector("#discover-subject-filters");
    subjectFilters.replaceChildren();
    subjects.forEach(function (subject, index) {
      const label = document.createElement("label");
      label.className = "discover-checkbox";
      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.id = "discover-subject-filter-" + index;
      checkbox.dataset.discoverSubjectFilter = subject;
      checkbox.checked = discoverState.subjects.indexOf(subject) !== -1;
      const text = document.createElement("span");
      text.textContent = subject;
      label.append(checkbox, text);
      subjectFilters.appendChild(label);
    });

    const difficultyFilters = document.querySelector("#discover-difficulty-filters");
    difficultyFilters.replaceChildren();
    difficulties.forEach(function (difficulty, index) {
      const label = document.createElement("label");
      label.className = "discover-checkbox";
      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.id = "discover-difficulty-filter-" + index;
      checkbox.dataset.discoverDifficultyFilter = difficulty;
      checkbox.checked = discoverState.difficulties.indexOf(difficulty) !== -1;
      const text = document.createElement("span");
      text.textContent = difficulty;
      label.append(checkbox, text);
      difficultyFilters.appendChild(label);
    });

    document.querySelectorAll("[data-discover-tab]").forEach(function (tab) {
      const isActive = tab.dataset.discoverTab === discoverState.tab;
      tab.setAttribute("aria-selected", String(isActive));
      tab.tabIndex = isActive ? 0 : -1;
      document.querySelector("#" + tab.getAttribute("aria-controls")).hidden = !isActive;
    });
    document.querySelector("#discover-search").value = discoverState.search;
    document.querySelector("#discover-availability").value = discoverState.availability;
    document.querySelector("#discover-pages").value = String(discoverState.maxPages);
    document.querySelector("#discover-pages-value").textContent = String(discoverState.maxPages);
    document.querySelector("#discover-rating").value = String(discoverState.minRating);
    document.querySelector("#discover-rating-value").textContent = discoverState.minRating
      ? discoverState.minRating.toFixed(1) + "+"
      : "Any";
    document.querySelector("#discover-sort").value = discoverState.sort;
    document.querySelectorAll("[data-discover-view]").forEach(function (button) {
      button.setAttribute("aria-pressed", String(button.dataset.discoverView === discoverState.view));
    });
    if (activeId) {
      const replacement = document.getElementById(activeId);
      if (replacement) replacement.focus();
    } else if (focusAttribute) {
      const replacement = Array.from(document.querySelectorAll("[" + focusAttribute + "]")).find(function (element) {
        return element.getAttribute(focusAttribute) === focusValue;
      });
      if (replacement) replacement.focus();
    }
  }

  function renderDiscoverResults() {
    const results = document.querySelector("#discover-results");
    const emptyState = document.querySelector("#discover-empty");
    const books = discoverSortedBooks();
    results.replaceChildren();
    results.classList.toggle("view-list", discoverState.view === "list");
    results.classList.toggle("view-grid", discoverState.view === "grid");
    books.forEach(function (book) {
      results.appendChild(createBookCard(book, discoverBookReason(book), "book-card discover-book-card"));
    });
    document.querySelector("#discover-result-count").textContent =
      books.length + (books.length === 1 ? " book" : " books") + " found" +
      (discoverState.mood ? " · " + discoverState.mood + " mood ranking" : "");
    emptyState.hidden = books.length > 0;
    results.hidden = books.length === 0;
  }

  function resetDiscoverFilters() {
    discoverState.subjects = [];
    discoverState.interests = [];
    discoverState.purposes = [];
    discoverState.difficulties = [];
    discoverState.availability = "all";
    discoverState.maxPages = 1600;
    discoverState.minRating = 0;
    discoverState.search = "";
    discoverState.sort = "recommended";
    discoverState.view = "grid";
    discoverState.mood = "";
  }

  function renderDiscover(queryString) {
    const params = new URLSearchParams(queryString || "");
    const moodMode = params.get("mode") === "mood";
    if (params.has("q") || params.has("subject") || moodMode) {
      resetDiscoverFilters();
      discoverState.tab = "subject";
      const query = params.get("q") || "";
      const subject = params.get("subject") || "";
      if (params.has("q") || params.has("subject")) {
        const matchedSubject = discoverSubjects().find(function (item) {
          return item.toLowerCase() === (subject || query).trim().toLowerCase();
        });
        if (subject && matchedSubject) discoverState.subjects = [matchedSubject];
        else if (matchedSubject) discoverState.subjects = [matchedSubject];
        else discoverState.search = query || subject;
      }
    }
    const requestedMood = params.get("mood");
    if (requestedMood && (window.MOODS || []).some(function (mood) { return mood.name === requestedMood; })) {
      discoverState.mood = requestedMood;
    }
    document.querySelector(".discover-moods").classList.toggle("is-mode-target", moodMode);
    renderDiscoverControls();
    renderDiscoverResults();
  }

  function createMatchmakerPreferences() {
    return {
      interestText: "",
      subjects: [],
      level: "",
      knowledgeText: "",
      goalText: "",
      purpose: "",
      maxPages: 1600,
      timePreference: "any",
      mood: ""
    };
  }

  function normalizeMatchmakerText(value) {
    return String(value || "").toLowerCase().replace(/[^a-z0-9+#]+/g, " ").replace(/\s+/g, " ").trim();
  }

  function inferMatchmakerSubjects(text) {
    const query = normalizeMatchmakerText(text);
    const paddedQuery = " " + query + " ";
    const matches = [];
    (window.BOOKS || []).forEach(function (book) {
      const subject = normalizeMatchmakerText(book.subject);
      if (subject && query.includes(subject) && matches.indexOf(book.subject) === -1) matches.push(book.subject);
    });
    const aliases = [
      { subject: "Computer Science", terms: ["programming", "coding", "software", "algorithms", "computer science"] },
      { subject: "Artificial Intelligence", terms: ["ai", "artificial intelligence", "machine learning", "deep learning", "neural network"] },
      { subject: "Mathematics", terms: ["mathematics", "math", "calculus", "algebra", "discrete math"] },
      { subject: "Physics", terms: ["physics", "quantum", "cosmology"] },
      { subject: "Business", terms: ["business", "entrepreneur", "startup", "management", "marketing"] },
      { subject: "Psychology", terms: ["psychology", "human behavior", "human behaviour", "decision making", "cognition"] },
      { subject: "History", terms: ["history", "historical", "civilization"] },
      { subject: "Literature", terms: ["literature", "fiction", "novel", "story", "stories"] },
      { subject: "Self-development", terms: ["self development", "personal growth", "habits", "productivity"] },
      { subject: "Science & Technology", terms: ["science", "technology", "computing"] },
      { subject: "Databases", terms: ["database", "databases", "sql", "dbms"] },
      { subject: "Operating Systems", terms: ["operating system", "operating systems", "linux"] },
      { subject: "Cybersecurity", terms: ["cybersecurity", "cyber security", "information security", "security"] },
      { subject: "Data Science", terms: ["data science", "data analysis", "data analytics", "statistics", "analytics"] },
      { subject: "Web Development", terms: ["web development", "web design", "html", "css", "javascript", "frontend"] },
      { subject: "Competitive Exams", terms: ["competitive exam", "exam preparation", "placements", "technical interview", "gate"] }
    ];
    aliases.forEach(function (alias) {
      if (alias.terms.some(function (term) {
        return paddedQuery.includes(" " + normalizeMatchmakerText(term) + " ");
      }) &&
          matches.indexOf(alias.subject) === -1) {
        matches.push(alias.subject);
      }
    });
    return matches;
  }

  function matchmakerPurposeFromText(text) {
    const value = normalizeMatchmakerText(text);
    if (value === "learn" || value.includes("learn") || value.includes("understand")) return "learn";
    if (value === "academic" || value.includes("academic") || value.includes("grades") || value.includes("course")) return "academic";
    if (value === "placements" || value.includes("placement") || value.includes("interview") || value.includes("job")) return "placements";
    if (value === "career" || value.includes("career") || value.includes("professional")) return "career";
    if (value === "entertainment" || value.includes("fun") || value.includes("entertainment") || value.includes("fiction")) return "entertainment";
    if (value === "personal-growth" || value.includes("personal growth") || value.includes("self improvement") || value.includes("self development")) return "personal-growth";
    return "learn";
  }

  function applyMatchmakerAnswer(step, text, value) {
    const preferences = matchmakerSession.preferences;
    const answer = String(value || text || "").trim();
    if (step === "interest") {
      preferences.interestText = answer;
      preferences.subjects = inferMatchmakerSubjects(answer);
    } else if (step === "level") {
      const level = answer.toLowerCase();
      preferences.level = ["beginner", "intermediate", "advanced"].find(function (item) {
        return level.indexOf(item) !== -1;
      }) || "";
    } else if (step === "knowledge") {
      preferences.knowledgeText = answer;
    } else if (step === "goal") {
      preferences.goalText = answer;
      preferences.purpose = matchmakerPurposeFromText(answer);
    } else if (step === "time") {
      const timeValue = answer.toLowerCase();
      if (timeValue.indexOf("short") !== -1 || timeValue.indexOf("under 350") !== -1) {
        preferences.maxPages = 350;
        preferences.timePreference = "short";
      } else if (timeValue.indexOf("balanced") !== -1 || timeValue.indexOf("650") !== -1) {
        preferences.maxPages = 650;
        preferences.timePreference = "balanced";
      } else if (timeValue.indexOf("deep") !== -1 || timeValue.indexOf("in-depth") !== -1) {
        preferences.maxPages = 1600;
        preferences.timePreference = "in-depth";
      } else if (timeValue.indexOf("no preference") !== -1 || timeValue === "any") {
        preferences.maxPages = 1600;
        preferences.timePreference = "any";
      } else {
        const pageCount = timeValue.match(/(\d{2,4})\s*pages?/);
        const dailyMinutes = timeValue.match(/(\d{1,3})\s*minutes?\s*(a|per)?\s*day/);
        const weeklyHours = timeValue.match(/(\d{1,2})\s*hours?\s*(a|per)?\s*week/);
        preferences.maxPages = pageCount ? Math.max(100, Math.min(1600, Number(pageCount[1]))) :
          dailyMinutes ? 500 : weeklyHours ? 850 : 650;
        preferences.timePreference = pageCount ? "pages" : dailyMinutes ? "short-sessions" : weeklyHours ? "weekly" : "balanced";
      }
    } else if (step === "mood") {
      preferences.mood = (window.MOODS || []).map(function (mood) { return mood.name; }).find(function (mood) {
        return answer.toLowerCase().indexOf(mood.toLowerCase()) !== -1;
      }) || "";
    }
  }

  function matchmakerTextTerms(text) {
    const normalized = normalizeMatchmakerText(text);
    const stopWords = new Set([
      "about", "after", "also", "and", "are", "because", "book", "books", "build",
      "business", "computer", "data", "development", "for", "from", "help", "interested",
      "into", "learn", "like", "looking", "more", "need", "read", "reading", "science",
      "something", "that", "the", "this", "through", "want", "web", "with", "would", "your"
    ]);
    return new Set(normalized.split(" ").filter(function (word) {
      return word.length > 2 && !stopWords.has(word);
    }));
  }

  function scoreMatchmakerBook(book, preferences, dnaResult) {
    const prefs = preferences || createMatchmakerPreferences();
    const reasons = [];
    let score = 0;
    const interestAndGoal = [prefs.interestText, prefs.goalText].join(" ");
    const wantedSubjects = (prefs.subjects || []).concat(inferMatchmakerSubjects(prefs.goalText));
    const subjectMatch = wantedSubjects.indexOf(book.subject) !== -1;
    if (subjectMatch) {
      score += 12;
      reasons.push("Matches your interest in " + book.subject + ".");
    }
    const dnaBoost = recommendationDnaBoost(book, dnaResult);
    if (dnaBoost) {
      score += dnaBoost;
      reasons.push("Matches your " + dnaShortName(dnaResult) + " reading style in " + book.subject + ".");
    }

    const wantedTerms = matchmakerTextTerms(interestAndGoal);
    const normalizedInterest = normalizeMatchmakerText(interestAndGoal);
    const bookTerms = (book.tags || []).concat(book.topicsCovered || []);
    const matchedTerms = bookTerms.filter(function (term, index) {
      if (bookTerms.indexOf(term) !== index) return false;
      const normalizedTerm = normalizeMatchmakerText(term);
      if (!normalizedTerm) return false;
      if (normalizedInterest.includes(normalizedTerm)) return true;
      return normalizedTerm.split(" ").some(function (word) {
        return word.length > 2 && wantedTerms.has(word);
      });
    }).filter(function (term, index, terms) {
      const current = normalizeMatchmakerText(term);
      return !terms.some(function (other, otherIndex) {
        const candidate = normalizeMatchmakerText(other);
        return index !== otherIndex && candidate.length > current.length && candidate.includes(current);
      });
    });
    if (matchedTerms.length) {
      score += Math.min(9, matchedTerms.length * 3);
      reasons.push("Covers related ideas such as " + matchedTerms.slice(0, 2).join(" and ") + ".");
    }

    const levelRanks = { Beginner: 1, Intermediate: 2, Advanced: 3 };
    if (prefs.level && levelRanks[book.difficulty]) {
      const distance = Math.abs(levelRanks[prefs.level] - levelRanks[book.difficulty]);
      if (distance === 0) {
        score += 2;
        reasons.push("Its " + book.difficulty.toLowerCase() + " level matches your preference.");
      } else if (distance === 1) {
        score += 1;
        reasons.push("It offers a manageable step from your " + prefs.level.toLowerCase() + " preference.");
      } else {
        score -= 1;
      }
    }

    if (prefs.purpose && (book.purposes || []).indexOf(prefs.purpose) !== -1) {
      score += 2;
      reasons.push("Supports your goal to " + prefs.purpose.replace("-", " ") + ".");
    }
    if (prefs.mood && (book.moods || []).indexOf(prefs.mood) !== -1) {
      score += 1;
      reasons.push("Fits a " + prefs.mood.toLowerCase() + " reading mood.");
    }

    const priorTerms = matchmakerTextTerms(prefs.knowledgeText);
    const prerequisites = book.prerequisites || [];
    const prerequisiteText = normalizeMatchmakerText(prerequisites.join(" "));
    const knowsNoPrerequisites = /no prior knowledge|new to this|no experience|none/.test(normalizeMatchmakerText(prefs.knowledgeText));
    const hasNoPrerequisites = !prerequisites.length || /no prerequisites|no prior experience required/.test(prerequisiteText);
    if (knowsNoPrerequisites && hasNoPrerequisites) {
      score += 1;
      reasons.push("The catalog lists no prerequisites.");
    } else if (knowsNoPrerequisites && book.difficulty === "Beginner") {
      score += 1;
      reasons.push("Its beginner level is a gentle entry point.");
    } else if (knowsNoPrerequisites) {
      score -= 2;
    } else if (!knowsNoPrerequisites && priorTerms.size && prerequisites.length) {
      const prerequisiteTerms = matchmakerTextTerms(prerequisiteText);
      const knowledgeMatch = Array.from(priorTerms).some(function (term) { return prerequisiteTerms.has(term); });
      if (knowledgeMatch) {
        score += 1;
        reasons.push("Builds on knowledge you already have.");
      } else if (!hasNoPrerequisites) {
        score -= 1;
      }
    }

    if (prefs.timePreference === "in-depth") {
      if (Number(book.pages) >= 500) {
        score += 1;
        reasons.push("Offers the depth you are looking for.");
      }
    } else if (prefs.timePreference && prefs.timePreference !== "any") {
      if (Number(book.pages) <= Number(prefs.maxPages || 1600)) {
        score += 1;
        reasons.push("Fits your preferred reading length.");
      } else {
        score -= 1;
      }
    }

    const availableCopies = Number(book.copies && book.copies.available) || 0;
    if (availableCopies > 0) {
      score += 1;
      reasons.push("Available to borrow now.");
    } else {
      score -= 1;
      reasons.push("Currently checked out; availability can change.");
    }

    if (!reasons.length) reasons.push("A reader favorite, rated " + Number(book.rating).toFixed(1) + " out of 5.");
    return { score: score + (Number(book.rating) || 0) * 0.1, reasons: reasons.slice(0, 4) };
  }

  function recommendMatchmakerBooks(preferences, dnaResult) {
    return (window.BOOKS || []).map(function (book) {
      const match = scoreMatchmakerBook(book, preferences, dnaResult);
      return { book: book, score: match.score, why: match.reasons.join(" ") };
    }).sort(function (a, b) {
      return b.score - a.score || Number(b.book.rating) - Number(a.book.rating);
    }).slice(0, 5);
  }

  // Keep the local recommendation provider swappable for a future LLM-backed implementation.
  const matchmakerRecommendationProvider = {
    recommend: recommendMatchmakerBooks
  };

  function appendMatchmakerMessage(role, text) {
    const message = document.createElement("div");
    message.className = "matchmaker-message " + (role === "user" ? "is-user" : "is-assistant");
    const label = document.createElement("span");
    label.className = "matchmaker-message-label";
    label.textContent = role === "user" ? "You" : "BOOKVERSE";
    const bubble = document.createElement("p");
    bubble.textContent = text;
    message.append(label, bubble);
    const log = document.querySelector("#matchmaker-chat-log");
    log.appendChild(message);
    log.scrollTop = log.scrollHeight;
    return message;
  }

  function setMatchmakerStepState() {
    document.querySelectorAll("[data-matchmaker-step]").forEach(function (item) {
      const step = Number(item.dataset.matchmakerStep);
      item.classList.toggle("is-complete", step < matchmakerSession.step);
      item.classList.toggle("is-current", step === matchmakerSession.step && matchmakerSession.step < MATCHMAKER_QUESTIONS.length);
      if (step === matchmakerSession.step && matchmakerSession.step < MATCHMAKER_QUESTIONS.length) {
        item.setAttribute("aria-current", "step");
      } else {
        item.removeAttribute("aria-current");
      }
    });
  }

  function renderMatchmakerQuestion() {
    const question = MATCHMAKER_QUESTIONS[matchmakerSession.step];
    if (!question) {
      finishMatchmakerConversation();
      return;
    }
    appendMatchmakerMessage("assistant", question.prompt);
    const replies = document.querySelector("#matchmaker-replies");
    replies.replaceChildren();
    question.quickReplies.forEach(function (reply) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "matchmaker-reply";
      button.textContent = reply.label;
      button.dataset.matchmakerAnswer = reply.value;
      button.dataset.matchmakerLabel = reply.label;
      replies.appendChild(button);
    });
    document.querySelector("#matchmaker-input-form").hidden = false;
    document.querySelector("#matchmaker-input").placeholder =
      question.key === "time" ? "e.g. 250 pages or 20 minutes a day…" : "Or type your own answer…";
    document.querySelector("#matchmaker-input-error").textContent = "";
    setMatchmakerStepState();
    matchmakerSession.busy = false;
  }

  function showMatchmakerTyping(callback) {
    matchmakerSession.busy = true;
    document.querySelector("#matchmaker-replies").replaceChildren();
    document.querySelector("#matchmaker-input-form").hidden = true;
    const typing = document.createElement("div");
    typing.className = "matchmaker-typing";
    typing.setAttribute("role", "status");
    typing.setAttribute("aria-label", "The book matchmaker is typing");
    typing.innerHTML = "<span></span><span></span><span></span>";
    document.querySelector("#matchmaker-chat-log").appendChild(typing);
    document.querySelector("#matchmaker-chat-log").scrollTop =
      document.querySelector("#matchmaker-chat-log").scrollHeight;
    window.setTimeout(function () {
      typing.remove();
      callback();
    }, 420);
  }

  function submitMatchmakerAnswer(displayText, value) {
    if (matchmakerSession.busy) return;
    const question = MATCHMAKER_QUESTIONS[matchmakerSession.step];
    if (!question) return;
    document.querySelector("#matchmaker-input-error").textContent = "";
    appendMatchmakerMessage("user", displayText);
    applyMatchmakerAnswer(question.key, displayText, value);
    matchmakerSession.step += 1;
    setMatchmakerStepState();
    if (matchmakerSession.step < MATCHMAKER_QUESTIONS.length) {
      showMatchmakerTyping(renderMatchmakerQuestion);
    } else {
      showMatchmakerTyping(finishMatchmakerConversation);
    }
  }

  function matchmakerReadingOrder(results) {
    const difficultyRank = { Beginner: 1, Intermediate: 2, Advanced: 3 };
    return results.slice().sort(function (a, b) {
      const levelDifference = (difficultyRank[a.book.difficulty] || 2) - (difficultyRank[b.book.difficulty] || 2);
      if (levelDifference) return levelDifference;
      const prerequisiteDifference = (a.book.prerequisites || []).length - (b.book.prerequisites || []).length;
      return prerequisiteDifference || b.score - a.score;
    });
  }

  function hasMatchmakerPrerequisites(book) {
    const text = normalizeMatchmakerText((book.prerequisites || []).join(" "));
    const explicitlyNoPrerequisites = text.includes("no prerequisites") || /no prior [a-z ]+ required/.test(text);
    return Boolean(text) && !explicitlyNoPrerequisites;
  }

  function buildMatchmakerResultCard(result, index) {
    const book = result.book;
    const card = document.createElement("article");
    card.className = "matchmaker-result-card";
    const cover = document.createElement("div");
    cover.className = "matchmaker-result-cover";
    cover.style.setProperty("--book-cover", book.coverColor || "#27435d");
    cover.setAttribute("aria-hidden", "true");
    const coverTitle = document.createElement("span");
    coverTitle.textContent = book.title;
    cover.appendChild(coverTitle);

    const content = document.createElement("div");
    content.className = "matchmaker-result-content";
    const ordinal = document.createElement("span");
    ordinal.className = "matchmaker-result-number";
    ordinal.textContent = "MATCH " + String(index + 1).padStart(2, "0");
    const heading = document.createElement("h3");
    const title = document.createElement("a");
    title.href = bookDetailHref(book.id);
    title.textContent = book.title;
    heading.appendChild(title);
    const author = document.createElement("p");
    author.className = "matchmaker-result-author";
    author.textContent = book.author;
    const metadata = document.createElement("div");
    metadata.className = "matchmaker-result-badges";
    const difficulty = document.createElement("span");
    difficulty.className = "matchmaker-level-badge";
    difficulty.textContent = book.difficulty;
    const copiesAvailable = Number(book.copies && book.copies.available) || 0;
    const availability = document.createElement("span");
    availability.className = "matchmaker-availability-badge" + (copiesAvailable > 0 ? " is-available" : " is-checked-out");
    availability.textContent = copiesAvailable > 0
      ? copiesAvailable + (copiesAvailable === 1 ? " copy available" : " copies available")
      : "Currently checked out";
    metadata.append(difficulty, availability);

    const why = document.createElement("p");
    why.className = "matchmaker-why";
    const whyLabel = document.createElement("strong");
    whyLabel.textContent = "WHY this book? ";
    why.append(whyLabel, document.createTextNode(result.why));
    const topics = document.createElement("div");
    topics.className = "matchmaker-book-detail";
    const topicsHeading = document.createElement("h4");
    topicsHeading.textContent = "Topics covered";
    const topicsList = document.createElement("ul");
    (book.topicsCovered || []).forEach(function (topic) {
      const item = document.createElement("li");
      item.textContent = topic;
      topicsList.appendChild(item);
    });
    topics.append(topicsHeading, topicsList);

    const prerequisites = document.createElement("div");
    prerequisites.className = "matchmaker-book-detail matchmaker-prerequisites";
    const prerequisitesHeading = document.createElement("h4");
    prerequisitesHeading.textContent = "Prerequisites";
    const prerequisitesText = document.createElement("p");
    prerequisitesText.textContent = (book.prerequisites || []).length
      ? book.prerequisites.join(" ")
      : "No prerequisites listed in the catalog.";
    prerequisites.append(prerequisitesHeading, prerequisitesText);

    const actions = document.createElement("div");
    actions.className = "matchmaker-result-actions";
    const addButton = document.createElement("button");
    addButton.type = "button";
    addButton.className = "matchmaker-add-button";
    addButton.dataset.matchmakerAdd = book.id;
    const alreadyOnShelf = Array.isArray(state.shelf) && state.shelf.indexOf(book.id) !== -1;
    addButton.textContent = alreadyOnShelf ? "On my shelf" : "Add to shelf";
    addButton.disabled = alreadyOnShelf;
    const compareButton = document.createElement("button");
    compareButton.type = "button";
    compareButton.className = "matchmaker-compare-button";
    compareButton.dataset.matchmakerCompare = book.id;
    const isCompared = matchmakerSession.compareIds.indexOf(book.id) !== -1;
    compareButton.textContent = isCompared ? "Selected to compare" : "Compare";
    compareButton.setAttribute("aria-pressed", String(isCompared));
    actions.append(addButton, compareButton);
    content.append(ordinal, heading, author, metadata, why, topics, prerequisites, actions);
    card.append(cover, content);
    return card;
  }

  function renderMatchmakerComparison() {
    const tray = document.querySelector("#matchmaker-compare-tray");
    const openButton = document.querySelector("#matchmaker-open-compare");
    const comparison = document.querySelector("#matchmaker-comparison");
    const selected = matchmakerSession.compareIds.map(function (id) {
      return (window.BOOKS || []).find(function (book) { return book.id === id; });
    }).filter(Boolean);
    tray.hidden = selected.length === 0;
    openButton.disabled = selected.length !== 2;
    document.querySelector("#matchmaker-compare-hint").textContent = selected.length === 2
      ? "Two books selected. Compare their catalog details side by side."
      : "Choose one more book using a Compare button below a match.";
    comparison.hidden = !(matchmakerSession.comparisonOpen && selected.length === 2);
    document.querySelectorAll("[data-matchmaker-compare]").forEach(function (button) {
      const selectedBook = matchmakerSession.compareIds.indexOf(button.dataset.matchmakerCompare) !== -1;
      button.textContent = selectedBook ? "Selected to compare" : "Compare";
      button.setAttribute("aria-pressed", String(selectedBook));
    });
    if (comparison.hidden) {
      comparison.replaceChildren();
      return;
    }

    const table = document.createElement("table");
    table.className = "matchmaker-compare-table";
    const caption = document.createElement("caption");
    caption.className = "sr-only";
    caption.textContent = "Comparison of selected book details";
    const head = document.createElement("thead");
    const headRow = document.createElement("tr");
    const detailHeading = document.createElement("th");
    detailHeading.scope = "col";
    detailHeading.textContent = "Book detail";
    headRow.appendChild(detailHeading);
    selected.forEach(function (book) {
      const heading = document.createElement("th");
      heading.scope = "col";
      heading.textContent = book.title;
      headRow.appendChild(heading);
    });
    head.appendChild(headRow);
    const body = document.createElement("tbody");
    const rows = [
      ["Author", function (book) { return book.author; }],
      ["Difficulty", function (book) { return book.difficulty; }],
      ["Topics covered", function (book) { return (book.topicsCovered || []).join(", "); }],
      ["Prerequisites", function (book) { return (book.prerequisites || []).join(" ") || "No prerequisites listed in the catalog."; }],
      ["Availability", function (book) {
        const available = Number(book.copies && book.copies.available) || 0;
        return available > 0 ? available + " available" : "Currently checked out";
      }]
    ];
    rows.forEach(function (row) {
      const tableRow = document.createElement("tr");
      const rowHeading = document.createElement("th");
      rowHeading.scope = "row";
      rowHeading.textContent = row[0];
      tableRow.appendChild(rowHeading);
      selected.forEach(function (book) {
        const cell = document.createElement("td");
        cell.textContent = row[1](book);
        tableRow.appendChild(cell);
      });
      body.appendChild(tableRow);
    });
    table.append(caption, head, body);
    comparison.replaceChildren(table);
  }

  function renderMatchmakerResults() {
    const resultsContainer = document.querySelector("#matchmaker-results");
    resultsContainer.replaceChildren();
    matchmakerSession.results.forEach(function (result, index) {
      resultsContainer.appendChild(buildMatchmakerResultCard(result, index));
    });
    matchmakerSession.readingOrder = matchmakerReadingOrder(matchmakerSession.results);
    const orderList = document.querySelector("#matchmaker-order-list");
    orderList.replaceChildren();
    matchmakerSession.readingOrder.forEach(function (result) {
      const item = document.createElement("li");
      const link = document.createElement("a");
      link.href = bookDetailHref(result.book.id);
      link.textContent = result.book.title;
      const detail = document.createElement("span");
      detail.textContent = result.book.difficulty + " · " +
        (hasMatchmakerPrerequisites(result.book) ? "check stated prerequisites" : "no prerequisites listed");
      item.append(link, detail);
      orderList.appendChild(item);
    });
    const preferences = matchmakerSession.preferences;
    const summaryParts = [];
    if (preferences.interestText) summaryParts.push(preferences.interestText);
    if (preferences.level) summaryParts.push(preferences.level.toLowerCase() + " reading level");
    if (preferences.purpose) summaryParts.push(preferences.purpose.replace("-", " ") + " goal");
    if (preferences.mood) summaryParts.push(preferences.mood.toLowerCase() + " mood");
    document.querySelector("#matchmaker-answer-summary").textContent = summaryParts.length
      ? "Ranked from your answers: " + summaryParts.join("; ") + "."
      : "Ranked using your answers and the books’ catalog details.";
    document.querySelector("#matchmaker-journey-status").textContent = "";
    document.querySelector("#matchmaker-start-journey").disabled = false;
    document.querySelector("#matchmaker-start-journey").textContent = "Start journey →";
    document.querySelector("#matchmaker-answer").hidden = false;
    renderMatchmakerComparison();
  }

  async function finishMatchmakerConversation() {
    const inputError = document.querySelector("#matchmaker-input-error");
    inputError.textContent = "";
    try {
      const recommendations = await matchmakerRecommendationProvider.recommend(
        matchmakerSession.preferences, state.dnaResult
      );
      if (!Array.isArray(recommendations) || recommendations.length < 3) {
        throw new Error("The recommendation provider returned fewer than three books.");
      }
      matchmakerSession.results = recommendations.slice(0, 5);
      matchmakerSession.busy = false;
      appendMatchmakerMessage("assistant", "I’ve matched your answers with books in the collection. Here is a suggested route through them.");
      document.querySelector("#matchmaker-replies").replaceChildren();
      document.querySelector("#matchmaker-input-form").hidden = true;
      setMatchmakerStepState();
      renderMatchmakerResults();
      document.querySelector("#matchmaker-answer-heading").focus();
    } catch (error) {
      console.error("Could not generate book matches.", error);
      matchmakerSession.busy = false;
      document.querySelector("#matchmaker-replies").replaceChildren();
      appendMatchmakerMessage("assistant", "I couldn’t create the shortlist just now. You can restart the conversation and try again.");
      document.querySelector("#matchmaker-input-form").hidden = true;
    }
  }

  function startMatchmaker() {
    matchmakerSession.started = true;
    matchmakerSession.busy = false;
    matchmakerSession.step = 0;
    matchmakerSession.preferences = createMatchmakerPreferences();
    matchmakerSession.results = [];
    matchmakerSession.readingOrder = [];
    matchmakerSession.compareIds = [];
    matchmakerSession.comparisonOpen = false;
    document.querySelector("#matchmaker-chat-log").replaceChildren();
    document.querySelector("#matchmaker-answer").hidden = true;
    document.querySelector("#matchmaker-input-form").hidden = true;
    document.querySelector("#matchmaker-input-form").reset();
    document.querySelector("#matchmaker-input-error").textContent = "";
    document.querySelector("#matchmaker-journey-status").textContent = "";
    appendMatchmakerMessage("assistant", "Hello! I’ll ask six quick questions, then shortlist books using only the library catalog.");
    setMatchmakerStepState();
    showMatchmakerTyping(renderMatchmakerQuestion);
  }

  function addMatchmakerBookToShelf(bookId) {
    if (!addBookToShelf(bookId)) return;
    const button = document.querySelector('[data-matchmaker-add="' + bookId + '"]');
    if (button) {
      button.textContent = "On my shelf";
      button.disabled = true;
    }
    showToast("Added to your shelf.");
  }

  function toggleMatchmakerComparison(bookId) {
    const selectedIndex = matchmakerSession.compareIds.indexOf(bookId);
    if (selectedIndex !== -1) {
      matchmakerSession.compareIds.splice(selectedIndex, 1);
    } else if (matchmakerSession.compareIds.length >= 2) {
      showToast("Choose up to two books to compare.");
      return;
    } else {
      matchmakerSession.compareIds.push(bookId);
    }
    matchmakerSession.comparisonOpen = false;
    renderMatchmakerComparison();
  }

  function startMatchmakerReadingJourney() {
    const order = matchmakerSession.readingOrder.map(function (result) { return result.book.id; });
    if (!order.length) return;
    if (!state.progress || typeof state.progress !== "object") state.progress = {};
    state.progress = {
      ...state.progress,
      "matchmaker-reading-order": {
        started: true,
        bookIds: order,
        currentBookId: order[0],
        startedAt: new Date().toISOString()
      }
    };
    saveState();
    document.querySelector("#matchmaker-journey-status").textContent =
      "Your reading journey has started with " + matchmakerSession.readingOrder[0].book.title + ".";
    const button = document.querySelector("#matchmaker-start-journey");
    button.textContent = "Journey started";
    button.disabled = true;
    showToast("Your recommended reading journey has started.");
  }

  function ensureMatchmakerStarted() {
    if (!matchmakerSession.started) startMatchmaker();
  }

  function homeRecommendationBooks() {
    const books = (window.BOOKS || []).slice();
    const profile = state.profile || {};
    const dnaResult = state.dnaResult;
    const hasPreferences = (Array.isArray(profile.interests) && profile.interests.length > 0) ||
      Boolean(profile.careerGoal) || Boolean(dnaResult);
    const shelfIds = new Set(Array.isArray(state.shelf) ? state.shelf : []);
    const candidates = books.filter(function (book) { return !shelfIds.has(book.id); });

    candidates.sort(function (a, b) {
      const aRating = Number(a.rating) || 0;
      const bRating = Number(b.rating) || 0;
      if (!hasPreferences) return bRating - aRating;
      const aScore = recommendationInterestBoost(a, profile, dnaResult) + recommendationReasons(a, profile, dnaResult).length * 0.1;
      const bScore = recommendationInterestBoost(b, profile, dnaResult) + recommendationReasons(b, profile, dnaResult).length * 0.1;
      return bScore - aScore || bRating - aRating;
    });
    return { books: candidates.slice(0, 6), personalized: hasPreferences };
  }

  function renderHome() {
    const catalog = Array.isArray(window.BOOKS) ? window.BOOKS : [];
    const recommendation = homeRecommendationBooks();
    const recommendedList = document.querySelector("#recommended-list");
    const recommendationContext = document.querySelector("#recommendation-context");
    recommendedList.replaceChildren();
    recommendationContext.textContent = recommendation.personalized
      ? "Picked using your interests, Book DNA, and reading goals."
      : "Popular picks to get your next reading adventure started.";
    recommendation.books.forEach(function (book) {
      const reasons = recommendationReasons(book, state.profile, state.dnaResult);
      recommendedList.appendChild(createBookCard(book, reasons.join(" ")));
    });
    if (!recommendation.books.length) {
      recommendedList.appendChild(element(
        "p",
        "home-empty-state",
        "No new recommendations right now. Browse Discover to explore the full collection."
      ));
    }

    const hiddenGems = catalog.filter(function (book) { return book.isHiddenGem; })
      .sort(function (a, b) { return Number(b.rating) - Number(a.rating); })
      .slice(0, 4);
    const gemsList = document.querySelector("#hidden-gems-list");
    gemsList.replaceChildren();
    hiddenGems.forEach(function (book) {
      const card = document.createElement("article");
      card.className = "gem-card";
      const detail = document.createElement("div");
      const label = document.createElement("div");
      label.className = "gem-card-top";
      label.textContent = "Hidden gem";
      const title = document.createElement("h3");
      const link = document.createElement("a");
      link.href = bookDetailHref(book.id);
      link.textContent = book.title;
      link.style.color = "inherit";
      link.style.textDecoration = "none";
      title.appendChild(link);
      const author = document.createElement("p");
      author.className = "gem-card-author";
      author.textContent = book.author;
      detail.append(label, title, author);
      const reason = document.createElement("p");
      reason.className = "gem-card-why";
      const whyLabel = document.createElement("strong");
      whyLabel.textContent = "Why this book? ";
      reason.append(whyLabel, document.createTextNode(book.gemReason || book.description));
      card.append(detail, reason);
      gemsList.appendChild(card);
    });
    if (!hiddenGems.length) {
      gemsList.appendChild(element("p", "home-empty-state", "No hidden gems are listed right now. Check back after the catalog is updated."));
    }

    const subjectCounts = new Map();
    catalog.forEach(function (book) {
      subjectCounts.set(book.subject, (subjectCounts.get(book.subject) || 0) + 1);
    });
    const trending = Array.from(subjectCounts.entries())
      .sort(function (a, b) { return b[1] - a[1] || a[0].localeCompare(b[0]); })
      .slice(0, 7);
    const trendingList = document.querySelector("#trending-subjects");
    trendingList.replaceChildren();
    trending.forEach(function (entry) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "trending-subject";
      button.dataset.subject = entry[0];
      button.append(document.createTextNode(entry[0]));
      const count = document.createElement("span");
      count.textContent = entry[1] + " books";
      button.appendChild(count);
      trendingList.appendChild(button);
    });
    if (!trending.length) {
      trendingList.appendChild(element("p", "home-empty-state", "Trending subjects will appear when books are available."));
    }

    document.querySelector("#stat-total-books").textContent = String(catalog.length);
    document.querySelector("#stat-available-books").textContent = String(catalog.reduce(function (total, book) {
      return total + Math.max(0, Number(book.copies.available) || 0);
    }, 0));
    const readers = new Set();
    (window.CIRCLES || []).forEach(function (circle) {
      (circle.members || []).forEach(function (member) { readers.add(member); });
    });
    document.querySelector("#stat-active-readers").textContent = String(readers.size);
  }

  function careerBookProgress(bookId) {
    if (!Array.isArray(state.shelf) || state.shelf.indexOf(bookId) === -1) return 0;
    const record = state.progress && state.progress[bookId] && typeof state.progress[bookId] === "object"
      ? state.progress[bookId]
      : {};
    if (record.status === "completed" || Number(record.percent) >= 100) return 100;
    return Math.max(0, Math.min(100, Number(record.percent) || 0));
  }

  function createCareerProgressMeter(percent, label) {
    const meter = document.createElement("div");
    meter.className = "career-progress-meter";
    meter.setAttribute("role", "progressbar");
    meter.setAttribute("aria-label", label);
    meter.setAttribute("aria-valuemin", "0");
    meter.setAttribute("aria-valuemax", "100");
    meter.setAttribute("aria-valuenow", String(percent));
    const fill = document.createElement("span");
    fill.style.width = percent + "%";
    meter.appendChild(fill);
    return meter;
  }

  function renderCareerPage(queryString) {
    const careers = Array.isArray(window.CAREERS) ? window.CAREERS : [];
    const catalog = Array.isArray(window.BOOKS) ? window.BOOKS : [];
    const params = new URLSearchParams(queryString || "");
    const requestedId = params.get("career") || params.get("id") || "";
    const profileCareerId = state.profile && state.profile.careerGoal;
    const selected = careers.find(function (career) {
      return career.id === requestedId;
    }) || careers.find(function (career) {
      return career.id === selectedCareerId;
    }) || careers.find(function (career) {
      return career.id === profileCareerId;
    }) || careers[0];
    const selector = document.querySelector("#career-select");
    const summary = document.querySelector("#career-progress-summary");
    const areasContainer = document.querySelector("#career-areas");
    selector.replaceChildren();
    areasContainer.replaceChildren();
    summary.replaceChildren();
    if (!selected) {
      document.querySelector("#career-personalization").textContent = "No career paths are listed in the catalog yet.";
      return;
    }

    selectedCareerId = selected.id;
    careers.forEach(function (career) {
      const option = document.createElement("option");
      option.value = career.id;
      option.textContent = career.title;
      selector.appendChild(option);
    });
    selector.value = selected.id;
    document.querySelector("#career-personalization").textContent =
      profileCareerId === selected.id
        ? "Personalized for the career goal saved on your profile."
        : "Your progress below is calculated from books on your shelf.";

    const areaProgress = selected.learningAreas.map(function (area) {
      const books = (area.bookIds || []).map(function (bookId) {
        return catalog.find(function (book) { return book.id === bookId; });
      }).filter(Boolean);
      const percent = books.length
        ? Math.round(books.reduce(function (total, book) { return total + careerBookProgress(book.id); }, 0) / books.length)
        : 0;
      return { area: area, books: books, percent: percent };
    });
    const overallProgress = areaProgress.length
      ? Math.round(areaProgress.reduce(function (total, item) { return total + item.percent; }, 0) / areaProgress.length)
      : 0;
    const completedAreas = areaProgress.filter(function (item) { return item.percent === 100; }).length;
    const summaryCopy = document.createElement("div");
    summaryCopy.className = "career-summary-copy";
    const summaryLabel = document.createElement("p");
    summaryLabel.className = "eyebrow";
    summaryLabel.textContent = "YOUR READING-BASED SKILL GAP";
    const summaryTitle = document.createElement("h2");
    summaryTitle.textContent = overallProgress + "% of this path explored";
    const summaryDescription = document.createElement("p");
    summaryDescription.textContent = completedAreas + " of " + areaProgress.length +
      " learning areas complete · based on your saved reading progress";
    summaryCopy.append(summaryLabel, summaryTitle, summaryDescription);
    const overallMeter = createCareerProgressMeter(overallProgress, selected.title + " overall reading progress");
    summary.append(summaryCopy, overallMeter);

    areaProgress.forEach(function (entry) {
      const areaCard = document.createElement("section");
      areaCard.className = "career-area-card";
      const areaHeading = document.createElement("div");
      areaHeading.className = "career-area-heading";
      const areaTitle = document.createElement("h2");
      areaTitle.textContent = entry.area.name;
      const areaSummary = document.createElement("p");
      const completedBooks = entry.books.filter(function (book) { return careerBookProgress(book.id) === 100; }).length;
      areaSummary.textContent = entry.percent + "% · " + completedBooks + " of " + entry.books.length + " books completed";
      areaHeading.append(areaTitle, areaSummary);
      areaCard.append(areaHeading, createCareerProgressMeter(entry.percent, entry.area.name + " progress"));
      if (!entry.books.length) {
        const empty = document.createElement("p");
        empty.className = "career-area-empty";
        empty.textContent = "No catalog books are mapped to this area yet.";
        areaCard.appendChild(empty);
      } else {
        const booksList = document.createElement("div");
        booksList.className = "career-book-list";
        entry.books.forEach(function (book) {
          const reason = "Supports the " + entry.area.name + " area of the " + selected.title +
            " path. Catalog topics include " + (book.topicsCovered || []).slice(0, 2).join(" and ") + ".";
          const card = createBookCard(book, reason, "book-card discover-book-card career-book-card");
          const body = card.querySelector(".book-card-body");
          const topics = document.createElement("p");
          topics.className = "career-book-topics";
          topics.textContent = "Catalog topics: " + (book.topicsCovered || []).slice(0, 3).join(", ");
          const readingPercent = careerBookProgress(book.id);
          const progressCopy = document.createElement("p");
          progressCopy.className = "career-book-progress-copy";
          progressCopy.textContent = readingPercent === 100
            ? "Completed on your shelf"
            : readingPercent > 0
              ? "Reading progress · " + readingPercent + "%"
              : "Not started · " + readingPercent + "%";
          body.append(topics, progressCopy, createCareerProgressMeter(readingPercent, book.title + " reading progress"));
          if (Array.isArray(state.shelf) && state.shelf.indexOf(book.id) === -1) {
            const addButton = document.createElement("button");
            addButton.type = "button";
            addButton.className = "career-add-book";
            addButton.dataset.careerAddBook = book.id;
            addButton.textContent = "Add to My Shelf";
            body.appendChild(addButton);
          }
          booksList.appendChild(card);
        });
        areaCard.appendChild(booksList);
      }
      areasContainer.appendChild(areaCard);
    });
  }

  function hiddenGemMatches(book) {
    const profile = state.profile || {};
    const reasons = [];
    let score = 0;
    const userInterests = Array.isArray(profile.interests) ? profile.interests : [];
    if (userInterests.some(function (interest) {
      return normalizeMatchmakerText(interest) === normalizeMatchmakerText(book.subject);
    })) {
      score += 5;
      reasons.push("Matches your interest in " + book.subject + ".");
    }
    const career = (window.CAREERS || []).find(function (item) { return item.id === profile.careerGoal; });
    if (career && career.learningAreas.some(function (area) { return (area.bookIds || []).includes(book.id); })) {
      score += 4;
      reasons.push("Supports your " + career.title + " learning path.");
    }
    if (recommendationDnaBoost(book, state.dnaResult)) {
      score += 3;
      reasons.push("Fits your " + dnaShortName(state.dnaResult) + " reading style.");
    }
    if (profile.readingLevel && profile.readingLevel === book.difficulty) {
      score += 2;
      reasons.push("Matches your " + book.difficulty.toLowerCase() + " reading level.");
    }
    return { score: score, reasons: reasons };
  }

  function renderGemsPage() {
    const results = document.querySelector("#gems-results");
    const empty = document.querySelector("#gems-empty");
    const personalization = document.querySelector("#gems-personalization");
    const gems = (window.BOOKS || []).filter(function (book) { return book.isHiddenGem; })
      .map(function (book) {
        const match = hiddenGemMatches(book);
        return { book: book, score: match.score, reasons: match.reasons };
      })
      .sort(function (a, b) {
        return b.score - a.score || Number(b.book.rating) - Number(a.book.rating);
      });
    const hasPreferences = Boolean(state.dnaResult) || Boolean(state.profile && (
      state.profile.careerGoal || state.profile.readingLevel ||
      (Array.isArray(state.profile.interests) && state.profile.interests.length)
    ));
    personalization.textContent = hasPreferences
      ? "Personalized using your interests, reading level, career goal, and Book DNA where available."
      : "Showing reader-rated gems. Add interests, a reading level, or a career goal to personalize this list.";
    results.replaceChildren();
    gems.forEach(function (entry) {
      const book = entry.book;
      const fallbackWhy = "A thoughtful pick from the hidden-gem catalog.";
      const card = createBookCard(
        book,
        entry.reasons.length ? entry.reasons.join(" ") : fallbackWhy,
        "book-card discover-book-card gem-result-card"
      );
      const gemReason = document.createElement("p");
      gemReason.className = "gem-reason";
      const label = document.createElement("strong");
      label.textContent = "Why it's a gem: ";
      gemReason.append(label, document.createTextNode(book.gemReason || book.description));
      card.querySelector(".book-card-body").appendChild(gemReason);
      results.appendChild(card);
    });
    empty.hidden = gems.length > 0;
  }

  function libraryBookSearchText(book) {
    const chapters = (book.chapters || []).map(function (chapter) {
      return [chapter.title].concat(chapter.topics || []).join(" ");
    }).join(" ");
    return normalizeMatchmakerText([
      book.title, book.author, book.subject, book.description,
      (book.tags || []).join(" "), (book.topicsCovered || []).join(" "),
      chapters, (book.prerequisites || []).join(" "),
      (book.learningOutcomes || []).join(" "),
      (book.purposes || []).join(" "), (book.careers || []).join(" ")
    ].join(" "));
  }

  function librarySimilarSource(name, catalog) {
    const normalizedName = normalizeMatchmakerText(name);
    if (!normalizedName) return null;
    const exact = catalog.filter(function (book) {
      return normalizeMatchmakerText(book.title).includes(normalizedName) ||
        normalizeMatchmakerText(book.author).includes(normalizedName) ||
        normalizedName.includes(normalizeMatchmakerText(book.title));
    }).sort(function (a, b) {
      return normalizeMatchmakerText(b.title).length - normalizeMatchmakerText(a.title).length;
    });
    if (exact.length) return exact[0];
    const nameTokens = normalizedName.split(" ").filter(function (token) { return token.length > 2; });
    if (!nameTokens.length) return null;
    const candidates = catalog.map(function (book) {
      const candidate = normalizeMatchmakerText(book.title + " " + book.author).split(" ");
      const matches = nameTokens.filter(function (token) { return candidate.includes(token); }).length;
      return { book: book, matches: matches };
    }).filter(function (entry) {
      return entry.matches >= Math.min(2, nameTokens.length) && entry.matches / nameTokens.length >= 0.5;
    }).sort(function (a, b) { return b.matches - a.matches; });
    return candidates.length ? candidates[0].book : null;
  }

  function parseLibraryQuery(query) {
    const catalog = Array.isArray(window.BOOKS) ? window.BOOKS : [];
    const normalized = normalizeMatchmakerText(query);
    const subjectAliases = [
      { subject: "Operating Systems", aliases: ["operating system", "operating systems", "os"] },
      { subject: "Cybersecurity", aliases: ["cybersecurity", "cyber security"] },
      { subject: "Databases", aliases: ["database", "databases", "dbms", "sql"] },
      { subject: "Data Science", aliases: ["data science", "data analysis", "data analytics"] },
      { subject: "Web Development", aliases: ["web development", "web design"] }
    ];
    const subjects = Array.from(new Set(catalog.map(function (book) { return book.subject; })))
      .sort(function (a, b) { return b.length - a.length; });
    let subject = subjects.find(function (item) {
      return normalized.includes(normalizeMatchmakerText(item));
    }) || "";
    if (!subject) {
      const padded = " " + normalized + " ";
      const alias = subjectAliases.find(function (entry) {
        return subjects.includes(entry.subject) && entry.aliases.some(function (item) {
          return padded.includes(" " + normalizeMatchmakerText(item) + " ");
        });
      });
      if (alias) subject = alias.subject;
    }
    const difficulty = /\b(beginner|beginner friendly|introductory|entry level|easy)\b/.test(normalized)
      ? "Beginner"
      : /\b(intermediate)\b/.test(normalized)
        ? "Intermediate"
        : /\b(advanced)\b/.test(normalized)
          ? "Advanced"
          : "";
    const pageMatch = normalized.match(/(?:under|below|less than|up to|maximum|max)\s*(\d{1,4})\s*(?:pages?)?/);
    const availableOnly = /\b(available|in stock|borrow now)\b/.test(normalized);
    const placementsOnly = /\b(placement|placements|interview|job)\b/.test(normalized);
    const similarMatch = normalized.match(/\bsimilar to (.+?)(?:\s+(?:that|which|and)\s+(?:are |is )?available\b|\s+available\b|$)/);
    const similarName = similarMatch ? similarMatch[1].trim() : "";
    const sourceBook = similarName ? librarySimilarSource(similarName, catalog) : null;
    const stopWords = new Set([
      "a", "an", "and", "are", "about", "available", "below", "beginner", "books", "book",
      "borrow", "can", "cover", "covers", "easy", "find", "for", "friendly", "have", "in",
      "is", "it", "less", "me", "maximum", "max", "need", "of", "on", "or", "pages", "page",
      "please", "show", "similar", "than", "that", "the", "to", "under", "up", "want", "which",
      "with", "beginner", "introductory", "entry", "level", "placement", "placements", "interview",
      "job", "stock", "now", "operating", "systems", "system", "books", "book"
    ]);
    const excluded = new Set();
    if (subject) normalizeMatchmakerText(subject).split(" ").forEach(function (word) { excluded.add(word); });
    if (similarName) normalizeMatchmakerText(similarName).split(" ").forEach(function (word) { excluded.add(word); });
    const searchTerms = normalized.split(" ").filter(function (word) {
      return word.length > 2 && !stopWords.has(word) && !excluded.has(word) && !/^\d+$/.test(word);
    });
    const hasIntent = Boolean(subject || difficulty || pageMatch || availableOnly || placementsOnly ||
      similarName || searchTerms.length);
    return {
      hasIntent: hasIntent,
      subject: subject,
      difficulty: difficulty,
      maxPages: pageMatch ? Number(pageMatch[1]) : 0,
      availableOnly: availableOnly,
      placementsOnly: placementsOnly,
      similarName: similarName,
      sourceBook: sourceBook,
      searchTerms: searchTerms
    };
  }

  function librarySimilarScore(source, book) {
    if (!source || source.id === book.id) return 0;
    let score = (source.similarIds || []).includes(book.id) ? 10 : 0;
    if (source.subject === book.subject) score += 4;
    const sourceTags = new Set((source.tags || []).map(normalizeMatchmakerText));
    score += (book.tags || []).filter(function (tag) { return sourceTags.has(normalizeMatchmakerText(tag)); }).length * 2;
    return score;
  }

  function findLibraryMatches(filters, relaxDifficulty) {
    const catalog = Array.isArray(window.BOOKS) ? window.BOOKS : [];
    if (filters.similarName && !filters.sourceBook) return [];
    return catalog.map(function (book) {
      let score = 0;
      if (filters.subject && book.subject !== filters.subject) return null;
      if (filters.difficulty && !relaxDifficulty && book.difficulty !== filters.difficulty) return null;
      if (filters.maxPages && Number(book.pages) > filters.maxPages) return null;
      if (filters.availableOnly && !(Number(book.copies && book.copies.available) > 0)) return null;
      if (filters.placementsOnly && !(book.purposes || []).includes("placements")) return null;
      if (filters.similarName) {
        score = librarySimilarScore(filters.sourceBook, book);
        if (!score) return null;
      }
      const searchText = libraryBookSearchText(book);
      const matchedTerms = filters.searchTerms.filter(function (term) {
        return searchText.split(" ").includes(term);
      });
      if (filters.searchTerms.length && !matchedTerms.length) return null;
      if (filters.searchTerms.length) score += matchedTerms.length * 3;
      if (filters.subject) score += 8;
      if (filters.placementsOnly) score += 5;
      if (filters.difficulty && book.difficulty === filters.difficulty) score += 4;
      if (filters.maxPages) score += 2;
      if (filters.availableOnly) score += 3;
      score += (Number(book.rating) || 0) * 0.1;
      return { book: book, score: score, matchedTerms: matchedTerms };
    }).filter(Boolean).sort(function (a, b) {
      return b.score - a.score || Number(b.book.rating) - Number(a.book.rating);
    });
  }

  function libraryBookReason(match, filters, closestOnly) {
    const book = match.book;
    const reasons = [];
    if (filters.similarName && filters.sourceBook) reasons.push("Similar to " + filters.sourceBook.title + " in the catalog.");
    if (filters.subject) reasons.push("Listed under " + book.subject + ".");
    if (filters.placementsOnly) reasons.push("The catalog lists placements as a purpose for this book.");
    if (filters.difficulty) {
      reasons.push(closestOnly
        ? "Related to your topic, but the catalog rates it " + book.difficulty + ", not Beginner."
        : "Catalog difficulty: " + book.difficulty + ".");
    }
    if (filters.maxPages) reasons.push(book.pages + " pages, within your " + filters.maxPages + "-page limit.");
    if (filters.availableOnly) reasons.push("The catalog lists " + book.copies.available + " copies available.");
    if (match.matchedTerms.length) reasons.push("Matches catalog terms: " + match.matchedTerms.slice(0, 2).join(", ") + ".");
    if (!reasons.length) reasons.push("A reader favorite, rated " + Number(book.rating).toFixed(1) + " out of 5.");
    return reasons.slice(0, 3).join(" ");
  }

  function appendLibraryMessage(role, text) {
    const message = document.createElement("div");
    message.className = "library-chat-message " + (role === "user" ? "is-user" : "is-assistant");
    const label = document.createElement("strong");
    label.textContent = role === "user" ? "You" : "BOOKVERSE";
    const body = document.createElement("p");
    body.textContent = text;
    message.append(label, body);
    const log = document.querySelector("#library-assistant-log");
    log.appendChild(message);
    log.scrollTop = log.scrollHeight;
  }

  function answerLibraryQuestion(query) {
    const filters = parseLibraryQuery(query);
    if (!filters.hasIntent) {
      appendLibraryMessage("assistant", "Ask about a book, author, subject, topic, difficulty, page limit, placements, or availability.");
      return;
    }
    if (filters.similarName && !filters.sourceBook) {
      appendLibraryMessage("assistant", "I couldn't identify that title or author in the BOOKS catalog, so I can't find catalog-based similar books.");
      return;
    }
    const matches = findLibraryMatches(filters, false).slice(0, 4);
    const log = document.querySelector("#library-assistant-log");
    if (matches.length) {
      appendLibraryMessage("assistant", "I found " + matches.length + (matches.length === 1 ? " catalog match." : " catalog matches."));
      matches.forEach(function (match) {
        log.appendChild(createBookCard(
          match.book,
          libraryBookReason(match, filters, false),
          "book-card discover-book-card assistant-book-card"
        ));
      });
      log.scrollTop = log.scrollHeight;
      return;
    }
    if (filters.difficulty === "Beginner" && filters.searchTerms.length && !filters.similarName) {
      const closest = findLibraryMatches(filters, true).slice(0, 3);
      if (closest.length) {
        appendLibraryMessage("assistant", "No books match all of those filters. These are related catalog titles, but they are not labeled Beginner:");
        closest.forEach(function (match) {
          log.appendChild(createBookCard(
            match.book,
            libraryBookReason(match, filters, true),
            "book-card discover-book-card assistant-book-card"
          ));
        });
        log.scrollTop = log.scrollHeight;
        return;
      }
    }
    appendLibraryMessage("assistant", "I couldn't find books in the BOOKS catalog that match those filters. Try a broader topic or remove a constraint.");
  }

  function submitLibraryQuestion(query) {
    const text = String(query || "").trim();
    if (!text) return;
    appendLibraryMessage("user", text);
    answerLibraryQuestion(text);
  }

  function setLibraryAssistantOpen(open) {
    const panel = document.querySelector("#library-assistant-panel");
    const launcher = document.querySelector("#library-assistant-launcher");
    panel.hidden = !open;
    launcher.setAttribute("aria-expanded", String(open));
    if (open) {
      if (!libraryAssistantGreeted) {
        appendLibraryMessage("assistant", "Tell me what you're looking for. I search only the BOOKS catalog and will say when it has no match.");
        libraryAssistantGreeted = true;
      }
      document.querySelector("#library-assistant-input").focus();
    } else {
      launcher.focus();
    }
  }

  function searchSuggestions(query) {
    const books = window.BOOKS || [];
    const normalized = query.trim().toLowerCase();
    if (normalized.length < 2) return [];
    const results = [];
    books.filter(function (book) {
      return book.title.toLowerCase().includes(normalized);
    }).slice(0, 4).forEach(function (book) {
      results.push({ type: "Book", label: book.title, detail: book.author + " · " + book.subject, value: book.title, id: book.id });
    });

    const subjects = Array.from(new Set(books.map(function (book) { return book.subject; })))
      .filter(function (subject) { return subject.toLowerCase().includes(normalized); })
      .slice(0, 3);
    subjects.forEach(function (subject) {
      const count = books.filter(function (book) { return book.subject === subject; }).length;
      results.push({ type: "Subject", label: subject, detail: count + " books in the collection", value: subject });
    });

    const authors = Array.from(new Set(books.map(function (book) { return book.author; })))
      .filter(function (author) { return author.toLowerCase().includes(normalized); })
      .slice(0, 3);
    authors.forEach(function (author) {
      const count = books.filter(function (book) { return book.author === author; }).length;
      results.push({ type: "Author", label: author, detail: count + (count === 1 ? " book" : " books"), value: author });
    });
    return results.slice(0, 8);
  }

  function renderSearchSuggestions(query) {
    const input = document.querySelector("#home-search");
    const list = document.querySelector("#home-search-suggestions");
    list.replaceChildren();
    const results = searchSuggestions(query);
    if (!query.trim()) {
      list.hidden = true;
      input.setAttribute("aria-expanded", "false");
      return;
    }
    if (!results.length) {
      const empty = document.createElement("p");
      empty.className = "search-empty";
      empty.textContent = "No matching books, subjects, or authors yet.";
      list.appendChild(empty);
    } else {
      results.forEach(function (result, index) {
        const option = document.createElement("button");
        option.type = "button";
        option.className = "search-suggestion";
        option.id = "home-search-option-" + index;
        option.setAttribute("role", "option");
        option.setAttribute("aria-selected", "false");
        option.dataset.value = result.value;
        option.dataset.type = result.type;
        const label = document.createElement("strong");
        label.textContent = result.label;
        const detail = document.createElement("small");
        detail.textContent = result.detail;
        const kind = document.createElement("em");
        kind.textContent = result.type;
        option.append(label, detail, kind);
        list.appendChild(option);
      });
    }
    list.hidden = false;
    input.setAttribute("aria-expanded", "true");
  }

  function selectSearchSuggestion(option) {
    const input = document.querySelector("#home-search");
    input.value = option.dataset.value;
    document.querySelector("#home-search-suggestions").hidden = true;
    input.setAttribute("aria-expanded", "false");
    input.removeAttribute("aria-activedescendant");
    input.focus();
  }

  function submitHomeSearch(event) {
    event.preventDefault();
    const input = document.querySelector("#home-search");
    const query = input.value.trim();
    if (!query) {
      navigate("discover");
      return;
    }
    recordCatalogSearch(query);
    navigate("discover?q=" + encodeURIComponent(query));
  }

  function activateDemoMode() {
    const sample = demoStudentData();
    markOnboardingSeen();
    if (activeUser) {
      state = {
        ...state,
        ...sample,
        profile: { ...state.profile, ...sample.profile, name: activeUser.name }
      };
    } else {
      state = { ...initialState, ...sample, theme: state.theme };
    }
    window.BOOKVERSE_STATE = state;
    saveState();
    renderGreeting();
    navigate("home");
    showToast("Demo reading progress loaded.");
  }

  function setAuthMode(mode, focusField) {
    const signupMode = mode === "signup";
    document.querySelector("#login-form").hidden = signupMode;
    document.querySelector("#signup-form").hidden = !signupMode;
    document.querySelector("#login-tab").setAttribute("aria-selected", String(!signupMode));
    document.querySelector("#signup-tab").setAttribute("aria-selected", String(signupMode));
    document.querySelector("#login-tab").tabIndex = signupMode ? -1 : 0;
    document.querySelector("#signup-tab").tabIndex = signupMode ? 0 : -1;
    if (focusField !== false) {
      (signupMode ? document.querySelector("#signup-name") : document.querySelector("#login-email")).focus();
    }
  }

  function routePage() {
    if (!authReady) return;
    const rawRoute = window.location.hash.replace(/^#\/?/, "");
    const parts = rawRoute.split("?");
    let routeName = parts[0] || "home";
    let query = parts[1] || "";
    if (routeName.indexOf("book/") === 0) {
      let pathBookId = routeName.slice("book/".length);
      try {
        pathBookId = decodeURIComponent(pathBookId);
      } catch (error) {
        pathBookId = "";
      }
      const bookQuery = new URLSearchParams(query);
      if (!bookQuery.has("id")) bookQuery.set("id", pathBookId);
      query = bookQuery.toString();
      routeName = "book";
    }
    let page = routeName;
    if (!pageIds.has(page)) page = "404";

    if (protectedPages.has(page) && !requireAuth(routeName + (query ? "?" + query : ""))) return;
    if (page === "admin" && !requireAdmin()) return;

    sections.forEach(function (section) {
      section.hidden = section.id !== "page-" + page;
      section.classList.remove("is-entering");
    });
    const activeSection = document.querySelector("#page-" + page);
    const currentRoute = window.location.hash || "#home";
    const routeChanged = currentRoute !== lastRoute;
    if (routeChanged) {
      activeSection.classList.remove("is-entering");
      void activeSection.offsetWidth;
      activeSection.classList.add("is-entering");
      lastRoute = currentRoute;
    }
    document.querySelectorAll(".primary-nav a").forEach(function (link) {
      const linkPage = link.getAttribute("href").replace(/^#\/?/, "").split("?")[0];
      if (linkPage === page) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });

    if (page === "login") {
      const mode = new URLSearchParams(query).get("mode");
      setAuthMode(mode === "signup" ? "signup" : "login");
    }
    if (page === "profile") renderProfile();
    if (page === "home") renderHome();
    if (page === "discover") renderDiscover(query);
    if (page === "shelf") renderShelf();
    if (page === "challenges") renderChallenges();
    if (page === "matchmaker") ensureMatchmakerStarted();
    if (page === "dna") renderDnaPage();
    if (page === "journeys") renderJourneys(query);
    if (page === "book") renderBookDetail(query);
    if (page === "compare") renderCompare(query);
    if (page === "careers") renderCareerPage(query);
    if (page === "gems") renderGemsPage();
    if (page === "circles") renderCircles(query);
    if (page === "admin") renderAdminPage();

    const pageTitles = {
      home: "BOOKVERSE — A universe of books",
      matchmaker: "AI Matchmaker — BOOKVERSE",
      dna: "Book DNA — BOOKVERSE",
      syllabus: "Syllabus Matcher — BOOKVERSE",
      gems: "Hidden Gems — BOOKVERSE",
      shelf: "My Shelf — BOOKVERSE",
      circles: "Reading Circles — BOOKVERSE",
      "access-denied": "Access denied — BOOKVERSE",
      "404": "Page not found — BOOKVERSE"
    };
    document.title = pageTitles[page] || page.charAt(0).toUpperCase() + page.slice(1) + " — BOOKVERSE";
    if (page === "book") {
      const bookId = new URLSearchParams(query).get("id");
      const book = (window.BOOKS || []).find(function (item) { return item.id === bookId; });
      document.title = book ? book.title + " — BOOKVERSE" : "Book not found — BOOKVERSE";
    }
    if (routeChanged) {
      window.requestAnimationFrame(function () {
        if (onboardingModal.hidden && resetModal.hidden && activeSection && !activeSection.hidden) {
          const heading = activeSection.querySelector("h1");
          if (heading) {
            heading.tabIndex = -1;
            heading.focus({ preventScroll: true });
          }
        }
      });
    }
    maybeShowFirstVisitOnboarding(page);
  }

  function journeyProgressMap() {
    if (!state.progress || typeof state.progress !== "object" || Array.isArray(state.progress)) {
      state.progress = {};
    }
    if (!state.progress.journeys || typeof state.progress.journeys !== "object" ||
          Array.isArray(state.progress.journeys)) {
      state.progress.journeys = {};
    }
    return state.progress.journeys;
  }

  function journeyRecord(journeyId) {
    const saved = journeyProgressMap()[journeyId];
    if (!saved || typeof saved !== "object") return { started: false, completedBooks: [] };
    return {
      ...saved,
      started: Boolean(saved.started),
      completedBooks: Array.isArray(saved.completedBooks) ? saved.completedBooks : []
    };
  }

  function journeyStageBooks(journey, stage) {
    const catalog = Array.isArray(window.BOOKS) ? window.BOOKS : [];
    const books = [];
    const added = new Set();
    function addFrom(pool) {
      pool.forEach(function (book) {
          if (books.length >= 3 || added.has(book.id)) return;
          added.add(book.id);
          books.push(book);
      });
    }
    (stage.bookIds || []).forEach(function (id) {
      const book = catalog.find(function (item) { return item.id === id; });
      if (book && !added.has(book.id) && books.length < 3) {
          added.add(book.id);
          books.push(book);
      }
    });
    if (books.length < 2) {
      addFrom(catalog.filter(function (book) { return book.subject === journey.subject; })
          .sort(function (a, b) { return Number(b.rating) - Number(a.rating); }));
    }
    if (books.length < 2) addFrom(catalog);
    return books.slice(0, 3);
  }

  function journeyCompletionKey(stageId, bookId) {
    return stageId + ":" + bookId;
  }

  function journeyBookTasks(journey) {
    const tasks = [];
    journey.stages.forEach(function (stage) {
      journeyStageBooks(journey, stage).forEach(function (book) {
          tasks.push({ stageId: stage.id, book: book });
      });
    });
    return tasks;
  }

  function journeyStagePercent(journey, stage, completedBooks) {
    const books = journeyStageBooks(journey, stage);
    const completed = books.filter(function (book) {
      return completedBooks.has(journeyCompletionKey(stage.id, book.id));
    }).length;
    return {
      books: books,
      completed: completed,
      total: books.length,
      percent: books.length ? Math.round((completed / books.length) * 100) : 0,
      isComplete: books.length > 0 && completed === books.length
    };
  }

  function journeyStageUnlocked(journey, stageIndex, record) {
    if (!record.started) return false;
    const completedBooks = new Set(record.completedBooks);
    return journey.stages.slice(0, stageIndex).every(function (stage) {
      const stageProgress = journeyStagePercent(journey, stage, completedBooks);
      return stageProgress.isComplete;
    });
  }

  function createJourneyRing(percent, label, size) {
    const diameter = size || 70;
    const stroke = diameter > 80 ? 6 : 5;
    const center = diameter / 2;
    const radius = (diameter - stroke) / 2;
    const circumference = 2 * Math.PI * radius;
    const progress = Math.max(0, Math.min(100, percent));
    const svg = svgNode("svg", {
      viewBox: "0 0 " + diameter + " " + diameter,
      width: diameter,
      height: diameter,
      role: "img",
      "aria-label": label + ": " + progress + "% complete"
    });
    svg.appendChild(svgNode("circle", {
      cx: center, cy: center, r: radius, fill: "none", stroke: "var(--line)", "stroke-width": stroke
    }));
    svg.appendChild(svgNode("circle", {
      cx: center, cy: center, r: radius, fill: "none", stroke: "var(--gold)", "stroke-width": stroke,
      "stroke-linecap": "round", "stroke-dasharray": circumference,
      "stroke-dashoffset": circumference * (1 - progress / 100),
      transform: "rotate(-90 " + center + " " + center + ")"
    }));
    svg.appendChild(svgNode("text", {
      x: center, y: center + (diameter > 80 ? 6 : 4), "text-anchor": "middle",
      fill: "var(--ink)", "font-size": diameter > 80 ? 17 : 12, "font-weight": 700,
      "font-family": "Inter, sans-serif"
    }, progress + "%"));
    return svg;
  }

  function renderJourneyCatalog() {
    const catalog = document.querySelector("#journey-catalog");
    catalog.replaceChildren();
    (window.JOURNEYS || []).forEach(function (journey, index) {
      const record = journeyRecord(journey.id);
      const tasks = journeyBookTasks(journey);
      const completed = tasks.filter(function (task) {
        return record.completedBooks.indexOf(journeyCompletionKey(task.stageId, task.book.id)) !== -1;
      }).length;
      const percent = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;
      const complete = tasks.length > 0 && percent === 100;
      const card = document.createElement("article");
      card.className = "journey-catalog-card";

      const top = document.createElement("div");
      top.className = "journey-card-top";
      const number = document.createElement("span");
      number.className = "journey-card-number";
      number.textContent = String(index + 1).padStart(2, "0");
      const ring = document.createElement("div");
      ring.className = "journey-card-ring";
      ring.appendChild(createJourneyRing(percent, journey.title + " progress", 64));
      top.append(number, ring);

      const subject = document.createElement("p");
      subject.className = "journey-card-subject";
      subject.textContent = journey.subject;
      const title = document.createElement("h2");
      title.textContent = journey.title;
      const description = document.createElement("p");
      description.className = "journey-card-description";
      description.textContent = journey.description;
      const meta = document.createElement("p");
      meta.className = "journey-card-meta";
      meta.textContent = journey.stages.length + " stages · " + tasks.length + " stage books";
      const status = document.createElement("p");
      status.className = "journey-card-status";
      status.textContent = complete ? "Journey complete" : record.started
          ? completed + " books completed · " + percent + "%"
          : "A guided path through the collection";
      const action = document.createElement("button");
      action.type = "button";
      action.className = "journey-card-action";
      action.dataset.journeyOpen = journey.id;
      action.textContent = complete ? "Review roadmap →" : record.started ? "Continue journey →" : "Explore journey →";
      action.setAttribute("aria-label", (complete ? "Review" : record.started ? "Continue" : "Explore") + " the " + journey.title + " journey");
      card.append(top, subject, title, description, meta, status, action);
      catalog.appendChild(card);
    });
  }

  function renderJourneyStage(journey, stage, stageIndex, record, completedBooks) {
    const stageProgress = journeyStagePercent(journey, stage, completedBooks);
    const unlocked = journeyStageUnlocked(journey, stageIndex, record);
    const row = document.createElement("div");
    row.className = "journey-stage-row" + (unlocked ? "" : " is-locked");
    row.id = "journey-stage-" + stage.id;

    const marker = document.createElement("div");
    marker.className = "journey-stage-marker";
    const markerText = document.createElement("span");
    markerText.textContent = "STAGE " + String(stageIndex + 1).padStart(2, "0");
    const ring = document.createElement("div");
    ring.className = "journey-stage-ring";
    ring.appendChild(createJourneyRing(stageProgress.percent, stage.title + " stage progress", 66));
    marker.append(markerText, ring);

    const card = document.createElement("article");
    card.className = "journey-stage-card";
    const header = document.createElement("div");
    header.className = "journey-stage-heading";
    const headingBlock = document.createElement("div");
    const heading = document.createElement("h2");
    heading.textContent = stage.title;
    const status = document.createElement("span");
    status.className = "journey-stage-status" + (stageProgress.isComplete ? " is-complete" : unlocked ? " is-ready" : " is-locked");
    status.textContent = stageProgress.isComplete ? "Complete" : unlocked ? "Unlocked" : "Locked";
    headingBlock.append(heading, status);
    const difficulty = document.createElement("span");
    difficulty.className = "journey-difficulty";
    difficulty.textContent = stage.difficulty;
    header.append(headingBlock, difficulty);

    const objective = document.createElement("p");
    objective.className = "journey-stage-objective";
    objective.textContent = stage.objective;
    const prerequisites = document.createElement("p");
    prerequisites.className = "journey-stage-prerequisites";
    const prerequisiteLabel = document.createElement("strong");
    prerequisiteLabel.textContent = "Prerequisites: ";
    prerequisites.append(prerequisiteLabel, document.createTextNode(
      stage.prerequisites && stage.prerequisites.length ? stage.prerequisites.join(", ") : "No prior knowledge required"
    ));

    const goalsHeading = document.createElement("h3");
    goalsHeading.className = "journey-subsection-heading";
    goalsHeading.textContent = "Learning goals";
    const goals = document.createElement("ul");
    goals.className = "journey-learning-goals";
    (stage.learningGoals || []).forEach(function (goal) {
      const item = document.createElement("li");
      item.textContent = goal;
      goals.appendChild(item);
    });

    const booksHeading = document.createElement("h3");
    booksHeading.className = "journey-subsection-heading journey-books-heading";
    booksHeading.textContent = "Books for this stage";
    const bookGrid = document.createElement("div");
    bookGrid.className = "journey-stage-books";
    stageProgress.books.forEach(function (book) {
      const why = "Selected for " + stage.title.toLowerCase() + " in the " + journey.title + " learning path.";
      const bookCard = createBookCard(book, why, "book-card journey-book-card");
      const body = bookCard.querySelector(".book-card-body");
      const action = document.createElement("button");
      action.type = "button";
      const completionKey = journeyCompletionKey(stage.id, book.id);
      const isCompleted = completedBooks.has(completionKey);
      action.className = "journey-book-action" + (isCompleted ? " is-completed" : "");
      action.dataset.journeyComplete = book.id;
      action.dataset.journeyId = journey.id;
      action.dataset.journeyStage = stage.id;
      if (isCompleted) {
          action.disabled = true;
          action.textContent = "✓ Completed";
          action.setAttribute("aria-label", book.title + " completed");
      } else if (!unlocked) {
          action.disabled = true;
          action.textContent = "🔒 Locked";
          action.setAttribute("aria-label", book.title + " is locked until earlier stages are complete");
      } else {
          action.textContent = "Mark completed";
          action.setAttribute("aria-label", "Mark " + book.title + " as completed");
      }
      body.appendChild(action);
      bookGrid.appendChild(bookCard);
    });

    const lockNote = document.createElement("p");
    lockNote.className = "journey-lock-note";
    lockNote.textContent = record.started
      ? "Complete every book in the previous stage to unlock this roadmap step."
      : "Start this journey to unlock the first stage.";
    lockNote.hidden = unlocked;
    card.append(header, objective, prerequisites, goalsHeading, goals, booksHeading, bookGrid, lockNote);
    row.append(marker, card);
    return row;
  }

  function renderJourneyDetail(journey) {
    const record = journeyRecord(journey.id);
    const completedBooks = new Set(record.completedBooks);
    const tasks = journeyBookTasks(journey);
    const completeCount = tasks.filter(function (task) {
      return completedBooks.has(journeyCompletionKey(task.stageId, task.book.id));
    }).length;
    const percent = tasks.length ? Math.round((completeCount / tasks.length) * 100) : 0;
    const complete = tasks.length > 0 && completeCount === tasks.length;

    document.querySelector("#journey-detail-title").textContent = journey.title;
    document.querySelector("#journey-detail-description").textContent = journey.description;
    const overallRing = document.querySelector("#journey-overall-ring");
    overallRing.replaceChildren(createJourneyRing(percent, "Overall " + journey.title + " journey progress", 100));
    document.querySelector("#journey-overall-label").textContent = completeCount + " of " + tasks.length + " stage books complete";
    document.querySelector("#journey-progress-label").textContent =
      complete ? "Every stage is complete. Congratulations!" : record.started
          ? "Your progress is saved as you go."
          : "Start this path to unlock its first stage.";
    document.querySelector("#journey-completion-badge").hidden = !complete;
    const startButton = document.querySelector("#journey-start");
    startButton.dataset.journeyStart = journey.id;
    startButton.textContent = complete ? "Review completed journey" : record.started ? "Continue journey" : "Start journey";

    const roadmap = document.querySelector("#journey-roadmap");
    roadmap.replaceChildren();
    journey.stages.forEach(function (stage, index) {
      roadmap.appendChild(renderJourneyStage(journey, stage, index, record, completedBooks));
    });
  }

  function renderJourneys(query) {
    const journeyId = new URLSearchParams(query || "").get("id");
    const journey = (window.JOURNEYS || []).find(function (item) { return item.id === journeyId; });
    const catalogView = document.querySelector("#journey-catalog-view");
    const detailView = document.querySelector("#journey-detail-view");
    if (!journey) {
      catalogView.hidden = false;
      detailView.hidden = true;
      renderJourneyCatalog();
      document.querySelector("#heading-journeys").focus();
      return;
    }
    catalogView.hidden = true;
    detailView.hidden = false;
    renderJourneyDetail(journey);
    document.querySelector("#journey-detail-title").focus();
  }

  function normalizeSyllabusText(value) {
    return String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .toLowerCase().replace(/[^a-z0-9+#]+/g, " ").trim().replace(/\s+/g, " ");
  }

  function syllabusWordRoot(word) {
    if (word.length > 6 && word.endsWith("ing")) return word.slice(0, -3);
    if (word.length > 5 && word.endsWith("es")) return word.slice(0, -2);
    if (word.length > 4 && word.endsWith("s")) return word.slice(0, -1);
    return word;
  }

  function syllabusWordSimilarity(first, second) {
    const left = syllabusWordRoot(first);
    const right = syllabusWordRoot(second);
    if (left === right) return 1;
    if (Math.min(left.length, right.length) < 4) return 0;
    const previous = Array.from({ length: right.length + 1 }, function (_, index) { return index; });
    for (let row = 1; row <= left.length; row += 1) {
      const current = [row];
      for (let column = 1; column <= right.length; column += 1) {
        const cost = left[row - 1] === right[column - 1] ? 0 : 1;
        current[column] = Math.min(
          current[column - 1] + 1,
          previous[column] + 1,
          previous[column - 1] + cost
        );
      }
      previous.splice(0, previous.length, ...current);
    }
    return 1 - previous[right.length] / Math.max(left.length, right.length);
  }

  function syllabusTextSimilarity(first, second) {
    const left = normalizeSyllabusText(first);
    const right = normalizeSyllabusText(second);
    if (!left || !right) return 0;
    if (left === right) return 1;
    const leftWords = left.split(" ");
    const rightWords = right.split(" ");
    const matchedWords = leftWords.filter(function (word) {
      return rightWords.some(function (candidate) {
        return syllabusWordSimilarity(word, candidate) >= 0.76;
      });
    }).length;
    return matchedWords / Math.max(leftWords.length, rightWords.length);
  }

  function parseSyllabusTopics(value) {
    const seen = new Set();
    return String(value || "").split(/[,\n]+/).map(function (topic) {
      return topic.trim();
    }).filter(function (topic) {
      const normalized = normalizeSyllabusText(topic);
      if (!normalized || seen.has(normalized)) return false;
      seen.add(normalized);
      return true;
    });
  }

  function syllabusBookMatch(book, subject, topics) {
    const catalogTopics = (book.topicsCovered || []).concat((book.chapters || []).reduce(function (all, chapter) {
      return all.concat(chapter.topics || []);
    }, []));
    const topicMatches = topics.map(function (topic) {
      const match = catalogTopics.map(function (catalogTopic) {
        return { topic: catalogTopic, score: syllabusTextSimilarity(topic, catalogTopic) };
      }).sort(function (a, b) { return b.score - a.score; })[0];
      return {
        topic: topic,
        covered: Boolean(match && match.score >= 0.6),
        matchedCatalogTopic: match && match.score >= 0.6 ? match.topic : ""
      };
    });
    const chapters = (book.chapters || []).map(function (chapter) {
      const matches = topics.filter(function (topic) {
        return (chapter.topics || []).some(function (chapterTopic) {
          return syllabusTextSimilarity(topic, chapterTopic) >= 0.6;
        });
      });
      return { title: chapter.title, topics: matches };
    }).filter(function (chapter) { return chapter.topics.length > 0; });
    const subjectScore = Math.max(
      syllabusTextSimilarity(subject, book.subject),
      (book.tags || []).reduce(function (best, tag) {
        return Math.max(best, syllabusTextSimilarity(subject, tag));
      }, 0)
    );
    const coveredCount = topicMatches.filter(function (match) { return match.covered; }).length;
    const coverage = topics.length ? Math.round((coveredCount / topics.length) * 100) : 0;
    const available = Number(book.copies && book.copies.available) > 0;
    return {
      book: book,
      topics: topicMatches,
      chapters: chapters,
      coverage: coverage,
      coveredCount: coveredCount,
      subjectScore: subjectScore,
      score: coverage + subjectScore * 18 + (available ? 1 : 0) + (Number(book.rating) || 0) * 0.1
    };
  }

  function renderSyllabusResults(subject, topics) {
    const results = document.querySelector("#syllabus-results");
    const list = document.querySelector("#syllabus-results-list");
    const matches = (window.BOOKS || []).map(function (book) {
      return syllabusBookMatch(book, subject, topics);
    }).filter(function (match) {
      return match.coveredCount > 0 || match.subjectScore >= 0.35;
    }).sort(function (a, b) {
      return b.score - a.score || Number(b.book.rating) - Number(a.book.rating);
    }).slice(0, 10);

    list.replaceChildren();
    results.hidden = false;
    document.querySelector("#syllabus-results-summary").textContent =
      "Ranked against " + topics.length + " entered topics in " + (subject || "your course") + ".";
    if (!matches.length) {
      const empty = document.createElement("p");
      empty.className = "syllabus-empty";
      empty.textContent = "No catalog books matched those topics. Try a broader subject name or different topic wording.";
      list.appendChild(empty);
      return;
    }

    matches.forEach(function (match, index) {
      const wrapper = document.createElement("div");
      wrapper.className = "syllabus-result";
      const card = createBookCard(
        match.book,
        "Covers " + match.coveredCount + " of " + topics.length + " topics from your syllabus.",
        "book-card syllabus-book-card"
      );
      card.querySelector(".book-card-body h3 a").href = bookDetailHref(match.book.id, "from=syllabus");
      const body = card.querySelector(".book-card-body");
      const rank = document.createElement("p");
      rank.className = "syllabus-rank";
      rank.textContent = "MATCH " + String(index + 1).padStart(2, "0");
      const coverage = document.createElement("div");
      coverage.className = "syllabus-coverage";
      const coverageLabel = document.createElement("div");
      coverageLabel.className = "syllabus-coverage-label";
      const coverageName = document.createElement("strong");
      coverageName.textContent = "Topic coverage";
      const coverageValue = document.createElement("span");
      coverageValue.textContent = match.coverage + "%";
      coverageLabel.append(coverageName, coverageValue);
      const meter = document.createElement("div");
      meter.className = "syllabus-coverage-meter";
      meter.setAttribute("role", "progressbar");
      meter.setAttribute("aria-label", match.book.title + " topic coverage");
      meter.setAttribute("aria-valuemin", "0");
      meter.setAttribute("aria-valuemax", "100");
      meter.setAttribute("aria-valuenow", String(match.coverage));
      const fill = document.createElement("span");
      fill.style.width = match.coverage + "%";
      meter.appendChild(fill);
      coverage.append(coverageLabel, meter);

      const checklistTitle = document.createElement("h4");
      checklistTitle.className = "syllabus-section-label";
      checklistTitle.textContent = "Topic checklist";
      const checklist = document.createElement("ul");
      checklist.className = "syllabus-topic-checklist";
      match.topics.forEach(function (topic) {
        const item = document.createElement("li");
        item.className = topic.covered ? "is-covered" : "is-uncovered";
        const text = topic.covered
          ? topic.topic + " · listed as “" + topic.matchedCatalogTopic + "”"
          : topic.topic + " · not listed";
        item.textContent = text;
        checklist.appendChild(item);
      });

      const chapterTitle = document.createElement("h4");
      chapterTitle.className = "syllabus-section-label";
      chapterTitle.textContent = "Relevant chapters";
      const chapters = document.createElement("ul");
      chapters.className = "syllabus-relevant-chapters";
      if (match.chapters.length) {
        match.chapters.forEach(function (chapter) {
          const item = document.createElement("li");
          const title = document.createElement("strong");
          title.textContent = chapter.title;
          const topicsText = document.createElement("span");
          topicsText.textContent = chapter.topics.join(", ");
          item.append(title, topicsText);
          chapters.appendChild(item);
        });
      } else {
        const item = document.createElement("li");
        item.textContent = "No chapter-level topic matches are listed.";
        chapters.appendChild(item);
      }

      const uncoveredTopics = match.topics.filter(function (topic) { return !topic.covered; }).map(function (topic) {
        return topic.topic;
      });
      const warning = document.createElement("p");
      warning.className = uncoveredTopics.length ? "syllabus-uncovered-warning" : "syllabus-covered-note";
      warning.textContent = uncoveredTopics.length
        ? "Uncovered topics: " + uncoveredTopics.join(", ") + ". Consider another text for these syllabus points."
        : "All entered topics are represented in this book’s catalog coverage.";

      body.insertBefore(rank, body.firstChild);
      wrapper.append(card, coverage, checklistTitle, checklist, chapterTitle, chapters, warning);
      if (Number(match.book.copies && match.book.copies.available) <= 0) {
        wrapper.appendChild(renderAlternatives(match.book));
      }
      list.appendChild(wrapper);
    });
  }

  function sortAvailableAlternatives(books) {
    return books.slice().sort(function (a, b) {
      const aAvailable = Number(a.copies && a.copies.available) > 0;
      const bAvailable = Number(b.copies && b.copies.available) > 0;
      return Number(bAvailable) - Number(aAvailable) ||
        Number(b.rating) - Number(a.rating);
    });
  }

  function createAlternativeItem(book, context) {
    const item = document.createElement("li");
    const link = document.createElement("a");
    link.href = bookDetailHref(book.id);
    link.textContent = book.title;
    const detail = document.createElement("span");
    const available = Number(book.copies && book.copies.available) > 0;
    detail.textContent = book.author + " · " + book.difficulty + " · " +
      (book.edition || "Edition not listed") + " · " + (available ? "Available now" : "Currently unavailable");
    const reason = document.createElement("small");
    reason.textContent = context;
    item.append(link, detail, reason);
    return item;
  }

  function renderAlternatives(book) {
    if (Number(book.copies && book.copies.available) > 0) return null;
    const catalog = Array.isArray(window.BOOKS) ? window.BOOKS : [];
    function findBook(id) {
      return catalog.find(function (candidate) { return candidate.id === id && candidate.id !== book.id; });
    }
    const similarBooks = sortAvailableAlternatives((book.similarIds || []).map(findBook).filter(Boolean));
    const sameSubjectBooks = sortAvailableAlternatives(catalog.filter(function (candidate) {
      return candidate.id !== book.id && candidate.subject === book.subject;
    })).slice(0, 4);
    const easier = findBook(book.easierAlternativeId);
    const advanced = findBook(book.advancedAlternativeId);
    const normalizedTitle = normalizeSyllabusText(book.title);
    const otherEditions = catalog.filter(function (candidate) {
      return candidate.id !== book.id && normalizeSyllabusText(candidate.title) === normalizedTitle &&
        candidate.edition !== book.edition;
    });

    const section = document.createElement("section");
    section.className = "smart-alternatives";
    section.setAttribute("aria-label", "Smart alternatives for " + book.title);
    const heading = document.createElement("div");
    heading.className = "smart-alternatives-heading";
    const eyebrow = document.createElement("p");
    eyebrow.className = "eyebrow";
    eyebrow.textContent = "SMART ALTERNATIVE FINDER";
    const title = document.createElement("h3");
    title.textContent = "This book is currently unavailable";
    const intro = document.createElement("p");
    intro.textContent = "Explore related catalog options while you wait.";
    heading.append(eyebrow, title, intro);
    section.appendChild(heading);

    const groups = [
      { title: "Similar books", books: similarBooks, context: "Related by the catalog’s similarity links.", empty: "No similar-book links are listed." },
      { title: "Same subject", books: sameSubjectBooks, context: "Another title in " + book.subject + ".", empty: "No other books in this subject are listed." },
      { title: "Easier alternative", books: easier ? [easier] : [], context: "A gentler difficulty level according to the catalog.", empty: "No easier alternative is listed." },
      { title: "Advanced alternative", books: advanced ? [advanced] : [], context: "A more advanced next step according to the catalog.", empty: "No advanced alternative is listed." },
      { title: "Other editions", books: otherEditions, context: "Another edition of this catalog title.", empty: "No other editions of this title are listed in the catalog." }
    ];
    const groupGrid = document.createElement("div");
    groupGrid.className = "smart-alternative-groups";
    groups.forEach(function (group) {
      const groupElement = document.createElement("div");
      groupElement.className = "smart-alternative-group";
      const groupHeading = document.createElement("h4");
      groupHeading.textContent = group.title;
      groupElement.appendChild(groupHeading);
      if (group.books.length) {
        const list = document.createElement("ul");
        group.books.forEach(function (alternative) {
          list.appendChild(createAlternativeItem(alternative, group.context));
        });
        groupElement.appendChild(list);
      } else {
        const empty = document.createElement("p");
        empty.className = "smart-alternative-empty";
        empty.textContent = group.empty;
        groupElement.appendChild(empty);
      }
      groupGrid.appendChild(groupElement);
    });
    section.appendChild(groupGrid);
    return section;
  }

  function bookDetailHref(bookId, query) {
    return "#/book/" + encodeURIComponent(bookId) + (query ? "?" + query : "");
  }

  function bookReservationFor(bookId) {
    return (state.reservations || []).find(function (reservation) {
      return reservation && typeof reservation === "object" && reservation.bookId === bookId;
    }) || null;
  }

  function bookInventory(book) {
    const copies = book.copies || {};
    const catalogAvailable = Math.max(0, Number(copies.available) || 0);
    const catalogReserved = Math.max(0, Number(copies.reserved) || 0);
    const total = Math.max(catalogAvailable + catalogReserved, Number(copies.total) || 0);
    const personalReservation = bookReservationFor(book.id);
    const hasReservedCopy = Boolean(personalReservation && personalReservation.type === "reserve");
    const available = Math.max(0, catalogAvailable - (hasReservedCopy ? 1 : 0));
    const reserved = catalogReserved + (hasReservedCopy ? 1 : 0);
    const borrowed = Math.max(0, total - catalogAvailable - catalogReserved);
    const status = hasReservedCopy || (!available && reserved > 0)
      ? "Reserved"
      : available > 0
        ? "Available"
        : "Borrowed";
    return {
      total: total,
      available: available,
      reserved: reserved,
      borrowed: borrowed,
      status: status,
      personalReservation: personalReservation
    };
  }

  function createBookDataSection(title, items, emptyText) {
    const section = document.createElement("section");
    section.className = "book-detail-section";
    const heading = document.createElement("h2");
    heading.textContent = title;
    section.appendChild(heading);
    if (items.length) {
      const list = document.createElement("ul");
      list.className = "book-detail-data-list";
      items.forEach(function (itemText) {
        const item = document.createElement("li");
        item.textContent = itemText;
        list.appendChild(item);
      });
      section.appendChild(list);
    } else {
      const empty = document.createElement("p");
      empty.className = "book-detail-empty";
      empty.textContent = emptyText;
      section.appendChild(empty);
    }
    return section;
  }

  function createBookAssistant(book) {
    const section = document.createElement("section");
    section.className = "book-detail-section book-assistant";
    section.dataset.bookAssistant = book.id;
    section.setAttribute("aria-labelledby", "book-assistant-heading");
    const heading = document.createElement("h2");
    heading.id = "book-assistant-heading";
    heading.textContent = "AI Book Assistant";
    const source = document.createElement("p");
    source.className = "book-assistant-source";
    source.textContent = "Based on catalog data";
    const prompt = document.createElement("p");
    prompt.className = "book-assistant-prompt";
    prompt.textContent = "Choose a question to get a catalog-grounded answer.";
    const controls = document.createElement("div");
    controls.className = "book-assistant-questions";
    [
      ["beginner", "Suitable for beginners?"],
      ["learn", "What will I learn?"],
      ["prerequisites", "What should I know first?"],
      ["chapters", "Which chapters should I focus on for my subject?"]
    ].forEach(function (question) {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.bookAssistantQuestion = question[0];
      button.textContent = question[1];
      controls.appendChild(button);
    });
    const subjectLabel = document.createElement("label");
    subjectLabel.htmlFor = "book-assistant-subject";
    subjectLabel.textContent = "Your subject or topic (for chapter suggestions)";
    const subjectInput = document.createElement("input");
    subjectInput.id = "book-assistant-subject";
    subjectInput.type = "text";
    subjectInput.placeholder = "e.g. database transactions";
    const answer = document.createElement("p");
    answer.id = "book-assistant-answer";
    answer.className = "book-assistant-answer";
    answer.setAttribute("role", "status");
    answer.setAttribute("aria-live", "polite");
    section.append(heading, source, prompt, controls, subjectLabel, subjectInput, answer);
    return section;
  }

  function answerBookAssistant(book, question, subject) {
    const topics = book.topicsCovered || [];
    const prerequisites = book.prerequisites || [];
    if (question === "beginner") {
      return (book.difficulty === "Beginner"
        ? "Yes. The catalog lists this book as Beginner. "
        : "It is not listed as a beginner book; the catalog lists it as " + book.difficulty + ". ") +
        (prerequisites.length
          ? "Listed prerequisite: " + prerequisites.join(" ")
          : "No prerequisites are listed in the catalog.");
    }
    if (question === "learn") {
      const outcomes = book.learningOutcomes || [];
      return outcomes.length
        ? "Catalog learning outcomes: " + outcomes.map(function (outcome) {
          return String(outcome).trim().replace(/[.!?]+$/, "");
        }).join("; ") + "." + (topics.length ? " Topics covered: " + topics.join(", ") + "." : "")
        : topics.length
          ? "No learning outcomes are listed. Catalog topics covered: " + topics.join(", ") + "."
          : "No learning outcomes or topics are listed in the catalog.";
    }
    if (question === "prerequisites") {
      return prerequisites.length
        ? "The catalog lists: " + prerequisites.join(" ")
        : "No prerequisites are listed in the catalog.";
    }
    if (question === "chapters") {
      const query = normalizeSyllabusText(subject);
      if (!query) return "Enter your subject or topic above, then ask again. Chapter suggestions use the catalog's chapter topics.";
      const matchingChapters = (book.chapters || []).filter(function (chapter) {
        return (chapter.topics || []).some(function (topic) {
          return syllabusTextSimilarity(query, topic) >= 0.6;
        });
      });
      return matchingChapters.length
        ? "For “" + subject.trim() + "”, focus on " + matchingChapters.map(function (chapter) {
          return chapter.title + " (" + chapter.topics.join(", ") + ")";
        }).join("; ") + "."
        : "No listed chapter topics closely match “" + subject.trim() + "”. Catalog topics for this book: " +
          (topics.length ? topics.join(", ") : "none listed") + ".";
    }
    return "Choose one of the catalog questions above.";
  }

  function renderSimilarBooks(book) {
    const section = document.createElement("section");
    section.className = "book-detail-section book-detail-similar";
    const heading = document.createElement("h2");
    heading.textContent = "Similar books";
    section.appendChild(heading);
    const similarBooks = (book.similarIds || []).map(function (id) {
      return (window.BOOKS || []).find(function (candidate) { return candidate.id === id; });
    }).filter(Boolean);
    if (!similarBooks.length) {
      const empty = document.createElement("p");
      empty.className = "book-detail-empty";
      empty.textContent = "No similar-book links are listed in the catalog.";
      section.appendChild(empty);
      return section;
    }
    const list = document.createElement("div");
    list.className = "book-detail-similar-list";
    similarBooks.forEach(function (similarBook) {
      const link = document.createElement("a");
      link.href = bookDetailHref(similarBook.id);
      link.className = "book-detail-similar-link";
      const title = document.createElement("strong");
      title.textContent = similarBook.title;
      const detail = document.createElement("span");
      detail.textContent = similarBook.author + " · " + similarBook.subject;
      link.append(title, detail);
      list.appendChild(link);
    });
    section.appendChild(list);
    return section;
  }

  function renderBookDetail(query) {
    const bookId = new URLSearchParams(query || "").get("id");
    const source = new URLSearchParams(query || "").get("from");
    const book = (window.BOOKS || []).find(function (item) { return item.id === bookId; });
    const content = document.querySelector("#book-detail-content");
    const alternatives = document.querySelector("#book-detail-alternatives");
    const backButton = document.querySelector("#book-detail-back");
    backButton.dataset.bookBackRoute = source === "syllabus" ? "syllabus" : "discover";
    backButton.textContent = source === "syllabus" ? "← Back to syllabus matcher" : "← Back to Discover";
    content.replaceChildren();
    alternatives.replaceChildren();
    if (!book) {
      const message = document.createElement("p");
      message.className = "book-detail-not-found";
      message.textContent = "That book is not in the current catalog.";
      const heading = document.createElement("h1");
      heading.id = "book-detail-title";
      heading.textContent = "Book not found";
      content.append(heading, message);
      document.title = "Book not found — BOOKVERSE";
      return;
    }

    const article = document.createElement("article");
    article.className = "book-detail-card";
    const cover = document.createElement("div");
    cover.className = "book-detail-cover";
    cover.style.setProperty("--book-cover", book.coverColor || "#27435d");
    cover.setAttribute("role", "img");
    cover.setAttribute("aria-label", "Generated cover for " + book.title);
    const coverTitle = document.createElement("span");
    coverTitle.textContent = book.title;
    cover.appendChild(coverTitle);
    const copy = document.createElement("div");
    copy.className = "book-detail-copy";
    const eyebrow = document.createElement("p");
    eyebrow.className = "eyebrow";
    eyebrow.textContent = book.subject;
    const title = document.createElement("h1");
    title.id = "book-detail-title";
    title.tabIndex = -1;
    title.textContent = book.title;
    const author = document.createElement("p");
    author.className = "book-detail-author";
    author.textContent = "By " + book.author;
    const description = document.createElement("p");
    description.className = "book-detail-description";
    description.textContent = book.description;
    const badges = document.createElement("div");
    badges.className = "book-detail-badges";
    [book.difficulty, book.edition, book.publisher, String(book.year), book.pages + " pages"].forEach(function (label) {
      const badge = document.createElement("span");
      badge.textContent = label;
      badges.appendChild(badge);
    });
    const rating = document.createElement("p");
    rating.className = "book-detail-rating";
    rating.setAttribute("aria-label", "Rating " + Number(book.rating).toFixed(1) + " out of 5");
    rating.textContent = "★ " + Number(book.rating).toFixed(1) + " / 5";
    const inventory = bookInventory(book);
    const availability = document.createElement("p");
    availability.className = "book-detail-availability " +
      (inventory.status === "Available" ? "is-available" : inventory.status === "Reserved" ? "is-reserved" : "is-unavailable");
    availability.textContent = inventory.status;
    const copyCounts = document.createElement("p");
    copyCounts.className = "book-detail-copy-counts";
    copyCounts.textContent = inventory.total + " total · " + inventory.available + " available · " +
      inventory.borrowed + " borrowed · " + inventory.reserved + " reserved";
    const reservationButton = document.createElement("button");
    reservationButton.type = "button";
    reservationButton.id = "book-reservation-action";
    reservationButton.className = "book-detail-action-button";
    reservationButton.dataset.bookReservation = book.id;
    if (inventory.personalReservation && inventory.personalReservation.type === "reserve") {
      reservationButton.textContent = "Reserved by you";
      reservationButton.disabled = true;
    } else if (inventory.available > 0) {
      reservationButton.textContent = "Reserve a copy";
    } else if (inventory.personalReservation && inventory.personalReservation.type === "notify") {
      reservationButton.textContent = "Notification set";
      reservationButton.disabled = true;
    } else {
      reservationButton.textContent = "Notify me";
    }
    const compareButton = document.createElement("button");
    compareButton.type = "button";
    compareButton.className = "book-detail-action-button is-secondary";
    compareButton.dataset.bookCompare = book.id;
    compareButton.textContent = "Compare this book";
    const actions = document.createElement("div");
    actions.className = "book-detail-actions";
    actions.append(reservationButton, compareButton);
    copy.append(eyebrow, title, author, description, badges, rating, availability, copyCounts, actions);
    article.append(cover, copy);

    const topicsSection = document.createElement("section");
    topicsSection.className = "book-detail-section";
    const topicsHeading = document.createElement("h2");
    topicsHeading.textContent = "Topics covered";
    const topics = document.createElement("ul");
    topics.className = "book-detail-topics";
    (book.topicsCovered || []).forEach(function (topic) {
      const item = document.createElement("li");
      item.textContent = topic;
      topics.appendChild(item);
    });
    topicsSection.append(topicsHeading, topics);

    const chaptersSection = document.createElement("section");
    chaptersSection.className = "book-detail-section";
    const chaptersHeading = document.createElement("h2");
    chaptersHeading.textContent = "Table of contents";
    const chapters = document.createElement("div");
    chapters.className = "book-detail-chapters";
    (book.chapters || []).forEach(function (chapter) {
      const chapterCard = document.createElement("article");
      const chapterTitle = document.createElement("h3");
      chapterTitle.textContent = chapter.title;
      const chapterTopics = document.createElement("p");
      chapterTopics.textContent = (chapter.topics || []).join(" · ");
      chapterCard.append(chapterTitle, chapterTopics);
      chapters.appendChild(chapterCard);
    });
    chaptersSection.append(chaptersHeading, chapters);
    const outcomesSection = createBookDataSection(
      "Learning outcomes",
      book.learningOutcomes || [],
      "No learning outcomes are listed in the catalog."
    );
    const prerequisitesSection = createBookDataSection(
      "Prerequisites",
      book.prerequisites || [],
      "No prerequisites are listed in the catalog."
    );
    const authorSection = createBookDataSection("About the author", [book.author]);
    const authorNote = document.createElement("p");
    authorNote.className = "book-detail-empty";
    authorNote.textContent = "No author biography is included in the catalog.";
    authorSection.appendChild(authorNote);
    const publicationSection = createBookDataSection("Publication information", [
      "Publisher: " + (book.publisher || "Not listed"),
      "Edition: " + (book.edition || "Not listed"),
      "Published: " + (book.year || "Not listed"),
      "Length: " + (book.pages ? book.pages + " pages" : "Not listed")
    ]);
    content.append(
      article,
      topicsSection,
      chaptersSection,
      outcomesSection,
      prerequisitesSection,
      authorSection,
      publicationSection,
      createBookAssistant(book),
      renderSimilarBooks(book)
    );
    const alternativesView = renderAlternatives(book);
    if (alternativesView) alternatives.appendChild(alternativesView);
    document.title = book.title + " — BOOKVERSE";
    title.focus();
  }

  function compareBestFor(book) {
    const purposeNames = {
      learn: "learning",
      academic: "academic study",
      placements: "placements",
      career: "career skills",
      entertainment: "entertainment",
      "personal-growth": "personal growth"
    };
    const purposes = (book.purposes || []).map(function (purpose) {
      return purposeNames[purpose] || purpose;
    });
    return book.subject + (purposes.length ? " · " + purposes.join(", ") : "");
  }

  function compareRowValue(book, rowName) {
    const inventory = bookInventory(book);
    if (rowName === "Difficulty") return book.difficulty || "Not listed";
    if (rowName === "Coverage") {
      const topics = book.topicsCovered || [];
      return topics.length ? topics.length + " catalog topics: " + topics.join(", ") : "No topics listed";
    }
    if (rowName === "Reading time") {
      return book.pages
        ? "About " + Math.ceil(book.pages / 30) + " hours (estimated at 30 pages/hour)"
        : "Page count not listed";
    }
    if (rowName === "Best for") return compareBestFor(book);
    if (rowName === "Prerequisites") return (book.prerequisites || []).join(" ") || "None listed in the catalog";
    if (rowName === "Author") return book.author || "Not listed";
    if (rowName === "Publication") {
      return [book.publisher, book.year, book.edition].filter(Boolean).join(" · ") || "Not listed";
    }
    if (rowName === "Rating") return Number.isFinite(Number(book.rating)) ? Number(book.rating).toFixed(1) + " / 5" : "Not listed";
    if (rowName === "Availability") {
      return inventory.status + " · " + inventory.available + " available, " + inventory.borrowed +
        " borrowed, " + inventory.reserved + " reserved (" + inventory.total + " total)";
    }
    return "";
  }

  function renderCompareResults(bookIds) {
    const results = document.querySelector("#compare-results");
    const wrap = document.querySelector("#compare-table-wrap");
    const output = document.querySelector("#compare-help-output");
    const books = bookIds.map(function (id) {
      return (window.BOOKS || []).find(function (book) { return book.id === id; });
    }).filter(Boolean);
    if (books.length < 2 || books.length > 3) {
      results.hidden = true;
      wrap.replaceChildren();
      return;
    }
    const table = document.createElement("table");
    table.className = "compare-table";
    const caption = document.createElement("caption");
    caption.className = "sr-only";
    caption.textContent = "Side-by-side comparison of selected books";
    const head = document.createElement("thead");
    const headRow = document.createElement("tr");
    const firstHeading = document.createElement("th");
    firstHeading.scope = "col";
    firstHeading.textContent = "Book details";
    headRow.appendChild(firstHeading);
    books.forEach(function (book) {
      const heading = document.createElement("th");
      heading.scope = "col";
      heading.textContent = book.title;
      headRow.appendChild(heading);
    });
    head.appendChild(headRow);
    const body = document.createElement("tbody");
    ["Difficulty", "Coverage", "Reading time", "Best for", "Prerequisites", "Author", "Publication", "Rating", "Availability"]
      .forEach(function (rowName) {
        const row = document.createElement("tr");
        const heading = document.createElement("th");
        heading.scope = "row";
        heading.textContent = rowName;
        row.appendChild(heading);
        books.forEach(function (book) {
          const cell = document.createElement("td");
          cell.textContent = compareRowValue(book, rowName);
          row.appendChild(cell);
        });
        body.appendChild(row);
      });
    table.append(caption, head, body);
    wrap.replaceChildren(table);
    output.hidden = true;
    output.textContent = "";
    results.hidden = false;
  }

  function explainCompareChoice(books, goal) {
    const ignored = new Set(["the", "and", "for", "with", "from", "want", "would", "like", "about", "into", "that", "this", "book", "books", "learn", "help", "my", "me", "to", "a", "an", "in", "on", "of"]);
    const terms = normalizeSyllabusText(goal).split(" ").filter(function (word) {
      return word.length > 2 && !ignored.has(word);
    });
    if (!terms.length) {
      return "State a specific goal or subject above so I can compare catalog tags, topics, purposes, and career areas.";
    }
    const ranked = books.map(function (book) {
      const fields = [
        { name: "title", value: book.title },
        { name: "subject", value: book.subject },
        { name: "tags", value: (book.tags || []).join(" ") },
        { name: "topics", value: (book.topicsCovered || []).join(" ") },
        { name: "learning outcomes", value: (book.learningOutcomes || []).join(" ") },
        { name: "purposes", value: (book.purposes || []).join(" ") },
        { name: "career areas", value: (book.careers || []).join(" ") }
      ];
      const fieldWords = fields.map(function (field) {
        return {
          name: field.name,
          words: normalizeSyllabusText(field.value).split(" ")
        };
      });
      const matches = terms.filter(function (term) {
        return fieldWords.some(function (field) {
          return field.words.some(function (word) {
            return syllabusWordSimilarity(term, word) >= 0.8;
          });
        });
      });
      const evidence = fieldWords.filter(function (field) {
        return terms.some(function (term) {
          return field.words.some(function (word) {
            return syllabusWordSimilarity(term, word) >= 0.8;
          });
        });
      }).map(function (field) { return field.name; });
      const inventory = bookInventory(book);
      return {
        book: book,
        matches: matches,
        score: matches.length / terms.length,
        available: inventory.available,
        rating: Number(book.rating) || 0,
        evidence: evidence
      };
    }).sort(function (first, second) {
      return second.score - first.score || second.available - first.available || second.rating - first.rating;
    });
    if (!ranked.length || !ranked[0].matches.length) {
      return "No selected book has catalog tags, topics, purposes, or career areas that specifically match “" +
        goal.trim() + "”. I can’t confidently choose a best fit from these catalog records.";
    }
    const best = ranked[0];
    const runnerUp = ranked[1];
    let tieExplanation = "";
    if (runnerUp && runnerUp.score === best.score) {
      if (runnerUp.available !== best.available) {
        tieExplanation = " Their catalog matches are tied in count, so this pick ranks first with " +
          best.available + " available copies versus " + runnerUp.available + ".";
      } else if (runnerUp.rating !== best.rating) {
        tieExplanation = " Their catalog matches and availability are tied, so this pick ranks first with a " +
          best.rating.toFixed(1) + " catalog rating versus " + runnerUp.rating.toFixed(1) + ".";
      } else {
        return "The selected books have equally strong catalog matches for “" + goal.trim() +
          "”, with the same availability and rating. The catalog does not identify a unique best pick.";
      }
    }
    return "Best catalog fit: " + best.book.title + ". Its " + best.evidence.join(", ") +
      " match your goal through “" + best.matches.join("”, “") + "”. The comparison uses catalog data only." +
      tieExplanation;
  }

  function renderCompare(query) {
    const params = new URLSearchParams(query || "");
    const ids = (params.get("ids") || "").split(",").filter(Boolean);
    const selectors = [
      document.querySelector("#compare-book-1"),
      document.querySelector("#compare-book-2"),
      document.querySelector("#compare-book-3")
    ];
    const books = window.BOOKS || [];
    selectors.forEach(function (select, index) {
      const placeholder = document.createElement("option");
      placeholder.value = "";
      placeholder.textContent = "Choose a book";
      select.replaceChildren(placeholder);
      books.forEach(function (book) {
        const option = document.createElement("option");
        option.value = book.id;
        option.textContent = book.title + " · " + book.author;
        select.appendChild(option);
      });
      select.value = ids[index] || "";
    });
    document.querySelector("#compare-goal").value = params.get("goal") || "";
    document.querySelector("#compare-form-message").textContent = "";
    const selectedIds = selectors.map(function (select) { return select.value; }).filter(Boolean);
    const uniqueIds = Array.from(new Set(selectedIds));
    if (uniqueIds.length >= 2) {
      renderCompareResults(uniqueIds);
      document.querySelector("#compare-results-heading").focus();
    }
    else {
      document.querySelector("#compare-results").hidden = true;
      document.querySelector("#compare-table-wrap").replaceChildren();
    }
  }

  function shelfBookStatus(bookId) {
    const record = state.progress && state.progress[bookId];
    if (record && record.status === "completed") return "completed";
    if (record && record.status === "reading") return "reading";
    return "want-to-read";
  }

  function shelfBooks() {
    const ids = Array.isArray(state.shelf) ? Array.from(new Set(state.shelf)) : [];
    return ids.map(function (id) {
      return (window.BOOKS || []).find(function (book) { return book.id === id; });
    }).filter(Boolean);
  }

  function setShelfBookStatus(bookId, status) {
    const book = (window.BOOKS || []).find(function (item) { return item.id === bookId; });
    if (!book || !["want-to-read", "reading", "completed"].includes(status)) return false;
    if (!Array.isArray(state.shelf)) state.shelf = [];
    if (state.shelf.indexOf(bookId) === -1) state.shelf.push(bookId);
    if (!state.progress || typeof state.progress !== "object") state.progress = {};
    const oldRecord = state.progress[bookId] && typeof state.progress[bookId] === "object"
      ? state.progress[bookId]
      : {};
    const wasCompleted = oldRecord.status === "completed";
    const percent = status === "completed" ? 100 : status === "want-to-read" ? 0 : Number(oldRecord.percent) || 0;
    state.progress[bookId] = {
      ...oldRecord,
      status: status,
      percent: percent,
      updatedAt: new Date().toISOString()
    };
    const earnedStartXp = status === "reading" ? awardXp(10, "book-started:" + bookId) : false;
    const earnedBookXp = status === "completed" && !wasCompleted
      ? awardXp(50, "book-completed:" + bookId)
      : false;
    const challengeResult = refreshChallengeRewards();
    saveState();
    shelfActiveTab = status;
    renderShelf();
    if (status === "completed") {
      showToast(book.title + " completed." + (earnedBookXp ? " +50 XP." : ""));
    } else {
      showToast("Moved to " + (status === "reading" ? "Currently Reading" : "Want to Read") + "." +
        (earnedStartXp ? " +10 XP for getting started." : ""));
    }
    if (challengeResult.completed.length) showToast("Challenge complete: " + challengeResult.completed[0] + ".");
    return true;
  }

  function setShelfBookProgress(bookId, percent) {
    const book = (window.BOOKS || []).find(function (item) { return item.id === bookId; });
    if (!book) return;
    const nextPercent = Math.min(100, Math.max(0, Math.round(Number(percent) || 0)));
    if (!Array.isArray(state.shelf)) state.shelf = [];
    if (state.shelf.indexOf(bookId) === -1) state.shelf.push(bookId);
    if (!state.progress || typeof state.progress !== "object") state.progress = {};
    const oldRecord = state.progress[bookId] && typeof state.progress[bookId] === "object"
      ? state.progress[bookId]
      : {};
    const oldStatus = oldRecord.status;
    const status = nextPercent >= 100 ? "completed" : nextPercent > 0 ? "reading" : "want-to-read";
    state.progress[bookId] = {
      ...oldRecord,
      status: status,
      percent: nextPercent,
      updatedAt: new Date().toISOString()
    };
    const earnedStartXp = nextPercent > 0 ? awardXp(10, "book-started:" + bookId) : false;
    const earnedCompleteXp = status === "completed" && oldStatus !== "completed"
      ? awardXp(50, "book-completed:" + bookId)
      : false;
    const challengeResult = refreshChallengeRewards();
    saveState();
    shelfActiveTab = status;
    renderShelf();
    if (status === "completed") {
      showToast(book.title + " completed." + (earnedCompleteXp ? " +50 XP." : ""));
    } else {
      showToast("Reading progress saved." + (earnedStartXp ? " +10 XP for getting started." : ""));
    }
    if (challengeResult.completed.length) showToast("Challenge complete: " + challengeResult.completed[0] + ".");
  }

  function addBookToShelf(bookId) {
    const book = (window.BOOKS || []).find(function (item) { return item.id === bookId; });
    if (!book) return false;
    if (!Array.isArray(state.shelf)) state.shelf = [];
    if (state.shelf.indexOf(bookId) !== -1) return false;
    state.shelf.push(bookId);
    if (!state.progress || typeof state.progress !== "object") state.progress = {};
    if (!state.progress[bookId] || typeof state.progress[bookId] !== "object") {
      state.progress[bookId] = { status: "want-to-read", percent: 0 };
    }
    saveState();
    return true;
  }

  function toggleShelfFavorite(bookId) {
    if (!Array.isArray(state.favorites)) state.favorites = [];
    const index = state.favorites.indexOf(bookId);
    if (index === -1) state.favorites.push(bookId);
    else state.favorites.splice(index, 1);
    saveState();
    renderShelf();
  }

  function createShelfBookCard(book, tabId) {
    const isOnShelf = Array.isArray(state.shelf) && state.shelf.indexOf(book.id) !== -1;
    const isFavorite = Array.isArray(state.favorites) && state.favorites.indexOf(book.id) !== -1;
    const record = state.progress && state.progress[book.id] && typeof state.progress[book.id] === "object"
      ? state.progress[book.id]
      : {};
    const status = shelfBookStatus(book.id);
    const why = recommendationReasons(book, state.profile, state.dnaResult).join(" ");
    const card = createBookCard(book, why, "book-card shelf-book-card");
    card.dataset.shelfBookCard = book.id;
    card.draggable = true;
    const body = card.querySelector(".book-card-body");
    const controls = document.createElement("div");
    controls.className = "shelf-book-controls";
    const statusLabel = document.createElement("p");
    statusLabel.className = "shelf-card-status";
    statusLabel.textContent = isOnShelf
      ? "On your shelf · " + (status === "want-to-read" ? "Want to Read" : status === "reading" ? "Currently Reading" : "Completed")
      : "Recommended from the catalog";

    const favoriteButton = document.createElement("button");
    favoriteButton.type = "button";
    favoriteButton.className = "shelf-favorite-button";
    favoriteButton.dataset.shelfFavorite = book.id;
    favoriteButton.setAttribute("aria-pressed", String(isFavorite));
    favoriteButton.setAttribute("aria-label", isFavorite ? "Remove " + book.title + " from favourites" : "Add " + book.title + " to favourites");
    favoriteButton.textContent = isFavorite ? "♥ Favourited" : "♡ Add to favourites";
    controls.append(statusLabel, favoriteButton);

    if (isOnShelf) {
      const moveLabel = document.createElement("label");
      moveLabel.textContent = "Move to shelf";
      const moveSelect = document.createElement("select");
      moveSelect.dataset.shelfMove = book.id;
      moveSelect.setAttribute("aria-label", "Move " + book.title + " to another shelf");
      [
        ["want-to-read", "Want to Read"],
        ["reading", "Currently Reading"],
        ["completed", "Completed"]
      ].forEach(function (optionData) {
        const option = document.createElement("option");
        option.value = optionData[0];
        option.textContent = optionData[1];
        moveSelect.appendChild(option);
      });
      moveSelect.value = status;
      moveLabel.appendChild(moveSelect);
      controls.appendChild(moveLabel);

      const progressWrap = document.createElement("div");
      progressWrap.className = "shelf-progress-control";
      const progressLabel = document.createElement("label");
      const progressInputId = "shelf-progress-" + book.id;
      progressLabel.htmlFor = progressInputId;
      progressLabel.textContent = "Reading progress";
      const progress = document.createElement("input");
      progress.id = progressInputId;
      progress.type = "range";
      progress.min = "0";
      progress.max = "100";
      progress.step = "5";
      progress.value = String(status === "completed" ? 100 : Math.min(100, Math.max(0, Number(record.percent) || 0)));
      progress.dataset.shelfProgress = book.id;
      progress.setAttribute("aria-label", "Reading progress for " + book.title);
      const output = document.createElement("output");
      output.htmlFor = progressInputId;
      output.textContent = progress.value + "%";
      progressWrap.append(progressLabel, progress, output);
      controls.appendChild(progressWrap);

      const noteLabel = document.createElement("label");
      noteLabel.textContent = "Reading notes";
      const note = document.createElement("textarea");
      note.className = "shelf-book-note";
      note.dataset.shelfNote = book.id;
      note.setAttribute("aria-label", "Reading notes for " + book.title);
      note.placeholder = "Save a thought or reminder…";
      note.value = state.notes && typeof state.notes[book.id] === "string" ? state.notes[book.id] : "";
      const noteButton = document.createElement("button");
      noteButton.type = "button";
      noteButton.className = "shelf-note-save";
      noteButton.dataset.shelfNoteSave = book.id;
      noteButton.textContent = "Save note";
      noteLabel.appendChild(note);
      controls.append(noteLabel, noteButton);
    } else {
      const addButton = document.createElement("button");
      addButton.type = "button";
      addButton.className = "shelf-add-button";
      addButton.dataset.shelfAdd = book.id;
      addButton.textContent = "Add to Want to Read";
      controls.appendChild(addButton);
    }
    body.appendChild(controls);
    return card;
  }

  function renderShelf() {
    const changed = refreshChallengeRewards();
    if (changed.changed) saveState();
    if (!Array.isArray(state.shelf)) state.shelf = [];
    if (!Array.isArray(state.favorites)) state.favorites = [];
    const favorites = new Set(state.favorites);
    const recommendations = homeRecommendationBooks();
    const completedCount = shelfBooks().filter(function (book) { return shelfBookStatus(book.id) === "completed"; }).length;
    document.querySelector("#shelf-stat-completed").textContent = String(completedCount);
    document.querySelector("#shelf-stat-streak").textContent = String(Number(state.streak) || 0);
    document.querySelector("#shelf-stat-xp").textContent = String(Number(state.xp) || 0);
    document.querySelector("#shelf-stat-level").textContent = String(Math.floor((Number(state.xp) || 0) / 100) + 1);
    document.querySelector("#shelf-stat-dna").textContent =
      state.dnaResult ? dnaDisplayName(state.dnaResult) || state.dnaResult.name || "Discovered" : "Undiscovered";

    const tabs = document.querySelector("#shelf-tabs");
    tabs.replaceChildren();
    const counts = {
      "want-to-read": shelfBooks().filter(function (book) { return shelfBookStatus(book.id) === "want-to-read"; }).length,
      reading: shelfBooks().filter(function (book) { return shelfBookStatus(book.id) === "reading"; }).length,
      completed: completedCount,
      favorites: favorites.size,
      recommended: recommendations.books.length
    };
    SHELF_TABS.forEach(function (tab) {
      const button = document.createElement("button");
      button.type = "button";
      button.id = "shelf-tab-" + tab.id;
      button.setAttribute("role", "tab");
      button.dataset.shelfTab = tab.id;
      button.setAttribute("aria-controls", "shelf-tab-panel");
      button.setAttribute("aria-selected", String(shelfActiveTab === tab.id));
      button.tabIndex = shelfActiveTab === tab.id ? 0 : -1;
      button.textContent = tab.label + " (" + counts[tab.id] + ")";
      if (["want-to-read", "reading", "completed"].includes(tab.id)) {
        button.dataset.shelfDropStatus = tab.id;
      }
      tabs.appendChild(button);
    });

    const currentTab = SHELF_TABS.find(function (tab) { return tab.id === shelfActiveTab; }) || SHELF_TABS[0];
    const panel = document.querySelector("#shelf-tab-panel");
    panel.setAttribute("aria-labelledby", "shelf-tab-" + currentTab.id);
    if (["want-to-read", "reading", "completed"].includes(currentTab.id)) {
      panel.dataset.shelfDropStatus = currentTab.id;
    } else {
      delete panel.dataset.shelfDropStatus;
    }
    document.querySelector("#shelf-view-heading").textContent = currentTab.label;
    document.querySelector("#shelf-view-description").textContent = currentTab.id === "recommended"
      ? "Suggestions shaped by your interests, reading level, career goal, and Book DNA."
      : currentTab.id === "favorites"
        ? "Books you have marked with a heart."
        : "Move books between shelves, update your progress, and keep personal notes.";
    const dropZones = document.querySelector("#shelf-drop-zones");
    dropZones.replaceChildren();
    SHELF_TABS.filter(function (tab) {
      return ["want-to-read", "reading", "completed"].includes(tab.id);
    }).forEach(function (tab) {
      const zone = document.createElement("div");
      zone.className = "shelf-drop-zone" + (shelfActiveTab === tab.id ? " is-current" : "");
      zone.dataset.shelfDropStatus = tab.id;
      const instruction = document.createElement("small");
      instruction.textContent = "Drop to";
      const label = document.createElement("strong");
      label.textContent = tab.label;
      zone.append(instruction, label);
      dropZones.appendChild(zone);
    });

    let books;
    if (currentTab.id === "recommended") books = recommendations.books;
    else if (currentTab.id === "favorites") {
      books = (window.BOOKS || []).filter(function (book) { return favorites.has(book.id); });
    } else {
      books = shelfBooks().filter(function (book) { return shelfBookStatus(book.id) === currentTab.id; });
    }
    const list = document.querySelector("#shelf-book-list");
    const empty = document.querySelector("#shelf-empty");
    list.replaceChildren();
    empty.hidden = books.length > 0;
    if (!books.length) {
      empty.textContent = currentTab.id === "recommended"
        ? "There are no new recommendations right now. Try updating your interests in Profile."
        : currentTab.id === "favorites"
          ? "No favourites yet. Use the heart on a shelf book to save one here."
          : currentTab.id === "completed"
            ? "Finished books will appear here. Move a title to Completed or set its progress to 100%."
            : currentTab.id === "reading"
              ? "Books you start reading will appear here."
              : "Your Want to Read shelf is empty. Add a recommendation or save a book from the Matchmaker.";
    }
    books.forEach(function (book) {
      list.appendChild(createShelfBookCard(book, currentTab.id));
    });
  }

  function todayDateKey() {
    const today = new Date();
    function pad(value) { return String(value).padStart(2, "0"); }
    return today.getFullYear() + "-" + pad(today.getMonth() + 1) + "-" + pad(today.getDate());
  }

  function currentMonthKey() {
    return todayDateKey().slice(0, 7);
  }

  function dailyPagesRecord() {
    if (!state.progress || typeof state.progress !== "object") state.progress = {};
    if (!state.progress.dailyPages || typeof state.progress.dailyPages !== "object" ||
        Array.isArray(state.progress.dailyPages)) state.progress.dailyPages = {};
    return state.progress.dailyPages;
  }

  function challengeProgressValues() {
    const completedBooks = shelfBooks().filter(function (book) { return shelfBookStatus(book.id) === "completed"; });
    const readingBooks = shelfBooks().filter(function (book) {
      const status = shelfBookStatus(book.id);
      return status === "reading" || status === "completed";
    });
    const profileInterests = state.profile && Array.isArray(state.profile.interests) ? state.profile.interests : [];
    const exploredSubjects = profileInterests.length
      ? readingBooks.filter(function (book) { return profileInterests.indexOf(book.subject) === -1; })
      : readingBooks;
    const monthPrefix = currentMonthKey() + "-";
    const qualifyingDays = Object.keys(dailyPagesRecord()).filter(function (date) {
      return date.indexOf(monthPrefix) === 0 && Number(dailyPagesRecord()[date]) >= 20;
    }).length;
    return {
      "technical-book": completedBooks.some(function (book) { return TECHNICAL_SUBJECTS.has(book.subject); }) ? 1 : 0,
      "new-subject": exploredSubjects.length ? 1 : 0,
      "beginner-books": completedBooks.filter(function (book) { return book.difficulty === "Beginner"; }).length,
      "daily-pages": qualifyingDays
    };
  }

  function awardXp(amount, rewardKey) {
    if (!state.progress || typeof state.progress !== "object") state.progress = {};
    if (!state.progress.xpAwards || typeof state.progress.xpAwards !== "object" ||
        Array.isArray(state.progress.xpAwards)) state.progress.xpAwards = {};
    if (state.progress.xpAwards[rewardKey]) return false;
    state.progress.xpAwards[rewardKey] = true;
    state.xp = (Number(state.xp) || 0) + amount;
    return true;
  }

  function awardBadge(badgeId) {
    if (!state.progress || typeof state.progress !== "object") state.progress = {};
    if (!Array.isArray(state.progress.badges)) state.progress.badges = [];
    if (state.progress.badges.indexOf(badgeId) !== -1) return false;
    state.progress.badges.push(badgeId);
    recentlyUnlockedBadges.add(badgeId);
    return true;
  }

  function refreshChallengeRewards() {
    const metrics = challengeProgressValues();
    if (!state.progress.challengeAwards || typeof state.progress.challengeAwards !== "object" ||
        Array.isArray(state.progress.challengeAwards)) state.progress.challengeAwards = {};
    const challengeAwards = state.progress.challengeAwards;
    const month = currentMonthKey();
    const completed = [];
    let changed = false;
    MONTHLY_CHALLENGES.forEach(function (challenge) {
      if (metrics[challenge.id] < challenge.target) return;
      const rewardKey = month + ":" + challenge.id;
      if (challengeAwards[rewardKey]) return;
      challengeAwards[rewardKey] = true;
      state.xp = (Number(state.xp) || 0) + challenge.reward;
      awardBadge(challenge.badge);
      completed.push(challenge.title + " (+" + challenge.reward + " XP)");
      changed = true;
    });
    const hasCompletedBook = shelfBooks().some(function (book) { return shelfBookStatus(book.id) === "completed"; });
    if (hasCompletedBook && awardBadge("first-finish")) changed = true;
    const journeys = state.progress.journeys && typeof state.progress.journeys === "object"
      ? Object.keys(state.progress.journeys).map(function (id) { return state.progress.journeys[id]; })
      : [];
    const hasJourneyMilestone = journeys.some(function (journey) {
      return journey && Array.isArray(journey.completedBooks) && journey.completedBooks.length > 0;
    });
    if (hasJourneyMilestone && awardBadge("pathfinder")) changed = true;
    return { changed: changed, completed: completed };
  }

  function renderStreakCalendar() {
    const calendar = document.querySelector("#streak-calendar");
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth();
    const pages = dailyPagesRecord();
    const monthLabel = today.toLocaleDateString(undefined, { month: "long", year: "numeric" });
    document.querySelector("#challenge-calendar-month").textContent = monthLabel;
    calendar.replaceChildren();
    ["S", "M", "T", "W", "T", "F", "S"].forEach(function (day) {
      const weekday = document.createElement("span");
      weekday.className = "streak-calendar-weekday";
      weekday.setAttribute("role", "columnheader");
      weekday.textContent = day;
      calendar.appendChild(weekday);
    });
    const firstWeekday = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    for (let blank = 0; blank < firstWeekday; blank += 1) {
      const spacer = document.createElement("span");
      spacer.className = "streak-calendar-day is-empty";
      spacer.setAttribute("aria-hidden", "true");
      calendar.appendChild(spacer);
    }
    for (let day = 1; day <= daysInMonth; day += 1) {
      const dateKey = currentMonthKey() + "-" + String(day).padStart(2, "0");
      const pagesRead = Number(pages[dateKey]) || 0;
      const cell = document.createElement("span");
      cell.className = "streak-calendar-day" + (pagesRead > 0 ? " is-active" : "");
      if (dateKey === todayDateKey()) cell.classList.add("is-today");
      cell.setAttribute("role", "gridcell");
      cell.setAttribute("aria-label", dateKey + (pagesRead ? ": " + pagesRead + " pages logged" : ": no pages logged"));
      cell.textContent = String(day);
      calendar.appendChild(cell);
    }
  }

  function renderChallengeList() {
    const host = document.querySelector("#challenge-list");
    const metrics = challengeProgressValues();
    host.replaceChildren();
    MONTHLY_CHALLENGES.forEach(function (challenge) {
      const value = Math.min(challenge.target, metrics[challenge.id]);
      const complete = value >= challenge.target;
      const card = document.createElement("article");
      card.className = "challenge-card" + (complete ? " is-complete" : "");
      card.dataset.challengeId = challenge.id;
      const header = document.createElement("div");
      header.className = "challenge-card-heading";
      const title = document.createElement("h3");
      title.textContent = challenge.title;
      const reward = document.createElement("span");
      reward.className = "challenge-reward";
      reward.textContent = "+" + challenge.reward + " XP";
      header.append(title, reward);
      const description = document.createElement("p");
      description.textContent = challenge.description;
      const progressLabel = document.createElement("div");
      progressLabel.className = "challenge-progress-label";
      const progressText = document.createElement("span");
      progressText.textContent = complete ? "Complete" : "Progress";
      const progressCount = document.createElement("span");
      progressCount.textContent = value + " / " + challenge.target;
      progressLabel.append(progressText, progressCount);
      const track = document.createElement("div");
      track.className = "challenge-progress-track";
      track.setAttribute("role", "progressbar");
      track.setAttribute("aria-label", challenge.title + " progress");
      track.setAttribute("aria-valuemin", "0");
      track.setAttribute("aria-valuemax", String(challenge.target));
      track.setAttribute("aria-valuenow", String(value));
      const fill = document.createElement("span");
      fill.style.width = Math.round((value / challenge.target) * 100) + "%";
      track.appendChild(fill);
      card.append(header, description, progressLabel, track);
      host.appendChild(card);
    });
  }

  function renderChallengeBadges() {
    const host = document.querySelector("#challenge-badges");
    const earned = new Set(state.progress && Array.isArray(state.progress.badges) ? state.progress.badges : []);
    host.replaceChildren();
    CHALLENGE_BADGES.forEach(function (badge) {
      const isUnlocked = earned.has(badge.id);
      const item = document.createElement("article");
      item.className = "challenge-badge" + (isUnlocked ? " is-unlocked" : "") +
        (recentlyUnlockedBadges.has(badge.id) ? " is-unlocking" : "");
      item.dataset.challengeBadge = badge.id;
      const icon = document.createElement("span");
      icon.className = "challenge-badge-icon";
      icon.setAttribute("aria-hidden", "true");
      icon.textContent = isUnlocked ? "✦" : "◇";
      const title = document.createElement("strong");
      title.textContent = badge.title;
      const description = document.createElement("span");
      description.textContent = isUnlocked ? badge.description : "Locked · " + badge.description;
      item.append(icon, title, description);
      host.appendChild(item);
      recentlyUnlockedBadges.delete(badge.id);
    });
  }

  function renderChallengeLeaderboard() {
    const host = document.querySelector("#challenge-leaderboard");
    const currentName = state.profile && state.profile.name ? state.profile.name : "You";
    const entries = SAMPLE_LEADERBOARD.concat([{
      name: currentName + " (you)",
      xp: Number(state.xp) || 0,
      streak: Number(state.streak) || 0,
      isCurrentUser: true
    }]).sort(function (first, second) {
      return second.xp - first.xp;
    });
    host.replaceChildren();
    entries.forEach(function (entry) {
      const item = document.createElement("li");
      if (entry.isCurrentUser) item.className = "is-current-reader";
      const name = document.createElement("strong");
      name.textContent = entry.name;
      const score = document.createElement("span");
      score.textContent = entry.xp + " XP · " + entry.streak + " day streak";
      item.append(name, score);
      host.appendChild(item);
    });
  }

  function renderChallenges() {
    const rewardResult = refreshChallengeRewards();
    if (rewardResult.changed) saveState();
    document.querySelector("#challenge-stat-xp").textContent = String(Number(state.xp) || 0);
    document.querySelector("#challenge-stat-level").textContent = String(Math.floor((Number(state.xp) || 0) / 100) + 1);
    document.querySelector("#challenge-stat-streak").textContent = String(Number(state.streak) || 0);
    document.querySelector("#challenge-stat-badges").textContent =
      String(state.progress && Array.isArray(state.progress.badges) ? state.progress.badges.length : 0);
    renderStreakCalendar();
    renderChallengeList();
    renderChallengeBadges();
    renderChallengeLeaderboard();
  }

  function logPagesForToday(amount) {
    const dateKey = todayDateKey();
    const pages = dailyPagesRecord();
    pages[dateKey] = (Number(pages[dateKey]) || 0) + amount;
    const lastDate = state.progress.lastReadingDate;
    if (lastDate !== dateKey) {
      if (lastDate) {
        const previous = new Date(lastDate + "T12:00:00");
        const today = new Date(dateKey + "T12:00:00");
        const gap = Math.round((today.getTime() - previous.getTime()) / 86400000);
        state.streak = gap === 1 ? (Number(state.streak) || 0) + 1 : 1;
      } else {
        state.streak = Math.max(1, Number(state.streak) || 0);
      }
      state.progress.lastReadingDate = dateKey;
    }
    const rewardResult = refreshChallengeRewards();
    saveState();
    renderChallenges();
    document.querySelector("#challenge-pages-message").textContent =
      pages[dateKey] + " pages logged today. " + (pages[dateKey] >= 20 ? "This day counts toward your 20-page challenge." : "Log " + (20 - pages[dateKey]) + " more to count today.");
    showToast("Reading pages logged." + (rewardResult.completed.length ? " Challenge complete!" : ""));
  }

  function startJourney(journeyId) {
    const journey = (window.JOURNEYS || []).find(function (item) { return item.id === journeyId; });
    if (!journey) return;
    const progress = journeyProgressMap();
    const record = journeyRecord(journeyId);
    if (!record.started) {
      progress[journeyId] = { ...record, started: true, startedAt: new Date().toISOString() };
      saveState();
      showToast(journey.title + " journey started. Your progress will be saved.");
    }
    renderJourneyDetail(journey);
    const nextStage = journey.stages.findIndex(function (stage, index) {
      return journeyStageUnlocked(journey, index, journeyRecord(journeyId)) &&
          !journeyStagePercent(journey, stage, new Set(journeyRecord(journeyId).completedBooks)).isComplete;
    });
    const stageIndex = nextStage === -1 ? 0 : nextStage;
    const target = document.querySelector("#journey-stage-" + journey.stages[stageIndex].id);
    if (target) target.scrollIntoView({ behavior: "smooth", block: "center" });
    document.querySelector("#journey-start").focus();
  }

  function markJourneyBookComplete(journeyId, stageId, bookId) {
    const journey = (window.JOURNEYS || []).find(function (item) { return item.id === journeyId; });
    if (!journey) return;
    const stageIndex = journey.stages.findIndex(function (stage) { return stage.id === stageId; });
    if (stageIndex < 0) return;
    const record = journeyRecord(journeyId);
    if (!journeyStageUnlocked(journey, stageIndex, record)) return;
    const stageBooks = journeyStageBooks(journey, journey.stages[stageIndex]);
    const book = stageBooks.find(function (item) { return item.id === bookId; });
    const completionKey = journeyCompletionKey(stageId, bookId);
    if (!book || record.completedBooks.indexOf(completionKey) !== -1) return;

    const progress = journeyProgressMap();
    record.completedBooks = record.completedBooks.concat(completionKey);
    progress[journeyId] = { ...record, updatedAt: new Date().toISOString() };
    const existingBookProgress = state.progress[bookId];
    const wasCompleted = existingBookProgress && typeof existingBookProgress === "object" &&
      existingBookProgress.status === "completed";
    if (!Array.isArray(state.shelf)) state.shelf = [];
    if (state.shelf.indexOf(bookId) === -1) state.shelf.push(bookId);
    state.progress[bookId] = {
      ...(existingBookProgress && typeof existingBookProgress === "object" ? existingBookProgress : {}),
      status: "completed",
      percent: 100,
      completedAt: new Date().toISOString()
    };
    const earnedBookXp = !wasCompleted && awardXp(50, "book-completed:" + bookId);
    const earnedJourneyXp = awardXp(15, "journey-book:" + journeyId + ":" + completionKey);
    const challengeResult = refreshChallengeRewards();
    saveState();
    renderJourneyDetail(journey);
    renderJourneyCatalog();
    showToast(book.title + " marked complete." +
      (earnedBookXp ? " +50 XP." : "") + (earnedJourneyXp ? " +15 journey XP." : ""));
    if (challengeResult.completed.length) showToast("Challenge complete: " + challengeResult.completed[0] + ".");
  }

  function setFieldError(input, message) {
    const error = document.querySelector('[data-error-for="' + input.id + '"]');
    input.setAttribute("aria-invalid", message ? "true" : "false");
    if (error) error.textContent = message || "";
  }

  function clearFormErrors(form) {
    form.querySelectorAll(".field-error").forEach(function (error) { error.textContent = ""; });
    form.querySelectorAll("[aria-invalid=true]").forEach(function (input) { input.removeAttribute("aria-invalid"); });
    const error = form.querySelector(".form-error");
    if (error) error.textContent = "";
  }

  function updatePasswordStrength(password) {
    const meter = document.querySelector(".strength-meter");
    const label = document.querySelector("#password-strength-label");
    let score = 0;
    if (password.length >= 6) score += 1;
    if (password.length >= 10) score += 1;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
    if (/\d/.test(password) || /[^A-Za-z0-9]/.test(password)) score += 1;
    const names = ["Use at least 6 characters.", "Weak", "Fair", "Good", "Strong"];
    meter.setAttribute("aria-valuenow", String(score));
    meter.dataset.strength = String(score);
    label.textContent = names[score];
  }

  function renderInterestChips(container, selected) {
    while (container.firstChild) container.removeChild(container.firstChild);
    interests.forEach(function (interest, index) {
      const label = document.createElement("label");
      label.className = "interest-chip";
      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.name = "interests";
      checkbox.value = interest;
      checkbox.checked = selected.includes(interest);
      checkbox.id = container.id + "-" + index;
      const text = document.createElement("span");
      text.textContent = interest;
      label.append(checkbox, text);
      container.appendChild(label);
    });
  }

  function selectedInterests(container) {
    return Array.from(container.querySelectorAll('input[name="interests"]:checked')).map(function (input) {
      return input.value;
    });
  }

  function renderProfile() {
    const user = currentUser();
    if (!user) return;
    const profile = state.profile || createEmptyProfile(activeUser);
    document.querySelector("#profile-name").value = profile.name || user.name;
    document.querySelector("#profile-reading-level").value = profile.readingLevel || "Beginner";
    document.querySelector("#profile-career-goal").value = profile.careerGoal || "";
    document.querySelector("#profile-weekly-goal").value = String(profile.weeklyGoal || 90);
    renderInterestChips(document.querySelector("#profile-interests"), profile.interests || []);
    document.querySelector("#profile-dna").textContent =
      state.dnaResult ? (dnaDisplayName(state.dnaResult) || state.dnaResult.name || "Discovered") : "Not discovered";
    document.querySelector("#profile-xp").textContent = state.xp + " XP";
    document.querySelector("#profile-level").textContent = "Level " + (Math.floor(state.xp / 100) + 1);
    document.querySelector("#profile-streak").textContent = state.streak + (state.streak === 1 ? " day" : " days");
  }

  function openModal(modal) {
    focusBeforeModal = document.activeElement;
    modal.hidden = false;
    const focusable = modal.querySelector("button, input, select, a");
    if (focusable) focusable.focus();
  }

  function closeModal(modal) {
    modal.hidden = true;
    if (focusBeforeModal && typeof focusBeforeModal.focus === "function") focusBeforeModal.focus();
  }

  function dnaQuestions() {
    return Array.isArray(window.DNA_QUESTIONS) ? window.DNA_QUESTIONS : [];
  }

  function updateDnaProgress() {
    const total = dnaQuestions().length;
    const current = Math.min(dnaSession.index + 1, total);
    document.querySelector("#dna-question-count").textContent = "Question " + current + " of " + total;
    document.querySelector("#dna-progress-percent").textContent = Math.round((current / total) * 100) + "%";
    document.querySelector("#dna-progress").setAttribute("aria-valuenow", String(current));
    document.querySelector("#dna-progress-fill").style.width = (current / total) * 100 + "%";
  }

  function renderDnaQuestion(shouldFocus) {
    const questions = dnaQuestions();
    const question = questions[dnaSession.index];
    if (!question) {
      completeDnaQuiz();
      return;
    }
    const card = document.querySelector("#dna-question-card");
    card.classList.remove("is-leaving", "is-entering");
    void card.offsetWidth;
    card.classList.add("is-entering");
    window.setTimeout(function () { card.classList.remove("is-entering"); }, 360);
    document.querySelector("#dna-question-title").textContent = question.question;
    const options = document.querySelector("#dna-options");
    options.replaceChildren();
    const selectedId = dnaSession.answers[dnaSession.index];
    question.options.forEach(function (option, index) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "dna-answer-option";
      button.setAttribute("role", "radio");
      button.setAttribute("aria-checked", String(option.id === selectedId));
      button.tabIndex = option.id === selectedId || (!selectedId && index === 0) ? 0 : -1;
      button.dataset.dnaOption = option.id;
      const indicator = document.createElement("span");
      indicator.className = "dna-answer-indicator";
      indicator.setAttribute("aria-hidden", "true");
      const text = document.createElement("span");
      text.className = "dna-answer-text";
      text.textContent = option.text;
      button.append(indicator, text);
      options.appendChild(button);
    });
    document.querySelector("#dna-previous").disabled = dnaSession.index === 0;
    document.querySelector("#dna-next").disabled = !selectedId;
    document.querySelector("#dna-next").innerHTML = dnaSession.index === questions.length - 1
      ? "Reveal my DNA <span aria-hidden=\"true\">✦</span>"
      : "Continue <span aria-hidden=\"true\">→</span>";
    document.querySelector("#dna-quiz-message").textContent = "";
    updateDnaProgress();
    dnaSession.animating = false;
    if (shouldFocus) document.querySelector("#dna-question-title").focus();
  }

  function selectDnaOption(optionId) {
    dnaSession.answers[dnaSession.index] = optionId;
    document.querySelectorAll("#dna-options [data-dna-option]").forEach(function (button) {
      const selected = button.dataset.dnaOption === optionId;
      button.setAttribute("aria-checked", String(selected));
      button.tabIndex = selected ? 0 : -1;
    });
    document.querySelector("#dna-next").disabled = false;
    document.querySelector("#dna-quiz-message").textContent = "";
  }

  function moveDnaQuestion(direction) {
    if (dnaSession.animating) return;
    if (direction > 0 && !dnaSession.answers[dnaSession.index]) {
      document.querySelector("#dna-quiz-message").textContent = "Choose one answer to continue.";
      return;
    }
    const nextIndex = dnaSession.index + direction;
    if (nextIndex < 0) return;
    if (nextIndex >= dnaQuestions().length) {
      completeDnaQuiz();
      return;
    }
    dnaSession.animating = true;
    document.querySelector("#dna-question-card").classList.add("is-leaving");
    window.setTimeout(function () {
      dnaSession.index = nextIndex;
      renderDnaQuestion(true);
    }, 150);
  }

  function calculateDnaResult() {
    const questions = dnaQuestions();
    const typeOrder = ["explorer", "builder", "analyst", "storyteller", "reflector"];
    const scores = {};
    typeOrder.forEach(function (id) { scores[id] = 0; });
    questions.forEach(function (question, index) {
      const selected = question.options.find(function (option) {
        return option.id === dnaSession.answers[index];
      });
      if (!selected || !selected.points) return;
      typeOrder.forEach(function (id) {
        scores[id] += Number(selected.points[id]) || 0;
      });
    });
    const winner = typeOrder.slice().sort(function (a, b) {
      return scores[b] - scores[a] || typeOrder.indexOf(a) - typeOrder.indexOf(b);
    })[0];
    const personality = DNA_PERSONALITIES[winner];
    const maximum = questions.reduce(function (total, question) {
      const questionMax = Math.max.apply(null, question.options.map(function (option) {
        return Number(option.points && option.points[winner]) || 0;
      }));
      return total + questionMax;
    }, 0) || 1;
    const traits = {};
    typeOrder.forEach(function (id) {
      const traitMax = questions.reduce(function (total, question) {
        return total + Math.max.apply(null, question.options.map(function (option) {
          return Number(option.points && option.points[id]) || 0;
        }));
      }, 0) || 1;
      traits[id] = Math.round((scores[id] / traitMax) * 100);
    });
    return {
      type: winner,
      name: personality.name,
      description: personality.description,
      strengths: personality.strengths.slice(),
      score: scores[winner],
      scorePercent: Math.round((scores[winner] / maximum) * 100),
      scores: scores,
      traits: traits,
      completedAt: new Date().toISOString()
    };
  }

  function dnaTraitValues(result) {
    const values = {};
    const storedTraits = result && result.traits;
    const storedScores = result && result.scores;
    const winner = canonicalDnaId(result);
    DNA_RADAR_AXES.forEach(function (axis) {
      if (storedTraits && Number.isFinite(Number(storedTraits[axis.id]))) {
        values[axis.id] = Math.max(0, Math.min(100, Number(storedTraits[axis.id])));
      } else if (storedScores && Number.isFinite(Number(storedScores[axis.id]))) {
        values[axis.id] = Math.max(0, Math.min(100, Number(storedScores[axis.id]) * 5));
      } else {
        values[axis.id] = axis.id === winner ? 75 : 28;
      }
    });
    return values;
  }

  function svgNode(name, attributes, text) {
    const element = document.createElementNS("http://www.w3.org/2000/svg", name);
    Object.keys(attributes || {}).forEach(function (attribute) {
      element.setAttribute(attribute, String(attributes[attribute]));
    });
    if (text !== undefined) element.textContent = text;
    return element;
  }

  function renderDnaRadar(result) {
    const host = document.querySelector("#dna-radar");
    const darkTheme = document.documentElement.dataset.theme === "dark";
    const gridColor = darkTheme ? "rgba(232, 212, 169, 0.24)" : "#d8d1c2";
    const labelColor = darkTheme ? "#a9b3bf" : "#647384";
    const svg = svgNode("svg", {
      viewBox: "0 0 360 315",
      role: "img",
      "aria-labelledby": "dna-radar-title dna-radar-description"
    });
    svg.appendChild(svgNode("title", { id: "dna-radar-title" }, "Book DNA trait radar"));
    const values = dnaTraitValues(result);
    svg.appendChild(svgNode("desc", { id: "dna-radar-description" },
      DNA_RADAR_AXES.map(function (axis) { return axis.label + " " + values[axis.id] + " percent"; }).join(", ")));
    const center = { x: 180, y: 145 };
    const radius = 92;
    function point(index, scale) {
      const angle = (-90 + index * 72) * Math.PI / 180;
      return {
        x: center.x + Math.cos(angle) * radius * scale,
        y: center.y + Math.sin(angle) * radius * scale
      };
    }
    [0.25, 0.5, 0.75, 1].forEach(function (scale) {
      const points = DNA_RADAR_AXES.map(function (_, index) {
        const coordinate = point(index, scale);
        return coordinate.x + "," + coordinate.y;
      }).join(" ");
      svg.appendChild(svgNode("polygon", {
        points: points,
        fill: "none",
        stroke: gridColor,
        "stroke-width": "1"
      }));
    });
    DNA_RADAR_AXES.forEach(function (axis, index) {
      const outer = point(index, 1);
      const label = point(index, 1.28);
      svg.appendChild(svgNode("line", {
        x1: center.x, y1: center.y, x2: outer.x, y2: outer.y,
        stroke: gridColor, "stroke-width": "1"
      }));
      svg.appendChild(svgNode("text", {
        x: label.x,
        y: label.y + 4,
        "text-anchor": label.x < center.x - 12 ? "end" : label.x > center.x + 12 ? "start" : "middle",
        fill: labelColor,
        "font-size": "11",
        "font-family": "Inter, sans-serif"
      }, axis.label));
    });
    const resultPoints = DNA_RADAR_AXES.map(function (axis, index) {
      const coordinate = point(index, values[axis.id] / 100);
      return coordinate.x + "," + coordinate.y;
    }).join(" ");
    svg.appendChild(svgNode("polygon", {
      points: resultPoints,
      fill: "rgba(201, 159, 85, 0.30)",
      stroke: "#a77a31",
      "stroke-width": "2"
    }));
    DNA_RADAR_AXES.forEach(function (axis, index) {
      const coordinate = point(index, values[axis.id] / 100);
      svg.appendChild(svgNode("circle", {
        cx: coordinate.x, cy: coordinate.y, r: 4, fill: "#a77a31",
        stroke: darkTheme ? "#172638" : "#fffdf8", "stroke-width": "2"
      }));
    });
    host.replaceChildren(svg);
  }

  function dnaMatchingBooks(result) {
    const dnaId = canonicalDnaId(result);
    const personality = DNA_PERSONALITIES[dnaId];
    if (!personality) return [];
    return (window.BOOKS || []).filter(function (book) {
      return personality.subjects.indexOf(book.subject) !== -1;
    }).sort(function (a, b) {
      return recommendationDnaBoost(b, result) - recommendationDnaBoost(a, result) ||
        Number(b.rating) - Number(a.rating);
    }).slice(0, 6);
  }

  function renderDnaResult(result) {
    const dnaId = canonicalDnaId(result);
    const personality = DNA_PERSONALITIES[dnaId];
    if (!personality) {
      document.querySelector("#dna-result").hidden = true;
      document.querySelector("#dna-quiz").hidden = false;
      return;
    }
    document.querySelector("#dna-quiz").hidden = true;
    document.querySelector("#dna-result").hidden = false;
    document.querySelector("#dna-result-name").textContent = personality.name;
    document.querySelector("#dna-result-description").textContent = result.description || personality.description;
    const strengthList = document.querySelector("#dna-strength-list");
    strengthList.replaceChildren();
    (Array.isArray(result.strengths) ? result.strengths : personality.strengths).forEach(function (strength) {
      const item = document.createElement("li");
      item.textContent = strength;
      strengthList.appendChild(item);
    });
    renderDnaRadar(result);

    document.querySelector("#dna-share-name").textContent = personality.name;
    document.querySelector("#dna-share-description").textContent = result.description || personality.description;
    const shareTraits = document.querySelector("#dna-share-traits");
    shareTraits.replaceChildren();
    const traitValues = dnaTraitValues(result);
    DNA_RADAR_AXES.forEach(function (axis) {
      const item = document.createElement("span");
      item.textContent = axis.label + " · " + traitValues[axis.id] + "%";
      shareTraits.appendChild(item);
    });

    const books = dnaMatchingBooks(result);
    const bookList = document.querySelector("#dna-matching-books");
    bookList.replaceChildren();
    books.forEach(function (book) {
      const reason = recommendationReasons(book, state.profile, result).join(" ");
      bookList.appendChild(createBookCard(book, reason, "book-card dna-match-card"));
    });
  }

  function completeDnaQuiz() {
    if (dnaSession.answers.length !== dnaQuestions().length ||
        dnaSession.answers.some(function (answer) { return !answer; })) {
      document.querySelector("#dna-quiz-message").textContent = "Answer all ten questions to reveal your Book DNA.";
      return;
    }
    state.dnaResult = calculateDnaResult();
    dnaSession.active = false;
    dnaSession.animating = false;
    saveState();
    renderDnaResult(state.dnaResult);
    renderHome();
    renderDiscoverResults();
    showToast("Your Book DNA is saved and recommendations are updated.");
    document.querySelector("#dna-result-name").focus();
  }

  function beginDnaQuiz() {
    dnaSession.active = true;
    dnaSession.index = 0;
    dnaSession.answers = [];
    document.querySelector("#dna-result").hidden = true;
    document.querySelector("#dna-quiz").hidden = false;
    renderDnaQuestion(true);
  }

  function renderDnaPage() {
    if (dnaSession.active) renderDnaQuestion(false);
    else if (state.dnaResult) renderDnaResult(state.dnaResult);
    else beginDnaQuiz();
  }

  function wrapDnaShareText(text, maxLength) {
    const words = text.split(/\s+/);
    const lines = [];
    let line = "";
    words.forEach(function (word) {
      const next = line ? line + " " + word : word;
      if (next.length > maxLength && line) {
        lines.push(line);
        line = word;
      } else line = next;
    });
    if (line) lines.push(line);
    return lines;
  }

  function downloadDnaShareCard() {
    const result = state.dnaResult;
    const dnaId = canonicalDnaId(result);
    const personality = DNA_PERSONALITIES[dnaId];
    if (!personality) return;
    const svg = svgNode("svg", { xmlns: "http://www.w3.org/2000/svg", viewBox: "0 0 1200 630", width: "1200", height: "630" });
    svg.appendChild(svgNode("rect", { width: "1200", height: "630", fill: "#14283f" }));
    svg.appendChild(svgNode("circle", { cx: "1040", cy: "90", r: "190", fill: "none", stroke: "rgba(232,212,169,.18)", "stroke-width": "2" }));
    svg.appendChild(svgNode("circle", { cx: "1040", cy: "90", r: "145", fill: "none", stroke: "rgba(232,212,169,.13)", "stroke-width": "2" }));
    svg.appendChild(svgNode("rect", { x: "48", y: "48", width: "1104", height: "534", rx: "26", fill: "none", stroke: "#c99f55", "stroke-width": "2" }));
    svg.appendChild(svgNode("text", { x: "92", y: "110", fill: "#e8d4a9", "font-size": "22", "font-family": "Georgia, serif", "letter-spacing": "4" }, "B  BOOKVERSE"));
    svg.appendChild(svgNode("text", { x: "92", y: "220", fill: "#e8d4a9", "font-size": "18", "font-family": "Arial, sans-serif", "letter-spacing": "4" }, "MY BOOK DNA"));
    svg.appendChild(svgNode("text", { x: "92", y: "300", fill: "#fffdf8", "font-size": "56", "font-family": "Georgia, serif" }, personality.name));
    wrapDnaShareText(result.description || personality.description, 70).slice(0, 3).forEach(function (line, index) {
      svg.appendChild(svgNode("text", { x: "96", y: 365 + index * 34, fill: "#d7dce0", "font-size": "21", "font-family": "Arial, sans-serif" }, line));
    });
    const traitValues = dnaTraitValues(result);
    DNA_RADAR_AXES.forEach(function (axis, index) {
      svg.appendChild(svgNode("text", { x: 96 + index * 205, y: "520", fill: "#e8d4a9", "font-size": "16", "font-family": "Arial, sans-serif" }, axis.label.toUpperCase() + " " + traitValues[axis.id] + "%"));
    });
    svg.appendChild(svgNode("text", { x: "96", y: "555", fill: "#b6c0c9", "font-size": "15", "font-family": "Arial, sans-serif" }, "A universe of books, personalized for you."));
    const blob = new Blob([new XMLSerializer().serializeToString(svg)], { type: "image/svg+xml;charset=utf-8" });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "bookverse-book-dna.svg";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(function () { window.URL.revokeObjectURL(url); }, 1000);
    showToast("Your Book DNA share card was downloaded.");
  }

  function completeOnboarding() {
    const container = document.querySelector("#onboarding-interests");
    state.profile = {
      ...state.profile,
      interests: selectedInterests(container),
      readingLevel: document.querySelector("#onboarding-level").value,
      careerGoal: document.querySelector("#onboarding-career").value
    };
    saveState();
    markOnboardingSeen();
    closeModal(onboardingModal);
    renderAuthNav();
    renderGreeting();
    showToast("Your reading preferences are saved.");
    finishAuthentication();
  }

  function dismissOnboarding() {
    saveState();
    markOnboardingSeen();
    closeModal(onboardingModal);
    finishAuthentication();
  }

  function updateProfileFromForm(event) {
    event.preventDefault();
    const name = document.querySelector("#profile-name").value.trim();
    const weeklyGoal = Number(document.querySelector("#profile-weekly-goal").value);
    const error = document.querySelector("#profile-error");
    if (name.length < 2) {
      error.textContent = "Enter a name with at least 2 characters.";
      document.querySelector("#profile-name").focus();
      return;
    }
    if (!Number.isFinite(weeklyGoal) || weeklyGoal < 15 || weeklyGoal > 300) {
      error.textContent = "Choose a weekly goal between 15 and 300 minutes.";
      document.querySelector("#profile-weekly-goal").focus();
      return;
    }
    error.textContent = "";
    state.profile = {
      ...state.profile,
      name: name,
      interests: selectedInterests(document.querySelector("#profile-interests")),
      readingLevel: document.querySelector("#profile-reading-level").value,
      careerGoal: document.querySelector("#profile-career-goal").value,
      weeklyGoal: weeklyGoal
    };
    activeUser.name = name;
    saveState();
    renderAuthNav();
    renderGreeting();
    showToast("Profile updated.");
  }

  function recommendationInterestBoost(book, profile, dnaResult) {
    if (!book) return 0;
    profile = profile || {};
    const chosen = Array.isArray(profile.interests) ? profile.interests : [];
    const normalizedSubject = String(book.subject || "").toLowerCase();
    let score = chosen.some(function (interest) {
      return interest.toLowerCase() === normalizedSubject;
    }) ? 3 : 0;
    const career = (window.CAREERS || []).find(function (item) { return item.id === profile.careerGoal; });
    if (career && career.learningAreas.some(function (area) { return area.bookIds.includes(book.id); })) score += 2;
    if (profile.readingLevel && book.difficulty === profile.readingLevel) score += 1;
    return score + recommendationDnaBoost(book, dnaResult || state.dnaResult);
  }

  async function changePassword(event) {
    event.preventDefault();
    const error = document.querySelector("#password-change-error");
    const current = document.querySelector("#current-password").value;
    const next = document.querySelector("#new-password").value;
    const confirm = document.querySelector("#confirm-new-password").value;
    if (next.length < 6) {
      error.textContent = "New password must be at least 6 characters.";
      return;
    }
    if (next !== confirm) {
      error.textContent = "New passwords do not match.";
      return;
    }
    if (activeUser.passwordHash !== await hashPassword(current)) {
      error.textContent = "Current password is incorrect.";
      return;
    }
    activeUser.passwordHash = await hashPassword(next);
    writeJson(USERS_KEY, users);
    error.textContent = "";
    event.target.reset();
    showToast("Password updated.");
  }

  function deleteAccount() {
    const user = currentUser();
    if (!user) return;
    const confirmed = window.confirm("Delete your BOOKVERSE account and saved reading data from this browser?");
    if (!confirmed) return;
    users = users.filter(function (item) { return item.email !== user.email; });
    writeJson(USERS_KEY, users);
    removeStoredValue(userDataKey(user.email));
    logout();
    showToast("Your account and saved data were deleted.");
  }

  function allReadingCircles() {
    return (window.CIRCLES || []).map(function (circle) {
      return JSON.parse(JSON.stringify(circle));
    }).concat(loadCommunityData().circles);
  }

  function readingCircleById(id) {
    return allReadingCircles().find(function (circle) { return circle.id === id; }) || null;
  }

  function circleBookTitle(bookId) {
    const book = (window.BOOKS || []).find(function (item) { return item.id === bookId; });
    return book ? book.title : "Catalog title unavailable";
  }

  function circleMemberNames(circle) {
    const names = Array.isArray(circle.members) ? circle.members.slice() : [];
    users.forEach(function (user) {
      const saved = readJson(userDataKey(user.email), null);
      if (saved && Array.isArray(saved.circles) && saved.circles.indexOf(circle.id) !== -1 &&
          !names.some(function (name) { return name.toLowerCase() === user.name.toLowerCase(); })) {
        names.push(user.name);
      }
    });
    if (activeUser && state.circles.indexOf(circle.id) !== -1 &&
        !names.some(function (name) { return name.toLowerCase() === activeUser.name.toLowerCase(); })) {
      names.push(activeUser.name);
    }
    return names;
  }

  function circleActivity(circle, kind, community) {
    const seeded = Array.isArray(circle[kind]) ? circle[kind] : [];
    const live = community[kind].filter(function (entry) { return entry.circleId === circle.id; });
    const hidden = new Set(community.hiddenContent);
    return seeded.map(function (entry, index) {
      return { ...entry, id: entry.id || "seed-" + kind.slice(0, -1) + "-" + circle.id + "-" + index };
    }).concat(live).filter(function (entry) {
      return !hidden.has(circle.id + ":" + kind.slice(0, -1) + ":" + entry.id);
    });
  }

  function circleSharedProgress(circle, community) {
    const entries = Array.isArray(circle.sharedProgress) ? circle.sharedProgress.slice() : [];
    const relatedIds = new Set();
    circleActivity(circle, "posts", community).concat(circleActivity(circle, "reviews", community))
      .forEach(function (entry) {
        if (entry.bookId) relatedIds.add(entry.bookId);
      });
    users.forEach(function (user) {
      const saved = readJson(userDataKey(user.email), null);
      if (!saved || !Array.isArray(saved.circles) || saved.circles.indexOf(circle.id) === -1 ||
          !Array.isArray(saved.shelf)) return;
      const progress = saved.progress && typeof saved.progress === "object" ? saved.progress : {};
      saved.shelf.forEach(function (bookId) {
        if (relatedIds.size && !relatedIds.has(bookId)) return;
        const record = progress[bookId] || {};
        entries.push({
          member: user.name,
          bookId: bookId,
          percent: record.status === "completed" ? 100 : Number(record.percent) || 0
        });
      });
    });
    const unique = new Map();
    entries.forEach(function (entry) {
      if (!entry.bookId) return;
      unique.set(entry.member + "|" + entry.bookId, {
        member: entry.member || "Circle reader",
        bookId: entry.bookId,
        percent: Math.min(100, Math.max(0, Number(entry.percent) || 0))
      });
    });
    return Array.from(unique.values());
  }

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function circleSection(title, eyebrow) {
    const section = element("section", "circle-detail-panel");
    const heading = element("div", "circle-panel-heading");
    if (eyebrow) heading.appendChild(element("p", "eyebrow", eyebrow));
    heading.appendChild(element("h2", "", title));
    section.appendChild(heading);
    return section;
  }

  function renderCircleCatalog(filterValue) {
    const list = document.querySelector("#circle-list");
    const query = normalizeMatchmakerText(filterValue || "");
    const circles = allReadingCircles().filter(function (circle) {
      return !query || normalizeMatchmakerText(
        circle.name + " " + (circle.topic || "") + " " + circle.description
      ).indexOf(query) !== -1;
    });
    list.replaceChildren();
    circles.forEach(function (circle) {
      const card = element("article", "circle-card");
      const header = element("div", "circle-card-header");
      header.appendChild(element("span", "circle-topic", circle.topic || "Reading community"));
      header.appendChild(element("span", "circle-member-count", circleMemberNames(circle).length + " readers"));
      card.appendChild(header);
      card.appendChild(element("h2", "", circle.name));
      card.appendChild(element("p", "circle-card-description", circle.description));
      const challenge = circle.groupChallenge;
      if (challenge) {
        card.appendChild(element("p", "circle-card-challenge", "Group challenge · " + challenge.title));
      }
      const actions = element("div", "circle-card-actions");
      const open = element("a", "circle-secondary-button", "View circle");
      open.href = "#/circles?id=" + encodeURIComponent(circle.id);
      const joined = state.circles.indexOf(circle.id) !== -1;
      const join = element("button", joined ? "circle-join-button is-joined" : "circle-join-button", joined ? "Leave" : "Join circle");
      join.type = "button";
      join.dataset.circleJoin = circle.id;
      join.setAttribute("aria-pressed", String(joined));
      actions.append(open, join);
      card.appendChild(actions);
      list.appendChild(card);
    });
    document.querySelector("#circle-catalog-status").textContent = circles.length
      ? circles.length + (circles.length === 1 ? " circle to explore." : " circles to explore.")
      : "No circles match that search. Try another topic.";
  }

  function renderCircleDetail(circle) {
    const community = loadCommunityData();
    const root = element("div", "circle-detail-content-inner");
    const header = element("header", "circle-detail-header");
    const copy = element("div", "circle-detail-copy");
    copy.appendChild(element("span", "circle-topic", circle.topic || "Reading community"));
    copy.appendChild(element("h1", "", circle.name));
    copy.appendChild(element("p", "", circle.description));
    const names = circleMemberNames(circle);
    copy.appendChild(element("p", "circle-member-summary", names.length + " readers · " + names.slice(0, 3).join(", ") + (names.length > 3 ? " and more" : "")));
    header.appendChild(copy);
    const joined = state.circles.indexOf(circle.id) !== -1;
    const join = element("button", joined ? "circle-secondary-button" : "circle-primary-button", joined ? "Leave circle" : "Join circle");
    join.type = "button";
    join.dataset.circleJoin = circle.id;
    join.setAttribute("aria-pressed", String(joined));
    header.appendChild(join);
    root.appendChild(header);

    const memberPanel = circleSection("Meet the readers", "YOUR CIRCLE");
    const memberList = element("ul", "circle-member-list");
    names.forEach(function (name, index) {
      const item = element("li", "circle-member");
      const avatar = element("span", "circle-member-avatar", name.trim().charAt(0).toUpperCase());
      avatar.setAttribute("aria-hidden", "true");
      item.append(avatar, element("span", "", name), element("small", "", index === 0 ? "Reader" : "Member"));
      memberList.appendChild(item);
    });
    memberPanel.appendChild(memberList);
    root.appendChild(memberPanel);

    const progressPanel = circleSection("Shared reading progress", "READING TOGETHER");
    const progressEntries = circleSharedProgress(circle, community);
    if (!progressEntries.length) {
      progressPanel.appendChild(element("p", "circle-empty-note", "No shared progress yet. Add a book to your shelf to get started."));
    } else {
      const progressList = element("div", "circle-progress-list");
      progressEntries.forEach(function (entry) {
        const row = element("div", "circle-progress-item");
        const meta = element("div", "circle-progress-meta");
        const bookLink = element("a", "", circleBookTitle(entry.bookId));
        bookLink.href = "#/book/" + encodeURIComponent(entry.bookId);
        meta.append(bookLink, element("span", "", entry.member));
        const progress = element("div", "circle-progress-track");
        progress.setAttribute("role", "progressbar");
        progress.setAttribute("aria-label", entry.member + " reading " + circleBookTitle(entry.bookId));
        progress.setAttribute("aria-valuemin", "0");
        progress.setAttribute("aria-valuemax", "100");
        progress.setAttribute("aria-valuenow", String(entry.percent));
        const fill = element("span", "circle-progress-fill");
        fill.style.width = entry.percent + "%";
        progress.appendChild(fill);
        row.append(meta, element("strong", "", entry.percent + "%"), progress);
        progressList.appendChild(row);
      });
      progressPanel.appendChild(progressList);
    }
    root.appendChild(progressPanel);

    const challenge = circle.groupChallenge;
    if (challenge) {
      const challengePanel = circleSection("Group challenge", "A SHARED GOAL");
      const challengeCard = element("div", "circle-challenge-card");
      const challengeCopy = element("div", "");
      challengeCopy.appendChild(element("h3", "", challenge.title));
      challengeCopy.appendChild(element("p", "", challenge.current + " of " + challenge.target + " " + challenge.unit + " reached in this sample challenge."));
      const percent = Math.min(100, Math.round((Number(challenge.current) / Math.max(1, Number(challenge.target))) * 100));
      const track = element("div", "circle-progress-track");
      track.setAttribute("role", "progressbar");
      track.setAttribute("aria-label", "Group challenge progress");
      track.setAttribute("aria-valuemin", "0");
      track.setAttribute("aria-valuemax", "100");
      track.setAttribute("aria-valuenow", String(percent));
      const fill = element("span", "circle-progress-fill");
      fill.style.width = percent + "%";
      track.appendChild(fill);
      challengeCopy.appendChild(track);
      challengeCard.appendChild(challengeCopy);
      const progressMap = state.progress.circleChallenges && typeof state.progress.circleChallenges === "object"
        ? state.progress.circleChallenges : {};
      const challengeJoined = Boolean(progressMap[circle.id]);
      const challengeButton = element("button", challengeJoined ? "circle-secondary-button" : "circle-primary-button", challengeJoined ? "Leave challenge" : "Join group challenge");
      challengeButton.type = "button";
      challengeButton.dataset.circleChallenge = circle.id;
      challengeButton.setAttribute("aria-pressed", String(challengeJoined));
      challengeCard.appendChild(challengeButton);
      challengePanel.appendChild(challengeCard);
      root.appendChild(challengePanel);
    }

    const posts = circleActivity(circle, "posts", community);
    const discussion = circleSection("Discussion", "BOOK-LOVER CONVERSATIONS");
    const postList = element("div", "circle-post-list");
    if (!posts.length) postList.appendChild(element("p", "circle-empty-note", "Be the first to start a conversation in this circle."));
    posts.forEach(function (post) {
      const article = element("article", "circle-post");
      const postHeader = element("div", "circle-post-header");
      const byline = element("div", "");
      byline.append(element("strong", "", post.author || "Circle reader"), element("small", "", post.createdAt ? new Date(post.createdAt).toLocaleDateString() : "Community post"));
      const report = element("button", "circle-report-button", "Report");
      report.type = "button";
      report.dataset.circleReport = post.id;
      report.dataset.circleReportKind = "post";
      report.dataset.circleReportCircle = circle.id;
      report.setAttribute("aria-label", "Report post by " + (post.author || "circle reader"));
      postHeader.append(byline, report);
      article.appendChild(postHeader);
      article.appendChild(element("p", "circle-post-text", post.text || ""));
      if (post.bookId) {
        const bookLink = element("a", "circle-post-book", "Discussing: " + circleBookTitle(post.bookId));
        bookLink.href = "#/book/" + encodeURIComponent(post.bookId);
        article.appendChild(bookLink);
      }
      postList.appendChild(article);
    });
    discussion.appendChild(postList);
    const postForm = document.createElement("form");
    postForm.id = "circle-post-form";
    postForm.className = "circle-form circle-interaction-form";
    postForm.dataset.circleId = circle.id;
    postForm.appendChild(element("h3", "", "Add to the discussion"));
    postForm.appendChild(createCircleBookSelect("circle-post-book", "Related book (optional)", true));
    const postLabel = element("label", "", "Your message");
    const postInput = document.createElement("textarea");
    postInput.id = "circle-post-text";
    postInput.name = "text";
    postInput.rows = 3;
    postInput.maxLength = 500;
    postInput.required = true;
    postLabel.appendChild(postInput);
    postForm.appendChild(postLabel);
    postForm.appendChild(element("p", "circle-form-error"));
    const postSubmit = element("button", "circle-primary-button", "Share with the circle");
    postSubmit.type = "submit";
    postForm.appendChild(postSubmit);
    postForm.addEventListener("submit", submitCirclePost);
    discussion.appendChild(postForm);
    root.appendChild(discussion);

    const reviews = circleActivity(circle, "reviews", community);
    const reviewPanel = circleSection("Member reviews", "READERS RECOMMEND");
    const reviewList = element("div", "circle-review-list");
    if (!reviews.length) reviewList.appendChild(element("p", "circle-empty-note", "No member reviews yet."));
    reviews.forEach(function (review) {
      const article = element("article", "circle-review");
      const reviewHeader = element("div", "circle-post-header");
      const byline = element("div", "");
      byline.append(element("strong", "", review.author || "Circle reader"), element("small", "", "★ " + (Number(review.rating) || 0) + " / 5 · " + circleBookTitle(review.bookId)));
      const report = element("button", "circle-report-button", "Report");
      report.type = "button";
      report.dataset.circleReport = review.id;
      report.dataset.circleReportKind = "review";
      report.dataset.circleReportCircle = circle.id;
      report.setAttribute("aria-label", "Report review by " + (review.author || "circle reader"));
      reviewHeader.append(byline, report);
      article.append(reviewHeader, element("p", "", review.text || ""));
      reviewList.appendChild(article);
    });
    reviewPanel.appendChild(reviewList);
    const reviewForm = document.createElement("form");
    reviewForm.id = "circle-review-form";
    reviewForm.className = "circle-form circle-interaction-form";
    reviewForm.dataset.circleId = circle.id;
    reviewForm.appendChild(element("h3", "", "Recommend a book"));
    reviewForm.appendChild(createCircleBookSelect("circle-review-book", "Choose a catalog book", false));
    const ratingLabel = element("label", "", "Your rating");
    const ratingSelect = document.createElement("select");
    ratingSelect.id = "circle-review-rating";
    ratingSelect.name = "rating";
    [5, 4, 3, 2, 1].forEach(function (rating) {
      const option = element("option", "", rating + " stars");
      option.value = String(rating);
      ratingSelect.appendChild(option);
    });
    ratingLabel.appendChild(ratingSelect);
    reviewForm.appendChild(ratingLabel);
    const reviewLabel = element("label", "", "Your review");
    const reviewInput = document.createElement("textarea");
    reviewInput.id = "circle-review-text";
    reviewInput.name = "text";
    reviewInput.rows = 3;
    reviewInput.maxLength = 500;
    reviewInput.required = true;
    reviewLabel.appendChild(reviewInput);
    reviewForm.appendChild(reviewLabel);
    reviewForm.appendChild(element("p", "circle-form-error"));
    const reviewSubmit = element("button", "circle-primary-button", "Post review");
    reviewSubmit.type = "submit";
    reviewForm.appendChild(reviewSubmit);
    reviewForm.addEventListener("submit", submitCircleReview);
    reviewPanel.appendChild(reviewForm);
    root.appendChild(reviewPanel);

    document.querySelector("#circle-detail-content").replaceChildren(root);
  }

  function createCircleBookSelect(id, firstLabel, optional) {
    const label = element("label", "", firstLabel);
    const select = document.createElement("select");
    select.id = id;
    select.name = "bookId";
    const placeholder = element("option", "", optional ? "No book selected" : "Choose a book");
    placeholder.value = "";
    if (!optional) placeholder.disabled = true;
    placeholder.selected = true;
    select.appendChild(placeholder);
    (window.BOOKS || []).slice().sort(function (a, b) { return a.title.localeCompare(b.title); })
      .forEach(function (book) {
        const option = element("option", "", book.title + " · " + book.author);
        option.value = book.id;
        select.appendChild(option);
      });
    label.appendChild(select);
    return label;
  }

  function renderCircles(query) {
    const params = new URLSearchParams(query || "");
    const requestedId = params.get("id");
    const circle = requestedId ? readingCircleById(requestedId) : null;
    const catalogView = document.querySelector("#circle-catalog-view");
    const detailView = document.querySelector("#circle-detail-view");
    if (!circle) {
      activeCircleId = "";
      catalogView.hidden = false;
      detailView.hidden = true;
      renderCircleCatalog(document.querySelector("#circle-search").value);
      return;
    }
    activeCircleId = circle.id;
    catalogView.hidden = true;
    detailView.hidden = false;
    renderCircleDetail(circle);
  }

  function createAdminStat(value, label) {
    const card = element("article", "admin-stat-card");
    card.append(element("strong", "", String(value)), element("span", "", label));
    return card;
  }

  function catalogCopyTotals() {
    return (window.BOOKS || []).reduce(function (totals, book) {
      const copies = book.copies || {};
      totals.available += Math.max(0, Number(copies.available) || 0);
      totals.reserved += Math.max(0, Number(copies.reserved) || 0);
      totals.borrowed += Math.max(0, (Number(copies.total) || 0) -
        (Number(copies.available) || 0) - (Number(copies.reserved) || 0));
      totals.total += Math.max(0, Number(copies.total) || 0);
      return totals;
    }, { available: 0, reserved: 0, borrowed: 0, total: 0 });
  }

  function allReservationRequests() {
    const requests = [];
    users.forEach(function (user) {
      const saved = user.email === (activeUser && activeUser.email)
        ? { reservations: state.reservations }
        : readJson(userDataKey(user.email), {});
      const reservations = saved && Array.isArray(saved.reservations) ? saved.reservations : [];
      reservations.forEach(function (request, index) {
        if (!request || typeof request.bookId !== "string") return;
        requests.push({
          email: user.email,
          name: user.name,
          bookId: request.bookId,
          type: request.type === "notify" ? "Notify me" : "Reserve a copy",
          createdAt: request.createdAt || "",
          id: user.email + "|" + request.bookId + "|" + (request.createdAt || index)
        });
      });
    });
    return requests.sort(function (a, b) {
      return String(b.createdAt).localeCompare(String(a.createdAt));
    });
  }

  function allCircleReports() {
    return loadCommunityData().reports.slice().sort(function (a, b) {
      return String(b.reportedAt || "").localeCompare(String(a.reportedAt || ""));
    });
  }

  function renderAdminSummary() {
    const host = document.querySelector("#admin-summary");
    const totals = catalogCopyTotals();
    const requests = allReservationRequests();
    const pending = allCircleReports().filter(function (report) { return report.status === "pending"; }).length;
    host.replaceChildren(
      createAdminStat((window.BOOKS || []).length, "Catalog titles"),
      createAdminStat(totals.available, "Copies available"),
      createAdminStat(requests.length, "Reader requests"),
      createAdminStat(pending, "Reports to review")
    );
  }

  function renderAdminBarChart(hostId, label, rows) {
    const host = document.querySelector("#" + hostId);
    host.replaceChildren();
    if (!rows.length) {
      host.appendChild(element("p", "admin-chart-empty", "No chart data yet."));
      return;
    }
    const width = 480;
    const rowHeight = 38;
    const height = Math.max(95, rows.length * rowHeight + 10);
    const max = Math.max(1, ...rows.map(function (row) { return Number(row.value) || 0; }));
    const svg = svgNode("svg", {
      viewBox: "0 0 " + width + " " + height,
      role: "img",
      "aria-label": label
    });
    svg.appendChild(svgNode("title", {}, label));
    rows.forEach(function (row, index) {
      const y = index * rowHeight + 5;
      const displayedLabel = row.label.length > 21 ? row.label.slice(0, 19) + "…" : row.label;
      svg.appendChild(svgNode("text", {
        x: "0", y: String(y + 17), fill: "var(--muted)", "font-size": "12"
      }, displayedLabel));
      svg.appendChild(svgNode("rect", {
        x: "150", y: String(y + 3), width: "260", height: "19", rx: "9.5",
        fill: "var(--line)"
      }));
      svg.appendChild(svgNode("rect", {
        x: "150", y: String(y + 3),
        width: String(Math.max(2, 260 * (Number(row.value) || 0) / max)),
        height: "19", rx: "9.5", fill: "var(--gold)"
      }));
      svg.appendChild(svgNode("text", {
        x: "422", y: String(y + 17), fill: "var(--ink)", "font-size": "12", "font-weight": "600"
      }, String(Number(row.value) || 0)));
    });
    host.appendChild(svg);
  }

  function renderAdminDonutChart(hostId, label, segments) {
    const host = document.querySelector("#" + hostId);
    host.replaceChildren();
    const colors = ["#c99f55", "#24445f", "#71869a", "#a9b5b4", "#d9c8a4"];
    const usable = segments.filter(function (segment) { return Number(segment.value) > 0; });
    const total = usable.reduce(function (sum, segment) { return sum + Number(segment.value); }, 0);
    if (!total) {
      host.appendChild(element("p", "admin-chart-empty", "No collection data yet."));
      return;
    }
    const diameter = 178;
    const center = diameter / 2;
    const radius = 62;
    const circumference = 2 * Math.PI * radius;
    const svg = svgNode("svg", {
      viewBox: "0 0 " + diameter + " " + diameter,
      role: "img",
      "aria-label": label
    });
    svg.appendChild(svgNode("title", {}, label));
    svg.appendChild(svgNode("circle", {
      cx: center, cy: center, r: radius, fill: "none", stroke: "var(--line)", "stroke-width": "22"
    }));
    let consumed = 0;
    usable.forEach(function (segment, index) {
      const length = circumference * Number(segment.value) / total;
      svg.appendChild(svgNode("circle", {
        cx: center, cy: center, r: radius, fill: "none",
        stroke: colors[index % colors.length], "stroke-width": "22",
        "stroke-dasharray": length + " " + (circumference - length),
        "stroke-dashoffset": String(-consumed),
        transform: "rotate(-90 " + center + " " + center + ")"
      }));
      consumed += length;
    });
    svg.appendChild(svgNode("text", {
      x: center, y: center - 2, "text-anchor": "middle", fill: "var(--ink)",
      "font-size": "25", "font-weight": "700"
    }, String(total)));
    svg.appendChild(svgNode("text", {
      x: center, y: center + 18, "text-anchor": "middle", fill: "var(--muted)", "font-size": "10"
    }, "TOTAL"));
    const layout = element("div", "admin-donut-layout");
    layout.appendChild(svg);
    const legend = element("ul", "admin-chart-legend");
    usable.forEach(function (segment, index) {
      const item = element("li");
      const swatch = element("span", "admin-legend-swatch");
      swatch.style.backgroundColor = colors[index % colors.length];
      swatch.setAttribute("aria-hidden", "true");
      item.append(swatch, element("span", "", segment.label), element("strong", "", String(segment.value)));
      legend.appendChild(item);
    });
    layout.appendChild(legend);
    host.appendChild(layout);
  }

  function adminAnalyticsData() {
    const seed = window.ADMIN_ANALYTICS || {};
    const metrics = readJson(ADMIN_METRICS_KEY, { searches: {} });
    const searches = new Map();
    (seed.searchedSubjects || []).forEach(function (row) {
      searches.set(row.label, Number(row.value) || 0);
    });
    if (metrics && metrics.searches && typeof metrics.searches === "object") {
      Object.keys(metrics.searches).forEach(function (subject) {
        searches.set(subject, (searches.get(subject) || 0) + (Number(metrics.searches[subject]) || 0));
      });
    }
    const searchRows = Array.from(searches.entries()).map(function (entry) {
      return { label: entry[0], value: entry[1] };
    }).sort(function (a, b) { return b.value - a.value; }).slice(0, 6);

    const journeyCounts = new Map();
    (seed.popularJourneys || []).forEach(function (row) {
      journeyCounts.set(row.journeyId, Number(row.value) || 0);
    });
    users.forEach(function (user) {
      const saved = readJson(userDataKey(user.email), {});
      const progress = saved && saved.progress && saved.progress.journeys;
      if (!progress || typeof progress !== "object") return;
      Object.keys(progress).forEach(function (journeyId) {
        if (progress[journeyId] && progress[journeyId].started) {
          journeyCounts.set(journeyId, (journeyCounts.get(journeyId) || 0) + 1);
        }
      });
    });
    const journeyRows = Array.from(journeyCounts.entries()).map(function (entry) {
      const journey = (window.JOURNEYS || []).find(function (item) { return item.id === entry[0]; });
      return { label: journey ? journey.title : entry[0], value: entry[1] };
    }).sort(function (a, b) { return b.value - a.value; }).slice(0, 6);

    const dnaCounts = new Map();
    (seed.dnaDistribution || []).forEach(function (row) {
      dnaCounts.set(row.type, Number(row.value) || 0);
    });
    users.forEach(function (user) {
      const saved = readJson(userDataKey(user.email), {});
      const result = saved && saved.dnaResult;
      const type = result ? canonicalDnaId(result) : "";
      if (type) dnaCounts.set(type, (dnaCounts.get(type) || 0) + 1);
    });
    const dnaRows = Array.from(dnaCounts.entries()).map(function (entry) {
      const identity = DNA_PERSONALITIES[entry[0]];
      return { label: identity ? identity.name.replace(/^The /, "") : entry[0], value: entry[1] };
    });

    const borrowedRows = (window.BOOKS || []).map(function (book) {
      const copies = book.copies || {};
      return {
        label: book.title,
        value: Math.max(0, (Number(copies.total) || 0) -
          (Number(copies.available) || 0) - (Number(copies.reserved) || 0))
      };
    }).filter(function (row) { return row.value > 0; })
      .sort(function (a, b) { return b.value - a.value; }).slice(0, 6);
    return {
      searchRows: searchRows,
      journeyRows: journeyRows,
      dnaRows: dnaRows,
      borrowedRows: borrowedRows
    };
  }

  function renderAdminAnalytics() {
    const data = adminAnalyticsData();
    const totals = catalogCopyTotals();
    renderAdminBarChart("admin-chart-searches", "Most searched subjects", data.searchRows);
    renderAdminBarChart("admin-chart-borrowed", "Books currently borrowed", data.borrowedRows);
    renderAdminBarChart("admin-chart-journeys", "Popular reading journeys", data.journeyRows);
    renderAdminDonutChart("admin-chart-dna", "Reader Book DNA distribution", data.dnaRows);
    renderAdminDonutChart("admin-chart-availability", "Book copy availability", [
      { label: "Available", value: totals.available },
      { label: "Borrowed", value: totals.borrowed },
      { label: "Reserved", value: totals.reserved }
    ]);
  }

  function renderAdminBooks(filterValue) {
    const host = document.querySelector("#admin-book-list");
    const query = normalizeMatchmakerText(filterValue || "");
    const books = (window.BOOKS || []).filter(function (book) {
      return !query || normalizeMatchmakerText(book.title + " " + book.author + " " + book.subject).indexOf(query) !== -1;
    }).slice().sort(function (a, b) { return a.title.localeCompare(b.title); });
    host.replaceChildren();
    if (!books.length) {
      host.appendChild(element("p", "admin-empty-state", "No catalog titles match that search."));
      return;
    }
    books.forEach(function (book) {
      const row = element("article", "admin-book-row");
      const details = element("div", "admin-book-row-details");
      details.append(element("h3", "", book.title), element("p", "", book.author + " · " + book.subject));
      const copies = book.copies || { total: 0, available: 0, reserved: 0 };
      row.append(details, element("span", "admin-book-copies", copies.available + " available / " + copies.total + " total"));
      const actions = element("div", "admin-row-actions");
      const edit = element("button", "circle-secondary-button", "Edit");
      edit.type = "button";
      edit.dataset.adminEditBook = book.id;
      const remove = element("button", "admin-delete-button", "Delete");
      remove.type = "button";
      remove.dataset.adminDeleteBook = book.id;
      actions.append(edit, remove);
      row.appendChild(actions);
      host.appendChild(row);
    });
  }

  function renderAdminReservations() {
    const host = document.querySelector("#admin-reservations");
    const requests = allReservationRequests();
    host.replaceChildren();
    if (!requests.length) {
      host.appendChild(element("p", "admin-empty-state", "There are no reservation or notification requests yet."));
      return;
    }
    requests.forEach(function (request) {
      const item = element("article", "admin-request-card");
      const details = element("div", "");
      const bookLink = element("a", "admin-request-book", circleBookTitle(request.bookId));
      bookLink.href = "#/book/" + encodeURIComponent(request.bookId);
      details.append(bookLink, element("p", "", request.name + " · " + request.email));
      const date = request.createdAt ? new Date(request.createdAt) : null;
      item.append(details, element("span", "admin-request-type", request.type),
        element("time", "", date && !Number.isNaN(date.getTime()) ? date.toLocaleString() : "Date not recorded"));
      host.appendChild(item);
    });
  }

  function renderAdminReports() {
    const host = document.querySelector("#admin-moderation-queue");
    const reports = allCircleReports();
    const pending = reports.filter(function (report) { return report.status === "pending"; });
    document.querySelector("#admin-report-count").textContent = pending.length + " pending";
    host.replaceChildren();
    if (!reports.length) {
      host.appendChild(element("p", "admin-empty-state", "No community reports. Reported posts and reviews will appear here."));
      return;
    }
    reports.forEach(function (report) {
      const item = element("article", "admin-report-card" + (report.status !== "pending" ? " is-resolved" : ""));
      const header = element("div", "admin-report-header");
      const circle = readingCircleById(report.circleId);
      header.append(element("strong", "", (report.kind === "review" ? "Review" : "Discussion post") +
        " · " + (circle ? circle.name : "Reading circle")),
      element("span", "admin-report-status", report.status === "pending" ? "Pending review" :
        report.status === "removed" ? "Content removed" : "Reviewed"));
      item.appendChild(header);
      item.appendChild(element("p", "admin-report-excerpt", report.text || "No text attached."));
      item.appendChild(element("p", "admin-report-meta", "Reported by " + (report.reporter || "a reader") +
        " · Posted by " + (report.author || "a reader")));
      if (report.status === "pending") {
        const actions = element("div", "admin-row-actions");
        const dismiss = element("button", "circle-secondary-button", "Resolve report");
        dismiss.type = "button";
        dismiss.dataset.adminReportAction = "resolve";
        dismiss.dataset.adminReportId = report.id;
        const remove = element("button", "admin-delete-button", "Remove content");
        remove.type = "button";
        remove.dataset.adminReportAction = "remove";
        remove.dataset.adminReportId = report.id;
        actions.append(dismiss, remove);
        item.appendChild(actions);
      }
      host.appendChild(item);
    });
  }

  function parseAdminList(value) {
    return String(value || "").split(/[\n,]/).map(function (part) {
      return part.trim();
    }).filter(Boolean);
  }

  function clearAdminBookForm() {
    const form = document.querySelector("#admin-book-form");
    form.reset();
    form.hidden = true;
    document.querySelector("#admin-book-id").value = "";
    document.querySelector("#admin-book-form-heading").textContent = "Add a book";
    document.querySelector("#admin-book-error").textContent = "";
  }

  function showAdminBookForm(book) {
    const form = document.querySelector("#admin-book-form");
    form.reset();
    form.hidden = false;
    document.querySelector("#admin-book-error").textContent = "";
    document.querySelector("#admin-book-id").value = book ? book.id : "";
    document.querySelector("#admin-book-form-heading").textContent = book ? "Edit catalog record" : "Add a book";
    document.querySelector("#admin-book-title").value = book ? book.title : "";
    document.querySelector("#admin-book-author").value = book ? book.author : "";
    document.querySelector("#admin-book-subject").value = book ? book.subject : "";
    document.querySelector("#admin-book-difficulty").value = book ? book.difficulty : "Beginner";
    document.querySelector("#admin-book-pages").value = book ? book.pages : "";
    document.querySelector("#admin-book-year").value = book ? book.year : new Date().getFullYear();
    document.querySelector("#admin-book-publisher").value = book ? book.publisher || "" : "";
    document.querySelector("#admin-book-edition").value = book ? book.edition || "" : "";
    document.querySelector("#admin-book-rating").value = book ? book.rating : "0";
    document.querySelector("#admin-book-total").value = book ? book.copies.total : "1";
    document.querySelector("#admin-book-available").value = book ? book.copies.available : "1";
    document.querySelector("#admin-book-reserved").value = book ? book.copies.reserved : "0";
    document.querySelector("#admin-book-color").value = book && /^#[0-9a-f]{6}$/i.test(book.coverColor || "")
      ? book.coverColor : "#24445f";
    document.querySelector("#admin-book-description").value = book ? book.description || "" : "";
    document.querySelector("#admin-book-tags").value = book && Array.isArray(book.tags) ? book.tags.join(", ") : "";
    document.querySelector("#admin-book-topics").value = book && Array.isArray(book.topicsCovered) ? book.topicsCovered.join("\n") : "";
    document.querySelector("#admin-book-prerequisites").value = book && Array.isArray(book.prerequisites) ? book.prerequisites.join("\n") : "";
    document.querySelector("#admin-book-purposes").value = book && Array.isArray(book.purposes) ? book.purposes.join(", ") : "learn, academic";
    document.querySelector("#admin-book-gem-reason").value = book ? book.gemReason || "" : "";
    document.querySelector("#admin-book-title").focus();
    form.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function generatedAdminBookId(title) {
    const slug = normalizeMatchmakerText(title).replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "").slice(0, 46) || "catalog-book";
    const base = "admin-" + slug;
    let id = base;
    let suffix = 2;
    while ((window.BOOKS || []).some(function (book) { return book.id === id; })) {
      id = base + "-" + suffix;
      suffix += 1;
    }
    return id;
  }

  function saveAdminBook(event) {
    event.preventDefault();
    const error = document.querySelector("#admin-book-error");
    error.textContent = "";
    const title = document.querySelector("#admin-book-title").value.trim();
    const author = document.querySelector("#admin-book-author").value.trim();
    const subject = document.querySelector("#admin-book-subject").value.trim();
    const pages = Number(document.querySelector("#admin-book-pages").value);
    const year = Number(document.querySelector("#admin-book-year").value);
    const rating = Number(document.querySelector("#admin-book-rating").value);
    const total = Number(document.querySelector("#admin-book-total").value);
    const available = Number(document.querySelector("#admin-book-available").value);
    const reserved = Number(document.querySelector("#admin-book-reserved").value);
    if (!title || !author || !subject) {
      error.textContent = "Title, author, and subject are required.";
      return;
    }
    if (!Number.isInteger(pages) || pages < 1 || !Number.isInteger(year) || year < 1 ||
        !Number.isFinite(rating) || rating < 0 || rating > 5 ||
        !Number.isInteger(total) || total < 0 || !Number.isInteger(available) || available < 0 ||
        !Number.isInteger(reserved) || reserved < 0 || available + reserved > total) {
      error.textContent = "Check the page, year, rating, and copy counts. Available plus reserved copies cannot exceed total copies.";
      return;
    }
    const id = document.querySelector("#admin-book-id").value;
    const existing = (window.BOOKS || []).find(function (book) { return book.id === id; });
    const topics = parseAdminList(document.querySelector("#admin-book-topics").value);
    const gemReason = document.querySelector("#admin-book-gem-reason").value.trim();
    const allowedPurposes = new Set(["learn", "academic", "placements", "career", "entertainment", "personal-growth"]);
    const purposes = parseAdminList(document.querySelector("#admin-book-purposes").value)
      .filter(function (purpose) { return allowedPurposes.has(purpose); });
    const record = {
      ...(existing || {}),
      id: existing ? existing.id : generatedAdminBookId(title),
      title: title,
      author: author,
      subject: subject,
      tags: parseAdminList(document.querySelector("#admin-book-tags").value),
      difficulty: document.querySelector("#admin-book-difficulty").value,
      pages: pages,
      year: year,
      publisher: document.querySelector("#admin-book-publisher").value.trim(),
      edition: document.querySelector("#admin-book-edition").value.trim(),
      rating: rating,
      description: document.querySelector("#admin-book-description").value.trim(),
      topicsCovered: topics,
      chapters: topics.length ? [{ title: "Catalog topics", topics: topics.slice() }] : [],
      prerequisites: parseAdminList(document.querySelector("#admin-book-prerequisites").value),
      learningOutcomes: existing && Array.isArray(existing.learningOutcomes) ? existing.learningOutcomes : [],
      moods: existing && Array.isArray(existing.moods) && existing.moods.length ? existing.moods : ["Curious"],
      purposes: purposes.length ? purposes : ["learn"],
      careers: existing && Array.isArray(existing.careers) ? existing.careers : [],
      isHiddenGem: Boolean(gemReason),
      gemReason: gemReason,
      copies: { total: total, available: available, reserved: reserved },
      similarIds: existing && Array.isArray(existing.similarIds) ? existing.similarIds : [],
      easierAlternativeId: existing ? existing.easierAlternativeId || null : null,
      advancedAlternativeId: existing ? existing.advancedAlternativeId || null : null,
      coverColor: document.querySelector("#admin-book-color").value
    };
    const books = JSON.parse(JSON.stringify(window.BOOKS || []));
    if (existing) {
      const index = books.findIndex(function (book) { return book.id === existing.id; });
      books[index] = record;
    } else books.push(record);
    if (!persistAdminCatalog(books)) {
      error.textContent = "The catalog could not be saved in this browser. Check local storage availability and try again.";
      return;
    }
    clearAdminBookForm();
    renderAdminPage();
    showToast(existing ? "Catalog record updated." : "Book added to the catalog.");
  }

  function updateCommunityReport(reportId, action) {
    const community = loadCommunityData();
    const report = community.reports.find(function (item) { return item.id === reportId; });
    if (!report || report.status !== "pending") return;
    if (action === "remove") {
      const key = report.circleId + ":" + report.kind + ":" + report.targetId;
      if (community.hiddenContent.indexOf(key) === -1) community.hiddenContent.push(key);
      report.status = "removed";
    } else report.status = "resolved";
    report.reviewedBy = activeUser ? activeUser.name : "Library admin";
    report.reviewedAt = new Date().toISOString();
    if (!saveCommunityData(community)) {
      showToast("The moderation update could not be saved.");
      return;
    }
    renderAdminPage();
    showToast(action === "remove" ? "Content removed from the circle." : "Report marked as reviewed.");
  }

  function renderAdminPage() {
    renderAdminSummary();
    renderAdminAnalytics();
    renderAdminBooks(document.querySelector("#admin-book-search").value);
    renderAdminReservations();
    renderAdminReports();
    document.querySelector("#admin-demo-role").value =
      activeUser && activeUser.email === "student@bookverse.com"
        ? "student@bookverse.com" : "librarian@bookverse.com";
  }

  function toggleCircleMembership(circleId) {
    const circle = readingCircleById(circleId);
    if (!circle) return;
    const index = state.circles.indexOf(circleId);
    if (index === -1) {
      state.circles.push(circleId);
      showToast("You joined " + circle.name + ".");
    } else {
      state.circles.splice(index, 1);
      showToast("You left " + circle.name + ".");
    }
    saveState();
    if (activeCircleId) renderCircles("id=" + encodeURIComponent(activeCircleId));
    else renderCircleCatalog(document.querySelector("#circle-search").value);
  }

  function toggleCircleChallenge(circleId) {
    if (!readingCircleById(circleId)) return;
    if (!state.progress.circleChallenges || typeof state.progress.circleChallenges !== "object") {
      state.progress.circleChallenges = {};
    }
    const joined = Boolean(state.progress.circleChallenges[circleId]);
    if (joined) delete state.progress.circleChallenges[circleId];
    else state.progress.circleChallenges[circleId] = true;
    saveState();
    renderCircles("id=" + encodeURIComponent(circleId));
    showToast(joined ? "You left the group challenge." : "You joined the group challenge.");
  }

  function createReadingCircle(event) {
    event.preventDefault();
    const name = document.querySelector("#circle-create-name").value.trim();
    const topic = document.querySelector("#circle-create-topic").value.trim();
    const description = document.querySelector("#circle-create-description").value.trim();
    const error = document.querySelector("#circle-create-error");
    error.textContent = "";
    if (name.length < 3 || topic.length < 2 || description.length < 12) {
      error.textContent = "Add a circle name, topic, and description (at least 12 characters).";
      return;
    }
    if (hasProfanity(name + " " + topic + " " + description)) {
      error.textContent = "Please revise the wording before creating this circle.";
      return;
    }
    if (allReadingCircles().some(function (circle) {
      return normalizeMatchmakerText(circle.name) === normalizeMatchmakerText(name);
    })) {
      error.textContent = "A circle with that name already exists.";
      return;
    }
    const id = "circle-" + normalizeMatchmakerText(name).replace(/\s+/g, "-") + "-" +
      Date.now().toString(36);
    const circle = {
      id: id,
      name: name,
      topic: topic,
      description: description,
      members: [],
      posts: [],
      reviews: [],
      sharedProgress: [],
      groupChallenge: { title: "Complete 5 books together", current: 0, target: 5, unit: "books" },
      createdBy: activeUser ? activeUser.email : ""
    };
    const community = loadCommunityData();
    community.circles.push(circle);
    if (!saveCommunityData(community)) {
      error.textContent = "This circle could not be saved in the browser. Check local storage and try again.";
      return;
    }
    state.circles.push(id);
    saveState();
    event.currentTarget.reset();
    event.currentTarget.hidden = true;
    navigate("circles?id=" + encodeURIComponent(id));
    showToast("Your reading circle is ready.");
  }

  function submitCirclePost(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const circleId = form.dataset.circleId;
    const message = form.querySelector("textarea").value.trim();
    const error = form.querySelector(".circle-form-error");
    error.textContent = "";
    if (state.circles.indexOf(circleId) === -1) {
      error.textContent = "Join this circle before adding to its discussion.";
      return;
    }
    if (!message) {
      error.textContent = "Write a message before sharing.";
      return;
    }
    if (hasProfanity(message)) {
      error.textContent = "Please revise the wording before sharing.";
      return;
    }
    const community = loadCommunityData();
    community.posts.push({
      id: "post-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7),
      circleId: circleId,
      author: activeUser ? activeUser.name : "Reader",
      bookId: form.querySelector("select").value || "",
      text: message,
      createdAt: new Date().toISOString()
    });
    if (!saveCommunityData(community)) {
      error.textContent = "Your message could not be saved. Check local storage and try again.";
      return;
    }
    renderCircles("id=" + encodeURIComponent(circleId));
    showToast("Your message was shared with the circle.");
  }

  function submitCircleReview(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const circleId = form.dataset.circleId;
    const message = form.querySelector("textarea").value.trim();
    const bookId = form.querySelector("select").value;
    const error = form.querySelector(".circle-form-error");
    error.textContent = "";
    if (state.circles.indexOf(circleId) === -1) {
      error.textContent = "Join this circle before adding a review.";
      return;
    }
    if (!bookId || !message) {
      error.textContent = "Choose a catalog book and write a review.";
      return;
    }
    if (hasProfanity(message)) {
      error.textContent = "Please revise the wording before sharing.";
      return;
    }
    const community = loadCommunityData();
    community.reviews.push({
      id: "review-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7),
      circleId: circleId,
      author: activeUser ? activeUser.name : "Reader",
      bookId: bookId,
      rating: Number(form.querySelector("#circle-review-rating").value),
      text: message,
      createdAt: new Date().toISOString()
    });
    if (!saveCommunityData(community)) {
      error.textContent = "Your review could not be saved. Check local storage and try again.";
      return;
    }
    renderCircles("id=" + encodeURIComponent(circleId));
    showToast("Your review was shared with the circle.");
  }

  function reportCircleContent(button) {
    const circleId = button.dataset.circleReportCircle;
    const kind = button.dataset.circleReportKind;
    const targetId = button.dataset.circleReport;
    const circle = readingCircleById(circleId);
    if (!circle || (kind !== "post" && kind !== "review")) return;
    const community = loadCommunityData();
    const entries = circleActivity(circle, kind === "post" ? "posts" : "reviews", community);
    const entry = entries.find(function (item) { return item.id === targetId; });
    if (!entry) {
      showToast("That community item is no longer available.");
      return;
    }
    const duplicate = community.reports.some(function (report) {
      return report.targetId === targetId && report.kind === kind &&
        report.reporterEmail === (activeUser && activeUser.email) && report.status === "pending";
    });
    if (duplicate) {
      showToast("You already reported this item.");
      return;
    }
    community.reports.push({
      id: "report-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7),
      circleId: circleId,
      kind: kind,
      targetId: targetId,
      author: entry.author || "Circle reader",
      text: entry.text || "",
      reporter: activeUser ? activeUser.name : "Reader",
      reporterEmail: activeUser ? activeUser.email : "",
      reportedAt: new Date().toISOString(),
      status: "pending"
    });
    if (!saveCommunityData(community)) {
      showToast("The report could not be saved. Check local storage and try again.");
      return;
    }
    showToast("Thanks. Your report was sent to the librarian.");
  }

  async function switchDemoRole() {
    const email = document.querySelector("#admin-demo-role").value;
    const result = await login(email, "demo123", { demo: true, navigate: false });
    if (!result.ok) {
      showToast(result.error);
      return;
    }
    if (result.user.role === "admin") {
      navigate("admin");
      showToast("Switched to Demo Librarian.");
    } else {
      navigate("home");
      showToast("Switched to Demo Student.");
    }
  }

  async function initialize() {
    restoreAdminCatalog();
    await prepareUsers();
    try {
      const rememberedEmail = window.localStorage.getItem("bv_remember");
      if (rememberedEmail && validEmail(rememberedEmail)) {
        document.querySelector("#login-email").value = rememberedEmail;
      }
    } catch (error) {
      console.error("Could not read the remember-me preference.", error);
    }
    const session = readJson(SESSION_KEY, null);
    if (session && typeof session.email === "string") {
      activeUser = users.find(function (user) {
        return user.email === normalizedEmail(session.email);
      }) || null;
    }
    if (activeUser) {
      state = loadUserState(activeUser);
      markOnboardingSeen();
    }
    else removeStoredValue(SESSION_KEY);
    authReady = true;
    applyTheme();
    renderAuthNav();
    renderGreeting();
    window.BOOKVERSE_STATE = state;
    routePage();
    appLoading.hidden = true;
    document.querySelector(".site-header").inert = false;
    mainContent.inert = false;
    document.querySelector(".library-assistant").inert = false;
    document.querySelector(".site-footer").inert = false;
    mainContent.setAttribute("aria-busy", "false");
  }

  themeToggle.addEventListener("click", function () {
    state.theme = state.theme === "dark" ? "light" : "dark";
    applyTheme();
    saveState();
    if (window.location.hash.replace(/^#\/?/, "").split("?")[0] === "dna" && state.dnaResult) {
      renderDnaRadar(state.dnaResult);
    }
  });

  window.addEventListener("hashchange", routePage);

  document.querySelector("#login-form").addEventListener("submit", async function (event) {
    event.preventDefault();
    const form = event.currentTarget;
    clearFormErrors(form);
    const email = document.querySelector("#login-email");
    const password = document.querySelector("#login-password");
    if (!validEmail(normalizedEmail(email.value))) {
      setFieldError(email, "Enter a valid email address.");
      email.focus();
      return;
    }
    if (!password.value) {
      setFieldError(password, "Enter your password.");
      password.focus();
      return;
    }
    const result = await login(email.value, password.value);
    if (!result.ok) {
      document.querySelector("#login-error").textContent = result.error;
      password.setAttribute("aria-invalid", "true");
      password.focus();
      return;
    }
    showToast("Welcome back, " + result.user.name + ".");
  });

  document.querySelector("#signup-form").addEventListener("submit", async function (event) {
    event.preventDefault();
    const form = event.currentTarget;
    clearFormErrors(form);
    const name = document.querySelector("#signup-name");
    const email = document.querySelector("#signup-email");
    const password = document.querySelector("#signup-password");
    const confirm = document.querySelector("#signup-confirm");
    if (name.value.trim().length < 2) {
      setFieldError(name, "Enter your full name.");
      name.focus();
      return;
    }
    if (!validEmail(normalizedEmail(email.value))) {
      setFieldError(email, "Enter a valid email address.");
      email.focus();
      return;
    }
    if (password.value.length < 6) {
      setFieldError(password, "Password must be at least 6 characters.");
      password.focus();
      return;
    }
    if (password.value !== confirm.value) {
      setFieldError(confirm, "Passwords do not match.");
      confirm.focus();
      return;
    }
    const result = await signup(name.value, email.value, password.value, "member", []);
    if (!result.ok) {
      document.querySelector("#signup-error").textContent = result.error;
      if (result.error.indexOf("already exists") !== -1) {
        setFieldError(email, result.error);
        email.focus();
      }
      return;
    }
    const readerType = document.querySelector("#signup-reader-type").value;
    state.profile.readerType = readerType;
    activeUser.profile = { ...state.profile };
    saveState();
    document.querySelector("#onboarding-level").value = "Beginner";
    document.querySelector("#onboarding-career").value = "";
    renderInterestChips(document.querySelector("#onboarding-interests"), []);
    document.querySelector("[data-demo-onboarding]").hidden = true;
    openModal(onboardingModal);
  });

  document.querySelector("#signup-password").addEventListener("input", function (event) {
    updatePasswordStrength(event.currentTarget.value);
  });

  document.querySelectorAll("[data-auth-mode]").forEach(function (control) {
    control.addEventListener("click", function () {
      setAuthMode(control.dataset.authMode, false);
    });
  });
  document.querySelector(".auth-tabs").addEventListener("keydown", function (event) {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    const tabs = Array.from(document.querySelectorAll(".auth-tabs [role='tab']"));
    const index = tabs.indexOf(document.activeElement);
    if (index === -1) return;
    event.preventDefault();
    const nextIndex = event.key === "Home" ? 0
      : event.key === "End" ? tabs.length - 1
        : (index + (event.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
    tabs[nextIndex].focus();
    setAuthMode(tabs[nextIndex].dataset.authMode, false);
  });

  document.querySelectorAll("[data-password-toggle]").forEach(function (button) {
    button.addEventListener("click", function () {
      const input = document.getElementById(button.dataset.passwordToggle);
      const show = input.type === "password";
      input.type = show ? "text" : "password";
      button.textContent = show ? "Hide" : "Show";
      button.setAttribute("aria-label", show ? "Hide password" : "Show password");
      button.setAttribute("aria-pressed", String(show));
    });
  });

  document.querySelectorAll("[data-demo-login]").forEach(function (button) {
    button.addEventListener("click", async function () {
      const result = await login(button.dataset.demoLogin, "demo123", { demo: true });
      if (!result.ok) showToast(result.error);
      else showToast("Welcome, " + result.user.name + ".");
    });
  });

  document.querySelector("[data-continue-guest]").addEventListener("click", function () {
    removeStoredValue(SESSION_KEY);
    pendingRoute = "";
    activeUser = null;
    state = { ...initialState, theme: state.theme };
    window.BOOKVERSE_STATE = state;
    renderAuthNav();
    renderGreeting();
    navigate("home");
    showToast("Continuing as a guest. Your activity won't be saved.");
  });

  document.querySelector("[data-open-reset]").addEventListener("click", function () {
    openModal(resetModal);
  });
  document.querySelectorAll("[data-close-reset]").forEach(function (button) {
    button.addEventListener("click", function () { closeModal(resetModal); });
  });
  document.querySelectorAll("[data-close-onboarding]").forEach(function (button) {
    button.addEventListener("click", dismissOnboarding);
  });
  onboardingModal.addEventListener("click", function (event) {
    if (event.target === onboardingModal) {
      dismissOnboarding();
    }
  });
  document.querySelector("[data-demo-onboarding]").addEventListener("click", function () {
    markOnboardingSeen();
    closeModal(onboardingModal);
    activateDemoMode();
  });
  resetModal.addEventListener("click", function (event) {
    if (event.target === resetModal) closeModal(resetModal);
  });
  document.querySelector("#onboarding-form").addEventListener("submit", function (event) {
    event.preventDefault();
    completeOnboarding();
  });

  document.querySelector("#profile-form").addEventListener("submit", updateProfileFromForm);
  document.querySelector("#password-form").addEventListener("submit", changePassword);
  document.querySelector("#delete-account").addEventListener("click", deleteAccount);
  document.querySelector("#demo-mode-button").addEventListener("click", activateDemoMode);

  const circlesPage = document.querySelector("#page-circles");
  document.querySelector("#circle-search").addEventListener("input", function (event) {
    renderCircleCatalog(event.currentTarget.value);
  });
  document.querySelector("#show-create-circle").addEventListener("click", function () {
    const form = document.querySelector("#circle-create-form");
    form.hidden = false;
    document.querySelector("#circle-create-name").focus();
  });
  document.querySelector("#cancel-create-circle").addEventListener("click", function () {
    const form = document.querySelector("#circle-create-form");
    form.reset();
    form.hidden = true;
    document.querySelector("#circle-create-error").textContent = "";
  });
  document.querySelector("#circle-create-form").addEventListener("submit", createReadingCircle);
  document.querySelector("#circle-back").addEventListener("click", function () {
    navigate("circles");
  });
  circlesPage.addEventListener("click", function (event) {
    const joinButton = event.target.closest("[data-circle-join]");
    if (joinButton) {
      toggleCircleMembership(joinButton.dataset.circleJoin);
      return;
    }
    const challengeButton = event.target.closest("[data-circle-challenge]");
    if (challengeButton) {
      toggleCircleChallenge(challengeButton.dataset.circleChallenge);
      return;
    }
    const reportButton = event.target.closest("[data-circle-report]");
    if (reportButton) reportCircleContent(reportButton);
  });

  const adminPage = document.querySelector("#page-admin");
  document.querySelector("#admin-switch-role").addEventListener("click", switchDemoRole);
  document.querySelector("#admin-add-book").addEventListener("click", function () {
    showAdminBookForm(null);
  });
  document.querySelector("#admin-cancel-book").addEventListener("click", clearAdminBookForm);
  document.querySelector("#admin-book-form").addEventListener("submit", saveAdminBook);
  document.querySelector("#admin-book-search").addEventListener("input", function (event) {
    renderAdminBooks(event.currentTarget.value);
  });
  adminPage.addEventListener("click", function (event) {
    const editButton = event.target.closest("[data-admin-edit-book]");
    if (editButton) {
      const book = (window.BOOKS || []).find(function (item) { return item.id === editButton.dataset.adminEditBook; });
      if (book) showAdminBookForm(book);
      return;
    }
    const deleteButton = event.target.closest("[data-admin-delete-book]");
    if (deleteButton) {
      const book = (window.BOOKS || []).find(function (item) { return item.id === deleteButton.dataset.adminDeleteBook; });
      if (!book) return;
      if ((window.BOOKS || []).length <= 1) {
        showToast("Keep at least one book in the catalog.");
        return;
      }
      if (!window.confirm("Delete “" + book.title + "” from this browser's catalog?")) return;
      const books = (window.BOOKS || []).filter(function (item) { return item.id !== book.id; });
      if (!persistAdminCatalog(books)) {
        showToast("The catalog change could not be saved.");
        return;
      }
      renderAdminPage();
      showToast("Book removed from the catalog.");
      return;
    }
    const reportAction = event.target.closest("[data-admin-report-action]");
    if (reportAction) {
      updateCommunityReport(reportAction.dataset.adminReportId, reportAction.dataset.adminReportAction);
    }
  });

  const homeSearchForm = document.querySelector("#home-search-form");
  const homeSearchInput = document.querySelector("#home-search");
  const homeSearchSuggestions = document.querySelector("#home-search-suggestions");
  let activeSearchOption = -1;

  homeSearchForm.addEventListener("submit", submitHomeSearch);
  homeSearchInput.addEventListener("input", function () {
    activeSearchOption = -1;
    homeSearchInput.removeAttribute("aria-activedescendant");
    renderSearchSuggestions(homeSearchInput.value);
  });
  homeSearchInput.addEventListener("keydown", function (event) {
    const options = Array.from(homeSearchSuggestions.querySelectorAll('[role="option"]'));
    if (event.key === "Escape") {
      homeSearchSuggestions.hidden = true;
      homeSearchInput.setAttribute("aria-expanded", "false");
      homeSearchInput.removeAttribute("aria-activedescendant");
      return;
    }
    if (!options.length) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const direction = event.key === "ArrowDown" ? 1 : -1;
      activeSearchOption = (activeSearchOption + direction + options.length) % options.length;
      options.forEach(function (option, index) {
        option.setAttribute("aria-selected", String(index === activeSearchOption));
      });
      homeSearchInput.setAttribute("aria-activedescendant", options[activeSearchOption].id);
    } else if (event.key === "Enter" && activeSearchOption >= 0) {
      event.preventDefault();
      selectSearchSuggestion(options[activeSearchOption]);
    }
  });
  homeSearchSuggestions.addEventListener("click", function (event) {
    const option = event.target.closest('[role="option"]');
    if (option) selectSearchSuggestion(option);
  });
  document.addEventListener("click", function (event) {
    if (!homeSearchForm.contains(event.target)) {
      homeSearchSuggestions.hidden = true;
      homeSearchInput.setAttribute("aria-expanded", "false");
      homeSearchInput.removeAttribute("aria-activedescendant");
    }
  });
  document.querySelector("#recommended-prev").addEventListener("click", function () {
    document.querySelector("#recommended-list").scrollBy({ left: -540, behavior: "smooth" });
  });
  document.querySelector("#recommended-next").addEventListener("click", function () {
    document.querySelector("#recommended-list").scrollBy({ left: 540, behavior: "smooth" });
  });
  document.querySelector("#trending-subjects").addEventListener("click", function (event) {
    const button = event.target.closest("[data-subject]");
    if (button) navigate("discover?subject=" + encodeURIComponent(button.dataset.subject));
  });
  document.querySelector("#career-select").addEventListener("change", function (event) {
    selectedCareerId = event.currentTarget.value;
    renderCareerPage();
  });
  document.querySelector("#career-areas").addEventListener("click", function (event) {
    const addButton = event.target.closest("[data-career-add-book]");
    if (!addButton) return;
    if (addBookToShelf(addButton.dataset.careerAddBook)) {
      renderCareerPage();
      showToast("Added to your shelf. Reading progress will update this career path.");
    } else {
      showToast("That book is already on your shelf.");
    }
  });

  document.querySelector("#library-assistant-launcher").addEventListener("click", function () {
    setLibraryAssistantOpen(document.querySelector("#library-assistant-panel").hidden);
  });
  document.querySelector("#library-assistant-close").addEventListener("click", function () {
    setLibraryAssistantOpen(false);
  });
  document.querySelector("#library-assistant-form").addEventListener("submit", function (event) {
    event.preventDefault();
    const input = document.querySelector("#library-assistant-input");
    submitLibraryQuestion(input.value);
    input.value = "";
  });
  document.querySelector(".library-assistant-prompts").addEventListener("click", function (event) {
    const prompt = event.target.closest("[data-library-prompt]");
    if (!prompt) return;
    submitLibraryQuestion(prompt.dataset.libraryPrompt);
    document.querySelector("#library-assistant-input").focus();
  });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && !document.querySelector("#library-assistant-panel").hidden) {
      setLibraryAssistantOpen(false);
    }
  });

  const syllabusForm = document.querySelector("#syllabus-form");
  const syllabusSubject = document.querySelector("#syllabus-subject");
  const syllabusTopics = document.querySelector("#syllabus-topics");
  const syllabusError = document.querySelector("#syllabus-form-error");
  const syllabusFile = document.querySelector("#syllabus-file");
  document.querySelector("#syllabus-preset-dbms").addEventListener("click", function () {
    syllabusSubject.value = "Database Management Systems (DBMS)";
    syllabusTopics.value = "ER diagrams\nSQL\nNormalization\nTransactions\nIndexing";
    syllabusError.textContent = "";
    document.querySelector("#syllabus-file-message").textContent = "DBMS sample loaded. Add or edit topics, then find matching books.";
    syllabusSubject.focus();
  });
  document.querySelector("#syllabus-upload").addEventListener("click", function () {
    syllabusFile.click();
  });
  syllabusFile.addEventListener("change", function (event) {
    const file = event.currentTarget.files && event.currentTarget.files[0];
    if (!file) return;
    const fileName = file.name.toLowerCase();
    const fileMessage = document.querySelector("#syllabus-file-message");
    if (fileName.endsWith(".pdf") || file.type === "application/pdf") {
      fileMessage.textContent = "PDF parsing coming soon, paste text instead.";
      syllabusFile.value = "";
      return;
    }
    if (!fileName.endsWith(".txt") && file.type !== "text/plain") {
      fileMessage.textContent = "Choose a .txt text file, or paste your syllabus topics.";
      syllabusFile.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = function () {
      syllabusTopics.value = typeof reader.result === "string" ? reader.result : "";
      fileMessage.textContent = "Text file loaded. Review the topics, then find matching books.";
      syllabusError.textContent = "";
    };
    reader.onerror = function () {
      fileMessage.textContent = "The text file could not be read. Please paste your topics instead.";
    };
    reader.readAsText(file);
    syllabusFile.value = "";
  });
  syllabusForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const subject = syllabusSubject.value.trim();
    const topics = parseSyllabusTopics(syllabusTopics.value);
    if (!subject || !topics.length) {
      syllabusError.textContent = !subject
        ? "Enter a subject or course name."
        : "Enter at least one topic from your syllabus.";
      (!subject ? syllabusSubject : syllabusTopics).focus();
      return;
    }
    syllabusError.textContent = "";
    renderSyllabusResults(subject, topics);
    document.querySelector("#syllabus-results-heading").focus();
  });
  document.querySelector("#book-detail-back").addEventListener("click", function (event) {
    navigate(event.currentTarget.dataset.bookBackRoute || "discover");
  });
  document.querySelector("#page-book").addEventListener("click", function (event) {
    const reservationButton = event.target.closest("[data-book-reservation]");
    if (reservationButton) {
      const book = (window.BOOKS || []).find(function (item) { return item.id === reservationButton.dataset.bookReservation; });
      if (!book) return;
      const inventory = bookInventory(book);
      const reservationType = inventory.available > 0 ? "reserve" : "notify";
      const reservations = (state.reservations || []).filter(function (reservation) {
        return !reservation || typeof reservation !== "object" || reservation.bookId !== book.id;
      });
      reservations.push({
        bookId: book.id,
        type: reservationType,
        createdAt: new Date().toISOString()
      });
      state.reservations = reservations;
      saveState();
      routePage();
      const updatedButton = document.querySelector("#book-reservation-action");
      if (updatedButton) updatedButton.focus();
      showToast(reservationType === "reserve" ? "Copy reserved and saved to your account." : "Availability notification saved.");
      return;
    }

    const compareButton = event.target.closest("[data-book-compare]");
    if (compareButton) {
      navigate("compare?ids=" + encodeURIComponent(compareButton.dataset.bookCompare));
      return;
    }

    const questionButton = event.target.closest("[data-book-assistant-question]");
    if (questionButton) {
      const assistant = questionButton.closest("[data-book-assistant]");
      if (!assistant) return;
      const book = (window.BOOKS || []).find(function (item) { return item.id === assistant.dataset.bookAssistant; });
      if (!book) return;
      document.querySelector("#book-assistant-answer").textContent = answerBookAssistant(
        book,
        questionButton.dataset.bookAssistantQuestion,
        document.querySelector("#book-assistant-subject").value
      );
    }
  });

  document.querySelector("#compare-form").addEventListener("submit", function (event) {
    event.preventDefault();
    const selectors = [
      document.querySelector("#compare-book-1"),
      document.querySelector("#compare-book-2"),
      document.querySelector("#compare-book-3")
    ];
    const selectedIds = selectors.map(function (select) { return select.value; }).filter(Boolean);
    const uniqueIds = Array.from(new Set(selectedIds));
    const message = document.querySelector("#compare-form-message");
    if (uniqueIds.length < 2) {
      message.textContent = "Choose at least two different books to compare.";
      const missingSelector = selectors.find(function (select) { return !select.value; });
      (missingSelector || selectors[0]).focus();
      return;
    }
    if (uniqueIds.length !== selectedIds.length) {
      message.textContent = "Choose a different book in each selected field.";
      selectors.find(function (select) {
        return select.value && selectors.filter(function (candidate) { return candidate.value === select.value; }).length > 1;
      }).focus();
      return;
    }
    const goal = document.querySelector("#compare-goal").value.trim();
    navigate("compare?ids=" + encodeURIComponent(uniqueIds.join(",")) + "&goal=" + encodeURIComponent(goal));
  });
  document.querySelector("#compare-help-button").addEventListener("click", function () {
    const ids = [
      document.querySelector("#compare-book-1").value,
      document.querySelector("#compare-book-2").value,
      document.querySelector("#compare-book-3").value
    ].filter(Boolean);
    const books = Array.from(new Set(ids)).map(function (id) {
      return (window.BOOKS || []).find(function (book) { return book.id === id; });
    }).filter(Boolean);
    const output = document.querySelector("#compare-help-output");
    output.textContent = explainCompareChoice(books, document.querySelector("#compare-goal").value);
    output.hidden = false;
  });

  const discoverPage = document.querySelector("#page-discover");
  discoverPage.addEventListener("click", function (event) {
    const tab = event.target.closest("[data-discover-tab]");
    if (tab) {
      discoverState.tab = tab.dataset.discoverTab;
      renderDiscoverControls();
      return;
    }

    const subjectTile = event.target.closest("[data-discover-subject-tile]");
    if (subjectTile) {
      const subject = subjectTile.dataset.discoverSubjectTile;
      discoverState.subjects = discoverState.subjects.length === 1 && discoverState.subjects[0] === subject ? [] : [subject];
      renderDiscoverControls();
      renderDiscoverResults();
      return;
    }

    const interest = event.target.closest("[data-discover-interest]");
    if (interest) {
      const value = interest.dataset.discoverInterest;
      discoverState.interests = discoverState.interests.indexOf(value) === -1
        ? discoverState.interests.concat(value)
        : discoverState.interests.filter(function (item) { return item !== value; });
      renderDiscoverControls();
      renderDiscoverResults();
      return;
    }

    const purpose = event.target.closest("[data-discover-purpose]");
    if (purpose) {
      const value = purpose.dataset.discoverPurpose;
      discoverState.purposes = discoverState.purposes.indexOf(value) === -1
        ? discoverState.purposes.concat(value)
        : discoverState.purposes.filter(function (item) { return item !== value; });
      renderDiscoverControls();
      renderDiscoverResults();
      return;
    }

    const difficulty = event.target.closest("[data-discover-difficulty]");
    if (difficulty) {
      const value = difficulty.dataset.discoverDifficulty;
      discoverState.difficulties = discoverState.difficulties.indexOf(value) === -1
        ? discoverState.difficulties.concat(value)
        : discoverState.difficulties.filter(function (item) { return item !== value; });
      renderDiscoverControls();
      renderDiscoverResults();
      return;
    }

    const mood = event.target.closest("[data-discover-mood]");
    if (mood) {
      const value = mood.dataset.discoverMood;
      discoverState.mood = value === discoverState.mood ? "" : value;
      renderDiscoverControls();
      renderDiscoverResults();
      return;
    }

    const view = event.target.closest("[data-discover-view]");
    if (view) {
      discoverState.view = view.dataset.discoverView;
      renderDiscoverControls();
      renderDiscoverResults();
      return;
    }

    if (event.target.closest("#discover-clear-filters") || event.target.closest("#discover-empty-reset")) {
      resetDiscoverFilters();
      renderDiscoverControls();
      renderDiscoverResults();
    }
  });
  discoverPage.addEventListener("change", function (event) {
    const subjectFilter = event.target.closest("[data-discover-subject-filter]");
    if (subjectFilter) {
      const subject = subjectFilter.dataset.discoverSubjectFilter;
      discoverState.subjects = subjectFilter.checked
        ? discoverState.subjects.concat(subject)
        : discoverState.subjects.filter(function (item) { return item !== subject; });
    }
    const difficultyFilter = event.target.closest("[data-discover-difficulty-filter]");
    if (difficultyFilter) {
      const difficulty = difficultyFilter.dataset.discoverDifficultyFilter;
      discoverState.difficulties = difficultyFilter.checked
        ? discoverState.difficulties.concat(difficulty)
        : discoverState.difficulties.filter(function (item) { return item !== difficulty; });
    }
    if (event.target.id === "discover-availability") discoverState.availability = event.target.value;
    if (event.target.id === "discover-sort") discoverState.sort = event.target.value;
    renderDiscoverControls();
    renderDiscoverResults();
  });
  document.querySelector("#discover-search").addEventListener("input", function (event) {
    discoverState.search = event.target.value;
    renderDiscoverResults();
  });
  document.querySelector("#discover-pages").addEventListener("input", function (event) {
    discoverState.maxPages = Number(event.target.value);
    document.querySelector("#discover-pages-value").textContent = String(discoverState.maxPages);
    renderDiscoverResults();
  });
  document.querySelector("#discover-rating").addEventListener("input", function (event) {
    discoverState.minRating = Number(event.target.value);
    document.querySelector("#discover-rating-value").textContent =
      discoverState.minRating ? discoverState.minRating.toFixed(1) + "+" : "Any";
    renderDiscoverResults();
  });
  document.querySelector("#discover-tabs").addEventListener("keydown", function (event) {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    const tabs = Array.from(document.querySelectorAll("[data-discover-tab]"));
    const currentIndex = tabs.indexOf(document.activeElement);
    if (currentIndex === -1) return;
    event.preventDefault();
    const nextIndex = event.key === "Home" ? 0
      : event.key === "End" ? tabs.length - 1
        : (currentIndex + (event.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
    tabs[nextIndex].focus();
    tabs[nextIndex].click();
  });

  const dnaPage = document.querySelector("#page-dna");
  dnaPage.addEventListener("click", function (event) {
    const option = event.target.closest("[data-dna-option]");
    if (option) {
      selectDnaOption(option.dataset.dnaOption);
      return;
    }
    if (event.target.closest("#dna-previous")) {
      moveDnaQuestion(-1);
      return;
    }
    if (event.target.closest("#dna-next")) {
      moveDnaQuestion(1);
      return;
    }
    if (event.target.closest("#dna-retake")) {
      beginDnaQuiz();
      return;
    }
    if (event.target.closest("#dna-download-card")) downloadDnaShareCard();
  });
  dnaPage.addEventListener("keydown", function (event) {
    const option = event.target.closest("[data-dna-option]");
    if (!option || !["ArrowDown", "ArrowRight", "ArrowUp", "ArrowLeft"].includes(event.key)) return;
    const options = Array.from(document.querySelectorAll("#dna-options [data-dna-option]"));
    const currentIndex = options.indexOf(option);
    const direction = event.key === "ArrowDown" || event.key === "ArrowRight" ? 1 : -1;
    const nextIndex = (currentIndex + direction + options.length) % options.length;
    event.preventDefault();
    selectDnaOption(options[nextIndex].dataset.dnaOption);
    options[nextIndex].focus();
  });

  const shelfPage = document.querySelector("#page-shelf");
  function getShelfDropTarget(event) {
    const directTarget = event.target.closest(".shelf-drop-zone, .shelf-tabs [data-shelf-drop-status]");
    if (directTarget) return directTarget;
    if (!shelfDragStatus) return null;
    return shelfPage.querySelector('.shelf-drop-zone[data-shelf-drop-status="' + shelfDragStatus + '"]');
  }
  document.addEventListener("pointermove", function (event) {
    if (!shelfDragBookId && !shelfPointerBookId) return;
    const element = document.elementFromPoint(event.clientX, event.clientY);
    const target = element && element.closest(".shelf-drop-zone, .shelf-tabs [data-shelf-drop-status]");
    shelfPointerStatus = target ? target.dataset.shelfDropStatus : "";
    if (shelfDragBookId) shelfDragStatus = shelfPointerStatus;
  }, true);
  document.addEventListener("pointerdown", function (event) {
    const card = event.target.closest("#page-shelf [data-shelf-book-card]");
    if (!card || event.button !== 0) return;
    shelfPointerBookId = card.dataset.shelfBookCard;
    shelfPointerStatus = "";
  }, true);
  document.addEventListener("pointerup", function () {
    shelfPointerBookId = "";
    shelfPointerStatus = "";
  }, true);
  document.addEventListener("pointercancel", function () {
    shelfPointerBookId = "";
    shelfPointerStatus = "";
  }, true);
  shelfPage.addEventListener("click", function (event) {
    const tab = event.target.closest("[data-shelf-tab]");
    if (tab) {
      shelfActiveTab = tab.dataset.shelfTab;
      renderShelf();
      return;
    }
    const favorite = event.target.closest("[data-shelf-favorite]");
    if (favorite) {
      toggleShelfFavorite(favorite.dataset.shelfFavorite);
      return;
    }
    const addButton = event.target.closest("[data-shelf-add]");
    if (addButton) {
      if (addBookToShelf(addButton.dataset.shelfAdd)) {
        shelfActiveTab = "want-to-read";
        renderShelf();
        showToast("Added to Want to Read.");
      }
      return;
    }
    const saveNoteButton = event.target.closest("[data-shelf-note-save]");
    if (saveNoteButton) {
      if (!state.notes || typeof state.notes !== "object") state.notes = {};
      const note = shelfPage.querySelector('[data-shelf-note="' + saveNoteButton.dataset.shelfNoteSave + '"]');
      state.notes[saveNoteButton.dataset.shelfNoteSave] = note ? note.value.trim() : "";
      saveState();
      showToast("Reading note saved.");
    }
  });
  shelfPage.addEventListener("input", function (event) {
    const progress = event.target.closest("[data-shelf-progress]");
    if (!progress) return;
    const output = progress.parentElement.querySelector("output");
    if (output) output.textContent = progress.value + "%";
  });
  shelfPage.addEventListener("change", function (event) {
    const move = event.target.closest("[data-shelf-move]");
    if (move) {
      setShelfBookStatus(move.dataset.shelfMove, move.value);
      return;
    }
    const progress = event.target.closest("[data-shelf-progress]");
    if (progress) setShelfBookProgress(progress.dataset.shelfProgress, progress.value);
  });
  shelfPage.addEventListener("keydown", function (event) {
    const tab = event.target.closest('[role="tab"][data-shelf-tab]');
    if (!tab || !["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    const tabButtons = Array.from(shelfPage.querySelectorAll('[role="tab"][data-shelf-tab]'));
    const currentIndex = tabButtons.indexOf(tab);
    const nextIndex = event.key === "Home" ? 0
      : event.key === "End" ? tabButtons.length - 1
        : (currentIndex + (event.key === "ArrowRight" ? 1 : -1) + tabButtons.length) % tabButtons.length;
    event.preventDefault();
    shelfActiveTab = tabButtons[nextIndex].dataset.shelfTab;
    renderShelf();
    document.querySelector("#shelf-tab-" + shelfActiveTab).focus();
  });
  shelfPage.addEventListener("dragstart", function (event) {
    const card = event.target.closest("[data-shelf-book-card]");
    if (!card || !event.dataTransfer) return;
    shelfDragBookId = card.dataset.shelfBookCard;
    shelfDragStatus = shelfPointerStatus;
    shelfDragHandled = false;
    event.dataTransfer.setData("text/plain", card.dataset.shelfBookCard);
    event.dataTransfer.effectAllowed = "move";
    card.classList.add("is-dragging");
  });
  shelfPage.addEventListener("dragover", function (event) {
    const target = getShelfDropTarget(event);
    if (!target || !event.dataTransfer) return;
    event.preventDefault();
    target.classList.add("is-drop-target");
    event.dataTransfer.dropEffect = "move";
  });
  shelfPage.addEventListener("dragleave", function (event) {
    const target = event.target.closest(".shelf-drop-zone, .shelf-tabs [data-shelf-drop-status]");
    if (target && !target.contains(event.relatedTarget)) target.classList.remove("is-drop-target");
  });
  shelfPage.addEventListener("drop", function (event) {
    const target = getShelfDropTarget(event);
    if (!target || !event.dataTransfer) return;
    event.preventDefault();
    const bookId = shelfDragBookId || event.dataTransfer.getData("text/plain");
    const status = target.dataset.shelfDropStatus;
    target.classList.remove("is-drop-target");
    if (!bookId || !["want-to-read", "reading", "completed"].includes(status)) return;
    shelfDragHandled = true;
    shelfDragBookId = "";
    shelfDragStatus = "";
    shelfActiveTab = status;
    setShelfBookStatus(bookId, status);
  });
  shelfPage.addEventListener("dragend", function (event) {
    const status = shelfDragStatus;
    const bookId = shelfDragBookId;
    if (!shelfDragHandled && bookId && ["want-to-read", "reading", "completed"].includes(status) &&
      event.dataTransfer && event.dataTransfer.dropEffect === "move") {
      shelfActiveTab = status;
      setShelfBookStatus(bookId, status);
    }
    shelfDragBookId = "";
    shelfDragStatus = "";
    shelfDragHandled = false;
    shelfPointerBookId = "";
    shelfPointerStatus = "";
    shelfPage.querySelectorAll(".is-dragging, .is-drop-target").forEach(function (element) {
      element.classList.remove("is-dragging", "is-drop-target");
    });
  });

  document.querySelector("#challenge-pages-form").addEventListener("submit", function (event) {
    event.preventDefault();
    const input = document.querySelector("#challenge-pages-input");
    const pages = Number(input.value);
    const message = document.querySelector("#challenge-pages-message");
    if (!Number.isInteger(pages) || pages < 1 || pages > 1000) {
      message.textContent = "Enter a whole number from 1 to 1000.";
      input.focus();
      return;
    }
    logPagesForToday(pages);
    input.value = "";
  });

  const journeysPage = document.querySelector("#page-journeys");
  journeysPage.addEventListener("click", function (event) {
    if (event.target.closest("#journey-back")) {
      navigate("journeys");
      return;
    }
    const openButton = event.target.closest("[data-journey-open]");
    if (openButton) {
      navigate("journeys?id=" + encodeURIComponent(openButton.dataset.journeyOpen));
      return;
    }
    const startButton = event.target.closest("[data-journey-start]");
    if (startButton) {
      startJourney(startButton.dataset.journeyStart);
      return;
    }
    const completedButton = event.target.closest("[data-journey-complete]");
    if (completedButton) {
      markJourneyBookComplete(
        completedButton.dataset.journeyId,
        completedButton.dataset.journeyStage,
        completedButton.dataset.journeyComplete
      );
    }
  });

  const matchmakerPage = document.querySelector("#page-matchmaker");
  matchmakerPage.addEventListener("click", function (event) {
    const reply = event.target.closest("[data-matchmaker-answer]");
    if (reply) {
      submitMatchmakerAnswer(reply.dataset.matchmakerLabel, reply.dataset.matchmakerAnswer);
      return;
    }
    if (event.target.closest("[data-matchmaker-restart]")) {
      startMatchmaker();
      return;
    }
    const addButton = event.target.closest("[data-matchmaker-add]");
    if (addButton) {
      addMatchmakerBookToShelf(addButton.dataset.matchmakerAdd);
      return;
    }
    const compareButton = event.target.closest("[data-matchmaker-compare]");
    if (compareButton) {
      toggleMatchmakerComparison(compareButton.dataset.matchmakerCompare);
      return;
    }
    if (event.target.closest("#matchmaker-open-compare")) {
      if (matchmakerSession.compareIds.length === 2) {
        matchmakerSession.comparisonOpen = true;
        renderMatchmakerComparison();
      }
      return;
    }
    if (event.target.closest("[data-matchmaker-clear-compare]")) {
      matchmakerSession.compareIds = [];
      matchmakerSession.comparisonOpen = false;
      renderMatchmakerComparison();
      return;
    }
    if (event.target.closest("#matchmaker-start-journey")) startMatchmakerReadingJourney();
  });
  document.querySelector("#matchmaker-input-form").addEventListener("submit", function (event) {
    event.preventDefault();
    const input = document.querySelector("#matchmaker-input");
    const answer = input.value.trim();
    if (!answer) {
      document.querySelector("#matchmaker-input-error").textContent =
        "Choose a quick reply or type a short answer to continue.";
      input.focus();
      return;
    }
    input.value = "";
    submitMatchmakerAnswer(answer, answer);
  });

  authNav.addEventListener("click", function (event) {
    const toggle = event.target.closest("[data-account-toggle]");
    if (toggle) {
      const menu = document.querySelector("#account-dropdown");
      const expanded = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!expanded));
      menu.hidden = expanded;
      if (!expanded) menu.querySelector("a").focus();
      return;
    }
    if (event.target.closest("[data-logout]")) logout();
  });

  document.addEventListener("click", function (event) {
    const menu = document.querySelector("#account-dropdown");
    if (menu && !menu.hidden && !authNav.contains(event.target)) {
      menu.hidden = true;
      const trigger = authNav.querySelector("[data-account-toggle]");
      if (trigger) trigger.setAttribute("aria-expanded", "false");
    }
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      if (!onboardingModal.hidden) {
        dismissOnboarding();
      } else if (!resetModal.hidden) {
        closeModal(resetModal);
      }
      const menu = document.querySelector("#account-dropdown");
      if (menu && !menu.hidden) {
        menu.hidden = true;
        const trigger = authNav.querySelector("[data-account-toggle]");
        if (trigger) {
          trigger.setAttribute("aria-expanded", "false");
          trigger.focus();
        }
      }
    }
    const modal = !onboardingModal.hidden ? onboardingModal : (!resetModal.hidden ? resetModal : null);
    if (modal && event.key === "Tab") {
      const focusable = Array.from(modal.querySelectorAll("button, input, select, a"))
        .filter(function (element) {
          return !element.disabled && !element.hidden && element.getClientRects().length > 0;
        });
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  const authApi = {
    signup: signup,
    login: login,
    logout: logout,
    currentUser: currentUser,
    requireAuth: requireAuth,
    requireAdmin: requireAdmin
  };
  window.BOOKVERSE_AUTH = authApi;
  window.BOOKVERSE_INTEREST_BOOST = recommendationInterestBoost;
  window.BOOKVERSE_MATCHMAKER = {
    provider: matchmakerRecommendationProvider,
    scoreBook: scoreMatchmakerBook,
    recommend: recommendMatchmakerBooks
  };
  Object.keys(authApi).forEach(function (key) { window[key] = authApi[key]; });

  applyTheme();
  initialize().catch(function (error) {
    console.error("BOOKVERSE authentication could not initialize.", error);
    appLoading.hidden = true;
    document.querySelector(".site-header").inert = false;
    mainContent.inert = false;
    document.querySelector(".library-assistant").inert = false;
    document.querySelector(".site-footer").inert = false;
    mainContent.setAttribute("aria-busy", "false");
    authReady = true;
    renderAuthNav();
    renderGreeting();
    routePage();
    showToast("BOOKVERSE could not finish loading. Refresh the page to retry.");
  });
})();
