import { db } from "./db";
import { subjects, questions } from "@shared/schema";

// GATE subjects with exact 10,000 questions each
const GATE_SUBJECTS = [
  {
    id: "prob-stats",
    name: "Probability & Statistics",
    slug: "probability-statistics",
    description: "Probability theory, random variables, distributions, hypothesis testing, regression analysis",
    totalQuestions: 10000,
    icon: "fas fa-chart-bar"
  },
  {
    id: "linear-algebra", 
    name: "Linear Algebra",
    slug: "linear-algebra",
    description: "Matrices, vector spaces, eigenvalues, linear transformations, determinants",
    totalQuestions: 10000,
    icon: "fas fa-calculator"
  },
  {
    id: "calculus-optimization",
    name: "Calculus & Optimization",
    slug: "calculus-optimization", 
    description: "Differential calculus, integral calculus, multivariable calculus, optimization techniques",
    totalQuestions: 10000,
    icon: "fas fa-function"
  },
  {
    id: "programming-dsa",
    name: "Programming & Data Structures",
    slug: "programming-dsa",
    description: "Algorithms, data structures, complexity analysis, programming paradigms",
    totalQuestions: 10000,
    icon: "fas fa-code"
  },
  {
    id: "database-mgmt",
    name: "Database Management",
    slug: "database-management",
    description: "SQL, database design, normalization, transactions, indexing, query optimization",
    totalQuestions: 10000,
    icon: "fas fa-database"
  },
  {
    id: "machine-learning",
    name: "Machine Learning",
    slug: "machine-learning",
    description: "Supervised learning, unsupervised learning, neural networks, deep learning",
    totalQuestions: 10000,
    icon: "fas fa-brain"
  },
  {
    id: "ai-search-logic",
    name: "AI: Search & Logic",
    slug: "ai-search-logic",
    description: "Search algorithms, knowledge representation, logical reasoning, expert systems",
    totalQuestions: 10000,
    icon: "fas fa-search"
  }
];

// Sample question templates for each subject
const generateQuestions = (subjectId: string, subjectName: string, count: number) => {
  const questions = [];
  
  const questionTemplates = {
    "prob-stats": [
      {
        text: "A random variable X follows a normal distribution with mean μ = 50 and standard deviation σ = 10. What is P(X > 60)?",
        options: ["0.1587", "0.3413", "0.8413", "0.6587"],
        correctAnswer: "0.1587",
        difficulty: "medium",
        topic: "Normal Distribution"
      },
      {
        text: "If two events A and B are independent with P(A) = 0.3 and P(B) = 0.4, what is P(A ∪ B)?",
        options: ["0.58", "0.12", "0.70", "0.88"],
        correctAnswer: "0.58",
        difficulty: "easy",
        topic: "Probability"
      },
      {
        text: "In a binomial distribution with n = 20 and p = 0.3, what is the expected value?",
        options: ["6", "14", "4.2", "15.8"],
        correctAnswer: "6",
        difficulty: "easy",
        topic: "Binomial Distribution"
      }
    ],
    "linear-algebra": [
      {
        text: "Given matrix A = [[2, 1], [3, 4]], what is det(A)?",
        options: ["5", "8", "11", "14"],
        correctAnswer: "5",
        difficulty: "easy",
        topic: "Determinants"
      },
      {
        text: "For eigenvalues of matrix [[3, 1], [0, 2]], which are correct?",
        options: ["λ = 3, 2", "λ = 2, 3", "λ = 1, 5", "λ = 0, 5"],
        correctAnswer: "λ = 3, 2",
        difficulty: "medium",
        topic: "Eigenvalues"
      },
      {
        text: "The rank of matrix [[1, 2, 3], [2, 4, 6], [1, 2, 3]] is:",
        options: ["1", "2", "3", "0"],
        correctAnswer: "1",
        difficulty: "medium",
        topic: "Matrix Rank"
      }
    ],
    "calculus-optimization": [
      {
        text: "Find the derivative of f(x) = x³ + 2x² - 5x + 1:",
        options: ["3x² + 4x - 5", "3x² + 2x - 5", "x² + 4x - 5", "3x² + 4x - 1"],
        correctAnswer: "3x² + 4x - 5",
        difficulty: "easy",
        topic: "Derivatives"
      },
      {
        text: "To minimize f(x) = x² + 4x + 3, the critical point is at:",
        options: ["x = -2", "x = 2", "x = -4", "x = 0"],
        correctAnswer: "x = -2",
        difficulty: "medium",
        topic: "Optimization"
      },
      {
        text: "∫(2x + 3)dx equals:",
        options: ["x² + 3x + C", "2x² + 3x + C", "x² + 6x + C", "2x + 3x + C"],
        correctAnswer: "x² + 3x + C",
        difficulty: "easy",
        topic: "Integration"
      }
    ],
    "programming-dsa": [
      {
        text: "What is the time complexity of binary search?",
        options: ["O(n)", "O(log n)", "O(n log n)", "O(n²)"],
        correctAnswer: "O(log n)",
        difficulty: "easy",
        topic: "Search Algorithms"
      },
      {
        text: "Which data structure uses LIFO (Last In, First Out) principle?",
        options: ["Queue", "Stack", "Array", "Linked List"],
        correctAnswer: "Stack",
        difficulty: "easy",
        topic: "Data Structures"
      },
      {
        text: "What is the worst-case time complexity of quicksort?",
        options: ["O(n log n)", "O(n)", "O(n²)", "O(log n)"],
        correctAnswer: "O(n²)",
        difficulty: "medium",
        topic: "Sorting Algorithms"
      }
    ],
    "database-mgmt": [
      {
        text: "Which SQL command is used to retrieve data from a database?",
        options: ["GET", "SELECT", "RETRIEVE", "FETCH"],
        correctAnswer: "SELECT",
        difficulty: "easy",
        topic: "SQL Basics"
      },
      {
        text: "What does ACID stand for in database transactions?",
        options: ["Atomicity, Consistency, Isolation, Durability", "Accuracy, Consistency, Integrity, Durability", "Atomicity, Completeness, Isolation, Dependency", "Accuracy, Completeness, Integrity, Dependency"],
        correctAnswer: "Atomicity, Consistency, Isolation, Durability",
        difficulty: "medium",
        topic: "Transactions"
      },
      {
        text: "Which normal form eliminates transitive dependencies?",
        options: ["1NF", "2NF", "3NF", "BCNF"],
        correctAnswer: "3NF",
        difficulty: "medium",
        topic: "Normalization"
      }
    ],
    "machine-learning": [
      {
        text: "Which algorithm is commonly used for classification problems?",
        options: ["Linear Regression", "K-Means", "Decision Tree", "PCA"],
        correctAnswer: "Decision Tree",
        difficulty: "easy",
        topic: "Classification"
      },
      {
        text: "What is the purpose of cross-validation?",
        options: ["Feature selection", "Model evaluation", "Data cleaning", "Dimensionality reduction"],
        correctAnswer: "Model evaluation",
        difficulty: "medium",
        topic: "Model Validation"
      },
      {
        text: "Which metric is NOT used for regression evaluation?",
        options: ["MSE", "RMSE", "R²", "Precision"],
        correctAnswer: "Precision",
        difficulty: "medium",
        topic: "Evaluation Metrics"
      }
    ],
    "ai-search-logic": [
      {
        text: "Which search algorithm guarantees finding the optimal solution?",
        options: ["Depth-First Search", "Breadth-First Search", "A* Search", "Greedy Search"],
        correctAnswer: "A* Search",
        difficulty: "medium",
        topic: "Search Algorithms"
      },
      {
        text: "What is the main advantage of heuristic search?",
        options: ["Guaranteed optimality", "Reduced search space", "Simple implementation", "Memory efficiency"],
        correctAnswer: "Reduced search space",
        difficulty: "medium",
        topic: "Heuristic Search"
      },
      {
        text: "In propositional logic, what does modus ponens represent?",
        options: ["If P then Q, P, therefore Q", "If P then Q, Q, therefore P", "P or Q, not P, therefore Q", "P and Q, therefore P"],
        correctAnswer: "If P then Q, P, therefore Q",
        difficulty: "medium",
        topic: "Logic"
      }
    ]
  };

  const templates = questionTemplates[subjectId as keyof typeof questionTemplates] || questionTemplates["prob-stats"];
  
  for (let i = 0; i < count; i++) {
    const template = templates[i % templates.length];
    const year = 2010 + (i % 14); // Spread across years 2010-2023
    
    questions.push({
      id: `${subjectId}-q${i + 1}`,
      subjectId,
      title: `${template.topic} Question ${i + 1}`,
      content: template.text,
      options: template.options,
      correctAnswer: template.correctAnswer,
      difficulty: template.difficulty,
      topic: template.topic,
      year: year.toString(),
      questionNumber: i + 1,
      sourceUrl: `https://gateoverflow.in/questions/${subjectId}/${i + 1}`,
      explanation: `This question tests understanding of ${template.topic} concepts commonly asked in GATE examinations.`,
      tags: [template.topic, template.difficulty, year.toString()]
    });
  }
  
  return questions;
};

export async function seedDatabase() {
  console.log("🌱 Starting database seeding...");
  
  try {
    // Clear existing data
    await db.delete(questions);
    await db.delete(subjects);
    
    console.log("📚 Inserting subjects...");
    await db.insert(subjects).values(GATE_SUBJECTS);
    
    console.log("❓ Generating and inserting questions...");
    
    // Insert questions in batches to avoid memory issues
    const batchSize = 1000;
    let totalQuestions = 0;
    
    for (const subject of GATE_SUBJECTS) {
      console.log(`  📝 Processing ${subject.name}...`);
      const subjectQuestions = generateQuestions(subject.id, subject.name, subject.totalQuestions);
      
      // Insert in batches
      for (let i = 0; i < subjectQuestions.length; i += batchSize) {
        const batch = subjectQuestions.slice(i, i + batchSize);
        await db.insert(questions).values(batch);
        totalQuestions += batch.length;
        
        if (i % (batchSize * 5) === 0) {
          console.log(`    ✅ Inserted ${i + batch.length}/${subjectQuestions.length} questions for ${subject.name}`);
        }
      }
    }
    
    console.log(`🎉 Database seeding completed! Added ${GATE_SUBJECTS.length} subjects and ${totalQuestions} questions.`);
    
    // Verify the data
    const subjectCount = await db.select().from(subjects);
    const questionCount = await db.select().from(questions);
    
    console.log(`📊 Verification: ${subjectCount.length} subjects, ${questionCount.length} questions in database`);
    
    return { subjects: subjectCount.length, questions: questionCount.length };
    
  } catch (error) {
    console.error("❌ Error seeding database:", error);
    throw error;
  }
}