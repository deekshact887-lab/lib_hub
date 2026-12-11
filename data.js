"use strict";

const MOODS = Object.freeze([
  { id: "curious", name: "Curious", description: "Follow a question and see where it leads." },
  { id: "focused", name: "Focused", description: "Settle into a clear, absorbing subject." },
  { id: "inspired", name: "Inspired", description: "Find fresh ideas, possibility, and perspective." },
  { id: "relaxed", name: "Relaxed", description: "Choose an inviting read at an unhurried pace." },
  { id: "adventurous", name: "Adventurous", description: "Explore unfamiliar ideas, places, or worlds." }
]);

const CAREER_KEYS = Object.freeze([
  "software-developer", "data-analyst", "cybersecurity-engineer",
  "business-analyst", "entrepreneur", "researcher"
]);

const COVER_COLORS = Object.freeze([
  "#27435d", "#8c6746", "#405b62", "#7d4d4b", "#776447",
  "#42577a", "#536b50", "#72565f", "#9a7648", "#4d667a"
]);

const DEFAULT_CAREERS = Object.freeze({
  "Computer Science": ["software-developer", "business-analyst"],
  "Artificial Intelligence": ["software-developer", "data-analyst", "researcher"],
  "Mathematics": ["data-analyst", "researcher"],
  "Physics": ["researcher", "data-analyst"],
  "Business": ["business-analyst", "entrepreneur"],
  "Psychology": ["business-analyst", "researcher"],
  "History": ["researcher"],
  "Literature": ["researcher"],
  "Self-development": ["entrepreneur", "business-analyst"],
  "Science & Technology": ["researcher", "software-developer"],
  "Databases": ["software-developer", "data-analyst", "business-analyst"],
  "Operating Systems": ["software-developer", "cybersecurity-engineer"],
  "Cybersecurity": ["cybersecurity-engineer", "software-developer"],
  "Data Science": ["data-analyst", "researcher", "software-developer"],
  "Web Development": ["software-developer", "entrepreneur"],
  "Competitive Exams": ["software-developer", "data-analyst", "researcher"]
});

const BOOK_RECORDS = [
  {
    id: "cs-clean-code", title: "Clean Code: A Handbook of Agile Software Craftsmanship",
    author: "Robert C. Martin", subject: "Computer Science",
    tags: ["programming", "software design", "code quality"], difficulty: "Intermediate",
    pages: 464, year: 2008, publisher: "Prentice Hall", edition: "1st edition", rating: 4.5,
    description: "A widely read guide to naming, functions, formatting, and maintaining readable software.",
    topics: ["meaningful names", "functions and boundaries", "error handling", "unit tests", "code smells", "refactoring"],
    prerequisites: ["Comfort reading code in at least one programming language."],
    moods: ["Focused", "Curious"], purposes: ["learn", "academic", "placements", "career"],
    hidden: true, gemReason: "A practical craft-focused companion for readers who already know basic programming.",
    total: 5, available: 0
  },
  {
    id: "cs-pragmatic-programmer", title: "The Pragmatic Programmer: Your Journey to Mastery",
    author: "David Thomas and Andrew Hunt", subject: "Computer Science",
    tags: ["programming", "software engineering", "professional practice"], difficulty: "Intermediate",
    pages: 352, year: 2019, publisher: "Addison-Wesley Professional", edition: "2nd edition", rating: 4.7,
    description: "A collection of principles and practices for building software thoughtfully and adapting as a developer.",
    topics: ["personal responsibility", "orthogonality", "automation", "debugging", "testing", "team development"],
    prerequisites: ["Some experience writing or maintaining software is useful."],
    moods: ["Inspired", "Focused"], purposes: ["learn", "placements", "career", "personal-growth"],
    hidden: true, gemReason: "Its broad engineering habits connect technical work with day-to-day professional practice.",
    total: 6, available: 2
  },
  {
    id: "cs-clrs", title: "Introduction to Algorithms",
    author: "Thomas H. Cormen, Charles E. Leiserson, Ronald L. Rivest, and Clifford Stein",
    subject: "Computer Science", tags: ["algorithms", "data structures", "problem solving"],
    difficulty: "Advanced", pages: 1312, year: 2022, publisher: "The MIT Press", edition: "4th edition", rating: 4.6,
    description: "A comprehensive textbook covering algorithm design, analysis, and foundational data structures.",
    topics: ["asymptotic analysis", "sorting", "data structures", "graph algorithms", "dynamic programming", "NP-completeness"],
    prerequisites: ["Discrete mathematics and basic programming."],
    moods: ["Focused", "Curious"], purposes: ["learn", "academic", "placements"],
    total: 4, available: 1
  },
  {
    id: "cs-ddia", title: "Designing Data-Intensive Applications",
    author: "Martin Kleppmann", subject: "Computer Science",
    tags: ["distributed systems", "databases", "data engineering"], difficulty: "Advanced",
    pages: 616, year: 2017, publisher: "O'Reilly Media", edition: "1st edition", rating: 4.8,
    description: "An in-depth introduction to the trade-offs behind reliable, scalable, and maintainable data systems.",
    topics: ["data models", "storage engines", "replication", "partitioning", "transactions", "stream processing"],
    prerequisites: ["Programming experience and familiarity with databases are recommended."],
    moods: ["Focused", "Curious"], purposes: ["learn", "academic", "career", "placements"],
    hidden: true, gemReason: "It links database fundamentals to the design decisions behind modern distributed services.",
    total: 3, available: 0
  },
  {
    id: "cs-sicp", title: "Structure and Interpretation of Computer Programs",
    author: "Harold Abelson, Gerald Jay Sussman, and Julie Sussman", subject: "Computer Science",
    tags: ["programming", "abstraction", "computation"], difficulty: "Advanced",
    pages: 657, year: 1996, publisher: "The MIT Press", edition: "2nd edition", rating: 4.6,
    description: "A classic text that uses programming to explore abstraction, procedures, data, and computational processes.",
    topics: ["procedures", "recursion", "data abstraction", "state", "interpreters", "computational models"],
    prerequisites: ["Curiosity about programming; prior experience helps with the exercises."],
    moods: ["Curious", "Focused"], purposes: ["learn", "academic", "career"],
    hidden: true, gemReason: "A concept-first classic for readers who want to understand the ideas beneath programming languages.",
    total: 3, available: 1
  },
  {
    id: "cs-networking", title: "Computer Networking: A Top-Down Approach",
    author: "James F. Kurose and Keith W. Ross", subject: "Computer Science",
    tags: ["computer networks", "internet", "protocols"], difficulty: "Intermediate",
    pages: 864, year: 2021, publisher: "Pearson", edition: "8th edition", rating: 4.5,
    description: "A layered introduction to networking that starts with Internet applications and works down the protocol stack.",
    topics: ["application layer", "transport protocols", "network layer", "link layer", "wireless networks", "network security"],
    prerequisites: ["Basic computer literacy; introductory programming is helpful."],
    moods: ["Curious", "Focused"], purposes: ["learn", "academic", "career", "placements"],
    total: 5, available: 3
  },
  {
    id: "ai-aima", title: "Artificial Intelligence: A Modern Approach",
    author: "Stuart Russell and Peter Norvig", subject: "Artificial Intelligence",
    tags: ["artificial intelligence", "search", "reasoning"], difficulty: "Advanced",
    pages: 1168, year: 2020, publisher: "Pearson", edition: "4th edition", rating: 4.6,
    description: "A comprehensive academic survey of intelligent agents, search, logic, learning, and AI applications.",
    topics: ["intelligent agents", "search algorithms", "logic and inference", "planning", "machine learning", "ethics"],
    prerequisites: ["Programming, discrete mathematics, and introductory probability."],
    moods: ["Curious", "Focused"], purposes: ["learn", "academic", "career"],
    hidden: true, gemReason: "A rigorous reference that brings many AI subfields together in one coherent survey.",
    total: 4, available: 0
  },
  {
    id: "ai-hands-on-ml", title: "Hands-On Machine Learning with Scikit-Learn, Keras, and TensorFlow",
    author: "Aurélien Géron", subject: "Artificial Intelligence",
    tags: ["machine learning", "Python", "deep learning"], difficulty: "Intermediate",
    pages: 856, year: 2022, publisher: "O'Reilly Media", edition: "3rd edition", rating: 4.7,
    description: "A practical route through machine-learning workflows, neural networks, and common Python tools.",
    topics: ["training models", "classification", "ensembles", "neural networks", "computer vision", "sequence models"],
    prerequisites: ["Python basics and high-school algebra; some linear algebra is helpful."],
    moods: ["Curious", "Focused"], purposes: ["learn", "academic", "placements", "career"],
    total: 5, available: 2
  },
  {
    id: "ai-deep-learning", title: "Deep Learning",
    author: "Ian Goodfellow, Yoshua Bengio, and Aaron Courville", subject: "Artificial Intelligence",
    tags: ["deep learning", "neural networks", "research"], difficulty: "Advanced",
    pages: 800, year: 2016, publisher: "The MIT Press", edition: "1st edition", rating: 4.5,
    description: "A graduate-level treatment of the mathematical foundations and methods used in deep learning.",
    topics: ["linear algebra", "probability", "feedforward networks", "regularization", "optimization", "convolutional networks"],
    prerequisites: ["Linear algebra, probability, calculus, and programming."],
    moods: ["Focused", "Curious"], purposes: ["learn", "academic", "career"],
    hidden: true, gemReason: "An open online textbook and durable reference for learners ready for mathematical depth.",
    total: 3, available: 0
  },
  {
    id: "ai-machine-learning-tom", title: "Machine Learning",
    author: "Tom M. Mitchell", subject: "Artificial Intelligence",
    tags: ["machine learning", "theory", "classification"], difficulty: "Advanced",
    pages: 432, year: 1997, publisher: "McGraw-Hill", edition: "1st edition", rating: 4.4,
    description: "A foundational textbook introducing core learning paradigms, evaluation, and representative algorithms.",
    topics: ["concept learning", "decision trees", "neural networks", "Bayesian learning", "instance-based learning", "reinforcement learning"],
    prerequisites: ["Probability, basic statistics, and programming experience."],
    moods: ["Focused", "Curious"], purposes: ["learn", "academic", "career"],
    hidden: true, gemReason: "A concise foundational text that helps learners compare classic machine-learning approaches.",
    total: 2, available: 1
  },
  {
    id: "ai-superintelligence", title: "Superintelligence: Paths, Dangers, Strategies",
    author: "Nick Bostrom", subject: "Artificial Intelligence",
    tags: ["AI futures", "ethics", "technology policy"], difficulty: "Intermediate",
    pages: 352, year: 2014, publisher: "Oxford University Press", edition: "1st edition", rating: 4.2,
    description: "A philosophical examination of possible advanced AI systems and questions about their governance.",
    topics: ["intelligence", "AI development paths", "control problem", "risk scenarios", "governance", "ethics"],
    prerequisites: ["No technical prerequisites; an interest in philosophy and technology is useful."],
    moods: ["Curious", "Adventurous"], purposes: ["learn", "academic", "personal-growth"],
    hidden: true, gemReason: "It opens a discussion of AI's long-term social questions beyond algorithms and applications.",
    total: 3, available: 0
  },
  {
    id: "math-linear-algebra-strang", title: "Introduction to Linear Algebra",
    author: "Gilbert Strang", subject: "Mathematics",
    tags: ["linear algebra", "matrices", "mathematical foundations"], difficulty: "Intermediate",
    pages: 600, year: 2023, publisher: "Wellesley-Cambridge Press", edition: "6th edition", rating: 4.7,
    description: "A geometric and computational introduction to vectors, matrices, and linear transformations.",
    topics: ["vectors and spaces", "matrix multiplication", "elimination", "eigenvalues", "orthogonality", "applications"],
    prerequisites: ["High-school algebra and comfort with mathematical notation."],
    moods: ["Focused", "Curious"], purposes: ["learn", "academic", "placements", "career"],
    total: 4, available: 2
  },
  {
    id: "math-calculus-stewart", title: "Calculus: Early Transcendentals",
    author: "James Stewart", subject: "Mathematics",
    tags: ["calculus", "derivatives", "integration"], difficulty: "Intermediate",
    pages: 1368, year: 2020, publisher: "Cengage Learning", edition: "9th edition", rating: 4.5,
    description: "A widely used calculus textbook with worked examples, visual explanations, and applications.",
    topics: ["limits", "derivatives", "integrals", "sequences and series", "parametric curves", "multivariable calculus"],
    prerequisites: ["Algebra, geometry, and trigonometry."],
    moods: ["Focused"], purposes: ["learn", "academic", "placements"],
    total: 6, available: 3
  },
  {
    id: "math-discrete-rosen", title: "Discrete Mathematics and Its Applications",
    author: "Kenneth H. Rosen", subject: "Mathematics",
    tags: ["discrete mathematics", "logic", "combinatorics"], difficulty: "Intermediate",
    pages: 1072, year: 2018, publisher: "McGraw-Hill Education", edition: "8th edition", rating: 4.5,
    description: "A broad introduction to the discrete structures that underpin computer science and mathematics.",
    topics: ["logic", "proofs", "sets and functions", "counting", "graphs", "Boolean algebra"],
    prerequisites: ["High-school algebra and willingness to practice proofs."],
    moods: ["Focused", "Curious"], purposes: ["learn", "academic", "placements"],
    hidden: true, gemReason: "Its breadth makes it a useful bridge between formal mathematics and computing.",
    total: 4, available: 0
  },
  {
    id: "math-how-to-prove", title: "How to Prove It: A Structured Approach",
    author: "Daniel J. Velleman", subject: "Mathematics",
    tags: ["proofs", "logic", "mathematical reasoning"], difficulty: "Beginner",
    pages: 400, year: 2019, publisher: "Cambridge University Press", edition: "3rd edition", rating: 4.6,
    description: "A step-by-step introduction to mathematical language, logic, and proof-writing techniques.",
    topics: ["logical statements", "quantifiers", "sets", "direct proofs", "contradiction", "induction"],
    prerequisites: ["High-school mathematics; no prior proof-writing experience required."],
    moods: ["Focused", "Inspired"], purposes: ["learn", "academic"],
    hidden: true, gemReason: "A friendly starting point for students crossing from calculation into proof-based mathematics.",
    total: 3, available: 1
  },
  {
    id: "math-probability", title: "Introduction to Probability",
    author: "Dimitri P. Bertsekas and John N. Tsitsiklis", subject: "Mathematics",
    tags: ["probability", "statistics", "random variables"], difficulty: "Intermediate",
    pages: 544, year: 2008, publisher: "Athena Scientific", edition: "2nd edition", rating: 4.5,
    description: "A rigorous yet accessible treatment of probability models, random variables, and limit theorems.",
    topics: ["probability models", "conditional probability", "random variables", "expectation", "limit theorems", "Markov chains"],
    prerequisites: ["Calculus and comfort with algebraic notation."],
    moods: ["Focused", "Curious"], purposes: ["learn", "academic", "career"],
    total: 3, available: 2
  },
  {
    id: "physics-fundamentals", title: "Fundamentals of Physics",
    author: "David Halliday, Robert Resnick, and Jearl Walker", subject: "Physics",
    tags: ["physics", "mechanics", "electromagnetism"], difficulty: "Intermediate",
    pages: 1344, year: 2018, publisher: "Wiley", edition: "11th edition", rating: 4.5,
    description: "A comprehensive introductory physics textbook spanning mechanics through modern physics.",
    topics: ["motion and forces", "energy", "oscillations", "electricity", "magnetism", "quantum physics"],
    prerequisites: ["Algebra and trigonometry; calculus is helpful for some sections."],
    moods: ["Curious", "Focused"], purposes: ["learn", "academic", "placements"],
    total: 5, available: 2
  },
  {
    id: "physics-university", title: "University Physics with Modern Physics",
    author: "Hugh D. Young and Roger A. Freedman", subject: "Physics",
    tags: ["physics", "mechanics", "modern physics"], difficulty: "Intermediate",
    pages: 1600, year: 2020, publisher: "Pearson", edition: "15th edition", rating: 4.4,
    description: "A calculus-based university physics course text with broad coverage and worked examples.",
    topics: ["classical mechanics", "thermodynamics", "waves", "electromagnetism", "optics", "modern physics"],
    prerequisites: ["Calculus and introductory mechanics are recommended."],
    moods: ["Focused", "Curious"], purposes: ["learn", "academic"],
    total: 4, available: 2
  },
  {
    id: "physics-feynman", title: "The Feynman Lectures on Physics, Volume I",
    author: "Richard P. Feynman, Robert B. Leighton, and Matthew Sands", subject: "Physics",
    tags: ["physics", "lectures", "classical mechanics"], difficulty: "Advanced",
    pages: 592, year: 2011, publisher: "Basic Books", edition: "New Millennium edition", rating: 4.8,
    description: "Feynman's renowned lecture-based exploration of mechanics, radiation, heat, and foundational physical ideas.",
    topics: ["motion", "conservation laws", "gravitation", "oscillations", "thermodynamics", "mathematical methods"],
    prerequisites: ["Calculus and a willingness to work through conceptual arguments."],
    moods: ["Inspired", "Curious"], purposes: ["learn", "academic", "personal-growth"],
    hidden: true, gemReason: "A distinctive voice and deep conceptual connections reward readers beyond a standard course.",
    total: 2, available: 0
  },
  {
    id: "physics-cosmos", title: "Cosmos",
    author: "Carl Sagan", subject: "Physics",
    tags: ["astronomy", "science history", "popular science"], difficulty: "Beginner",
    pages: 384, year: 2013, publisher: "Ballantine Books", edition: "Reprint edition", rating: 4.7,
    description: "A celebrated popular-science journey through astronomy, scientific history, and humanity's place in the universe.",
    topics: ["cosmic evolution", "planetary science", "scientific method", "space exploration", "history of astronomy", "life in the universe"],
    prerequisites: ["No prerequisites."],
    moods: ["Adventurous", "Inspired", "Relaxed"], purposes: ["learn", "academic", "entertainment", "personal-growth"],
    hidden: true, gemReason: "A lyrical entry point to science that places discoveries in a larger human story.",
    total: 4, available: 0
  },
  {
    id: "business-lean-startup", title: "The Lean Startup",
    author: "Eric Ries", subject: "Business",
    tags: ["entrepreneurship", "product development", "innovation"], difficulty: "Beginner",
    pages: 336, year: 2011, publisher: "Crown Business", edition: "1st edition", rating: 4.4,
    description: "A framework for testing business ideas through experimentation, customer feedback, and iterative learning.",
    topics: ["validated learning", "minimum viable products", "build-measure-learn", "innovation accounting", "experimentation", "pivoting"],
    prerequisites: ["No prerequisites; useful for aspiring founders and product teams."],
    moods: ["Inspired", "Focused"], purposes: ["learn", "career", "placements", "personal-growth"],
    total: 5, available: 2
  },
  {
    id: "business-good-to-great", title: "Good to Great",
    author: "Jim Collins", subject: "Business",
    tags: ["leadership", "management", "organizational strategy"], difficulty: "Beginner",
    pages: 320, year: 2001, publisher: "HarperBusiness", edition: "1st edition", rating: 4.3,
    description: "A research-led account of the management ideas Collins associates with companies that made sustained transitions.",
    topics: ["leadership", "getting the right people", "organizational discipline", "strategic focus", "technology", "sustained performance"],
    prerequisites: ["No prerequisites."],
    moods: ["Inspired", "Curious"], purposes: ["learn", "career", "personal-growth"],
    total: 4, available: 2
  },
  {
    id: "business-competitive-strategy", title: "Competitive Strategy",
    author: "Michael E. Porter", subject: "Business",
    tags: ["strategy", "competition", "industry analysis"], difficulty: "Advanced",
    pages: 396, year: 1998, publisher: "Free Press", edition: "Revised edition", rating: 4.4,
    description: "A foundational strategy text on industry structure, competitive positioning, and strategic analysis.",
    topics: ["five forces", "generic strategies", "industry structure", "competitor analysis", "entry barriers", "strategic positioning"],
    prerequisites: ["Some familiarity with organizations or economics is helpful."],
    moods: ["Focused", "Curious"], purposes: ["learn", "academic", "career"],
    hidden: true, gemReason: "Its industry-analysis lens remains useful for students learning to reason about markets.",
    total: 3, available: 1
  },
  {
    id: "business-model-generation", title: "Business Model Generation",
    author: "Alexander Osterwalder and Yves Pigneur", subject: "Business",
    tags: ["business models", "entrepreneurship", "design"], difficulty: "Beginner",
    pages: 288, year: 2010, publisher: "John Wiley & Sons", edition: "1st edition", rating: 4.5,
    description: "A visual toolkit for describing, evaluating, and designing business models.",
    topics: ["business model canvas", "customer segments", "value propositions", "channels", "revenue streams", "business model patterns"],
    prerequisites: ["No prerequisites."],
    moods: ["Inspired", "Adventurous"], purposes: ["learn", "career", "personal-growth"],
    hidden: true, gemReason: "Its visual canvas gives teams a shared way to discuss an idea before writing a long plan.",
    total: 4, available: 0
  },
  {
    id: "business-principles-marketing", title: "Principles of Marketing",
    author: "Philip Kotler and Gary Armstrong", subject: "Business",
    tags: ["marketing", "customers", "business fundamentals"], difficulty: "Beginner",
    pages: 736, year: 2020, publisher: "Pearson", edition: "18th edition", rating: 4.3,
    description: "An introductory textbook on customer value, market analysis, and marketing strategy.",
    topics: ["marketing strategy", "consumer behavior", "segmentation", "product and brand", "pricing", "digital marketing"],
    prerequisites: ["No prerequisites."],
    moods: ["Curious", "Focused"], purposes: ["learn", "academic", "career", "placements"],
    total: 5, available: 3
  },
  {
    id: "psych-thinking-fast-slow", title: "Thinking, Fast and Slow",
    author: "Daniel Kahneman", subject: "Psychology",
    tags: ["cognition", "decision-making", "behavioral science"], difficulty: "Intermediate",
    pages: 512, year: 2011, publisher: "Farrar, Straus and Giroux", edition: "1st edition", rating: 4.5,
    description: "A Nobel laureate's account of two modes of thought and the biases that influence judgment.",
    topics: ["fast and slow thinking", "heuristics", "biases", "choices", "overconfidence", "prospect theory"],
    prerequisites: ["No prerequisites; a patient reading pace is helpful."],
    moods: ["Curious", "Focused"], purposes: ["learn", "academic", "personal-growth"],
    total: 5, available: 2
  },
  {
    id: "psych-influence", title: "Influence: The Psychology of Persuasion",
    author: "Robert B. Cialdini", subject: "Psychology",
    tags: ["social psychology", "persuasion", "decision-making"], difficulty: "Beginner",
    pages: 320, year: 2021, publisher: "Harper Business", edition: "New and Expanded edition", rating: 4.5,
    description: "An accessible exploration of social influence principles and how they shape everyday decisions.",
    topics: ["reciprocity", "commitment", "social proof", "liking", "authority", "scarcity"],
    prerequisites: ["No prerequisites."],
    moods: ["Curious", "Inspired"], purposes: ["learn", "career", "personal-growth"],
    hidden: true, gemReason: "Useful for recognizing persuasion in daily life as well as understanding communication.",
    total: 4, available: 0
  },
  {
    id: "psych-intro", title: "Psychology",
    author: "David G. Myers and C. Nathan DeWall", subject: "Psychology",
    tags: ["psychology", "introductory textbook", "behavior"], difficulty: "Beginner",
    pages: 896, year: 2021, publisher: "Worth Publishers", edition: "13th edition", rating: 4.4,
    description: "An introductory survey of psychological science, behavior, development, and mental processes.",
    topics: ["research methods", "biological bases", "learning", "memory", "development", "social psychology"],
    prerequisites: ["No prerequisites."],
    moods: ["Curious", "Focused"], purposes: ["learn", "academic"],
    total: 5, available: 3
  },
  {
    id: "psych-predictably-irrational", title: "Predictably Irrational",
    author: "Dan Ariely", subject: "Psychology",
    tags: ["behavioral economics", "decision-making", "experiments"], difficulty: "Beginner",
    pages: 384, year: 2010, publisher: "Harper Perennial", edition: "Revised and Expanded edition", rating: 4.3,
    description: "A popular account of behavioral experiments exploring systematic patterns in everyday choices.",
    topics: ["relativity", "expectations", "social norms", "procrastination", "ownership", "decision architecture"],
    prerequisites: ["No prerequisites."],
    moods: ["Curious", "Relaxed"], purposes: ["learn", "entertainment", "personal-growth"],
    hidden: true, gemReason: "Short experiments and familiar examples make behavioral economics approachable.",
    total: 4, available: 2
  },
  {
    id: "psych-man-who-mistook", title: "The Man Who Mistook His Wife for a Hat",
    author: "Oliver Sacks", subject: "Psychology",
    tags: ["neuroscience", "case studies", "clinical psychology"], difficulty: "Beginner",
    pages: 352, year: 1985, publisher: "Summit Books", edition: "1st edition", rating: 4.6,
    description: "A collection of neurological case histories by physician and writer Oliver Sacks.",
    topics: ["perception", "memory", "language", "neurological conditions", "identity", "clinical observation"],
    prerequisites: ["No prerequisites."],
    moods: ["Curious", "Inspired"], purposes: ["learn", "academic", "entertainment"],
    hidden: true, gemReason: "Careful storytelling makes complex questions of brain, perception, and identity memorable.",
    total: 3, available: 1
  },
  {
    id: "history-sapiens", title: "Sapiens: A Brief History of Humankind",
    author: "Yuval Noah Harari", subject: "History",
    tags: ["world history", "anthropology", "civilization"], difficulty: "Beginner",
    pages: 464, year: 2015, publisher: "Harper", edition: "1st U.S. edition", rating: 4.4,
    description: "A broad narrative of human history from early Homo sapiens to the modern era.",
    topics: ["cognitive revolution", "agriculture", "empires", "religion", "scientific revolution", "modern society"],
    prerequisites: ["No prerequisites; read as a broad interpretive overview."],
    moods: ["Curious", "Adventurous"], purposes: ["learn", "academic", "entertainment"],
    total: 6, available: 2
  },
  {
    id: "history-guns-germs-steel", title: "Guns, Germs, and Steel",
    author: "Jared Diamond", subject: "History",
    tags: ["world history", "geography", "societies"], difficulty: "Intermediate",
    pages: 528, year: 1997, publisher: "W. W. Norton & Company", edition: "1st edition", rating: 4.3,
    description: "An influential comparative history examining geographic and environmental factors in societal development.",
    topics: ["geography", "food production", "domestication", "technology", "political organization", "historical causation"],
    prerequisites: ["No prerequisites; compare its thesis with other historical scholarship."],
    moods: ["Curious", "Focused"], purposes: ["learn", "academic"],
    hidden: true, gemReason: "Invites readers to think comparatively about geography and long-term historical change.",
    total: 4, available: 0
  },
  {
    id: "history-silk-roads", title: "The Silk Roads: A New History of the World",
    author: "Peter Frankopan", subject: "History",
    tags: ["world history", "trade", "cultural exchange"], difficulty: "Intermediate",
    pages: 672, year: 2015, publisher: "Knopf", edition: "1st U.S. edition", rating: 4.4,
    description: "A world-history narrative that foregrounds the networks linking Asia, Europe, and the Middle East.",
    topics: ["trade routes", "religion", "empire", "cultural exchange", "global connections", "modern geopolitics"],
    prerequisites: ["No prerequisites; some familiarity with world history is useful."],
    moods: ["Adventurous", "Curious"], purposes: ["learn", "academic", "entertainment"],
    hidden: true, gemReason: "Offers a different geographic lens on familiar world-history narratives.",
    total: 3, available: 1
  },
  {
    id: "history-peoples-history", title: "A People's History of the United States",
    author: "Howard Zinn", subject: "History",
    tags: ["U.S. history", "social history", "historical perspectives"], difficulty: "Intermediate",
    pages: 768, year: 2015, publisher: "Harper Perennial Modern Classics", edition: "Revised and Updated edition", rating: 4.3,
    description: "A social history of the United States told with emphasis on groups often marginalized in conventional accounts.",
    topics: ["colonial America", "labor", "war and dissent", "civil rights", "social movements", "historical interpretation"],
    prerequisites: ["No prerequisites; read alongside other perspectives on U.S. history."],
    moods: ["Curious", "Inspired"], purposes: ["learn", "academic"],
    hidden: true, gemReason: "Encourages readers to notice whose experiences are centered in historical narratives.",
    total: 3, available: 0
  },
  {
    id: "lit-1984", title: "Nineteen Eighty-Four",
    author: "George Orwell", subject: "Literature",
    tags: ["dystopian fiction", "political literature", "classic"], difficulty: "Beginner",
    pages: 328, year: 1949, publisher: "Secker & Warburg", edition: "1st edition", rating: 4.6,
    description: "A dystopian novel about surveillance, language, power, and individual life under authoritarian rule.",
    topics: ["surveillance", "language and power", "propaganda", "individual freedom", "dystopia", "political fiction"],
    prerequisites: ["No prerequisites."],
    moods: ["Adventurous", "Curious"], purposes: ["entertainment", "academic", "personal-growth"],
    total: 5, available: 2
  },
  {
    id: "lit-pride-prejudice", title: "Pride and Prejudice",
    author: "Jane Austen", subject: "Literature",
    tags: ["classic fiction", "romance", "social comedy"], difficulty: "Beginner",
    pages: 432, year: 1813, publisher: "T. Egerton", edition: "1st edition", rating: 4.7,
    description: "A novel of manners following Elizabeth Bennet, family expectations, and first impressions in Regency England.",
    topics: ["character and irony", "marriage and class", "family", "social expectations", "narrative voice", "Regency society"],
    prerequisites: ["No prerequisites."],
    moods: ["Relaxed", "Inspired"], purposes: ["entertainment", "academic"],
    total: 4, available: 3
  },
  {
    id: "lit-mockingbird", title: "To Kill a Mockingbird",
    author: "Harper Lee", subject: "Literature",
    tags: ["American literature", "coming of age", "justice"], difficulty: "Beginner",
    pages: 336, year: 1960, publisher: "J. B. Lippincott & Co.", edition: "1st edition", rating: 4.6,
    description: "A coming-of-age novel set in the American South, exploring childhood, justice, and moral perspective.",
    topics: ["childhood perspective", "justice", "prejudice", "community", "moral courage", "American South"],
    prerequisites: ["No prerequisites."],
    moods: ["Inspired", "Curious"], purposes: ["entertainment", "academic", "personal-growth"],
    total: 5, available: 0
  },
  {
    id: "lit-great-gatsby", title: "The Great Gatsby",
    author: "F. Scott Fitzgerald", subject: "Literature",
    tags: ["American literature", "modernism", "classic"], difficulty: "Intermediate",
    pages: 180, year: 1925, publisher: "Charles Scribner's Sons", edition: "1st edition", rating: 4.5,
    description: "A short novel of aspiration, wealth, memory, and reinvention in 1920s America.",
    topics: ["narrative perspective", "the American Dream", "class", "symbolism", "memory", "modernism"],
    prerequisites: ["No prerequisites; historical context enriches the reading."],
    moods: ["Relaxed", "Curious"], purposes: ["entertainment", "academic"],
    hidden: true, gemReason: "Its compact form offers plenty to revisit through symbolism and narrative perspective.",
    total: 4, available: 1
  },
  {
    id: "lit-things-fall-apart", title: "Things Fall Apart",
    author: "Chinua Achebe", subject: "Literature",
    tags: ["African literature", "postcolonial fiction", "classic"], difficulty: "Intermediate",
    pages: 224, year: 1958, publisher: "William Heinemann", edition: "1st edition", rating: 4.6,
    description: "A novel of Igbo society and colonial encounter in late nineteenth-century Nigeria.",
    topics: ["Igbo society", "tradition and change", "colonialism", "masculinity", "community", "narrative voice"],
    prerequisites: ["No prerequisites; historical context is helpful."],
    moods: ["Adventurous", "Inspired"], purposes: ["entertainment", "academic"],
    hidden: true, gemReason: "A landmark novel that broadens the range of voices in many literature curricula.",
    total: 3, available: 0
  },
  {
    id: "self-atomic-habits", title: "Atomic Habits",
    author: "James Clear", subject: "Self-development",
    tags: ["habits", "productivity", "behavior change"], difficulty: "Beginner",
    pages: 320, year: 2018, publisher: "Avery", edition: "1st edition", rating: 4.6,
    description: "A practical guide to building habits through small changes to cues, routines, and environments.",
    topics: ["habit loop", "identity and habits", "environment design", "systems", "tracking", "behavior change"],
    prerequisites: ["No prerequisites."],
    moods: ["Inspired", "Focused"], purposes: ["learn", "personal-growth"],
    total: 6, available: 3
  },
  {
    id: "self-deep-work", title: "Deep Work",
    author: "Cal Newport", subject: "Self-development",
    tags: ["focus", "productivity", "work habits"], difficulty: "Beginner",
    pages: 304, year: 2016, publisher: "Grand Central Publishing", edition: "1st edition", rating: 4.4,
    description: "An argument for focused work and a set of practices for protecting attention in a distracted environment.",
    topics: ["deep work", "attention", "work rituals", "digital distractions", "time blocking", "deliberate practice"],
    prerequisites: ["No prerequisites."],
    moods: ["Focused", "Inspired"], purposes: ["learn", "career", "personal-growth"],
    hidden: true, gemReason: "A practical prompt to design more intentional study and work sessions.",
    total: 4, available: 0
  },
  {
    id: "self-seven-habits", title: "The 7 Habits of Highly Effective People",
    author: "Stephen R. Covey", subject: "Self-development",
    tags: ["personal effectiveness", "leadership", "habits"], difficulty: "Beginner",
    pages: 464, year: 2020, publisher: "Simon & Schuster", edition: "30th Anniversary edition", rating: 4.4,
    description: "A framework for personal effectiveness organized around principles, goals, and relationships.",
    topics: ["proactivity", "personal goals", "prioritization", "mutual benefit", "communication", "renewal"],
    prerequisites: ["No prerequisites."],
    moods: ["Inspired", "Relaxed"], purposes: ["learn", "career", "personal-growth"],
    total: 5, available: 2
  },
  {
    id: "self-mindset", title: "Mindset: The New Psychology of Success",
    author: "Carol S. Dweck", subject: "Self-development",
    tags: ["motivation", "learning", "psychology"], difficulty: "Beginner",
    pages: 320, year: 2006, publisher: "Random House", edition: "1st edition", rating: 4.3,
    description: "A popular psychology book about beliefs concerning ability, learning, and responses to challenge.",
    topics: ["implicit theories", "learning goals", "praise and feedback", "challenge", "relationships", "growth and change"],
    prerequisites: ["No prerequisites."],
    moods: ["Inspired", "Curious"], purposes: ["learn", "academic", "personal-growth"],
    total: 4, available: 2
  },
  {
    id: "tech-code-petzold", title: "Code: The Hidden Language of Computer Hardware and Software",
    author: "Charles Petzold", subject: "Science & Technology",
    tags: ["computing", "digital logic", "technology history"], difficulty: "Beginner",
    pages: 400, year: 2022, publisher: "Microsoft Press", edition: "2nd edition", rating: 4.7,
    description: "A narrative introduction to how simple signals and circuits build toward modern computers and software.",
    topics: ["binary signals", "Boolean logic", "circuits", "memory", "processors", "programming languages"],
    prerequisites: ["No prerequisites."],
    moods: ["Curious", "Inspired"], purposes: ["learn", "academic", "entertainment"],
    hidden: true, gemReason: "It makes the layers between electrical signals and software understandable to newcomers.",
    total: 3, available: 1
  },
  {
    id: "tech-brief-history-time", title: "A Brief History of Time",
    author: "Stephen Hawking", subject: "Science & Technology",
    tags: ["cosmology", "physics", "popular science"], difficulty: "Beginner",
    pages: 256, year: 1998, publisher: "Bantam", edition: "Updated and Expanded edition", rating: 4.4,
    description: "A popular introduction to cosmological questions including time, black holes, and the universe's origin.",
    topics: ["space and time", "expanding universe", "black holes", "quantum theory", "arrows of time", "cosmology"],
    prerequisites: ["No prerequisites; the ideas are conceptual rather than a substitute for a physics text."],
    moods: ["Curious", "Adventurous"], purposes: ["learn", "entertainment"],
    total: 4, available: 0
  },
  {
    id: "tech-immune", title: "Immune: A Journey into the Mysterious System That Keeps You Alive",
    author: "Philipp Dettmer", subject: "Science & Technology",
    tags: ["immunology", "biology", "popular science"], difficulty: "Beginner",
    pages: 368, year: 2021, publisher: "Random House", edition: "1st edition", rating: 4.6,
    description: "An illustrated popular-science guide to the immune system and its many interacting defenses.",
    topics: ["immune cells", "innate immunity", "adaptive immunity", "antibodies", "infection", "vaccination"],
    prerequisites: ["No prerequisites."],
    moods: ["Curious", "Adventurous"], purposes: ["learn", "entertainment"],
    hidden: true, gemReason: "Detailed illustrations make a complex biological system inviting to explore.",
    total: 4, available: 2
  },
  {
    id: "tech-innovators", title: "The Innovators: How a Group of Hackers, Geniuses, and Geeks Created the Digital Revolution",
    author: "Walter Isaacson", subject: "Science & Technology",
    tags: ["computing history", "innovation", "technology"], difficulty: "Beginner",
    pages: 560, year: 2014, publisher: "Simon & Schuster", edition: "1st edition", rating: 4.4,
    description: "A history of the people and collaborations behind major developments in computing and the Internet.",
    topics: ["computing pioneers", "programming", "semiconductors", "personal computers", "software", "the Internet"],
    prerequisites: ["No prerequisites."],
    moods: ["Inspired", "Curious"], purposes: ["learn", "academic", "entertainment"],
    total: 3, available: 1
  },
  {
    id: "db-system-concepts", title: "Database System Concepts",
    author: "Abraham Silberschatz, Henry F. Korth, and S. Sudarshan", subject: "Databases",
    tags: ["DBMS", "SQL", "database design", "transactions"], difficulty: "Intermediate",
    pages: 1376, year: 2019, publisher: "McGraw-Hill Education", edition: "7th edition", rating: 4.6,
    description: "A comprehensive database systems textbook covering relational design, query languages, transactions, and storage.",
    topics: ["ER diagrams", "relational model", "SQL", "normalization", "transactions", "indexing"],
    prerequisites: ["Basic programming and discrete mathematics are helpful."],
    moods: ["Focused", "Curious"], purposes: ["learn", "academic", "placements", "career"],
    total: 5, available: 0
  },
  {
    id: "db-fundamentals", title: "Fundamentals of Database Systems",
    author: "Ramez Elmasri and Shamkant B. Navathe", subject: "Databases",
    tags: ["DBMS", "ER diagrams", "relational databases"], difficulty: "Intermediate",
    pages: 1272, year: 2015, publisher: "Pearson", edition: "7th edition", rating: 4.5,
    description: "A detailed database textbook emphasizing conceptual modeling, relational design, query languages, and implementation.",
    topics: ["ER diagrams", "relational algebra", "SQL", "normalization", "transactions", "database security"],
    prerequisites: ["Basic programming and discrete mathematics."],
    moods: ["Focused", "Curious"], purposes: ["learn", "academic", "placements"],
    total: 4, available: 1
  },
  {
    id: "db-design-mere-mortals", title: "Database Design for Mere Mortals",
    author: "Michael J. Hernandez", subject: "Databases",
    tags: ["database design", "ER diagrams", "normalization"], difficulty: "Beginner",
    pages: 672, year: 2020, publisher: "Addison-Wesley Professional", edition: "4th edition", rating: 4.6,
    description: "A practical introduction to planning relational databases, defining relationships, and refining table structures.",
    topics: ["requirements analysis", "ER diagrams", "relationships", "normalization", "keys", "design review"],
    prerequisites: ["No database experience required."],
    moods: ["Focused", "Inspired"], purposes: ["learn", "academic", "career"],
    hidden: true, gemReason: "A design-first explanation helps learners understand why a schema is shaped the way it is.",
    total: 3, available: 0
  },
  {
    id: "db-sql-queries", title: "SQL Queries for Mere Mortals",
    author: "John L. Viescas and Michael J. Hernandez", subject: "Databases",
    tags: ["SQL", "query writing", "relational databases"], difficulty: "Beginner",
    pages: 816, year: 2018, publisher: "Addison-Wesley Professional", edition: "4th edition", rating: 4.5,
    description: "A hands-on introduction to retrieving and manipulating relational data with SQL queries.",
    topics: ["SELECT queries", "joins", "aggregation", "subqueries", "data modification", "query troubleshooting"],
    prerequisites: ["No prior SQL experience required."],
    moods: ["Focused", "Curious"], purposes: ["learn", "academic", "placements", "career"],
    total: 4, available: 2
  },
  {
    id: "db-database-internals", title: "Database Internals",
    author: "Alex Petrov", subject: "Databases",
    tags: ["storage engines", "indexing", "distributed databases"], difficulty: "Advanced",
    pages: 352, year: 2019, publisher: "O'Reilly Media", edition: "1st edition", rating: 4.6,
    description: "A systems-oriented look at storage engines, data structures, and distributed database design.",
    topics: ["B-trees", "LSM trees", "indexes", "transactions", "replication", "distributed systems"],
    prerequisites: ["Data structures, operating systems, and basic database knowledge."],
    moods: ["Focused", "Curious"], purposes: ["learn", "academic", "career"],
    hidden: true, gemReason: "It connects database behavior to the storage structures and system trade-offs beneath it.",
    total: 3, available: 1
  },
  {
    id: "os-three-easy-pieces", title: "Operating Systems: Three Easy Pieces",
    author: "Remzi H. Arpaci-Dusseau and Andrea C. Arpaci-Dusseau", subject: "Operating Systems",
    tags: ["operating systems", "processes", "memory"], difficulty: "Intermediate",
    pages: 714, year: 2018, publisher: "Arpaci-Dusseau Books", edition: "1st edition", rating: 4.7,
    description: "An approachable textbook organized around virtualization, concurrency, and persistence.",
    topics: ["processes", "scheduling", "memory virtualization", "concurrency", "file systems", "storage"],
    prerequisites: ["C programming and basic computer architecture are recommended."],
    moods: ["Focused", "Curious"], purposes: ["learn", "academic", "placements", "career"],
    hidden: true, gemReason: "Its freely available teaching materials and clear organizing framework make OS concepts approachable.",
    total: 4, available: 0
  },
  {
    id: "os-modern-operating-systems", title: "Modern Operating Systems",
    author: "Andrew S. Tanenbaum and Herbert Bos", subject: "Operating Systems",
    tags: ["operating systems", "architecture", "distributed systems"], difficulty: "Advanced",
    pages: 1136, year: 2014, publisher: "Pearson", edition: "4th edition", rating: 4.4,
    description: "A detailed survey of operating-system concepts, implementations, and modern system architectures.",
    topics: ["processes and threads", "memory management", "file systems", "I/O", "security", "virtualization"],
    prerequisites: ["Computer architecture and programming experience."],
    moods: ["Focused"], purposes: ["learn", "academic", "placements"],
    total: 3, available: 1
  },
  {
    id: "os-operating-system-concepts", title: "Operating System Concepts",
    author: "Abraham Silberschatz, Peter B. Galvin, and Greg Gagne", subject: "Operating Systems",
    tags: ["operating systems", "process management", "memory"], difficulty: "Intermediate",
    pages: 976, year: 2018, publisher: "Wiley", edition: "10th edition", rating: 4.5,
    description: "A standard course text introducing operating-system structures, processes, memory, storage, and security.",
    topics: ["operating-system structure", "processes", "synchronization", "memory", "file systems", "protection"],
    prerequisites: ["Introductory programming and computer organization."],
    moods: ["Focused", "Curious"], purposes: ["learn", "academic", "placements"],
    total: 4, available: 2
  },
  {
    id: "cyber-security-engineering", title: "Security Engineering",
    author: "Ross Anderson", subject: "Cybersecurity",
    tags: ["security engineering", "risk", "systems security"], difficulty: "Advanced",
    pages: 1200, year: 2020, publisher: "Wiley", edition: "3rd edition", rating: 4.6,
    description: "A broad, systems-oriented study of security engineering across software, organizations, and infrastructure.",
    topics: ["security requirements", "threats and risk", "access control", "cryptography", "human factors", "assurance"],
    prerequisites: ["Computer systems fundamentals; security experience is not required."],
    moods: ["Focused", "Curious"], purposes: ["learn", "academic", "career"],
    hidden: true, gemReason: "Its breadth helps learners think about security as a system property, not only a technical tool.",
    total: 3, available: 0
  },
  {
    id: "cyber-threat-modeling", title: "Threat Modeling: A Practical Guide for Development Teams",
    author: "Adam Shostack", subject: "Cybersecurity",
    tags: ["threat modeling", "secure design", "software security"], difficulty: "Intermediate",
    pages: 624, year: 2014, publisher: "Wiley", edition: "1st edition", rating: 4.5,
    description: "A defensive guide to identifying, discussing, and prioritizing security threats during software design.",
    topics: ["security objectives", "system models", "threat identification", "risk prioritization", "mitigations", "team practice"],
    prerequisites: ["Basic software-development knowledge."],
    moods: ["Focused", "Curious"], purposes: ["learn", "career", "academic"],
    total: 3, available: 1
  },
  {
    id: "cyber-cyberwar", title: "Cybersecurity and Cyberwar: What Everyone Needs to Know",
    author: "P. W. Singer and Allan Friedman", subject: "Cybersecurity",
    tags: ["cybersecurity", "policy", "digital society"], difficulty: "Beginner",
    pages: 320, year: 2014, publisher: "Oxford University Press", edition: "1st edition", rating: 4.3,
    description: "A question-and-answer introduction to cybersecurity issues, policy, and the social impact of networked systems.",
    topics: ["cybersecurity basics", "critical infrastructure", "privacy", "cyber conflict", "policy", "digital resilience"],
    prerequisites: ["No technical prerequisites."],
    moods: ["Curious", "Adventurous"], purposes: ["learn", "academic", "personal-growth"],
    hidden: true, gemReason: "A policy-oriented starting point for readers who want context before specializing technically.",
    total: 4, available: 0
  },
  {
    id: "cyber-network-security", title: "Network Security Essentials: Applications and Standards",
    author: "William Stallings", subject: "Cybersecurity",
    tags: ["network security", "cryptography", "protocols"], difficulty: "Intermediate",
    pages: 496, year: 2023, publisher: "Pearson", edition: "7th edition", rating: 4.4,
    description: "A course-oriented introduction to security services, cryptographic techniques, and network protocols.",
    topics: ["security services", "symmetric encryption", "public-key cryptography", "authentication", "network protocols", "wireless security"],
    prerequisites: ["Basic networking concepts are recommended."],
    moods: ["Focused", "Curious"], purposes: ["learn", "academic", "placements", "career"],
    total: 3, available: 1
  },
  {
    id: "ds-python-data-analysis", title: "Python for Data Analysis",
    author: "Wes McKinney", subject: "Data Science",
    tags: ["Python", "pandas", "data analysis"], difficulty: "Intermediate",
    pages: 579, year: 2022, publisher: "O'Reilly Media", edition: "3rd edition", rating: 4.6,
    description: "A hands-on guide to data manipulation and analysis with Python, pandas, and related tools.",
    topics: ["NumPy", "pandas", "data cleaning", "joins and grouping", "time series", "visualization"],
    prerequisites: ["Basic Python programming."],
    moods: ["Focused", "Curious"], purposes: ["learn", "academic", "placements", "career"],
    total: 5, available: 2
  },
  {
    id: "ds-practical-statistics", title: "Practical Statistics for Data Scientists",
    author: "Peter Bruce, Andrew Bruce, and Peter Gedeck", subject: "Data Science",
    tags: ["statistics", "data science", "experimentation"], difficulty: "Intermediate",
    pages: 368, year: 2020, publisher: "O'Reilly Media", edition: "2nd edition", rating: 4.5,
    description: "A practical statistics reference for data exploration, sampling, experiments, and predictive modeling.",
    topics: ["exploratory analysis", "sampling", "experiments", "regression", "classification", "statistical learning"],
    prerequisites: ["Basic algebra; familiarity with data analysis is useful."],
    moods: ["Focused", "Curious"], purposes: ["learn", "academic", "career", "placements"],
    hidden: true, gemReason: "It emphasizes statistical judgment and interpretation alongside computational workflows.",
    total: 3, available: 0
  },
  {
    id: "ds-r-data-science", title: "R for Data Science",
    author: "Hadley Wickham, Mine Çetinkaya-Rundel, and Garrett Grolemund", subject: "Data Science",
    tags: ["R", "data visualization", "data science"], difficulty: "Beginner",
    pages: 456, year: 2023, publisher: "O'Reilly Media", edition: "2nd edition", rating: 4.6,
    description: "An introduction to importing, transforming, visualizing, and communicating data with R.",
    topics: ["data visualization", "data transformation", "tidy data", "workflows", "iteration", "communication"],
    prerequisites: ["No prior R experience required."],
    moods: ["Curious", "Focused"], purposes: ["learn", "academic", "career"],
    total: 4, available: 3
  },
  {
    id: "ds-from-scratch", title: "Data Science from Scratch",
    author: "Joel Grus", subject: "Data Science",
    tags: ["data science", "Python", "statistics"], difficulty: "Intermediate",
    pages: 406, year: 2019, publisher: "O'Reilly Media", edition: "2nd edition", rating: 4.4,
    description: "A programming-centered introduction to core data-science ideas using Python implementations.",
    topics: ["data visualization", "probability", "statistics", "linear algebra", "machine learning", "neural networks"],
    prerequisites: ["Basic Python programming and high-school mathematics."],
    moods: ["Curious", "Focused"], purposes: ["learn", "academic", "placements"],
    hidden: true, gemReason: "Building concepts from small examples is a useful complement to library-heavy workflows.",
    total: 3, available: 1
  },
  {
    id: "web-html-css-duckett", title: "HTML and CSS: Design and Build Websites",
    author: "Jon Duckett", subject: "Web Development",
    tags: ["HTML", "CSS", "web design"], difficulty: "Beginner",
    pages: 490, year: 2011, publisher: "Wiley", edition: "1st edition", rating: 4.5,
    description: "A visual introduction to the structure and styling languages used to build web pages.",
    topics: ["HTML structure", "text and links", "CSS selectors", "layout", "forms", "responsive design"],
    prerequisites: ["No prerequisites."],
    moods: ["Inspired", "Relaxed"], purposes: ["learn", "academic", "placements", "career"],
    total: 5, available: 0
  },
  {
    id: "web-eloquent-javascript", title: "Eloquent JavaScript",
    author: "Marijn Haverbeke", subject: "Web Development",
    tags: ["JavaScript", "programming", "web development"], difficulty: "Intermediate",
    pages: 472, year: 2024, publisher: "No Starch Press", edition: "4th edition", rating: 4.6,
    description: "A programming text that builds JavaScript fluency through language concepts, browser programming, and projects.",
    topics: ["values and types", "functions", "data structures", "higher-order functions", "browser DOM", "asynchronous programming"],
    prerequisites: ["No prerequisites, though patience with programming exercises helps."],
    moods: ["Focused", "Curious"], purposes: ["learn", "academic", "placements", "career"],
    total: 4, available: 2
  },
  {
    id: "web-learning-web-design", title: "Learning Web Design",
    author: "Jennifer Robbins", subject: "Web Development",
    tags: ["HTML", "CSS", "web design"], difficulty: "Beginner",
    pages: 808, year: 2018, publisher: "O'Reilly Media", edition: "5th edition", rating: 4.5,
    description: "A broad beginner's guide to web design fundamentals, HTML, CSS, responsive layouts, and graphics.",
    topics: ["web foundations", "HTML", "CSS", "responsive design", "images", "accessibility"],
    prerequisites: ["No prerequisites."],
    moods: ["Curious", "Inspired"], purposes: ["learn", "academic", "career"],
    hidden: true, gemReason: "A comprehensive first web-design reference that includes visual and accessibility fundamentals.",
    total: 3, available: 1
  },
  {
    id: "web-fullstack-react", title: "Fullstack React: The Complete Guide to ReactJS and Friends",
    author: "Anthony Accomazzo, Nate Murray, Ari Lerner, and Clay Allsopp", subject: "Web Development",
    tags: ["React", "JavaScript", "frontend"], difficulty: "Intermediate",
    pages: 650, year: 2017, publisher: "Fullstack.io", edition: "1st edition", rating: 4.2,
    description: "A project-oriented guide to building user interfaces with React and its ecosystem.",
    topics: ["React components", "state and props", "forms", "routing", "application architecture", "testing"],
    prerequisites: ["JavaScript, HTML, and CSS fundamentals."],
    moods: ["Focused", "Inspired"], purposes: ["learn", "placements", "career"],
    total: 2, available: 0
  },
  {
    id: "exam-cracking-coding-interview", title: "Cracking the Coding Interview",
    author: "Gayle Laakmann McDowell", subject: "Competitive Exams",
    tags: ["technical interviews", "algorithms", "placements"], difficulty: "Intermediate",
    pages: 696, year: 2015, publisher: "CareerCup", edition: "6th edition", rating: 4.5,
    description: "A preparation guide for software engineering interviews, with programming problems and interview advice.",
    topics: ["arrays and strings", "linked lists", "trees and graphs", "recursion", "sorting", "behavioral interviews"],
    prerequisites: ["Programming fundamentals and basic data structures."],
    moods: ["Focused", "Inspired"], purposes: ["placements", "career", "learn"],
    total: 5, available: 2
  },
  {
    id: "exam-quantitative-aptitude", title: "Quantitative Aptitude for Competitive Examinations",
    author: "R. S. Aggarwal", subject: "Competitive Exams",
    tags: ["quantitative aptitude", "exam preparation", "mathematics"], difficulty: "Beginner",
    pages: 1056, year: 2017, publisher: "S. Chand Publishing", edition: "Revised edition", rating: 4.3,
    description: "A large practice-oriented collection of quantitative aptitude topics commonly used in competitive tests.",
    topics: ["arithmetic", "ratio and proportion", "percentages", "time and work", "algebra", "data interpretation"],
    prerequisites: ["School-level arithmetic and algebra."],
    moods: ["Focused"], purposes: ["learn", "academic", "placements"],
    total: 6, available: 3
  },
  {
    id: "exam-gate-cs", title: "GATE Computer Science and Information Technology",
    author: "Arihant Experts", subject: "Competitive Exams",
    tags: ["GATE", "computer science", "exam preparation"], difficulty: "Advanced",
    pages: 1408, year: 2024, publisher: "Arihant Publications", edition: "2025 edition", rating: 4.2,
    description: "A competitive-exam preparation manual for core computer science and information technology topics.",
    topics: ["discrete mathematics", "data structures", "algorithms", "operating systems", "databases", "computer networks"],
    prerequisites: ["Prior study of undergraduate computer science subjects."],
    moods: ["Focused"], purposes: ["academic", "placements", "learn"],
    hidden: true, gemReason: "A structured exam-prep reference that helps connect several core CS subjects to one goal.",
    total: 4, available: 0
  }
];

const DIFFICULTY_RANK = Object.freeze({ Beginner: 1, Intermediate: 2, Advanced: 3 });
const MOOD_NAMES = new Set(MOODS.map(function (mood) { return mood.name; }));

function createBook(record, index) {
  const topics = record.topics;
  const related = BOOK_RECORDS.filter(function (candidate) {
    return candidate.id !== record.id && candidate.subject === record.subject;
  });
  const rank = DIFFICULTY_RANK[record.difficulty];
  const easier = related.find(function (candidate) {
    return DIFFICULTY_RANK[candidate.difficulty] < rank;
  });
  const advanced = related.find(function (candidate) {
    return DIFFICULTY_RANK[candidate.difficulty] > rank;
  });
  const chapterGroups = [
    topics.slice(0, Math.ceil(topics.length / 3)),
    topics.slice(Math.ceil(topics.length / 3), Math.ceil((topics.length * 2) / 3)),
    topics.slice(Math.ceil((topics.length * 2) / 3))
  ];

  return {
    id: record.id,
    title: record.title,
    author: record.author,
    subject: record.subject,
    tags: record.tags,
    difficulty: record.difficulty,
    pages: record.pages,
    year: record.year,
    publisher: record.publisher,
    edition: record.edition,
    rating: record.rating,
    description: record.description,
    topicsCovered: topics,
    chapters: chapterGroups.map(function (chapterTopics, chapterIndex) {
      return {
        title: ["Foundations", "Core ideas", "Applications and connections"][chapterIndex],
        topics: chapterTopics
      };
    }),
    prerequisites: record.prerequisites || [],
    learningOutcomes: [
      "Explain key ideas related to " + topics.slice(0, 2).join(" and ") + ".",
      "Connect " + topics.slice(2, 4).join(" and ") + " to the broader subject.",
      "Use the concepts in " + topics.slice(-2).join(" and ") + " for further study."
    ],
    moods: (record.moods || ["Curious"]).filter(function (mood) { return MOOD_NAMES.has(mood); }),
    purposes: record.purposes || ["learn", "academic"],
    careers: record.careers || DEFAULT_CAREERS[record.subject] || [],
    isHiddenGem: record.hidden === true,
    gemReason: record.hidden === true ? record.gemReason : null,
    copies: {
      total: record.total || 4,
      available: typeof record.available === "number" ? record.available : 2,
      reserved: typeof record.reserved === "number" ? record.reserved : 0
    },
    similarIds: related.slice(0, 3).map(function (book) { return book.id; }),
    easierAlternativeId: record.easierAlternativeId || (easier ? easier.id : null),
    advancedAlternativeId: record.advancedAlternativeId || (advanced ? advanced.id : null),
    coverColor: record.coverColor || COVER_COLORS[index % COVER_COLORS.length]
  };
}

const BOOKS = Object.freeze(BOOK_RECORDS.map(createBook));

const JOURNEYS = Object.freeze([
  {
    id: "journey-ai", title: "Artificial Intelligence", subject: "Artificial Intelligence",
    description: "Build an understanding of intelligent systems, from core ideas to modern learning methods.",
    stages: [
      { id: "ai-1", title: "AI foundations", objective: "Understand what AI studies and how problems are represented.", difficulty: "Beginner", prerequisites: [], learningGoals: ["Describe intelligent-agent ideas", "Recognize search problems"], bookIds: ["tech-code-petzold", "ai-aima"] },
      { id: "ai-2", title: "Search and reasoning", objective: "Explore how systems search, plan, and reason with knowledge.", difficulty: "Intermediate", prerequisites: ["AI foundations"], learningGoals: ["Compare search approaches", "Explain basic inference"], bookIds: ["ai-aima", "math-discrete-rosen"] },
      { id: "ai-3", title: "Machine learning", objective: "Study how models learn patterns from data.", difficulty: "Intermediate", prerequisites: ["Probability and programming basics"], learningGoals: ["Distinguish learning tasks", "Understand model evaluation"], bookIds: ["ai-hands-on-ml", "ai-machine-learning-tom", "math-probability"] },
      { id: "ai-4", title: "Deep learning and impact", objective: "Survey neural methods and questions around advanced AI.", difficulty: "Advanced", prerequisites: ["Linear algebra, calculus, and machine learning"], learningGoals: ["Describe neural-network building blocks", "Discuss AI risks and responsibilities"], bookIds: ["ai-deep-learning", "ai-superintelligence"] }
    ]
  },
  {
    id: "journey-web-development", title: "Web Development", subject: "Web Development",
    description: "Progress from page structure and styling to interactive browser applications.",
    stages: [
      { id: "web-1", title: "Web foundations", objective: "Learn the building blocks and vocabulary of the web.", difficulty: "Beginner", prerequisites: [], learningGoals: ["Describe browser and page basics", "Create a simple HTML document"], bookIds: ["web-learning-web-design", "web-html-css-duckett"] },
      { id: "web-2", title: "Structure and style", objective: "Create accessible, responsive page layouts.", difficulty: "Beginner", prerequisites: ["Web foundations"], learningGoals: ["Use semantic HTML", "Apply CSS layout and responsive styles"], bookIds: ["web-html-css-duckett", "web-learning-web-design"] },
      { id: "web-3", title: "JavaScript", objective: "Add behavior and understand the language used in browsers.", difficulty: "Intermediate", prerequisites: ["HTML and CSS"], learningGoals: ["Use functions and data structures", "Work with browser events and asynchronous code"], bookIds: ["web-eloquent-javascript"] },
      { id: "web-4", title: "Component applications", objective: "Explore component-based frontend development.", difficulty: "Intermediate", prerequisites: ["JavaScript and browser fundamentals"], learningGoals: ["Understand components and state", "Plan a small interface"], bookIds: ["web-fullstack-react", "cs-pragmatic-programmer"] }
    ]
  },
  {
    id: "journey-data-science", title: "Data Science", subject: "Data Science",
    description: "Develop a practical foundation in working with data, statistics, and models.",
    stages: [
      { id: "ds-1", title: "Working with data", objective: "Learn how data is represented, cleaned, and explored.", difficulty: "Beginner", prerequisites: [], learningGoals: ["Inspect and prepare datasets", "Choose clear visual summaries"], bookIds: ["ds-python-data-analysis", "ds-r-data-science"] },
      { id: "ds-2", title: "Statistical thinking", objective: "Build sound intuition for uncertainty and evidence.", difficulty: "Intermediate", prerequisites: ["Basic algebra"], learningGoals: ["Describe samples and variation", "Interpret simple experiments"], bookIds: ["ds-practical-statistics", "math-probability"] },
      { id: "ds-3", title: "Modeling", objective: "Connect data preparation to machine-learning methods.", difficulty: "Intermediate", prerequisites: ["Statistics and programming basics"], learningGoals: ["Identify common modeling tasks", "Evaluate model behavior"], bookIds: ["ds-from-scratch", "ai-hands-on-ml"] },
      { id: "ds-4", title: "Communicating results", objective: "Combine analysis, interpretation, and clear communication.", difficulty: "Advanced", prerequisites: ["Data exploration and statistical reasoning"], learningGoals: ["Explain analytical limitations", "Present reproducible findings"], bookIds: ["ds-r-data-science", "ds-practical-statistics"] }
    ]
  },
  {
    id: "journey-cybersecurity", title: "Cybersecurity", subject: "Cybersecurity",
    description: "Learn defensive security concepts, from networks and risk to secure system design.",
    stages: [
      { id: "cyber-1", title: "Digital security context", objective: "Understand the language and social context of cybersecurity.", difficulty: "Beginner", prerequisites: [], learningGoals: ["Describe common security goals", "Recognize policy and privacy questions"], bookIds: ["cyber-cyberwar"] },
      { id: "cyber-2", title: "Network foundations", objective: "Review how network communication supports secure services.", difficulty: "Beginner", prerequisites: ["Basic computer literacy"], learningGoals: ["Recognize network layers", "Identify security services"], bookIds: ["cs-networking", "cyber-network-security"] },
      { id: "cyber-3", title: "Threat modeling", objective: "Practice a structured, defensive way to discuss design risks.", difficulty: "Intermediate", prerequisites: ["Software or systems fundamentals"], learningGoals: ["Describe system boundaries", "Prioritize and discuss mitigations"], bookIds: ["cyber-threat-modeling", "cs-pragmatic-programmer"] },
      { id: "cyber-4", title: "Security engineering", objective: "Explore security as a property of systems and organizations.", difficulty: "Advanced", prerequisites: ["Networking and software fundamentals"], learningGoals: ["Compare security trade-offs", "Consider assurance and human factors"], bookIds: ["cyber-security-engineering", "os-modern-operating-systems"] }
    ]
  },
  {
    id: "journey-business-management", title: "Business Management", subject: "Business",
    description: "Explore customers, business models, competition, and organizational leadership.",
    stages: [
      { id: "business-1", title: "Business foundations", objective: "Build a vocabulary for customers, value, and markets.", difficulty: "Beginner", prerequisites: [], learningGoals: ["Describe a value proposition", "Identify customer groups"], bookIds: ["business-principles-marketing", "business-model-generation"] },
      { id: "business-2", title: "Business models", objective: "Map how an organization creates and delivers value.", difficulty: "Beginner", prerequisites: ["Business foundations"], learningGoals: ["Use a business model canvas", "Identify assumptions to test"], bookIds: ["business-model-generation", "business-lean-startup"] },
      { id: "business-3", title: "Strategy and competition", objective: "Analyze competitive forces and strategic choices.", difficulty: "Intermediate", prerequisites: ["Business-model basics"], learningGoals: ["Assess industry structure", "Compare strategic positions"], bookIds: ["business-competitive-strategy", "business-good-to-great"] },
      { id: "business-4", title: "Leadership and execution", objective: "Connect organizational priorities to everyday work.", difficulty: "Intermediate", prerequisites: ["Business foundations"], learningGoals: ["Reflect on leadership habits", "Describe disciplined execution"], bookIds: ["business-good-to-great", "self-seven-habits"] }
    ]
  },
  {
    id: "journey-psychology", title: "Psychology", subject: "Psychology",
    description: "Explore how people think, learn, decide, and relate to one another.",
    stages: [
      { id: "psych-1", title: "Psychology foundations", objective: "Survey the questions and methods of psychological science.", difficulty: "Beginner", prerequisites: [], learningGoals: ["Name major areas of psychology", "Distinguish evidence from intuition"], bookIds: ["psych-intro"] },
      { id: "psych-2", title: "Mind and perception", objective: "Explore cognition, memory, and perception.", difficulty: "Beginner", prerequisites: ["Psychology foundations"], learningGoals: ["Describe cognitive processes", "Consider how brain and behavior connect"], bookIds: ["psych-man-who-mistook", "psych-thinking-fast-slow"] },
      { id: "psych-3", title: "Decision and influence", objective: "Understand how judgments and social contexts shape choices.", difficulty: "Intermediate", prerequisites: ["Psychology foundations"], learningGoals: ["Recognize common judgment patterns", "Analyze social influence"], bookIds: ["psych-thinking-fast-slow", "psych-influence", "psych-predictably-irrational"] },
      { id: "psych-4", title: "Learning and growth", objective: "Reflect on motivation, feedback, and personal change.", difficulty: "Intermediate", prerequisites: ["Basic psychology concepts"], learningGoals: ["Discuss beliefs about learning", "Plan a deliberate habit"], bookIds: ["self-mindset", "self-atomic-habits"] }
    ]
  },
  {
    id: "journey-competitive-exams", title: "Competitive Exam Preparation", subject: "Competitive Exams",
    description: "Create a steady study path for quantitative tests, technical interviews, and GATE CSE.",
    stages: [
      { id: "exam-1", title: "Plan your preparation", objective: "Identify the target exam and map its syllabus to a realistic study plan.", difficulty: "Beginner", prerequisites: [], learningGoals: ["Break a syllabus into topics", "Set a repeatable revision schedule"], bookIds: ["exam-quantitative-aptitude", "exam-gate-cs"] },
      { id: "exam-2", title: "Quantitative reasoning", objective: "Practice core arithmetic and problem-solving methods.", difficulty: "Beginner", prerequisites: ["School-level mathematics"], learningGoals: ["Choose suitable solution strategies", "Review errors systematically"], bookIds: ["exam-quantitative-aptitude", "math-probability"] },
      { id: "exam-3", title: "Core computer science", objective: "Review the foundations tested in technical examinations.", difficulty: "Intermediate", prerequisites: ["Introductory computer science"], learningGoals: ["Connect algorithms, OS, and database concepts", "Practice timed topic review"], bookIds: ["exam-gate-cs", "cs-clrs", "db-system-concepts", "os-three-easy-pieces"] },
      { id: "exam-4", title: "Interview problem solving", objective: "Prepare to explain and solve software interview problems.", difficulty: "Advanced", prerequisites: ["Programming and data structures"], learningGoals: ["Communicate solution trade-offs", "Practice common algorithmic patterns"], bookIds: ["exam-cracking-coding-interview", "cs-clrs"] }
    ]
  }
]);

const CAREERS = Object.freeze([
  {
    id: "software-developer", title: "Software Developer",
    description: "Design, build, test, and maintain software for people and organizations.",
    learningAreas: [
      { name: "Programming and software craft", bookIds: ["cs-clean-code", "cs-pragmatic-programmer", "cs-sicp"] },
      { name: "Algorithms and systems", bookIds: ["cs-clrs", "os-three-easy-pieces", "cs-networking"] },
      { name: "Web applications", bookIds: ["web-html-css-duckett", "web-eloquent-javascript", "web-fullstack-react"] },
      { name: "Data and persistence", bookIds: ["db-system-concepts", "cs-ddia"] }
    ]
  },
  {
    id: "data-analyst", title: "Data Analyst",
    description: "Turn data into clear evidence that supports decisions.",
    learningAreas: [
      { name: "Python", bookIds: ["ds-python-data-analysis", "ds-from-scratch"] },
      { name: "Statistics", bookIds: ["ds-practical-statistics", "math-probability"] },
      { name: "SQL", bookIds: ["db-sql-queries", "db-system-concepts"] },
      { name: "Data Visualization", bookIds: ["ds-r-data-science", "ds-python-data-analysis", "ds-from-scratch"] },
      { name: "Business Intelligence", bookIds: ["db-sql-queries", "ds-python-data-analysis", "ds-r-data-science"] }
    ]
  },
  {
    id: "cybersecurity-engineer", title: "Cybersecurity Engineer",
    description: "Help protect systems by understanding risks, networks, and secure design.",
    learningAreas: [
      { name: "Security principles", bookIds: ["cyber-security-engineering", "cyber-threat-modeling"] },
      { name: "Networks and protocols", bookIds: ["cs-networking", "cyber-network-security"] },
      { name: "Operating systems", bookIds: ["os-modern-operating-systems", "os-three-easy-pieces"] },
      { name: "Risk and society", bookIds: ["cyber-cyberwar"] }
    ]
  },
  {
    id: "business-analyst", title: "Business Analyst",
    description: "Connect business needs, data, processes, and practical recommendations.",
    learningAreas: [
      { name: "Business and markets", bookIds: ["business-principles-marketing", "business-competitive-strategy"] },
      { name: "Process and organizational thinking", bookIds: ["business-good-to-great", "self-seven-habits"] },
      { name: "Data foundations", bookIds: ["ds-python-data-analysis", "db-sql-queries"] },
      { name: "People and decisions", bookIds: ["psych-thinking-fast-slow", "psych-influence"] }
    ]
  },
  {
    id: "entrepreneur", title: "Entrepreneur",
    description: "Explore opportunities, test ideas, and build a sustainable venture.",
    learningAreas: [
      { name: "Business models", bookIds: ["business-model-generation", "business-lean-startup"] },
      { name: "Customers and markets", bookIds: ["business-principles-marketing", "psych-predictably-irrational"] },
      { name: "Strategy", bookIds: ["business-competitive-strategy", "business-good-to-great"] },
      { name: "Personal effectiveness", bookIds: ["self-atomic-habits", "self-deep-work"] }
    ]
  },
  {
    id: "researcher", title: "Researcher",
    description: "Ask focused questions, evaluate evidence, and communicate new understanding.",
    learningAreas: [
      { name: "Mathematical foundations", bookIds: ["math-how-to-prove", "math-probability", "math-linear-algebra-strang"] },
      { name: "Research and data", bookIds: ["ds-practical-statistics", "ds-r-data-science"] },
      { name: "Computing and AI", bookIds: ["ai-aima", "ai-deep-learning"] },
      { name: "Critical perspectives", bookIds: ["psych-intro", "history-sapiens"] }
    ]
  }
]);

const DNA_TYPES = Object.freeze([
  { id: "explorer", name: "The Explorer" },
  { id: "analyst", name: "The Analyst" },
  { id: "storyteller", name: "The Storyteller" },
  { id: "builder", name: "The Builder" },
  { id: "reflector", name: "The Reflector" }
]);

const DNA_QUESTIONS = Object.freeze([
  {
    id: "dna-q1", question: "Which kind of question most often pulls you into a book?",
    options: [
      { id: "q1-a", text: "What might be possible beyond what I already know?", points: { explorer: 2, analyst: 0, storyteller: 1, builder: 0, reflector: 0 } },
      { id: "q1-b", text: "How does this idea work, step by step?", points: { explorer: 0, analyst: 2, storyteller: 0, builder: 1, reflector: 0 } },
      { id: "q1-c", text: "Whose experience or story will I encounter?", points: { explorer: 0, analyst: 0, storyteller: 2, builder: 0, reflector: 1 } },
      { id: "q1-d", text: "What could I make or improve with this?", points: { explorer: 0, analyst: 1, storyteller: 0, builder: 2, reflector: 0 } },
      { id: "q1-e", text: "What might this help me understand about myself?", points: { explorer: 0, analyst: 0, storyteller: 1, builder: 0, reflector: 2 } }
    ]
  },
  {
    id: "dna-q2", question: "Pick a perfect reading setting.",
    options: [
      { id: "q2-a", text: "A train headed somewhere I've never been.", points: { explorer: 2, analyst: 0, storyteller: 1, builder: 0, reflector: 0 } },
      { id: "q2-b", text: "A quiet desk with notes and a question to solve.", points: { explorer: 0, analyst: 2, storyteller: 0, builder: 1, reflector: 0 } },
      { id: "q2-c", text: "A cozy corner and a vivid cast of characters.", points: { explorer: 0, analyst: 0, storyteller: 2, builder: 0, reflector: 1 } },
      { id: "q2-d", text: "A workbench, sketchpad, or open laptop nearby.", points: { explorer: 0, analyst: 1, storyteller: 0, builder: 2, reflector: 0 } },
      { id: "q2-e", text: "A calm space where I can pause and reflect.", points: { explorer: 0, analyst: 0, storyteller: 0, builder: 0, reflector: 2 } }
    ]
  },
  {
    id: "dna-q3", question: "What do you usually do when an idea surprises you?",
    options: [
      { id: "q3-a", text: "Follow the unexpected trail it opens.", points: { explorer: 2, analyst: 0, storyteller: 1, builder: 0, reflector: 0 } },
      { id: "q3-b", text: "Look for the evidence and assumptions behind it.", points: { explorer: 0, analyst: 2, storyteller: 0, builder: 1, reflector: 0 } },
      { id: "q3-c", text: "Imagine the people and moments around it.", points: { explorer: 0, analyst: 0, storyteller: 2, builder: 0, reflector: 1 } },
      { id: "q3-d", text: "Think about how to test or apply it.", points: { explorer: 0, analyst: 1, storyteller: 0, builder: 2, reflector: 0 } },
      { id: "q3-e", text: "Sit with it and consider how it changes my view.", points: { explorer: 0, analyst: 0, storyteller: 1, builder: 0, reflector: 2 } }
    ]
  },
  {
    id: "dna-q4", question: "Which reading reward sounds best?",
    options: [
      { id: "q4-a", text: "A fresh perspective on a faraway place or idea.", points: { explorer: 2, analyst: 0, storyteller: 1, builder: 0, reflector: 0 } },
      { id: "q4-b", text: "A clear answer to a difficult question.", points: { explorer: 0, analyst: 2, storyteller: 0, builder: 1, reflector: 0 } },
      { id: "q4-c", text: "A character or voice I keep thinking about.", points: { explorer: 0, analyst: 0, storyteller: 2, builder: 0, reflector: 1 } },
      { id: "q4-d", text: "A skill or method I can put to use.", points: { explorer: 0, analyst: 1, storyteller: 0, builder: 2, reflector: 0 } },
      { id: "q4-e", text: "A thought that helps me see my own life differently.", points: { explorer: 0, analyst: 0, storyteller: 1, builder: 0, reflector: 2 } }
    ]
  },
  {
    id: "dna-q5", question: "Choose a weekend reading project.",
    options: [
      { id: "q5-a", text: "Explore a subject I've never studied.", points: { explorer: 2, analyst: 0, storyteller: 1, builder: 0, reflector: 0 } },
      { id: "q5-b", text: "Untangle a puzzle with a satisfying explanation.", points: { explorer: 0, analyst: 2, storyteller: 0, builder: 1, reflector: 0 } },
      { id: "q5-c", text: "Get lost in a beautifully told story.", points: { explorer: 0, analyst: 0, storyteller: 2, builder: 0, reflector: 1 } },
      { id: "q5-d", text: "Learn a technique and try it out.", points: { explorer: 0, analyst: 1, storyteller: 0, builder: 2, reflector: 0 } },
      { id: "q5-e", text: "Read something thoughtful at an unhurried pace.", points: { explorer: 0, analyst: 0, storyteller: 1, builder: 0, reflector: 2 } }
    ]
  },
  {
    id: "dna-q6", question: "When you recommend a book, what do you mention first?",
    options: [
      { id: "q6-a", text: "The surprising ideas or worlds it opened up.", points: { explorer: 2, analyst: 0, storyteller: 1, builder: 0, reflector: 0 } },
      { id: "q6-b", text: "The useful concepts and how they fit together.", points: { explorer: 0, analyst: 2, storyteller: 0, builder: 1, reflector: 0 } },
      { id: "q6-c", text: "The characters, voice, or moments that stayed with me.", points: { explorer: 0, analyst: 0, storyteller: 2, builder: 0, reflector: 1 } },
      { id: "q6-d", text: "What I learned to do after reading it.", points: { explorer: 0, analyst: 1, storyteller: 0, builder: 2, reflector: 0 } },
      { id: "q6-e", text: "How it made me reconsider something.", points: { explorer: 0, analyst: 0, storyteller: 1, builder: 0, reflector: 2 } }
    ]
  },
  {
    id: "dna-q7", question: "Pick the kind of challenge you enjoy most.",
    options: [
      { id: "q7-a", text: "Stepping into unfamiliar territory.", points: { explorer: 2, analyst: 0, storyteller: 1, builder: 0, reflector: 0 } },
      { id: "q7-b", text: "Finding a pattern hidden in complicated details.", points: { explorer: 0, analyst: 2, storyteller: 0, builder: 1, reflector: 0 } },
      { id: "q7-c", text: "Understanding a person whose life differs from mine.", points: { explorer: 0, analyst: 0, storyteller: 2, builder: 0, reflector: 1 } },
      { id: "q7-d", text: "Turning a plan into something that works.", points: { explorer: 0, analyst: 1, storyteller: 0, builder: 2, reflector: 0 } },
      { id: "q7-e", text: "Making time to examine a difficult question.", points: { explorer: 0, analyst: 0, storyteller: 1, builder: 0, reflector: 2 } }
    ]
  },
  {
    id: "dna-q8", question: "What pace feels right for your next read?",
    options: [
      { id: "q8-a", text: "A brisk journey through new territory.", points: { explorer: 2, analyst: 0, storyteller: 1, builder: 0, reflector: 0 } },
      { id: "q8-b", text: "Steady progress through challenging ideas.", points: { explorer: 0, analyst: 2, storyteller: 0, builder: 1, reflector: 0 } },
      { id: "q8-c", text: "A flowing narrative that draws me along.", points: { explorer: 0, analyst: 0, storyteller: 2, builder: 0, reflector: 1 } },
      { id: "q8-d", text: "Short sections I can practice as I go.", points: { explorer: 0, analyst: 1, storyteller: 0, builder: 2, reflector: 0 } },
      { id: "q8-e", text: "Gentle, spacious reading with room to pause.", points: { explorer: 0, analyst: 0, storyteller: 1, builder: 0, reflector: 2 } }
    ]
  },
  {
    id: "dna-q9", question: "Which library shelf would you browse first?",
    options: [
      { id: "q9-a", text: "Travel, discovery, and big ideas.", points: { explorer: 2, analyst: 0, storyteller: 1, builder: 0, reflector: 0 } },
      { id: "q9-b", text: "Science, mathematics, and how things work.", points: { explorer: 0, analyst: 2, storyteller: 0, builder: 1, reflector: 0 } },
      { id: "q9-c", text: "Novels, memoirs, and human stories.", points: { explorer: 0, analyst: 0, storyteller: 2, builder: 0, reflector: 1 } },
      { id: "q9-d", text: "Practical guides and hands-on projects.", points: { explorer: 0, analyst: 1, storyteller: 0, builder: 2, reflector: 0 } },
      { id: "q9-e", text: "Psychology, philosophy, and personal growth.", points: { explorer: 0, analyst: 0, storyteller: 1, builder: 0, reflector: 2 } }
    ]
  },
  {
    id: "dna-q10", question: "After finishing a book, what are you most likely to do?",
    options: [
      { id: "q10-a", text: "Look up another subject it introduced me to.", points: { explorer: 2, analyst: 0, storyteller: 1, builder: 0, reflector: 0 } },
      { id: "q10-b", text: "Review my notes and connect the main ideas.", points: { explorer: 0, analyst: 2, storyteller: 0, builder: 1, reflector: 0 } },
      { id: "q10-c", text: "Tell someone about the story or people in it.", points: { explorer: 0, analyst: 0, storyteller: 2, builder: 0, reflector: 1 } },
      { id: "q10-d", text: "Try a technique or build on what I learned.", points: { explorer: 0, analyst: 1, storyteller: 0, builder: 2, reflector: 0 } },
      { id: "q10-e", text: "Write down what the book changed for me.", points: { explorer: 0, analyst: 0, storyteller: 1, builder: 0, reflector: 2 } }
    ]
  }
]);

const CIRCLES = Object.freeze([
  {
    id: "circle-curious-minds", name: "Curious Minds", description: "A friendly space for nonfiction, big questions, and unexpected connections.",
    topic: "Nonfiction and big ideas",
    members: ["Aanya", "Rohan", "Mira", "Kabir", "Nina", "Dev"],
    sharedProgress: [
      { member: "Mira", bookId: "history-sapiens", percent: 68 },
      { member: "Kabir", bookId: "physics-cosmos", percent: 42 }
    ],
    groupChallenge: { title: "Finish 12 books together", current: 8, target: 12, unit: "books" },
    posts: [
      { author: "Mira", bookId: "history-sapiens", text: "Which historical idea from this book would you most like to discuss alongside another perspective?" },
      { author: "Kabir", bookId: "physics-cosmos", text: "This week's prompt: share one question about the universe you still wonder about." }
    ],
    reviews: [
      { author: "Nina", bookId: "history-silk-roads", rating: 4, text: "An engaging lens on connections across regions and eras." },
      { author: "Dev", bookId: "tech-innovators", rating: 5, text: "A lively account of collaboration behind familiar technologies." }
    ]
  },
  {
    id: "circle-page-turners", name: "Page Turners", description: "Read fiction together, one memorable voice at a time.",
    topic: "Fiction and storytelling",
    members: ["Ishita", "Arjun", "Leah", "Sam", "Farah"],
    sharedProgress: [
      { member: "Leah", bookId: "lit-pride-prejudice", percent: 75 },
      { member: "Sam", bookId: "lit-great-gatsby", percent: 38 }
    ],
    groupChallenge: { title: "Read 5 stories together", current: 3, target: 5, unit: "books" },
    posts: [
      { author: "Leah", bookId: "lit-pride-prejudice", text: "What makes a first impression hard to change?" },
      { author: "Sam", bookId: "lit-great-gatsby", text: "Let's compare the stories characters tell themselves." }
    ],
    reviews: [
      { author: "Farah", bookId: "lit-things-fall-apart", rating: 5, text: "A powerful story that rewards attention to its setting and voice." },
      { author: "Arjun", bookId: "lit-1984", rating: 4, text: "Still an absorbing book for discussion about language and power." }
    ]
  },
  {
    id: "circle-code-and-coffee", name: "Code & Coffee", description: "A peer circle for software craft, systems, and practical learning.",
    topic: "Software and systems",
    members: ["Aarav", "Zoya", "Neil", "Tara", "Omar", "Priya", "Ishan"],
    sharedProgress: [
      { member: "Zoya", bookId: "cs-clean-code", percent: 45 },
      { member: "Neil", bookId: "os-three-easy-pieces", percent: 30 }
    ],
    groupChallenge: { title: "Complete 10 technical reads", current: 6, target: 10, unit: "books" },
    posts: [
      { author: "Zoya", bookId: "cs-clean-code", text: "What small change has made code easier for your team to read?" },
      { author: "Neil", bookId: "cs-ddia", text: "Share a system trade-off you noticed in a project this week." }
    ],
    reviews: [
      { author: "Tara", bookId: "web-eloquent-javascript", rating: 4, text: "Clear exercises made the language concepts stick." },
      { author: "Omar", bookId: "os-three-easy-pieces", rating: 5, text: "A very approachable way to organize OS fundamentals." }
    ]
  },
  {
    id: "circle-data-lab", name: "Data Lab", description: "Discuss datasets, statistical thinking, and communicating evidence.",
    topic: "Data and evidence",
    members: ["Meera", "Aditya", "Grace", "Vikram", "Hana"],
    sharedProgress: [
      { member: "Aditya", bookId: "ds-practical-statistics", percent: 55 },
      { member: "Grace", bookId: "ds-python-data-analysis", percent: 72 }
    ],
    groupChallenge: { title: "Share 8 data insights", current: 5, target: 8, unit: "insights" },
    posts: [
      { author: "Aditya", bookId: "ds-practical-statistics", text: "How do you explain uncertainty clearly in a chart or report?" },
      { author: "Grace", bookId: "ds-python-data-analysis", text: "Which data-cleaning habit saves you the most time?" }
    ],
    reviews: [
      { author: "Hana", bookId: "ds-r-data-science", rating: 4, text: "A useful, hands-on guide from raw data to communicating results." },
      { author: "Vikram", bookId: "math-probability", rating: 4, text: "Careful practice helped make probability less mysterious." }
    ]
  },
  {
    id: "circle-next-chapter", name: "The Next Chapter", description: "Books about habits, focus, motivation, and thoughtful personal growth.",
    topic: "Personal growth",
    members: ["Sana", "Dev", "Aditi", "Luis", "Kavya", "Noah"],
    sharedProgress: [
      { member: "Aditi", bookId: "self-atomic-habits", percent: 90 },
      { member: "Luis", bookId: "self-deep-work", percent: 35 }
    ],
    groupChallenge: { title: "Build a 7-day reading streak", current: 4, target: 7, unit: "days" },
    posts: [
      { author: "Aditi", bookId: "self-atomic-habits", text: "What is one small routine that makes studying easier to begin?" },
      { author: "Luis", bookId: "self-deep-work", text: "How do you protect focused time during a busy week?" }
    ],
    reviews: [
      { author: "Kavya", bookId: "self-mindset", rating: 4, text: "A useful prompt to think more carefully about feedback and learning." },
      { author: "Sana", bookId: "self-seven-habits", rating: 4, text: "The framework is practical when taken one habit at a time." }
    ]
  },
  {
    id: "circle-future-builders", name: "Future Builders", description: "Students and graduates exploring ventures, strategy, and meaningful work.",
    topic: "Business and entrepreneurship",
    members: ["Riya", "Karan", "Elena", "Manav", "Jules"],
    sharedProgress: [
      { member: "Elena", bookId: "business-model-generation", percent: 58 },
      { member: "Manav", bookId: "business-lean-startup", percent: 36 }
    ],
    groupChallenge: { title: "Test 6 ideas through reading", current: 2, target: 6, unit: "ideas" },
    posts: [
      { author: "Elena", bookId: "business-model-generation", text: "What assumption would you test before investing in a new idea?" },
      { author: "Manav", bookId: "business-lean-startup", text: "Share a small experiment that taught you something useful." }
    ],
    reviews: [
      { author: "Jules", bookId: "business-competitive-strategy", rating: 4, text: "A strong framework for asking better questions about markets." },
      { author: "Riya", bookId: "business-principles-marketing", rating: 4, text: "A broad foundation with useful customer-centered concepts." }
    ]
  }
]);

const ADMIN_ANALYTICS = Object.freeze({
  searchedSubjects: [
    { label: "Computer Science", value: 84 },
    { label: "Psychology", value: 67 },
    { label: "Data Science", value: 58 },
    { label: "Literature", value: 46 },
    { label: "Business", value: 39 },
    { label: "Cybersecurity", value: 31 }
  ],
  popularJourneys: [
    { journeyId: "journey-ai", value: 48 },
    { journeyId: "journey-web-development", value: 41 },
    { journeyId: "journey-data-science", value: 37 },
    { journeyId: "journey-cybersecurity", value: 29 },
    { journeyId: "journey-competitive-exams", value: 24 }
  ],
  dnaDistribution: [
    { type: "explorer", value: 28 },
    { type: "builder", value: 24 },
    { type: "analyst", value: 21 },
    { type: "storyteller", value: 17 },
    { type: "reflector", value: 10 }
  ]
});

window.MOODS = MOODS;
window.BOOKS = BOOKS;
window.JOURNEYS = JOURNEYS;
window.CAREERS = CAREERS;
window.ADMIN_ANALYTICS = ADMIN_ANALYTICS;
window.DNA_QUESTIONS = DNA_QUESTIONS;
window.CIRCLES = CIRCLES;
window.DNA_TYPES = DNA_TYPES;

const DEMO_USERS = Object.freeze([
  { name: "Demo Student", email: "student@bookverse.com", password: "demo123", role: "member", interests: ["Computer Science", "Artificial Intelligence"] },
  { name: "Demo Librarian", email: "librarian@bookverse.com", password: "demo123", role: "admin", interests: ["Literature", "Databases"] }
]);

window.DEMO_USERS = DEMO_USERS;
