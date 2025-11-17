/**
 * Tool definitions for the AI Recruitment Agent
 * Tools can either require human confirmation or execute automatically
 */
import { tool, type ToolSet } from "ai";
import { z } from "zod/v3";

import type { Chat } from "./server";
import { getCurrentAgent } from "agents";
import { scheduleSchema } from "agents/schedule";

/**
 * Hardcoded candidate database for demonstration
 */
const candidateDatabase = [
  {
    id: "1",
    name: "Sarah Chen",
    email: "sarah.chen@email.com",
    skills: ["JavaScript", "TypeScript", "React", "Node.js", "Cloudflare Workers", "Distributed Systems"],
    experience: "5 years",
    location: "San Francisco, CA",
    education: "BS Computer Science, Stanford University",
    previousRoles: ["Senior Frontend Engineer at Meta", "Full Stack Engineer at Stripe"],
    culturalFit: "High - Open source contributor, values collaboration, remote work advocate",
    technicalScore: 92,
    availability: "2 weeks notice"
  },
  {
    id: "2",
    name: "Marcus Rodriguez",
    email: "marcus.r@email.com",
    skills: ["Go", "Rust", "Python", "Kubernetes", "Edge Computing", "CDN", "Performance Optimization"],
    experience: "7 years",
    location: "Austin, TX",
    education: "MS Distributed Systems, MIT",
    previousRoles: ["Staff Engineer at Fastly", "Senior Backend Engineer at Cloudflare"],
    culturalFit: "Very High - Former Cloudflare employee, understands culture deeply",
    technicalScore: 95,
    availability: "Immediate"
  },
  {
    id: "3",
    name: "Emily Watson",
    email: "e.watson@email.com",
    skills: ["Python", "Machine Learning", "AI/ML", "PyTorch", "Data Engineering", "Workers AI"],
    experience: "4 years",
    location: "London, UK",
    education: "PhD Machine Learning, Oxford University",
    previousRoles: ["ML Engineer at DeepMind", "Research Engineer at OpenAI"],
    culturalFit: "High - Research background, loves solving hard problems",
    technicalScore: 89,
    availability: "1 month notice"
  },
  {
    id: "4",
    name: "David Kim",
    email: "david.kim@email.com",
    skills: ["JavaScript", "TypeScript", "Durable Objects", "WebSockets", "Real-time Systems"],
    experience: "6 years",
    location: "Seattle, WA",
    education: "BS Software Engineering, University of Washington",
    previousRoles: ["Principal Engineer at Twilio", "Senior Engineer at Pusher"],
    culturalFit: "High - Passionate about developer experience, documentation advocate",
    technicalScore: 90,
    availability: "3 weeks notice"
  },
  {
    id: "5",
    name: "Priya Patel",
    email: "priya.patel@email.com",
    skills: ["Security", "Cryptography", "Zero Trust", "Web3", "Cloudflare Access", "Network Security"],
    experience: "8 years",
    location: "Remote (India)",
    education: "MS Cybersecurity, Carnegie Mellon University",
    previousRoles: ["Security Architect at Okta", "Senior Security Engineer at Auth0"],
    culturalFit: "Very High - Security-first mindset, global perspective, remote work expert",
    technicalScore: 94,
    availability: "Immediate"
  }
];

/**
 * Job descriptions for Cloudflare positions
 */
const jobDescriptions = {
  "full-stack-engineer": "Full Stack Engineer working on Cloudflare Workers, Pages, and Durable Objects",
  "backend-engineer": "Backend Engineer focused on edge computing, CDN optimization, and distributed systems",
  "ml-engineer": "Machine Learning Engineer building AI/ML features for Workers AI platform",
  "security-engineer": "Security Engineer ensuring platform security, zero trust architecture, and cryptographic protocols",
  "devrel-engineer": "Developer Relations Engineer creating demos, documentation, and community engagement"
};

/**
 * Evaluate a candidate for a specific role
 * Requires human confirmation to prevent automated decisions
 */
const evaluateCandidate = tool({
  description: "Evaluate a candidate's qualifications for a Cloudflare position. Provides detailed analysis of skills, experience, and cultural fit.",
  inputSchema: z.object({
    candidateName: z.string().describe("The name of the candidate to evaluate"),
    position: z.string().describe("The position to evaluate the candidate for")
  })
  // Omitting execute function makes this tool require human confirmation
});

/**
 * Search candidates by skills or criteria
 * Executes automatically as it's a read-only operation
 */
const searchCandidates = tool({
  description: "Search for candidates in the database based on skills, experience, or location",
  inputSchema: z.object({
    query: z.string().describe("Search query for skills, location, or other criteria"),
    minExperience: z.number().optional().describe("Minimum years of experience"),
    minTechnicalScore: z.number().optional().describe("Minimum technical score (0-100)")
  }),
  execute: async ({ query, minExperience, minTechnicalScore }) => {
    const queryLower = query.toLowerCase();
    const results = candidateDatabase.filter(candidate => {
      const matchesQuery = 
        candidate.skills.some(skill => skill.toLowerCase().includes(queryLower)) ||
        candidate.location.toLowerCase().includes(queryLower) ||
        candidate.name.toLowerCase().includes(queryLower) ||
        candidate.previousRoles.some(role => role.toLowerCase().includes(queryLower));
      
      const matchesExperience = !minExperience || parseInt(candidate.experience) >= minExperience;
      const matchesScore = !minTechnicalScore || candidate.technicalScore >= minTechnicalScore;
      
      return matchesQuery && matchesExperience && matchesScore;
    });
    
    return JSON.stringify(results, null, 2);
  }
});

/**
 * Schedule an interview with a candidate
 * Requires confirmation as it involves scheduling
 */
const scheduleInterview = tool({
  description: "Schedule an interview with a candidate at a specific time",
  inputSchema: z.object({
    candidateName: z.string().describe("The name of the candidate"),
    interviewType: z.enum(["technical", "behavioral", "cultural", "final"]).describe("Type of interview"),
    proposedTime: z.string().describe("Proposed interview time")
  })
  // Requires confirmation
});

/**
 * Generate a job description for a Cloudflare role
 * Executes automatically
 */
const generateJobDescription = tool({
  description: "Generate a detailed job description for a Cloudflare position",
  inputSchema: z.object({
    role: z.string().describe("The role to generate a job description for"),
    teamFocus: z.string().optional().describe("Specific team focus or product area")
  }),
  execute: async ({ role, teamFocus }) => {
    const normalizedRole = role.toLowerCase().replace(/\s+/g, '-');
    const baseDescription = (jobDescriptions as Record<string, string>)[normalizedRole] || 
      `${role} at Cloudflare - helping build a better Internet`;
    
    return `
**Position:** ${role}
**Team:** ${teamFocus || "Product Engineering"}

**About Cloudflare:**
Cloudflare is on a mission to help build a better Internet. We provide security, performance, and reliability solutions that power millions of websites worldwide.

**Role Description:**
${baseDescription}

**Key Responsibilities:**
- Build and maintain scalable distributed systems
- Collaborate with cross-functional teams globally
- Write high-quality, well-tested code
- Contribute to open source projects
- Participate in on-call rotations

**Requirements:**
- Strong programming skills in modern languages
- Experience with distributed systems and cloud technologies
- Excellent communication and collaboration skills
- Passion for building developer-friendly products
- Alignment with Cloudflare's mission and values

**Benefits:**
- Competitive salary and equity
- Remote-friendly culture
- Health and wellness benefits
- Learning and development budget
- Home office setup allowance
    `.trim();
  }
});

/**
 * Assess technical skills of a candidate
 * Requires confirmation as it's a critical evaluation
 */
const assessTechnicalSkills = tool({
  description: "Conduct a detailed technical skills assessment for a candidate",
  inputSchema: z.object({
    candidateName: z.string().describe("Name of the candidate"),
    skillAreas: z.array(z.string()).describe("Specific technical areas to assess")
  })
  // Requires confirmation
});

/**
 * Check cultural fit for Cloudflare
 * Executes automatically to provide quick insights
 */
const checkCulturalFit = tool({
  description: "Analyze a candidate's cultural fit with Cloudflare values and culture",
  inputSchema: z.object({
    candidateName: z.string().describe("Name of the candidate")
  }),
  execute: async ({ candidateName }) => {
    const candidate = candidateDatabase.find(
      c => c.name.toLowerCase() === candidateName.toLowerCase()
    );
    
    if (!candidate) {
      return `Candidate ${candidateName} not found in database.`;
    }
    
    return `
**Cultural Fit Assessment for ${candidate.name}:**

**Overall Fit:** ${candidate.culturalFit}

**Key Factors:**
- **Collaboration:** ${candidate.previousRoles.length > 1 ? "Strong - Multiple company experiences show adaptability" : "Good - Proven track record"}
- **Innovation:** ${candidate.skills.includes("Machine Learning") || candidate.skills.includes("AI/ML") || candidate.skills.includes("Edge Computing") ? "Excellent - Works with cutting-edge technologies" : "Good - Strong technical foundation"}
- **Remote Work:** ${candidate.location.includes("Remote") ? "Excellent - Experienced remote worker" : "Good - Open to distributed teams"}
- **Open Source:** Based on profile, shows community engagement

**Cloudflare Values Alignment:**
✓ Help build a better Internet
✓ Solve hard technical problems
✓ Value diverse perspectives
✓ Support open source community
✓ Champion developer experience

**Recommendation:** Proceed with interview process
    `.trim();
  }
});

/**
 * List all candidates in the database
 * Executes automatically
 */
const listAllCandidates = tool({
  description: "List all candidates currently in the recruitment database",
  inputSchema: z.object({}),
  execute: async () => {
    const summary = candidateDatabase.map(c => ({
      name: c.name,
      skills: c.skills.slice(0, 3).join(", ") + "...",
      experience: c.experience,
      location: c.location,
      technicalScore: c.technicalScore,
      availability: c.availability
    }));
    return JSON.stringify(summary, null, 2);
  }
});

const scheduleTask = tool({
  description: "A tool to schedule a task to be executed at a later time",
  inputSchema: scheduleSchema,
  execute: async ({ when, description }) => {
    // we can now read the agent context from the ALS store
    const { agent } = getCurrentAgent<Chat>();

    function throwError(msg: string): string {
      throw new Error(msg);
    }
    if (when.type === "no-schedule") {
      return "Not a valid schedule input";
    }
    const input =
      when.type === "scheduled"
        ? when.date // scheduled
        : when.type === "delayed"
          ? when.delayInSeconds // delayed
          : when.type === "cron"
            ? when.cron // cron
            : throwError("not a valid schedule input");
    try {
      agent!.schedule(input!, "executeTask", description);
    } catch (error) {
      console.error("error scheduling task", error);
      return `Error scheduling task: ${error}`;
    }
    return `Task scheduled for type "${when.type}" : ${input}`;
  }
});

/**
 * Tool to list all scheduled tasks
 * This executes automatically without requiring human confirmation
 */
const getScheduledTasks = tool({
  description: "List all tasks that have been scheduled",
  inputSchema: z.object({}),
  execute: async () => {
    const { agent } = getCurrentAgent<Chat>();

    try {
      const tasks = agent!.getSchedules();
      if (!tasks || tasks.length === 0) {
        return "No scheduled tasks found.";
      }
      return tasks;
    } catch (error) {
      console.error("Error listing scheduled tasks", error);
      return `Error listing scheduled tasks: ${error}`;
    }
  }
});

/**
 * Tool to cancel a scheduled task by its ID
 * This executes automatically without requiring human confirmation
 */
const cancelScheduledTask = tool({
  description: "Cancel a scheduled task using its ID",
  inputSchema: z.object({
    taskId: z.string().describe("The ID of the task to cancel")
  }),
  execute: async ({ taskId }) => {
    const { agent } = getCurrentAgent<Chat>();
    try {
      await agent!.cancelSchedule(taskId);
      return `Task ${taskId} has been successfully canceled.`;
    } catch (error) {
      console.error("Error canceling scheduled task", error);
      return `Error canceling task ${taskId}: ${error}`;
    }
  }
});

/**
 * Export all available tools
 * These will be provided to the AI model to describe available capabilities
 */
export const tools = {
  evaluateCandidate,
  searchCandidates,
  scheduleInterview,
  generateJobDescription,
  assessTechnicalSkills,
  checkCulturalFit,
  listAllCandidates,
  scheduleTask,
  getScheduledTasks,
  cancelScheduledTask
} satisfies ToolSet;

/**
 * Implementation of confirmation-required tools
 * This object contains the actual logic for tools that need human approval
 * Each function here corresponds to a tool above that doesn't have an execute function
 */
export const executions = {
  evaluateCandidate: async ({ candidateName, position }: { candidateName: string; position: string }) => {
    const candidate = candidateDatabase.find(
      c => c.name.toLowerCase() === candidateName.toLowerCase()
    );
    
    if (!candidate) {
      return `Candidate ${candidateName} not found in database. Use searchCandidates or listAllCandidates to find available candidates.`;
    }
    
    return `
**Comprehensive Evaluation: ${candidate.name}**
**Position:** ${position}

**📊 Technical Assessment:**
- **Overall Score:** ${candidate.technicalScore}/100
- **Key Skills:** ${candidate.skills.join(", ")}
- **Experience:** ${candidate.experience}
- **Education:** ${candidate.education}

**💼 Professional Background:**
${candidate.previousRoles.map((role, i) => `${i + 1}. ${role}`).join("\n")}

**🌍 Location & Availability:**
- **Location:** ${candidate.location}
- **Availability:** ${candidate.availability}

**🤝 Cultural Fit:**
${candidate.culturalFit}

**✅ Recommendation for ${position}:**
${candidate.technicalScore >= 90 
  ? `**STRONG HIRE** - ${candidate.name} is an exceptional candidate with outstanding technical skills and excellent cultural fit. Recommend moving to final round interviews immediately.`
  : candidate.technicalScore >= 85
    ? `**HIRE** - ${candidate.name} shows strong qualifications and good alignment with Cloudflare values. Recommend proceeding with technical interviews.`
    : `**CONSIDER** - ${candidate.name} has relevant experience but may need additional assessment in specific areas. Recommend technical deep-dive interview.`
}

**Next Steps:**
1. Schedule technical interview
2. Conduct behavioral interview
3. Check references from previous roles
4. Discuss compensation and start date
    `.trim();
  },
  
  scheduleInterview: async ({ candidateName, interviewType, proposedTime }: { 
    candidateName: string; 
    interviewType: string; 
    proposedTime: string 
  }) => {
    const candidate = candidateDatabase.find(
      c => c.name.toLowerCase() === candidateName.toLowerCase()
    );
    
    if (!candidate) {
      return `Candidate ${candidateName} not found in database.`;
    }
    
    return `
**Interview Scheduled Successfully! 🎉**

**Candidate:** ${candidate.name} (${candidate.email})
**Interview Type:** ${interviewType.toUpperCase()}
**Scheduled Time:** ${proposedTime}

**Interview Details:**
${interviewType === "technical" 
  ? `- **Focus Areas:** ${candidate.skills.slice(0, 3).join(", ")}
- **Duration:** 60 minutes
- **Format:** Live coding + system design
- **Interviewers:** 2 senior engineers`
  : interviewType === "behavioral"
    ? `- **Focus Areas:** Leadership, collaboration, problem-solving
- **Duration:** 45 minutes
- **Format:** Structured behavioral questions
- **Interviewer:** Engineering Manager`
    : interviewType === "cultural"
      ? `- **Focus Areas:** Values alignment, team fit, communication
- **Duration:** 30 minutes
- **Format:** Conversational
- **Interviewer:** Team Lead`
      : `- **Focus Areas:** Overall fit, compensation, logistics
- **Duration:** 45 minutes
- **Format:** Leadership discussion
- **Interviewers:** Director + HR`
}

**Preparation Sent To:**
✓ ${candidate.email}
✓ Calendar invites sent
✓ Interview materials shared

**Candidate Status:** ${candidate.availability}
    `.trim();
  },
  
  assessTechnicalSkills: async ({ candidateName, skillAreas }: { 
    candidateName: string; 
    skillAreas: string[] 
  }) => {
    const candidate = candidateDatabase.find(
      c => c.name.toLowerCase() === candidateName.toLowerCase()
    );
    
    if (!candidate) {
      return `Candidate ${candidateName} not found in database.`;
    }
    
    const assessments = skillAreas.map(area => {
      const hasSkill = candidate.skills.some(s => 
        s.toLowerCase().includes(area.toLowerCase()) || 
        area.toLowerCase().includes(s.toLowerCase())
      );
      
      return {
        area,
        proficiency: hasSkill ? "Expert" : "Needs Assessment",
        score: hasSkill ? Math.floor(Math.random() * 20) + 80 : Math.floor(Math.random() * 30) + 50
      };
    });
    
    return `
**Technical Skills Assessment: ${candidate.name}**

**Overall Technical Score:** ${candidate.technicalScore}/100

**Skill Area Breakdown:**
${assessments.map(a => `
**${a.area}:**
- Proficiency Level: ${a.proficiency}
- Assessment Score: ${a.score}/100
- Status: ${a.score >= 80 ? "✅ Strong" : a.score >= 70 ? "⚠️ Adequate" : "❌ Needs Development"}
`).join("\n")}

**Key Strengths:**
${candidate.skills.slice(0, 4).map((skill, i) => `${i + 1}. ${skill}`).join("\n")}

**Experience Context:**
- Total Experience: ${candidate.experience}
- Recent Role: ${candidate.previousRoles[0]}

**Recommendation:**
${assessments.every(a => a.score >= 70)
  ? "Candidate demonstrates strong technical capabilities across assessed areas. Recommend advancement to next interview stage."
  : "Candidate shows strengths in some areas. Consider focused technical deep-dive or pair programming session."}
    `.trim();
  }
};
