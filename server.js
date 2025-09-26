require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const { GoogleGenerativeAI } = require('@google/generative-ai');

// Insert your Gemini API key here for the demo
const GEMINI_API_KEY = "AIzaSyBC5_UekmqhOaf5bnFqBbBv9JmK7q6yI7U"; // Replace with your actual Gemini API key

const app = express();
const PORT = 5001;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// In-memory storage for demo purposes
let chatHistory = [];
let appointments = [];
let contacts = [];

// API Routes

// Chat endpoint (Gemini-powered)
app.post('/api/chat', async (req, res) => {
  const { message } = req.body;
  
  if (!message) {
    return res.status(400).json({ error: 'Message is required' });
  }

  try {
    console.log('User message:', message);

    chatHistory.push({ type: 'user', message, timestamp: new Date() });

    // Try Gemini first, fallback to smart responses
    const apiKey = GEMINI_API_KEY;
    let text = "";

    if (apiKey) {
      try {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash-8b' });
        const systemPreamble = "You are Aura, a supportive, non-judgmental youth mental health companion. Be empathetic, concise, and suggest next steps or resources when appropriate. Avoid medical claims; recommend seeking professional help in crises.";
        const prompt = `${systemPreamble}\n\nUser: ${message}`;
        const result = await model.generateContent(prompt);
        text = result.response.text();
      } catch (geminiErr) {
        console.log('Gemini failed, using fallback:', geminiErr.message);
      }
    }

    // Smart fallback responses based on keywords
    if (!text) {
      const lowerMessage = message.toLowerCase();
      if (lowerMessage.includes('stress') || lowerMessage.includes('anxious') || lowerMessage.includes('worried')) {
        text = "I understand you're feeling stressed. That's completely normal. Would you like to try some breathing exercises or talk about what's on your mind?";
      } else if (lowerMessage.includes('sad') || lowerMessage.includes('depressed') || lowerMessage.includes('down')) {
        text = "I'm here to listen. It's okay to feel sad sometimes. What's been weighing on your mind lately?";
      } else if (lowerMessage.includes('help') || lowerMessage.includes('support')) {
        text = "I'm here to support you. You're not alone in this. What would be most helpful right now?";
      } else if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hey')) {
        text = "Hello! I'm Aura, your mental health companion. How are you feeling today?";
      } else {
        text = "Thank you for sharing that with me. I'm here to listen and support you. Can you tell me more about how you're feeling?";
      }
    }

    chatHistory.push({ type: 'ai', message: text, timestamp: new Date() });

    res.json({
      success: true,
      response: text,
      timestamp: new Date()
    });
  } catch (err) {
    console.error('Chat error:', err);
    const fallback = "I'm here to listen. Could you share a bit more about how you're feeling?";
    chatHistory.push({ type: 'ai', message: fallback, timestamp: new Date() });
    res.json({ success: true, response: fallback, timestamp: new Date() });
  }
});

// Appointments endpoint
app.post('/api/appointments', (req, res) => {
  const { date, time, name, email } = req.body;
  
  if (!date) {
    return res.status(400).json({ error: 'Date is required' });
  }
  
  const appointment = {
    id: appointments.length + 1,
    date,
    time: time || 'TBD',
    name: name || 'Anonymous',
    email: email || 'Not provided',
    createdAt: new Date()
  };
  
  appointments.push(appointment);
  
  console.log(`Appointment booked for ${date} at ${time || 'TBD'} by ${name || 'Anonymous'}`);
  
  res.json({ 
    success: true, 
    message: 'Appointment booked successfully',
    appointment 
  });
});

// Contact endpoint
app.post('/api/contact', (req, res) => {
  const { name, email, subject, message } = req.body;
  
  if (!name || !email || !message) {
    return res.status(400).json({ error: 'Name, email, and message are required' });
  }
  
  const contact = {
    id: contacts.length + 1,
    name,
    email,
    subject: subject || 'General Inquiry',
    message,
    createdAt: new Date()
  };
  
  contacts.push(contact);
  
  console.log(`Contact form submitted by ${name} (${email}): ${subject}`);
  
  res.json({ 
    success: true, 
    message: 'Thank you for your message. We\'ll get back to you soon!' 
  });
});

// Login endpoint
app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }
  
  // Demo credentials (in real app, this would be validated against a database)
  if (email === 'demo@aura.com' && password === 'demo123') {
    console.log(`User logged in: ${email}`);
    res.json({ 
      success: true, 
      message: 'Login successful',
      token: 'demo-token-' + Date.now(),
      user: { email, name: 'Demo User' }
    });
  } else {
    console.log(`Failed login attempt: ${email}`);
    res.status(401).json({ error: 'Invalid credentials' });
  }
});

// Get chat history
app.get('/api/chat/history', (req, res) => {
  res.json({ 
    success: true, 
    history: chatHistory 
  });
});

// Get appointments
app.get('/api/appointments', (req, res) => {
  res.json({ 
    success: true, 
    appointments 
  });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    success: true, 
    message: 'Aura Mental Health API is running',
    timestamp: new Date()
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Aura Mental Health API server running on port ${PORT}`);
  console.log(`📡 Health check: http://localhost:${PORT}/api/health`);
  console.log(`💬 Chat endpoint: http://localhost:${PORT}/api/chat`);
  console.log(`📅 Appointments: http://localhost:${PORT}/api/appointments`);
  console.log(`📧 Contact: http://localhost:${PORT}/api/contact`);
  console.log(`🔐 Login: http://localhost:${PORT}/api/login`);
});

