import { randomUUID } from "crypto"

export type User = {
  id: string
  name: string
  email: string
  password: string
  token: string
}

export type Question = {
  id: string
  question: string
  topic: string
  difficulty: string
  userAnswer?: string
  score?: number
  feedback?: string
  strengths?: string[]
  improvements?: string[]
  sampleAnswer?: string
}

export type Session = {
  id: string
  userId: string
  role: string
  level: string
  questions: Question[]
  createdAt: string
  totalScore?: number
}

declare global {
  // eslint-disable-next-line no-var
  var __interviewPrepDb: {
    users: User[]
    sessions: Session[]
  } | undefined
}

const db = globalThis.__interviewPrepDb ||= { users: [], sessions: [] }

function createToken() {
  return randomUUID()
}

export function createUser(name: string, email: string, password: string): User {
  const user: User = {
    id: randomUUID(),
    name,
    email,
    password,
    token: createToken(),
  }

  db.users.push(user)
  return user
}

export function getUserByEmail(email: string): User | undefined {
  return db.users.find((user) => user.email.toLowerCase() === email.toLowerCase())
}

export function getUserById(id: string): User | undefined {
  return db.users.find((user) => user.id === id)
}

export function getUserByToken(token: string): User | undefined {
  return db.users.find((user) => user.token === token)
}

export function createSession(userId: string, role: string, level: string, questions: Question[]): Session {
  const session: Session = {
    id: randomUUID(),
    userId,
    role,
    level,
    questions,
    createdAt: new Date().toISOString(),
  }

  db.sessions.push(session)
  return session
}

export function getSessionById(sessionId: string): Session | undefined {
  return db.sessions.find((session) => session.id === sessionId)
}

export function getSessionsByUserId(userId: string): Session[] {
  return db.sessions.filter((session) => session.userId === userId)
}

export function updateSessionQuestion(
  sessionId: string,
  questionId: string,
  update: Partial<Question>
): Question | null {
  const session = getSessionById(sessionId)
  if (!session) return null

  const question = session.questions.find((q) => q.id === questionId)
  if (!question) return null

  Object.assign(question, update)
  session.totalScore = calculateSessionScore(session)

  return question
}

function calculateSessionScore(session: Session): number | undefined {
  const scoredQuestions = session.questions.filter((question) => question.score !== undefined)
  if (scoredQuestions.length === 0) return undefined

  const sum = scoredQuestions.reduce((total, question) => total + (question.score ?? 0), 0)
  return parseFloat((sum / scoredQuestions.length).toFixed(1))
}
