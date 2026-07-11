"use client"

import { useState, useEffect, useCallback } from "react"
import { useRouter } from "next/navigation"
import api from "@/lib/axios"

const ROLES = ["Frontend Developer", "Backend Developer", "Full Stack Developer", "React Developer", "Node.js Developer", "Data Scientist", "Product Manager", "DevOps Engineer"]
const LEVELS = ["Junior", "Mid-level", "Senior"]

interface User {
  id: string
  name: string
}

interface Session {
  _id: string
  role: string
  level: string
  createdAt: string
  totalScore?: number
}

export default function Dashboard() {
  const router = useRouter()
  const [user] = useState<User | null>(() => {
    if (typeof window === "undefined") return null
    const userData = localStorage.getItem("user")
    return userData ? JSON.parse(userData) : null
  })
  const [role, setRole] = useState("")
  const [level, setLevel] = useState("")
  const [loading, setLoading] = useState(false)
  const [sessions, setSessions] = useState<Session[]>([])

  const fetchSessions = useCallback(async (userId: string) => {
    try {
      const response = await api.get(`/api/ai/sessions/${userId}`)
      setSessions(response.data.data)
    } catch (error) {
      console.error("Failed to fetch sessions:", error)
    }
  }, [])

  useEffect(() => {
    if (!user) {
      router.push("/login")
      return
    }
    fetchSessions(user.id)
  }, [user, router, fetchSessions])

  const startInterview = async () => {
    if (!role || !level) return alert("Please select role and level!")
    try {
      setLoading(true)
      const response = await api.post("/api/ai/generate-questions", {
        role,
        level,
        userId: user?.id
      })
      router.push(`/interview/${response.data.sessionId}`)
    } catch (error) {
      console.error("Failed to generate questions:", error)
      alert("Failed to generate questions. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const logout = () => {
    localStorage.removeItem("token")
    localStorage.removeItem("user")
    router.push("/")
  }

  return (
    <div className="min-h-screen bg-gray-950 p-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-white">
          Welcome, {user?.name}! 👋
        </h1>
        <button
          onClick={logout}
          className="text-gray-400 hover:text-white border border-gray-700 px-4 py-2 rounded-lg"
        >
          Logout
        </button>
      </div>

      {/* Start Interview */}
      <div className="bg-gray-900 p-6 rounded-xl mb-8 max-w-2xl">
        <h2 className="text-xl font-bold text-white mb-4">Start New Interview 🎯</h2>
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <label className="text-gray-400 text-sm mb-2 block">Select Role</label>
            <select
              className="w-full bg-gray-800 text-white p-3 rounded-lg outline-none"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              <option value="">Choose role...</option>
              {ROLES.map(r => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-gray-400 text-sm mb-2 block">Select Level</label>
            <select
              className="w-full bg-gray-800 text-white p-3 rounded-lg outline-none"
              value={level}
              onChange={(e) => setLevel(e.target.value)}
            >
              <option value="">Choose level...</option>
              {LEVELS.map(l => (
                <option key={l} value={l}>{l}</option>
              ))}
            </select>
          </div>
        </div>
        <button
          onClick={startInterview}
          disabled={loading}
          className="w-full bg-blue-600 text-white p-3 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? "Generating questions..." : "Start Interview 🚀"}
        </button>
      </div>

      {/* Past Sessions */}
      <div className="max-w-2xl">
        <h2 className="text-xl font-bold text-white mb-4">Past Sessions 📋</h2>
        {sessions.length === 0 ? (
          <p className="text-gray-500">No sessions yet. Start your first interview!</p>
        ) : (
          <div className="grid gap-4">
            {sessions.map((session) => (
              <div
                key={session._id}
                onClick={() => router.push(`/results/${session._id}`)}
                className="bg-gray-900 p-4 rounded-xl cursor-pointer hover:bg-gray-800"
              >
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-white font-semibold">{session.role}</p>
                    <p className="text-gray-400 text-sm">{session.level}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-gray-400 text-sm">
                      {new Date(session.createdAt).toLocaleDateString()}
                    </p>
                    {session.totalScore && (
                      <p className="text-green-400 font-semibold">
                        Score: {session.totalScore}/10
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}