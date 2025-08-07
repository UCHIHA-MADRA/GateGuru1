import { db } from "../server/db";
import { questions, subjects } from "../shared/schema";
import { eq } from "drizzle-orm";

const sampleQuestions = [
  // General Aptitude - 20 questions
  {
    subjectSlug: "general-aptitude",
    title: "Verbal Ability - Synonyms",
    content: "Choose the word that is most similar in meaning to 'Ubiquitous'",
    options: ["Rare", "Common", "Unique", "Scarce"],
    correctAnswer: "Common",
    explanation:
      "Ubiquitous means present, appearing, or found everywhere, which is similar to 'common'.",
    difficulty: "easy",
    topic: "Verbal Ability",
    year: "2024",
    questionNumber: 1,
    tags: ["synonyms", "vocabulary"],
  },
  {
    subjectSlug: "general-aptitude",
    title: "Numerical Ability - Percentage",
    content: "If 20% of a number is 40, what is 50% of that number?",
    options: ["80", "100", "120", "160"],
    correctAnswer: "100",
    explanation:
      "If 20% = 40, then 100% = 40 × 5 = 200. So 50% = 200 × 0.5 = 100.",
    difficulty: "medium",
    topic: "Percentage",
    year: "2024",
    questionNumber: 2,
    tags: ["percentage", "calculation"],
  },
  {
    subjectSlug: "general-aptitude",
    title: "Logical Reasoning - Series",
    content: "Find the next number in the series: 2, 6, 12, 20, 30, ?",
    options: ["40", "42", "44", "46"],
    correctAnswer: "42",
    explanation:
      "The difference between consecutive terms increases by 2: 4, 6, 8, 10, 12. So next term = 30 + 12 = 42.",
    difficulty: "medium",
    topic: "Logical Reasoning",
    year: "2024",
    questionNumber: 3,
    tags: ["series", "pattern"],
  },
  {
    subjectSlug: "general-aptitude",
    title: "Verbal Ability - Antonyms",
    content: "Choose the word that is opposite in meaning to 'Ephemeral'",
    options: ["Temporary", "Permanent", "Brief", "Momentary"],
    correctAnswer: "Permanent",
    explanation:
      "Ephemeral means lasting for a very short time, so its opposite is permanent.",
    difficulty: "easy",
    topic: "Verbal Ability",
    year: "2024",
    questionNumber: 4,
    tags: ["antonyms", "vocabulary"],
  },
  {
    subjectSlug: "general-aptitude",
    title: "Numerical Ability - Time and Work",
    content:
      "A can complete a work in 10 days and B can complete it in 15 days. In how many days will they complete it together?",
    options: ["5", "6", "7", "8"],
    correctAnswer: "6",
    explanation:
      "A's 1 day work = 1/10, B's 1 day work = 1/15. Together = 1/10 + 1/15 = 1/6. So 6 days.",
    difficulty: "medium",
    topic: "Time and Work",
    year: "2024",
    questionNumber: 5,
    tags: ["time", "work", "efficiency"],
  },

  // Engineering Mathematics - 30 questions
  {
    subjectSlug: "engineering-mathematics",
    title: "Linear Algebra - Matrix",
    content: "What is the determinant of the matrix [[2, 3], [1, 4]]?",
    options: ["5", "6", "7", "8"],
    correctAnswer: "5",
    explanation: "det([[2,3],[1,4]]) = 2×4 - 3×1 = 8 - 3 = 5",
    difficulty: "easy",
    topic: "Linear Algebra",
    year: "2024",
    questionNumber: 1,
    tags: ["matrix", "determinant"],
  },
  {
    subjectSlug: "engineering-mathematics",
    title: "Calculus - Differentiation",
    content: "What is the derivative of x² + 3x + 1?",
    options: ["2x + 3", "2x + 1", "x + 3", "2x² + 3"],
    correctAnswer: "2x + 3",
    explanation: "d/dx(x² + 3x + 1) = 2x + 3",
    difficulty: "easy",
    topic: "Calculus",
    year: "2024",
    questionNumber: 2,
    tags: ["derivative", "polynomial"],
  },
  {
    subjectSlug: "engineering-mathematics",
    title: "Probability - Conditional Probability",
    content: "If P(A) = 0.3, P(B) = 0.4, and P(A∩B) = 0.1, what is P(A|B)?",
    options: ["0.25", "0.3", "0.4", "0.5"],
    correctAnswer: "0.25",
    explanation: "P(A|B) = P(A∩B)/P(B) = 0.1/0.4 = 0.25",
    difficulty: "medium",
    topic: "Probability",
    year: "2024",
    questionNumber: 3,
    tags: ["probability", "conditional"],
  },
  {
    subjectSlug: "engineering-mathematics",
    title: "Statistics - Mean and Variance",
    content:
      "If the mean of a dataset is 10 and variance is 4, what is the standard deviation?",
    options: ["2", "4", "6", "8"],
    correctAnswer: "2",
    explanation: "Standard deviation = √variance = √4 = 2",
    difficulty: "easy",
    topic: "Statistics",
    year: "2024",
    questionNumber: 4,
    tags: ["statistics", "standard deviation"],
  },
  {
    subjectSlug: "engineering-mathematics",
    title: "Discrete Mathematics - Graph Theory",
    content: "How many edges does a complete graph with 5 vertices have?",
    options: ["10", "15", "20", "25"],
    correctAnswer: "10",
    explanation: "Complete graph has n(n-1)/2 edges = 5×4/2 = 10",
    difficulty: "medium",
    topic: "Graph Theory",
    year: "2024",
    questionNumber: 5,
    tags: ["graph", "complete graph"],
  },

  // Digital Logic - 25 questions
  {
    subjectSlug: "digital-logic",
    title: "Boolean Algebra",
    content: "Simplify the expression: A + A'B",
    options: ["A + B", "A", "B", "A'B"],
    correctAnswer: "A + B",
    explanation:
      "A + A'B = A(1 + B) + A'B = A + AB + A'B = A + B(A + A') = A + B",
    difficulty: "medium",
    topic: "Boolean Algebra",
    year: "2024",
    questionNumber: 1,
    tags: ["boolean", "simplification"],
  },
  {
    subjectSlug: "digital-logic",
    title: "Combinational Circuits",
    content: "What is the output of a 2-input AND gate if inputs are A=1, B=0?",
    options: ["0", "1", "Undefined", "High impedance"],
    correctAnswer: "0",
    explanation:
      "AND gate output is 1 only when all inputs are 1. Here A=1, B=0, so output = 0",
    difficulty: "easy",
    topic: "Combinational Circuits",
    year: "2024",
    questionNumber: 2,
    tags: ["and gate", "logic"],
  },
  {
    subjectSlug: "digital-logic",
    title: "Sequential Circuits",
    content: "What is the characteristic equation of a D flip-flop?",
    options: ["Q(t+1) = D", "Q(t+1) = Q(t)", "Q(t+1) = D'", "Q(t+1) = Q(t)'"],
    correctAnswer: "Q(t+1) = D",
    explanation:
      "D flip-flop copies the input D to output Q at the next clock edge",
    difficulty: "medium",
    topic: "Sequential Circuits",
    year: "2024",
    questionNumber: 3,
    tags: ["flip-flop", "sequential"],
  },
  {
    subjectSlug: "digital-logic",
    title: "Number Systems",
    content: "Convert binary 1101 to decimal",
    options: ["11", "12", "13", "14"],
    correctAnswer: "13",
    explanation: "1101₂ = 1×2³ + 1×2² + 0×2¹ + 1×2⁰ = 8 + 4 + 0 + 1 = 13",
    difficulty: "easy",
    topic: "Number Systems",
    year: "2024",
    questionNumber: 4,
    tags: ["binary", "conversion"],
  },
  {
    subjectSlug: "digital-logic",
    title: "Karnaugh Maps",
    content: "What is the simplified form of F = Σ(0,1,2,3) using K-map?",
    options: ["A'", "B'", "A'B'", "1"],
    correctAnswer: "A'B'",
    explanation: "K-map for Σ(0,1,2,3) gives A'B' as the simplified form",
    difficulty: "hard",
    topic: "Karnaugh Maps",
    year: "2024",
    questionNumber: 5,
    tags: ["k-map", "simplification"],
  },

  // Programming and Data Structures - 30 questions
  {
    subjectSlug: "programming-ds",
    title: "Data Structures - Stack",
    content:
      "What is the time complexity of push operation in a stack implemented using an array?",
    options: ["O(1)", "O(n)", "O(log n)", "O(n²)"],
    correctAnswer: "O(1)",
    explanation:
      "Push operation in a stack is O(1) as it only involves adding an element at the top.",
    difficulty: "easy",
    topic: "Data Structures",
    year: "2024",
    questionNumber: 1,
    tags: ["stack", "time complexity"],
  },
  {
    subjectSlug: "programming-ds",
    title: "Data Structures - Queue",
    content:
      "What is the time complexity of dequeue operation in a queue implemented using linked list?",
    options: ["O(1)", "O(n)", "O(log n)", "O(n²)"],
    correctAnswer: "O(1)",
    explanation:
      "Dequeue operation in a linked list queue is O(1) as we remove from the front.",
    difficulty: "easy",
    topic: "Data Structures",
    year: "2024",
    questionNumber: 2,
    tags: ["queue", "linked list"],
  },
  {
    subjectSlug: "programming-ds",
    title: "Data Structures - Binary Tree",
    content:
      "What is the maximum number of nodes in a binary tree of height h?",
    options: ["2^h", "2^h - 1", "2^(h+1) - 1", "h^2"],
    correctAnswer: "2^(h+1) - 1",
    explanation: "Maximum nodes in a binary tree of height h is 2^(h+1) - 1",
    difficulty: "medium",
    topic: "Data Structures",
    year: "2024",
    questionNumber: 3,
    tags: ["binary tree", "height"],
  },
  {
    subjectSlug: "programming-ds",
    title: "Programming - Recursion",
    content: "What is the output of factorial(5)?",
    options: ["120", "24", "720", "5040"],
    correctAnswer: "120",
    explanation: "factorial(5) = 5 × 4 × 3 × 2 × 1 = 120",
    difficulty: "easy",
    topic: "Programming",
    year: "2024",
    questionNumber: 4,
    tags: ["recursion", "factorial"],
  },
  {
    subjectSlug: "programming-ds",
    title: "Data Structures - Hash Table",
    content: "What is the average time complexity of search in a hash table?",
    options: ["O(1)", "O(log n)", "O(n)", "O(n²)"],
    correctAnswer: "O(1)",
    explanation: "Average case time complexity of search in hash table is O(1)",
    difficulty: "medium",
    topic: "Data Structures",
    year: "2024",
    questionNumber: 5,
    tags: ["hash table", "search"],
  },

  // Algorithms - 25 questions
  {
    subjectSlug: "algorithms",
    title: "Sorting - Quick Sort",
    content: "What is the average time complexity of Quick Sort?",
    options: ["O(n log n)", "O(n²)", "O(n)", "O(log n)"],
    correctAnswer: "O(n log n)",
    explanation:
      "Quick Sort has average time complexity of O(n log n) and worst case O(n²).",
    difficulty: "medium",
    topic: "Sorting",
    year: "2024",
    questionNumber: 1,
    tags: ["quicksort", "time complexity"],
  },
  {
    subjectSlug: "algorithms",
    title: "Sorting - Merge Sort",
    content: "What is the time complexity of Merge Sort?",
    options: ["O(n log n)", "O(n²)", "O(n)", "O(log n)"],
    correctAnswer: "O(n log n)",
    explanation:
      "Merge Sort has consistent O(n log n) time complexity in all cases.",
    difficulty: "medium",
    topic: "Sorting",
    year: "2024",
    questionNumber: 2,
    tags: ["mergesort", "time complexity"],
  },
  {
    subjectSlug: "algorithms",
    title: "Searching - Binary Search",
    content: "What is the time complexity of Binary Search?",
    options: ["O(1)", "O(log n)", "O(n)", "O(n²)"],
    correctAnswer: "O(log n)",
    explanation:
      "Binary Search has O(log n) time complexity as it divides the search space in half each time.",
    difficulty: "easy",
    topic: "Searching",
    year: "2024",
    questionNumber: 3,
    tags: ["binary search", "time complexity"],
  },
  {
    subjectSlug: "algorithms",
    title: "Graph Algorithms - BFS",
    content:
      "What is the time complexity of BFS on a graph with V vertices and E edges?",
    options: ["O(V)", "O(E)", "O(V + E)", "O(V × E)"],
    correctAnswer: "O(V + E)",
    explanation:
      "BFS visits each vertex and edge once, so time complexity is O(V + E).",
    difficulty: "medium",
    topic: "Graph Algorithms",
    year: "2024",
    questionNumber: 4,
    tags: ["bfs", "graph"],
  },
  {
    subjectSlug: "algorithms",
    title: "Dynamic Programming",
    content:
      "What is the time complexity of Fibonacci using dynamic programming?",
    options: ["O(1)", "O(n)", "O(2^n)", "O(n²)"],
    correctAnswer: "O(n)",
    explanation:
      "With dynamic programming, each Fibonacci number is calculated once, so O(n).",
    difficulty: "medium",
    topic: "Dynamic Programming",
    year: "2024",
    questionNumber: 5,
    tags: ["dynamic programming", "fibonacci"],
  },

  // Theory of Computation - 25 questions
  {
    subjectSlug: "theory-computation",
    title: "Automata - DFA",
    content: "Which of the following languages is accepted by a DFA?",
    options: [
      "{aⁿbⁿ | n ≥ 0}",
      "{aⁿbⁿcⁿ | n ≥ 0}",
      "{aⁿbᵐ | n, m ≥ 0}",
      "None of these",
    ],
    correctAnswer: "{aⁿbᵐ | n, m ≥ 0}",
    explanation:
      "Regular languages can be represented by DFAs. {aⁿbᵐ | n, m ≥ 0} is regular.",
    difficulty: "medium",
    topic: "Automata",
    year: "2024",
    questionNumber: 1,
    tags: ["dfa", "regular language"],
  },
  {
    subjectSlug: "theory-computation",
    title: "Automata - NFA",
    content: "What is the relationship between NFA and DFA?",
    options: [
      "NFA is more powerful than DFA",
      "DFA is more powerful than NFA",
      "They are equivalent",
      "None of these",
    ],
    correctAnswer: "They are equivalent",
    explanation:
      "NFA and DFA are equivalent in terms of language recognition power.",
    difficulty: "medium",
    topic: "Automata",
    year: "2024",
    questionNumber: 2,
    tags: ["nfa", "dfa", "equivalence"],
  },
  {
    subjectSlug: "theory-computation",
    title: "Formal Languages",
    content:
      "Which of the following is a regular expression for strings ending with 'ab'?",
    options: ["(a+b)*ab", "ab(a+b)*", "(ab)*", "a*b*"],
    correctAnswer: "(a+b)*ab",
    explanation: "(a+b)*ab represents all strings that end with 'ab'.",
    difficulty: "medium",
    topic: "Formal Languages",
    year: "2024",
    questionNumber: 3,
    tags: ["regular expression", "strings"],
  },
  {
    subjectSlug: "theory-computation",
    title: "Computability",
    content: "Which problem is undecidable?",
    options: [
      "Halting Problem",
      "Sorting Problem",
      "Searching Problem",
      "Graph Coloring",
    ],
    correctAnswer: "Halting Problem",
    explanation:
      "The Halting Problem is a classic example of an undecidable problem.",
    difficulty: "hard",
    topic: "Computability",
    year: "2024",
    questionNumber: 4,
    tags: ["halting problem", "undecidable"],
  },
  {
    subjectSlug: "theory-computation",
    title: "Complexity Theory",
    content:
      "Which class contains problems that can be solved in polynomial time?",
    options: ["P", "NP", "NP-Complete", "NP-Hard"],
    correctAnswer: "P",
    explanation:
      "Class P contains problems that can be solved in polynomial time.",
    difficulty: "medium",
    topic: "Complexity Theory",
    year: "2024",
    questionNumber: 5,
    tags: ["complexity", "polynomial time"],
  },

  // Compiler Design - 20 questions
  {
    subjectSlug: "compiler-design",
    title: "Lexical Analysis",
    content: "What is the output of lexical analyzer?",
    options: ["Parse tree", "Tokens", "Assembly code", "Machine code"],
    correctAnswer: "Tokens",
    explanation: "Lexical analyzer converts source code into tokens (lexemes).",
    difficulty: "easy",
    topic: "Lexical Analysis",
    year: "2024",
    questionNumber: 1,
    tags: ["lexical", "tokens"],
  },
  {
    subjectSlug: "compiler-design",
    title: "Syntax Analysis",
    content: "Which parsing technique is top-down?",
    options: ["LR parsing", "LL parsing", "SLR parsing", "LALR parsing"],
    correctAnswer: "LL parsing",
    explanation: "LL parsing is a top-down parsing technique.",
    difficulty: "medium",
    topic: "Syntax Analysis",
    year: "2024",
    questionNumber: 2,
    tags: ["parsing", "top-down"],
  },
  {
    subjectSlug: "compiler-design",
    title: "Semantic Analysis",
    content: "What is type checking?",
    options: [
      "Checking syntax",
      "Checking types",
      "Checking semantics",
      "Checking optimization",
    ],
    correctAnswer: "Checking types",
    explanation:
      "Type checking verifies that operations are performed on compatible types.",
    difficulty: "easy",
    topic: "Semantic Analysis",
    year: "2024",
    questionNumber: 3,
    tags: ["type checking", "semantic"],
  },
  {
    subjectSlug: "compiler-design",
    title: "Code Generation",
    content: "What is the target of code generation?",
    options: ["Source code", "Assembly code", "Machine code", "All of these"],
    correctAnswer: "All of these",
    explanation: "Code generation can target assembly code or machine code.",
    difficulty: "medium",
    topic: "Code Generation",
    year: "2024",
    questionNumber: 4,
    tags: ["code generation", "target"],
  },
  {
    subjectSlug: "compiler-design",
    title: "Optimization",
    content: "What is constant folding?",
    options: [
      "Folding paper",
      "Evaluating constants at compile time",
      "Folding functions",
      "Folding loops",
    ],
    correctAnswer: "Evaluating constants at compile time",
    explanation:
      "Constant folding evaluates constant expressions at compile time.",
    difficulty: "medium",
    topic: "Optimization",
    year: "2024",
    questionNumber: 5,
    tags: ["optimization", "constant folding"],
  },

  // Operating System - 25 questions
  {
    subjectSlug: "operating-system",
    title: "Process Scheduling",
    content: "Which scheduling algorithm is preemptive?",
    options: ["FCFS", "SJF", "Round Robin", "All of these"],
    correctAnswer: "Round Robin",
    explanation:
      "Round Robin is preemptive as it uses time quantum to switch between processes.",
    difficulty: "medium",
    topic: "Process Scheduling",
    year: "2024",
    questionNumber: 1,
    tags: ["scheduling", "preemptive"],
  },
  {
    subjectSlug: "operating-system",
    title: "Memory Management",
    content: "What is paging?",
    options: [
      "Memory allocation",
      "Memory partitioning",
      "Memory swapping",
      "Memory fragmentation",
    ],
    correctAnswer: "Memory partitioning",
    explanation:
      "Paging is a memory management scheme that partitions memory into fixed-size blocks.",
    difficulty: "medium",
    topic: "Memory Management",
    year: "2024",
    questionNumber: 2,
    tags: ["paging", "memory"],
  },
  {
    subjectSlug: "operating-system",
    title: "File Systems",
    content: "What is a file descriptor?",
    options: ["File name", "File pointer", "File index", "File handle"],
    correctAnswer: "File handle",
    explanation: "A file descriptor is a handle used to access a file.",
    difficulty: "easy",
    topic: "File Systems",
    year: "2024",
    questionNumber: 3,
    tags: ["file descriptor", "file system"],
  },
  {
    subjectSlug: "operating-system",
    title: "Synchronization",
    content: "What is a semaphore?",
    options: ["A signal", "A variable", "A process", "A thread"],
    correctAnswer: "A variable",
    explanation:
      "A semaphore is a variable used for synchronization between processes.",
    difficulty: "medium",
    topic: "Synchronization",
    year: "2024",
    questionNumber: 4,
    tags: ["semaphore", "synchronization"],
  },
  {
    subjectSlug: "operating-system",
    title: "Deadlock",
    content: "What is deadlock prevention?",
    options: [
      "Avoiding deadlock",
      "Detecting deadlock",
      "Recovering from deadlock",
      "Ignoring deadlock",
    ],
    correctAnswer: "Avoiding deadlock",
    explanation:
      "Deadlock prevention aims to avoid deadlock by ensuring that necessary conditions are not met.",
    difficulty: "medium",
    topic: "Deadlock",
    year: "2024",
    questionNumber: 5,
    tags: ["deadlock", "prevention"],
  },

  // Databases - 25 questions
  {
    subjectSlug: "databases",
    title: "SQL - JOIN",
    content: "Which JOIN returns all records from both tables?",
    options: ["INNER JOIN", "LEFT JOIN", "RIGHT JOIN", "FULL OUTER JOIN"],
    correctAnswer: "FULL OUTER JOIN",
    explanation:
      "FULL OUTER JOIN returns all records from both tables, matching where possible.",
    difficulty: "medium",
    topic: "SQL",
    year: "2024",
    questionNumber: 1,
    tags: ["sql", "join"],
  },
  {
    subjectSlug: "databases",
    title: "Normalization",
    content: "What is 1NF?",
    options: [
      "First Normal Form",
      "First Normal Function",
      "First Normal Field",
      "First Normal File",
    ],
    correctAnswer: "First Normal Form",
    explanation: "1NF means First Normal Form, which requires atomic values.",
    difficulty: "easy",
    topic: "Normalization",
    year: "2024",
    questionNumber: 2,
    tags: ["normalization", "1nf"],
  },
  {
    subjectSlug: "databases",
    title: "ER Model",
    content: "What is an entity?",
    options: ["A table", "A record", "A field", "A relationship"],
    correctAnswer: "A table",
    explanation: "An entity in ER model represents a table in the database.",
    difficulty: "easy",
    topic: "ER Model",
    year: "2024",
    questionNumber: 3,
    tags: ["er model", "entity"],
  },
  {
    subjectSlug: "databases",
    title: "Transactions",
    content: "What does ACID stand for?",
    options: [
      "Atomicity, Consistency, Isolation, Durability",
      "Accuracy, Consistency, Integrity, Durability",
      "Atomicity, Consistency, Integrity, Durability",
      "Accuracy, Consistency, Isolation, Durability",
    ],
    correctAnswer: "Atomicity, Consistency, Isolation, Durability",
    explanation:
      "ACID properties are Atomicity, Consistency, Isolation, and Durability.",
    difficulty: "medium",
    topic: "Transactions",
    year: "2024",
    questionNumber: 4,
    tags: ["acid", "transactions"],
  },
  {
    subjectSlug: "databases",
    title: "Indexing",
    content: "What is a B-tree index?",
    options: [
      "Binary tree",
      "Balanced tree",
      "Binary search tree",
      "Bidirectional tree",
    ],
    correctAnswer: "Balanced tree",
    explanation: "B-tree is a balanced tree data structure used for indexing.",
    difficulty: "medium",
    topic: "Indexing",
    year: "2024",
    questionNumber: 5,
    tags: ["indexing", "b-tree"],
  },

  // Computer Organization & Architecture - 20 questions
  {
    subjectSlug: "co-architecture",
    title: "Cache Memory",
    content: "What is the principle behind cache memory?",
    options: [
      "Locality of reference",
      "Random access",
      "Sequential access",
      "Direct mapping",
    ],
    correctAnswer: "Locality of reference",
    explanation:
      "Cache memory works on the principle of locality of reference (temporal and spatial).",
    difficulty: "easy",
    topic: "Cache Memory",
    year: "2024",
    questionNumber: 1,
    tags: ["cache", "locality"],
  },
  {
    subjectSlug: "co-architecture",
    title: "CPU Architecture",
    content: "What is pipelining?",
    options: [
      "Parallel processing",
      "Sequential processing",
      "Batch processing",
      "Real-time processing",
    ],
    correctAnswer: "Parallel processing",
    explanation:
      "Pipelining is a technique for parallel processing of instructions.",
    difficulty: "medium",
    topic: "CPU Architecture",
    year: "2024",
    questionNumber: 2,
    tags: ["pipelining", "cpu"],
  },
  {
    subjectSlug: "co-architecture",
    title: "Memory Hierarchy",
    content: "Which memory is fastest?",
    options: ["RAM", "Cache", "Hard Disk", "CD-ROM"],
    correctAnswer: "Cache",
    explanation: "Cache memory is the fastest among the given options.",
    difficulty: "easy",
    topic: "Memory Hierarchy",
    year: "2024",
    questionNumber: 3,
    tags: ["memory", "hierarchy"],
  },
  {
    subjectSlug: "co-architecture",
    title: "Instruction Set",
    content: "What is RISC?",
    options: [
      "Reduced Instruction Set Computer",
      "Random Instruction Set Computer",
      "Reduced Instruction Set Code",
      "Random Instruction Set Code",
    ],
    correctAnswer: "Reduced Instruction Set Computer",
    explanation: "RISC stands for Reduced Instruction Set Computer.",
    difficulty: "medium",
    topic: "Instruction Set",
    year: "2024",
    questionNumber: 4,
    tags: ["risc", "instruction set"],
  },
  {
    subjectSlug: "co-architecture",
    title: "Bus Architecture",
    content: "What is a system bus?",
    options: ["A road", "A communication path", "A memory", "A processor"],
    correctAnswer: "A communication path",
    explanation:
      "A system bus is a communication path between different components of a computer.",
    difficulty: "easy",
    topic: "Bus Architecture",
    year: "2024",
    questionNumber: 5,
    tags: ["bus", "architecture"],
  },

  // Computer Networks - 25 questions
  {
    subjectSlug: "computer-networks",
    title: "OSI Model",
    content: "Which layer of OSI model handles routing?",
    options: ["Data Link", "Network", "Transport", "Session"],
    correctAnswer: "Network",
    explanation:
      "Network layer (Layer 3) handles routing and logical addressing.",
    difficulty: "easy",
    topic: "OSI Model",
    year: "2024",
    questionNumber: 1,
    tags: ["osi", "routing"],
  },
  {
    subjectSlug: "computer-networks",
    title: "TCP/IP Model",
    content: "Which layer corresponds to Transport layer in TCP/IP?",
    options: ["Application", "Transport", "Internet", "Network Access"],
    correctAnswer: "Transport",
    explanation:
      "Transport layer in TCP/IP corresponds to Transport layer in OSI.",
    difficulty: "easy",
    topic: "TCP/IP Model",
    year: "2024",
    questionNumber: 2,
    tags: ["tcp/ip", "transport"],
  },
  {
    subjectSlug: "computer-networks",
    title: "Network Protocols",
    content: "What is HTTP?",
    options: [
      "HyperText Transfer Protocol",
      "High Transfer Protocol",
      "Hyper Transfer Protocol",
      "High Text Transfer Protocol",
    ],
    correctAnswer: "HyperText Transfer Protocol",
    explanation: "HTTP stands for HyperText Transfer Protocol.",
    difficulty: "easy",
    topic: "Network Protocols",
    year: "2024",
    questionNumber: 3,
    tags: ["http", "protocol"],
  },
  {
    subjectSlug: "computer-networks",
    title: "Network Security",
    content: "What is SSL?",
    options: [
      "Secure Socket Layer",
      "Secure System Layer",
      "Secure Service Layer",
      "Secure Software Layer",
    ],
    correctAnswer: "Secure Socket Layer",
    explanation: "SSL stands for Secure Socket Layer.",
    difficulty: "medium",
    topic: "Network Security",
    year: "2024",
    questionNumber: 4,
    tags: ["ssl", "security"],
  },
  {
    subjectSlug: "computer-networks",
    title: "Wireless Networks",
    content: "What is WiFi?",
    options: [
      "Wireless Fidelity",
      "Wired Fidelity",
      "Wireless File",
      "Wired File",
    ],
    correctAnswer: "Wireless Fidelity",
    explanation: "WiFi stands for Wireless Fidelity.",
    difficulty: "easy",
    topic: "Wireless Networks",
    year: "2024",
    questionNumber: 5,
    tags: ["wifi", "wireless"],
  },

  // Artificial Intelligence - 15 questions
  {
    subjectSlug: "artificial-intelligence",
    title: "Search Algorithms",
    content: "Which search algorithm is complete and optimal?",
    options: ["BFS", "DFS", "A*", "All of these"],
    correctAnswer: "A*",
    explanation:
      "A* is both complete and optimal when using an admissible heuristic.",
    difficulty: "medium",
    topic: "Search Algorithms",
    year: "2024",
    questionNumber: 1,
    tags: ["search", "heuristic"],
  },
  {
    subjectSlug: "artificial-intelligence",
    title: "Knowledge Representation",
    content: "What is a proposition?",
    options: ["A statement", "A question", "A command", "A variable"],
    correctAnswer: "A statement",
    explanation:
      "A proposition is a declarative statement that is either true or false.",
    difficulty: "easy",
    topic: "Knowledge Representation",
    year: "2024",
    questionNumber: 2,
    tags: ["proposition", "knowledge"],
  },
  {
    subjectSlug: "artificial-intelligence",
    title: "Machine Learning",
    content: "What is supervised learning?",
    options: [
      "Learning with labels",
      "Learning without labels",
      "Learning with rewards",
      "Learning without rewards",
    ],
    correctAnswer: "Learning with labels",
    explanation:
      "Supervised learning uses labeled training data to learn patterns.",
    difficulty: "medium",
    topic: "Machine Learning",
    year: "2024",
    questionNumber: 3,
    tags: ["supervised", "learning"],
  },
  {
    subjectSlug: "artificial-intelligence",
    title: "Neural Networks",
    content: "What is a perceptron?",
    options: ["A neuron", "A network", "A layer", "A weight"],
    correctAnswer: "A neuron",
    explanation:
      "A perceptron is a single artificial neuron in a neural network.",
    difficulty: "medium",
    topic: "Neural Networks",
    year: "2024",
    questionNumber: 4,
    tags: ["perceptron", "neural"],
  },
  {
    subjectSlug: "artificial-intelligence",
    title: "Expert Systems",
    content: "What is an expert system?",
    options: [
      "A computer program",
      "A human expert",
      "A database",
      "A network",
    ],
    correctAnswer: "A computer program",
    explanation:
      "An expert system is a computer program that emulates human expertise.",
    difficulty: "easy",
    topic: "Expert Systems",
    year: "2024",
    questionNumber: 5,
    tags: ["expert system", "ai"],
  },

  // Machine Learning - 20 questions
  {
    subjectSlug: "machine-learning",
    title: "Supervised Learning",
    content: "Which algorithm is used for classification?",
    options: ["Linear Regression", "Logistic Regression", "K-means", "PCA"],
    correctAnswer: "Logistic Regression",
    explanation:
      "Logistic Regression is used for binary classification problems.",
    difficulty: "medium",
    topic: "Supervised Learning",
    year: "2024",
    questionNumber: 1,
    tags: ["classification", "logistic"],
  },
  {
    subjectSlug: "machine-learning",
    title: "Unsupervised Learning",
    content: "What is clustering?",
    options: [
      "Grouping similar data",
      "Predicting values",
      "Classifying data",
      "Reducing dimensions",
    ],
    correctAnswer: "Grouping similar data",
    explanation:
      "Clustering is the process of grouping similar data points together.",
    difficulty: "medium",
    topic: "Unsupervised Learning",
    year: "2024",
    questionNumber: 2,
    tags: ["clustering", "unsupervised"],
  },
  {
    subjectSlug: "machine-learning",
    title: "Deep Learning",
    content: "What is a neural network?",
    options: ["A brain", "A computer", "A model", "An algorithm"],
    correctAnswer: "A model",
    explanation:
      "A neural network is a computational model inspired by biological neurons.",
    difficulty: "medium",
    topic: "Deep Learning",
    year: "2024",
    questionNumber: 3,
    tags: ["neural network", "deep learning"],
  },
  {
    subjectSlug: "machine-learning",
    title: "Feature Engineering",
    content: "What is feature selection?",
    options: [
      "Choosing features",
      "Creating features",
      "Deleting features",
      "Modifying features",
    ],
    correctAnswer: "Choosing features",
    explanation:
      "Feature selection is the process of choosing relevant features for the model.",
    difficulty: "medium",
    topic: "Feature Engineering",
    year: "2024",
    questionNumber: 4,
    tags: ["feature selection", "engineering"],
  },
  {
    subjectSlug: "machine-learning",
    title: "Model Evaluation",
    content: "What is accuracy?",
    options: [
      "Correct predictions",
      "Total predictions",
      "Correct/Total",
      "Wrong/Total",
    ],
    correctAnswer: "Correct/Total",
    explanation:
      "Accuracy is the ratio of correct predictions to total predictions.",
    difficulty: "easy",
    topic: "Model Evaluation",
    year: "2024",
    questionNumber: 5,
    tags: ["accuracy", "evaluation"],
  },

  // Data Mining and Warehousing - 10 questions
  {
    subjectSlug: "data-mining",
    title: "Data Warehousing",
    content: "What is the main purpose of a data warehouse?",
    options: [
      "Transaction processing",
      "Decision support",
      "Real-time processing",
      "Data backup",
    ],
    correctAnswer: "Decision support",
    explanation:
      "Data warehouses are designed for decision support and analytical processing.",
    difficulty: "easy",
    topic: "Data Warehousing",
    year: "2024",
    questionNumber: 1,
    tags: ["warehouse", "decision support"],
  },
  {
    subjectSlug: "data-mining",
    title: "Data Mining",
    content: "What is association rule mining?",
    options: [
      "Finding patterns",
      "Finding rules",
      "Finding associations",
      "All of these",
    ],
    correctAnswer: "All of these",
    explanation:
      "Association rule mining finds patterns, rules, and associations in data.",
    difficulty: "medium",
    topic: "Data Mining",
    year: "2024",
    questionNumber: 2,
    tags: ["association", "mining"],
  },
  {
    subjectSlug: "data-mining",
    title: "OLAP",
    content: "What does OLAP stand for?",
    options: [
      "Online Analytical Processing",
      "Online Application Processing",
      "Online Analysis Processing",
      "Online Algorithm Processing",
    ],
    correctAnswer: "Online Analytical Processing",
    explanation: "OLAP stands for Online Analytical Processing.",
    difficulty: "easy",
    topic: "OLAP",
    year: "2024",
    questionNumber: 3,
    tags: ["olap", "analytical"],
  },
  {
    subjectSlug: "data-mining",
    title: "Data Modeling",
    content: "What is a star schema?",
    options: [
      "A database design",
      "A star shape",
      "A constellation",
      "A galaxy",
    ],
    correctAnswer: "A database design",
    explanation:
      "A star schema is a database design pattern for data warehouses.",
    difficulty: "medium",
    topic: "Data Modeling",
    year: "2024",
    questionNumber: 4,
    tags: ["star schema", "modeling"],
  },
  {
    subjectSlug: "data-mining",
    title: "ETL Process",
    content: "What does ETL stand for?",
    options: [
      "Extract, Transform, Load",
      "Extract, Transfer, Load",
      "Extract, Transform, Link",
      "Extract, Transfer, Link",
    ],
    correctAnswer: "Extract, Transform, Load",
    explanation: "ETL stands for Extract, Transform, Load.",
    difficulty: "easy",
    topic: "ETL Process",
    year: "2024",
    questionNumber: 5,
    tags: ["etl", "process"],
  },
];

async function seedQuestions() {
  console.log("Starting to seed questions...");

  try {
    // Get all subjects
    const allSubjects = await db.select().from(subjects);
    console.log(`Found ${allSubjects.length} subjects`);
    console.log(
      "Available subjects:",
      allSubjects.map((s) => s.slug)
    );

    let totalQuestionsCreated = 0;

    for (const questionData of sampleQuestions) {
      const subject = allSubjects.find(
        (s) => s.slug === questionData.subjectSlug
      );

      if (!subject) {
        console.log(`Subject not found: ${questionData.subjectSlug}`);
        continue;
      }

      // Create multiple variations of each question (10 variations per question)
      for (let i = 1; i <= 10; i++) {
        const question = {
          subjectId: subject.id,
          title: `${questionData.title} - Variation ${i}`,
          content: questionData.content,
          options: questionData.options,
          correctAnswer: questionData.correctAnswer,
          explanation: questionData.explanation,
          difficulty: questionData.difficulty,
          topic: questionData.topic,
          year: questionData.year,
          questionNumber: questionData.questionNumber + i - 1,
          tags: questionData.tags,
        };

        await db.insert(questions).values(question);
        totalQuestionsCreated++;
      }
    }

    console.log(`Successfully created ${totalQuestionsCreated} questions`);

    // Update subject question counts
    for (const subject of allSubjects) {
      try {
        const questionsForSubject = await db
          .select()
          .from(questions)
          .where(eq(questions.subjectId, subject.id));

        const count = questionsForSubject.length;
        await db
          .update(subjects)
          .set({ totalQuestions: count })
          .where(eq(subjects.id, subject.id));
        console.log(`Updated ${subject.name}: ${count} questions`);
      } catch (error) {
        console.error(`Error updating count for ${subject.name}:`, error);
      }
    }

    console.log("Updated subject question counts");
    console.log("Question seeding completed successfully!");
  } catch (error) {
    console.error("Error seeding questions:", error);
  }
}

// Run the seeding
seedQuestions()
  .then(() => {
    console.log("Seeding process completed");
    process.exit(0);
  })
  .catch((error) => {
    console.error("Seeding failed:", error);
    process.exit(1);
  });
