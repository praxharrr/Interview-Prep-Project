"use client"

import { useState, useEffect } from "react"
import { useRouter, useParams } from "next/navigation"
import api from "@/lib/axios"

export default function ResultsPage() {
  const router = useRouter()
  const params = useParams()
  const sessionId = params.sessionId as string
  const [session, setSession] = useState<any>(null)

  useEffect(() => {
    fetchSession()
  }, [])

  const fetchSession = async () => {
    try {
      const response = await api.get(`/api/ai/session/${sessionId}`)
      setSession(response.data.data)
    } catch (error) {
      alert("Failed to load results")
    }
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <p className="text-white">Loading results...</p>
      </div>
    )
  }

  const answeredQuestions = session.questions.filter((q: any) => q.score !== undefined)
  const avgScore = answeredQuestions.length > 0
    ? (answeredQuestions.reduce((sum: number, q: any) => sum + q.score, 0) / answeredQuestions.length).toFixed(1)
    : 0

  return (
    <div className="min-h-screen bg-gray-950 p-8">
      <div className="max-w-3xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-white">Interview Results 📊</h1>
          <button
            onClick={() => router.push("/dashboard")}
            className="border border-gray-600 text-white px-4 py-2 rounded-lg hover:border-gray-400"
          >
            Dashboard
          </button>
        </div>

        {/* Summary */}
        <div className="bg-gray-900 p-6 rounded-xl mb-6 grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-4xl font-bold text-blue-400">{avgScore}</p>
            <p className="text-gray-400 text-sm">Average Score</p>
          </div>
          <div>
            <p className="text-4xl font-bold text-green-400">{answeredQuestions.length}</p>
            <p className="text-gray-400 text-sm">Questions Answered</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-white">{session.role}</p>
            <p className="text-gray-400 text-sm">{session.level}</p>
          </div>
        </div>

        {/* Questions */}
        <div className="grid gap-4">
          {session.questions.map((q: any, i: number) => (
            <div key={i} className="bg-gray-900 p-6 rounded-xl">
              <div className="flex justify-between items-start mb-3">
                <h3 className="text-white font-semibold flex-1 mr-4">{q.question}</h3>
                {q.score !== undefined && (
                  <span className="text-blue-400 font-bold text-xl">{q.score}/10</span>
                )}
              </div>
              {q.userAnswer && (
                <div className="bg-gray-800 p-3 rounded-lg mb-3">
                  <p className="text-gray-400 text-xs mb-1">Your Answer</p>
                  <p className="text-gray-300 text-sm">{q.userAnswer}</p>
                </div>
              )}
              {q.feedback && (
                <p className="text-gray-400 text-sm">{q.feedback}</p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}