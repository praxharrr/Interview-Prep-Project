"use client"

import { useEffect, useState } from "react"
import api from "@/lib/axios"

interface User {
  _id: string
  name: string
  email: string
  createdAt: string
}

export default function TestPage() {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [message, setMessage] = useState("")

  const fetchUsers = async () => {
    try {
      const response = await api.get("/api/users")
      setUsers(response.data.data)
    } catch (err) {
      setError("Failed to fetch users")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUsers()
  }, [])

  const handleRegister = async () => {
    try {
      const response = await api.post("/api/register", { name, email, password })
      setMessage("✅ User created successfully!")
      setName("")
      setEmail("")
      setPassword("")
      fetchUsers() // refresh the list
    } catch (err: any) {
      setMessage("❌ " + err.response?.data?.message)
    }
  }

  return (
    <div className="min-h-screen bg-gray-950 p-8">
      <h1 className="text-3xl font-bold text-white mb-8">
        Full Stack Test 🚀
      </h1>

      {/* Register Form */}
      <div className="bg-gray-800 p-6 rounded-lg mb-8 max-w-md">
        <h2 className="text-xl font-bold text-white mb-4">Register User</h2>
        <input
          className="w-full bg-gray-700 text-white p-3 rounded mb-3"
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <input
          className="w-full bg-gray-700 text-white p-3 rounded mb-3"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          className="w-full bg-gray-700 text-white p-3 rounded mb-3"
          placeholder="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button
          onClick={handleRegister}
          className="w-full bg-blue-600 text-white p-3 rounded hover:bg-blue-700"
        >
          Register
        </button>
        {message && <p className="text-green-400 mt-3">{message}</p>}
      </div>

      {/* Users List */}
      <h2 className="text-xl font-bold text-white mb-4">Users in Database</h2>
      {loading ? (
        <p className="text-white">Loading...</p>
      ) : (
        <div className="grid gap-4 max-w-md">
          {users.map((user) => (
            <div key={user._id} className="bg-gray-800 p-4 rounded-lg">
              <p className="text-white font-semibold">{user.name}</p>
              <p className="text-gray-400">{user.email}</p>
              <p className="text-gray-500 text-sm">
                Joined: {new Date(user.createdAt).toLocaleDateString()}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}