const express = require('express')
const router = express.Router()
const Contact = require('../models/Contact')

// POST /api/contact
router.post('/', async (req, res) => {
  try {
    const { name, email, message } = req.body

    if (!name || !email || !message) {
      return res.status(400).json({ error: 'All fields are required' })
    }

    const newContact = await Contact.create({ name, email, message })
    res.status(201).json({ success: true, data: newContact })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// GET /api/contact
router.get('/', async (req, res) => {
  try {
    const contacts = await Contact.find().sort({ createdAt: -1 })
    res.json(contacts)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

module.exports = router