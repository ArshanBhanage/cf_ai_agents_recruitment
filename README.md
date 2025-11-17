# cf_ai_recruitment_agent 🤖

> An AI-powered recruitment assistant for finding ideal candidates for the Cloudflare team, built with Cloudflare Workers AI, Agents, and Llama 3.3

## 📋 Project Overview

This AI-powered application helps recruit top engineering talent for Cloudflare by:
- **Evaluating candidates** against specific job requirements
- **Searching and filtering** candidates by skills, experience, and location
- **Scheduling interviews** with intelligent coordination
- **Generating job descriptions** tailored to Cloudflare's culture
- **Assessing technical skills** with detailed breakdowns
- **Analyzing cultural fit** with Cloudflare's values

## 🏗️ Architecture

The application implements all required components for the Cloudflare AI assignment:

### 1. **LLM Integration** ✅
- **Model**: Llama 3.3 70B Instruct (`@cf/meta/llama-3.3-70b-instruct-fp8-fast`)
- **Provider**: Cloudflare Workers AI
- **Usage**: Natural language understanding for recruitment queries and candidate evaluation

### 2. **Workflow & Coordination** ✅
- **Durable Objects**: Persistent chat sessions with state management
- **Agents Framework**: Orchestrates AI interactions, tool calls, and scheduling
- **Task Scheduling**: Built-in support for interview reminders and follow-ups

### 3. **User Input** ✅
- **Interface**: Real-time chat UI built with React and Vite
- **Interaction**: Natural language conversations with the AI recruiter
- **Tools**: Human-in-the-loop confirmations for critical decisions

### 4. **Memory & State** ✅
- **Chat History**: Persistent conversation storage via Durable Objects
- **Candidate Database**: In-memory candidate profiles (hardcoded for demo)
- **Session State**: Maintains context across multiple interactions

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- Cloudflare account (free tier works)

### Installation & Running

1. **Install dependencies**:
```bash
npm install
```

2. **Run locally**:
```bash
npm run dev
```

The application will be available at `http://localhost:5173`

3. **Deploy to Cloudflare**:
```bash
npm run deploy
```

## 🎯 Features & Usage Examples

### Try These Commands:

- "Show me all candidates in the database"
- "Find candidates with edge computing experience"
- "Evaluate Sarah Chen for a Full Stack Engineer role"
- "Schedule a technical interview with Marcus Rodriguez"
- "Generate a job description for ML Engineer"
- "Check cultural fit for Emily Watson"

## 📊 Candidate Database

Includes 5 diverse candidates:
1. **Sarah Chen** - Full Stack Engineer (San Francisco) - Score: 92/100
2. **Marcus Rodriguez** - Backend Engineer (Austin) - Score: 95/100
3. **Emily Watson** - ML Engineer (London) - Score: 89/100
4. **David Kim** - Real-time Systems Engineer (Seattle) - Score: 90/100
5. **Priya Patel** - Security Engineer (Remote - India) - Score: 94/100

## 🛠️ Technical Stack

- **Frontend**: React 19, TypeScript, Vite, TailwindCSS
- **Backend**: Cloudflare Workers, Durable Objects
- **AI/LLM**: Workers AI with Llama 3.3 70B
- **Framework**: Cloudflare Agents SDK

## 🔧 No API Keys Required! 🎉

This application uses Cloudflare Workers AI - no external API keys needed!

## 📚 Documentation

- See `PROMPTS.md` for all AI prompts used in development
- Check `src/tools.ts` for candidate database and recruitment tools
- Review `src/server.ts` for Llama 3.3 integration

## 📝 Assignment Requirements Met

- ✅ **LLM**: Llama 3.3 70B on Cloudflare Workers AI
- ✅ **Workflow/Coordination**: Durable Objects + Agents framework
- ✅ **User Input**: Real-time chat interface
- ✅ **Memory/State**: Persistent conversation history
- ✅ **Repository**: Named with cf_ai_ prefix
- ✅ **Documentation**: README.md with running instructions
- ✅ **AI Prompts**: PROMPTS.md documenting all prompts used

## 🤝 License

MIT License

---

**Built with ❤️ using Cloudflare Workers AI and Agents**
