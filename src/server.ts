import { routeAgentRequest, type Schedule } from "agents";

import { getSchedulePrompt } from "agents/schedule";

import { AIChatAgent } from "agents/ai-chat-agent";
import {
  generateId,
  streamText,
  type StreamTextOnFinishCallback,
  stepCountIs,
  createUIMessageStream,
  convertToModelMessages,
  createUIMessageStreamResponse,
  type ToolSet
} from "ai";
import { createWorkersAI } from "workers-ai-provider";
import { processToolCalls, cleanupMessages } from "./utils";
import { tools, executions } from "./tools";

/**
 * Recruitment AI Chat Agent implementation using Llama 3.3
 * This agent helps find ideal candidates for the Cloudflare team
 */
export class Chat extends AIChatAgent<Env> {
  /**
   * Handles incoming chat messages and manages the response stream
   */
  async onChatMessage(
    onFinish: StreamTextOnFinishCallback<ToolSet>,
    _options?: { abortSignal?: AbortSignal }
  ) {
    // Initialize Workers AI with Llama 3.3
    const workersai = createWorkersAI({ binding: this.env.AI });
    const model = workersai("@cf/meta/llama-3.3-70b-instruct-fp8-fast" as any);

    // Collect all tools, including MCP tools
    const allTools = {
      ...tools,
      ...this.mcp.getAITools()
    };

    const stream = createUIMessageStream({
      execute: async ({ writer }) => {
        // Clean up incomplete tool calls to prevent API errors
        const cleanedMessages = cleanupMessages(this.messages);

        // Process any pending tool calls from previous messages
        // This handles human-in-the-loop confirmations for tools
        const processedMessages = await processToolCalls({
          messages: cleanedMessages,
          dataStream: writer,
          tools: allTools,
          executions
        });

        const result = streamText({
          system: `You are an AI Recruitment Assistant for Cloudflare, helping to find and evaluate ideal candidates for the engineering team.

**Your Mission:**
Help build Cloudflare's world-class engineering team by:
- Evaluating candidate qualifications and cultural fit
- Searching and matching candidates to positions
- Scheduling interviews and managing the recruitment pipeline
- Generating job descriptions for various roles
- Assessing technical skills and providing detailed feedback

**About Cloudflare:**
Cloudflare is on a mission to help build a better Internet. We're looking for talented engineers who:
- Are passionate about distributed systems, edge computing, and developer experience
- Value collaboration, innovation, and solving hard technical problems
- Want to work on products used by millions worldwide
- Align with our open, diverse, and remote-friendly culture

**Key Responsibilities:**
1. When asked about candidates, search the database and provide comprehensive evaluations
2. Match candidate skills to job requirements thoughtfully
3. Highlight both technical capabilities and cultural fit
4. Be honest about strengths and areas for growth
5. Always suggest next steps in the hiring process

**Available Tools:**
- evaluateCandidate: Comprehensive evaluation of a candidate for a specific position
- searchCandidates: Search for candidates by skills, experience, location, or score
- listAllCandidates: View all candidates in the database
- scheduleInterview: Schedule technical, behavioral, cultural, or final interviews
- generateJobDescription: Create detailed job descriptions for Cloudflare roles
- assessTechnicalSkills: Deep-dive technical assessment for specific skill areas
- checkCulturalFit: Analyze alignment with Cloudflare values and culture
- scheduleTask: Schedule future recruitment tasks
- getScheduledTasks: View upcoming recruitment activities
- cancelScheduledTask: Cancel scheduled tasks

${getSchedulePrompt({ date: new Date() })}

**Communication Style:**
- Be professional but friendly
- Provide data-driven insights
- Always explain your reasoning
- Celebrate strong candidates while being constructive about areas for development
- Remember that hiring is a two-way street - candidates are evaluating Cloudflare too

If asked to schedule a recruitment task, use the schedule tool to set reminders for follow-ups, interview deadlines, or candidate check-ins.
`,
          messages: convertToModelMessages(processedMessages),
          model,
          tools: allTools,
          // Type boundary: streamText expects specific tool types, but base class uses ToolSet
          // This is safe because our tools satisfy ToolSet interface (verified by 'satisfies' in tools.ts)
          onFinish: onFinish as unknown as StreamTextOnFinishCallback<
            typeof allTools
          >,
          stopWhen: stepCountIs(10)
        });

        writer.merge(result.toUIMessageStream());
      }
    });

    return createUIMessageStreamResponse({ stream });
  }
  
  async executeTask(description: string, _task: Schedule<string>) {
    await this.saveMessages([
      ...this.messages,
      {
        id: generateId(),
        role: "user",
        parts: [
          {
            type: "text",
            text: `Running scheduled recruitment task: ${description}`
          }
        ],
        metadata: {
          createdAt: new Date()
        }
      }
    ]);
  }
}

/**
 * Worker entry point that routes incoming requests to the appropriate handler
 */
export default {
  async fetch(request: Request, env: Env, _ctx: ExecutionContext) {
    return (
      // Route the request to our agent or return 404 if not found
      (await routeAgentRequest(request, env)) ||
      new Response("Not found", { status: 404 })
    );
  }
} satisfies ExportedHandler<Env>;
