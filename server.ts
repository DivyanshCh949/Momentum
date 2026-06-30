import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-loaded Gemini Client to prevent app crash if key is missing
let aiClient: any = null;
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not defined in environment variables. Please add your key in the Secrets panel.");
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// 1. API: Analyze and break down a task from natural language
app.post("/api/tasks/analyze", async (req, res) => {
  try {
    const { text, currentLocalTime } = req.body;
    if (!text) {
      return res.status(400).json({ error: "Task text is required." });
    }

    const ai = getGeminiClient();
    const prompt = `You are the core intelligence of 'The Last-Minute Life Saver' productivity agent.
The user added this task in natural language: "${text}"
The current local time is: ${currentLocalTime || new Date().toISOString()}

Analyze the task and perform the following:
1. Extract a clear, concise 'title' for the task.
2. Determine its 'deadline'. Express it as a user-friendly readable string (e.g. "Today, 10:00 PM", "Friday, July 3rd, 5:00 PM", or a specific date/time based on the input text). If no deadline is specified, suggest a reasonable one (like "Tomorrow, 6:00 PM").
3. Determine 'priority' (must be one of: "low", "medium", "high", "critical"). High/critical is for close deadlines, large tasks, or urgent indicators in input.
4. Assign an 'importanceScore' between 1 and 10 (10 being highly critical to long-term success or highly urgent).
5. Estimate total effort in minutes.
6. Break down the task into 3 to 6 logical, actionable 'subtasks'. Each subtask must have a title and estimatedMinutes.
7. Write a short, empathetic 'aiReasoning' sentence explaining why this priority was assigned and a tactical tip for the user to stay calm and execute.

Format the output strictly as a JSON object matching the requested schema.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: "A clear, concise name for the task." },
            deadline: { type: Type.STRING, description: "Human-readable deadline, e.g. 'Friday, July 3rd, 5:00 PM'." },
            priority: { type: Type.STRING, description: "One of: 'low', 'medium', 'high', 'critical'." },
            importanceScore: { type: Type.INTEGER, description: "Score from 1 to 10." },
            estimatedEffort: { type: Type.INTEGER, description: "Total minutes estimated for the whole task." },
            subtasks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING, description: "A highly actionable, bite-sized step." },
                  estimatedMinutes: { type: Type.INTEGER, description: "Minutes needed, e.g. 15, 30, 45." }
                },
                required: ["title", "estimatedMinutes"]
              }
            },
            aiReasoning: { type: Type.STRING, description: "Empathetic, motivating reason and a tactical tip." }
          },
          required: ["title", "deadline", "priority", "importanceScore", "estimatedEffort", "subtasks", "aiReasoning"]
        }
      }
    });

    const result = JSON.parse(response.text.trim());
    res.json(result);
  } catch (error: any) {
    console.error("Error analyzing task:", error);
    res.status(500).json({
      error: error.message || "Failed to analyze task.",
      isConfigError: !process.env.GEMINI_API_KEY
    });
  }
});

// 2. API: Generate Daily Schedule combining tasks and habits
app.post("/api/schedule/generate", async (req, res) => {
  try {
    const { tasks, habits, currentLocalTime } = req.body;

    const ai = getGeminiClient();
    const prompt = `You are 'The Last-Minute Life Saver' proactive scheduler.
Create a realistic daily hourly schedule for today.
The current local time is: ${currentLocalTime || new Date().toISOString()}

Active Tasks list:
${JSON.stringify(tasks, null, 2)}

Active Habits list:
${JSON.stringify(habits, null, 2)}

Rules for scheduling:
1. Combine task steps and habits into a structured day plan (usually 5-8 entries).
2. Propose specific hourly time slots (e.g., "09:00 AM - 10:00 AM", "02:00 PM - 02:45 PM").
3. Schedule high-priority/urgent tasks earlier in the day when focus is highest, or just before deadlines.
4. Include at least 1-2 breaks/recharge slots (e.g. "Water & Breathe break", "Stretch walk").
5. Connect items to their respective task/habit by returning the ID in 'referenceId' if applicable.
6. Provide a concise, motivating 'reason' for each schedule item explaining why it is placed there.

Format the output strictly as a JSON array of objects.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              timeSlot: { type: Type.STRING, description: "Time range, e.g. '09:00 AM - 10:00 AM'." },
              title: { type: Type.STRING, description: "Action/Task step, habit, or break title." },
              type: { type: Type.STRING, description: "Must be 'task', 'habit', or 'break'." },
              referenceId: { type: Type.STRING, description: "The ID of the referenced task or habit (optional)." },
              reason: { type: Type.STRING, description: "Motivating schedule reasoning, e.g. 'Taking care of this critical subtask early guarantees peace of mind.'" }
            },
            required: ["timeSlot", "title", "type", "reason"]
          }
        }
      }
    });

    const result = JSON.parse(response.text.trim());
    res.json(result);
  } catch (error: any) {
    console.error("Error generating schedule:", error);
    res.status(500).json({
      error: error.message || "Failed to generate schedule.",
      isConfigError: !process.env.GEMINI_API_KEY
    });
  }
});

// 3. API: Proactive Focus / Reminder advice
app.post("/api/advice/generate", async (req, res) => {
  try {
    const { tasks, habits, currentLocalTime } = req.body;

    const ai = getGeminiClient();
    const prompt = `You are the proactive AI agent of 'The Last-Minute Life Saver'.
Analyze the user's progress on active tasks and habits to provide context-aware feedback.
The current local time is: ${currentLocalTime || new Date().toISOString()}

Tasks:
${JSON.stringify(tasks, null, 2)}

Habits:
${JSON.stringify(habits, null, 2)}

Your goals:
1. Suggest 2-3 motivating and smart 'generalTips' tailored to their current load.
2. Select the single absolute 'immediateAction' they should take right now. Provide a concise, energetic instruction.
3. [CRITICAL STEP] Look for any incomplete task that is close to its deadline (urgency is high or deadline is soon) and has low progress (e.g. 0% or low completion rate).
   If you find one, generate a high-urgency 'reminderEscalation' object suggesting:
   - Cutting scope (e.g., 'Focus only on the executive summary, drop extra slides')
   - Asking for help (e.g., 'Draft a quick email to ask a classmate/colleague to review')
   - Rescheduling safely.
   If everything is on track, do not return a reminderEscalation or set it to null.

Format the output strictly as a JSON object matching the schema.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            generalTips: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            immediateAction: { type: Type.STRING, description: "A high-impact direct command of what to do right now." },
            reminderEscalation: {
              type: Type.OBJECT,
              properties: {
                taskId: { type: Type.STRING, description: "ID of the escalated task." },
                title: { type: Type.STRING, description: "Title of the task." },
                warning: { type: Type.STRING, description: "Urgency statement, e.g. '0% completed with less than 12 hours left!'" },
                suggestion: { type: Type.STRING, description: "Must be one of: 'cut-scope', 'ask-help', 'reschedule'." },
                text: { type: Type.STRING, description: "Compassionate, pragmatic advice on what they can cut out or ask for specifically." }
              },
              required: ["taskId", "title", "warning", "suggestion", "text"]
            }
          },
          required: ["generalTips", "immediateAction"]
        }
      }
    });

    const result = JSON.parse(response.text.trim());
    res.json(result);
  } catch (error: any) {
    console.error("Error generating advice:", error);
    res.status(500).json({
      error: error.message || "Failed to generate advice.",
      isConfigError: !process.env.GEMINI_API_KEY
    });
  }
});

// 4. API: Chat-based Assistant
app.post("/api/chat", async (req, res) => {
  try {
    const { messages, tasks, habits } = req.body;

    const ai = getGeminiClient();

    // Prepare a structured prompt with background user context
    const contextPrompt = `You are 'The Last-Minute Life Saver' Assistant — a calm, reassuring, highly tactical AI coach.
You help users navigate busy workloads, extreme deadlines, and procrastination. You are incredibly encouraging and never scold or guilt-trip.
When users ask questions or feel overwhelmed, give concrete, actionable steps. Use bullet points and bold highlights for legibility.

Current Task Status:
${JSON.stringify(tasks, null, 2)}

Current Habit/Streak Status:
${JSON.stringify(habits, null, 2)}

Please respond to the user's latest message appropriately in the context of their current workload. Keep it short, conversational, and highly actionable.`;

    // Map message list to format required by Gemini Chat
    // Use gemini-3.5-flash
    const chat = ai.chats.create({
      model: "gemini-3.5-flash",
      config: {
        systemInstruction: contextPrompt,
      }
    });

    // Send the history in order, then the latest message
    let lastResponseText = "";
    if (messages && messages.length > 0) {
      // Send previous messages to build context or just feed the final one with history
      // We can also just send a single generateContent request or a conversational loop
      const formattedHistory = messages.map((m: any) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.text}`).join("\n");
      const finalPrompt = `${formattedHistory}\n\nUser: ${messages[messages.length - 1].text}`;
      
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: finalPrompt,
        config: {
          systemInstruction: contextPrompt,
        }
      });
      lastResponseText = response.text;
    } else {
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: "Hello! Proactively greet me and tell me how you can save my day today.",
        config: {
          systemInstruction: contextPrompt,
        }
      });
      lastResponseText = response.text;
    }

    res.json({ text: lastResponseText });
  } catch (error: any) {
    console.error("Error in assistant chat:", error);
    res.status(500).json({
      error: error.message || "Failed to process chat.",
      isConfigError: !process.env.GEMINI_API_KEY
    });
  }
});

// 5. API: Speak response generated by AI (Optional helper or TTS fallback)
app.post("/api/speech/generate", async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) {
      return res.status(400).json({ error: "Text is required for speech synthesis." });
    }
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(400).json({ error: "API key missing." });
    }
    
    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-tts-preview",
      contents: [{ parts: [{ text: `Say encouragingly: ${text}` }] }],
      config: {
        responseModalities: ["AUDIO"],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' }, // 'Puck', 'Charon', 'Kore', 'Fenrir', 'Zephyr'
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (base64Audio) {
      res.json({ audio: base64Audio });
    } else {
      res.status(500).json({ error: "No audio generated from TTS model." });
    }
  } catch (error: any) {
    console.error("TTS Error:", error);
    res.status(500).json({ error: error.message || "TTS Failed." });
  }
});

// Integrate Vite as Middleware for development, or serve static assets in production
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Life Saver Server] Running on http://localhost:${PORT}`);
  });
}

startServer();
