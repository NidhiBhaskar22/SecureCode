require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { PrismaClient } = require('@prisma/client');

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 3000;

const mongoose = require("mongoose");
const mongoUri = process.env.MONGODB_URI;

mongoose
  .connect(mongoUri, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB connection error:", err));

  
// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'SecureCode API is running' });
});

// User routes
app.get('/api/users', async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        role: true,
        createdAt: true
      }
    });
    res.json(users);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Installation routes
app.get('/api/installations', async (req, res) => {
  try {
    const installations = await prisma.installation.findMany({
      include: {
        repositories: true
      }
    });
    res.json(installations);
  } catch (error) {
    console.error('Error fetching installations:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Repository routes
app.get('/api/repositories', async (req, res) => {
  try {
    const repositories = await prisma.repository.findMany({
      include: {
        installation: true,
        scans: {
          include: {
            findings: true
          }
        }
      }
    });
    res.json(repositories);
  } catch (error) {
    console.error('Error fetching repositories:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Scan routes
app.get('/api/scans', async (req, res) => {
  try {
    const scans = await prisma.scan.findMany({
      include: {
        repo: true,
        findings: {
          include: {
            suggestions: true
          }
        }
      }
    });
    res.json(scans);
  } catch (error) {
    console.error('Error fetching scans:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Finding routes
app.get('/api/findings', async (req, res) => {
  try {
    const findings = await prisma.finding.findMany({
      include: {
        scan: {
          include: {
            repo: true
          }
        },
        suggestions: true
      }
    });
    res.json(findings);
  } catch (error) {
    console.error('Error fetching findings:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Suggestion routes
app.get('/api/suggestions', async (req, res) => {
  try {
    const suggestions = await prisma.suggestion.findMany({
      include: {
        finding: {
          include: {
            scan: {
              include: {
                repo: true
              }
            }
          }
        },
        appliedBy: {
          select: {
            id: true,
            email: true,
            role: true
          }
        }
      }
    });
    res.json(suggestions);
  } catch (error) {
    console.error('Error fetching suggestions:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Policy routes
app.get('/api/policies', async (req, res) => {
  try {
    const policies = await prisma.policy.findMany();
    res.json(policies);
  } catch (error) {
    console.error('Error fetching policies:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// Start server
app.listen(PORT, () => {
  console.log(`SecureCode API server running on port ${PORT}`);
});

// Graceful shutdown
process.on('SIGINT', async () => {
  await prisma.$disconnect();
  process.exit();
});
