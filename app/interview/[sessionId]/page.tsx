"use client"

import { useState, useEffect } from "react"
import { useRouter, useParams } from "next/navigation"
import api from "@/lib/axios"

export default function InterviewPage() {
  const router = useRouter()
  const params = useParams()
  const sessionId = params.sessionId as string

  const [questions, setQuestions] = useState<any[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answer, setAnswer] = useState("")
  const [feedback, setFeedback] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [user, setUser] = useState<any>(null)
  const [role, setRole] = useState("")
  const [allAnswered, setAllAnswered] = useState(false)

  useEffect(() => {
    const userData = localStorage.getItem("user")
    if (!userData) { router.push("/login"); return }
    setUser(JSON.parse(userData))
    fetchSession()
  }, [])

  const fetchSession = async () => {
    try {
      const response = await api.get(`/api/ai/session/${sessionId}`)
      setQuestions(response.data.data.questions)
      setRole(response.data.data.role)
    } catch (error) {
      alert("Failed to load session")
    }
  }

  const submitAnswer = async () => {
    if (!answer.trim()) return alert("Please write an answer!")
    try {
      setLoading(true)
      const currentQuestion = questions[currentIndex]
      const response = await api.post("/api/ai/evaluate-answer", {
        sessionId,
        questionId: currentQuestion.id,
        question: currentQuestion.question,
        answer,
        role
      })
      setFeedback(response.data.data)
    } catch (error) {
      alert("Failed to evaluate answer")
    } finally {
      setLoading(false)
    }
  }

  const nextQuestion = () => {
    if (currentIndex + 1 >= questions.length) {
      setAllAnswered(true)
      return
    }
    setCurrentIndex(currentIndex + 1)
    setAnswer("")
    setFeedback(null)
  }

  if (questions.length === 0) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <p className="text-white text-xl">Loading questions...</p>
      </div>
    )
  }

  if (allAnswered) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-white mb-4">Interview Complete! 🎉</h1>
          <p className="text-gray-400 mb-8">Great job completing the interview!</p>
          <div className="flex gap-4 justify-center">
            <button
              onClick={() => router.push(`/results/${sessionId}`)}
              className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700"
            >
              View Results
            </button>
            <button
              onClick={() => router.push("/dashboard")}
              className="border border-gray-600 text-white px-8 py-3 rounded-lg hover:border-gray-400"
            >
              Dashboard
            </button>
          </div>
        </div>
      </div>
    )
  }

  const currentQuestion = questions[currentIndex]

  return (
    <div className="min-h-screen bg-gray-950 p-8">
      {/* Progress */}
      <div className="max-w-3xl mx-auto mb-6">
        <div className="flex justify-between items-center mb-2">
          <span className="text-gray-400">Question {currentIndex + 1} of {questions.length}</span>
          <span className="text-gray-400">{role}</span>
        </div>
        <div className="w-full bg-gray-800 rounded-full h-2">
          <div
            className="bg-blue-600 h-2 rounded-full transition-all"
            style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Question */}
      <div className="max-w-3xl mx-auto bg-gray-900 p-6 rounded-xl mb-6">
        <div className="flex gap-2 mb-4">
          <span className="bg-blue-600 text-white text-xs px-2 py-1 rounded">{currentQuestion.difficulty}</span>
          <span className="bg-gray-700 text-white text-xs px-2 py-1 rounded">{currentQuestion.topic}</span>
        </div>
        <h2 className="text-xl font-semibold text-white">{currentQuestion.question}</h2>
      </div>

      {/* Answer */}
      {!feedback && (
        <div className="max-w-3xl mx-auto">
          <textarea
            className="w-full bg-gray-900 text-white p-4 rounded-xl outline-none focus:ring-2 focus:ring-blue-600 h-40 resize-none mb-4"
            placeholder="Type your answer here..."
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
          />
          <button
            onClick={submitAnswer}
            disabled={loading}
            className="w-full bg-blue-600 text-white p-3 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? "Evaluating your answer..." : "Submit Answer"}
          </button>
        </div>
      )}

      {/* Feedback */}
      {feedback && (
        <div className="max-w-3xl mx-auto bg-gray-900 p-6 rounded-xl">
          <div className="flex items-center gap-4 mb-4">
            <div className="text-4xl font-bold text-blue-400">{feedback.score}/10</div>
            <div>
              <p className="text-white font-semibold">Score</p>
              <p className="text-gray-400 text-sm">AI Evaluation</p>
            </div>
          </div>

          <p className="text-gray-300 mb-4">{feedback.feedback}</p>

          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <h3 className="text-green-400 font-semibold mb-2">✅ Strengths</h3>
              {feedback.strengths?.map((s: string, i: number) => (
                <p key={i} className="text-gray-300 text-sm mb-1">• {s}</p>
              ))}
            </div>
            <div>
              <h3 className="text-yellow-400 font-semibold mb-2">💡 Improvements</h3>
              {feedback.improvements?.map((imp: string, i: number) => (
                <p key={i} className="text-gray-300 text-sm mb-1">• {imp}</p>
              ))}
            </div>
          </div>

          <div className="bg-gray-800 p-4 rounded-lg mb-4">
            <h3 className="text-blue-400 font-semibold mb-2">📝 Sample Answer</h3>
            <p className="text-gray-300 text-sm">{feedback.sampleAnswer}</p>
          </div>

          <button
            onClick={nextQuestion}
            className="w-full bg-blue-600 text-white p-3 rounded-lg font-semibold hover:bg-blue-700"
          >
            {currentIndex + 1 >= questions.length ? "Finish Interview 🎉" : "Next Question →"}
          </button>
        </div>
      )}
    </div>
  )
}