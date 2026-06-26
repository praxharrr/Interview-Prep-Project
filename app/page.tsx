"use client"

import { useState } from "react"

export default function Home() {
  const [started, setStarted] = useState(false)

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col items-center justify-center">
      <h1 className="text-4xl font-bold text-white mb-4">
        AI Interview Prep 🚀
      </h1>
      <p className="text-gray-400 text-lg">
        Practice interviews powered by AI
      </p>

      {started ? (
        <p className="mt-8 text-green-400 text-xl font-semibold">
          Let's start your interview! 🎯
        </p>
      ) : (
        <button
          onClick={() => setStarted(true)}
          className="mt-8 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
        >
          Get Started
        </button>
      )}
    </div>
  )
}