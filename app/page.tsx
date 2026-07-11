"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

export default function Home() {
  const router = useRouter()

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col items-center justify-center px-4">
      <div className="text-center max-w-2xl">
        <h1 className="text-5xl font-bold text-white mb-4">
          AI Interview Prep 🚀
        </h1>
        <p className="text-gray-400 text-xl mb-8">
          Practice interviews with AI-powered questions and instant feedback
        </p>
        <div className="flex gap-4 justify-center">
          <button
            onClick={() => router.push("/signup")}
            className="bg-blue-600 text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-blue-700"
          >
            Get Started
          </button>
          <button
            onClick={() => router.push("/login")}
            className="border border-gray-600 text-white px-8 py-3 rounded-lg text-lg font-semibold hover:border-gray-400"
          >
            Login
          </button>
        </div>
      </div>
    </div>
  )
}