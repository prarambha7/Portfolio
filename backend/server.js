require('dotenv').config()
const express = require('express')
const cors = require('cors')
const connectDB = require('./config/db')
const contactRoutes = require('./routes/contact')
const errorHandler = require('./middleware/errorHandler')

const app = express()
const PORT = process.env.PORT || 5000

// Connect MongoDB
connectDB()

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || ['http://localhost:5173', 'http://127.0.0.1:5173'],
  methods: ['GET', 'POST'],
  credentials: true
}))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Routes
app.use('/api/contact', contactRoutes)

// Test route — open http://localhost:5000 to confirm server is running
app.get('/', (req, res) => {
  res.json({ message: 'API running ✅' })
})

// 404 handler — catches any unmatched route
app.use((req, res) => {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.url}` })
})

// Error handler
app.use(errorHandler)

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})
