const express = require('express')
const router = express.Router()
const Contact = require('../models/Contact')

// POST /api/contact
router.post('/', async (req, res) => {
  try {
    const { name, email, message } = req.body

    if (![name, email, message].every(value => typeof value === 'string' && value.trim())) {
      return res.status(400).json({ error: 'All fields are required' })
    }

    const newContact = await Contact.create({ name, email, message })
    res.status(201).json({ success: true, data: newContact })
  } catch {
    res.status(500).json({ error: 'Could not save your message' })
  }
})

module.exports = router
