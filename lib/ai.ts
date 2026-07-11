import { randomUUID } from "crypto"
import { Question } from "./mockDb"

const ROLE_QUESTION_BANK: Record<string, Array<{ question: string; topic: string }>> = {
  "Frontend Developer": [
    { question: "How do you manage state in a React application?", topic: "React" },
    { question: "Explain the key differences between CSS Grid and Flexbox.", topic: "CSS" },
    { question: "How do you optimize loading performance for a modern web page?", topic: "Performance" },
    { question: "What is your approach to making a UI accessible?", topic: "Accessibility" },
    { question: "Describe a time when you had to debug a rendering issue.", topic: "Debugging" },
  ],
  "Backend Developer": [
    { question: "How do you design a REST API for high scalability?", topic: "API Design" },
    { question: "What strategies do you use for database indexing?", topic: "Database" },
    { question: "Explain the difference between synchronous and asynchronous processing.", topic: "Architecture" },
    { question: "How do you secure data in transit and at rest?", topic: "Security" },
    { question: "Describe how you would isolate a production incident.", topic: "Operations" },
  ],
  "Full Stack Developer": [
    { question: "How do you decide which part of an app should be handled on the server vs client?", topic: "Architecture" },
    { question: "Explain how you keep frontend and backend contracts in sync.", topic: "Integration" },
    { question: "What is your approach to debugging bugs that span both client and server?", topic: "Debugging" },
    { question: "How do you build a feature that needs real-time updates?", topic: "Realtime" },
    { question: "Describe how you monitor and measure application health.", topic: "Observability" },
  ],
  "React Developer": [
    { question: "How do you optimize re-renders in React?", topic: "React" },
    { question: "What are hooks and why are they useful?", topic: "React" },
    { question: "How would you architect a large React codebase?", topic: "Architecture" },
    { question: "Explain the React component lifecycle in functional components.", topic: "React" },
    { question: "How do you handle forms and validation in React?", topic: "Forms" },
  ],
  "Node.js Developer": [
    { question: "How do you manage concurrency in Node.js?", topic: "Node.js" },
    { question: "What is the event loop and why does it matter?", topic: "Node.js" },
    { question: "How do you structure a Node.js service for testability?", topic: "Testing" },
    { question: "How would you deploy a Node.js API to production?", topic: "Deployment" },
    { question: "What is your approach to error handling in asynchronous code?", topic: "Error Handling" },
  ],
  "Data Scientist": [
    { question: "How do you choose the right model for a prediction problem?", topic: "Machine Learning" },
    { question: "What are the main steps in cleaning a dataset?", topic: "Data" },
    { question: "How do you evaluate a model's performance?", topic: "Evaluation" },
    { question: "Explain overfitting and how to prevent it.", topic: "Machine Learning" },
    { question: "How do you communicate a data insight to a non-technical audience?", topic: "Communication" },
  ],
  "Product Manager": [
    { question: "How do you prioritize product features?", topic: "Product" },
    { question: "What metrics do you use to measure success?", topic: "Metrics" },
    { question: "How do you collect customer feedback?", topic: "Research" },
    { question: "How do you work with engineering teams to ship on time?", topic: "Collaboration" },
    { question: "Describe how you decide whether to pivot or persevere.", topic: "Strategy" },
  ],
  "DevOps Engineer": [
    { question: "How do you design a CI/CD pipeline?", topic: "DevOps" },
    { question: "What is infrastructure as code and why is it useful?", topic: "Infrastructure" },
    { question: "How do you monitor system reliability?", topic: "Observability" },
    { question: "What is your approach to incident response?", topic: "Operations" },
    { question: "How do you manage secrets securely?", topic: "Security" },
  ],
}

const DIFFICULTY_BY_LEVEL: Record<string, string> = {
  Junior: "Easy",
  "Mid-level": "Medium",
  Senior: "Hard",
}

const GENERIC_QUESTIONS = [
  { question: "Describe a technical problem you solved from end to end.", topic: "Problem Solving" },
  { question: "How do you collaborate with cross-functional teams?", topic: "Collaboration" },
  { question: "What is your process for learning a new technology?", topic: "Learning" },
  { question: "How do you make tradeoffs under tight deadlines?", topic: "Decision Making" },
  { question: "What is one improvement you would make to a production system?", topic: "Improvement" },
]

export function generateQuestionsForRole(role: string, level: string): Question[] {
  const pool = ROLE_QUESTION_BANK[role] ?? GENERIC_QUESTIONS
  const difficulty = DIFFICULTY_BY_LEVEL[level] ?? "Medium"

  return pool.slice(0, 5).map((item) => ({
    id: randomUUID(),
    question: item.question,
    topic: item.topic,
    difficulty,
  }))
}

export function evaluateAnswerForQuestion(question: string, answer: string, role: string) {
  const normalized = answer.trim().toLowerCase()
  let score = Math.min(10, Math.max(4, Math.round(normalized.length / 30)))

  if (/(experience|project|collaborat|test|performance|architecture|scale|secure|data)/.test(normalized)) {
    score += 2
  }
  if (/(i think|maybe|probably|not sure|could be)/.test(normalized)) {
    score -= 1
  }
  if (normalized.length < 40) {
    score = Math.max(2, score - 2)
  }
  if (normalized.length > 220) {
    score = Math.min(10, score + 1)
  }

  score = Math.min(10, Math.max(1, score))

  const strengths: string[] = []
  const improvements: string[] = []

  if (/(experience|implemented|designed|deployed|measured)/.test(normalized)) {
    strengths.push("Includes concrete examples and hands-on experience.")
  }
  if (/(testing|performance|security|scalability|monitoring)/.test(normalized)) {
    strengths.push("Mentions important non-functional concerns.")
  }
  if (!/(experience|implemented|designed|deployed|measured)/.test(normalized)) {
    improvements.push("Add a concrete example or outcome.")
  }
  if (!/(testing|performance|security|scalability|monitoring)/.test(normalized)) {
    improvements.push("Mention reliability, performance, or quality considerations.")
  }
  if (normalized.length < 80) {
    improvements.push("Expand the answer with more detail.")
  }

  if (strengths.length === 0) {
    strengths.push("Good starting point; build on it with examples.")
  }
  if (improvements.length === 0) {
    improvements.push("Clarify your approach with more structure or examples.")
  }

  const sampleAnswer = `A strong answer explains how you approach the problem, includes a real example, mentions quality concerns like testing or performance, and ties the solution to the ${role} role.`

  return {
    score,
    feedback: `Your answer was rated ${score}/10. ${
      score >= 8
        ? "This is a strong response with solid detail."
        : score >= 5
        ? "A decent answer, but it could benefit from more specifics."
        : "This answer needs more clarity and examples."
    }`,
    strengths,
    improvements,
    sampleAnswer,
  }
}
