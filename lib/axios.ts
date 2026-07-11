import axios from "axios"

const api = axios.create({
  baseURL: "https://interview-prep-server-ybrn.onrender.com",
  headers: {
    "Content-Type": "application/json"
  }
})

export default api