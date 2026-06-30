import React, { useState, useRef, useEffect } from "react";
import { 
  Send, 
  User, 
  HelpCircle, 
  Mic, 
  MicOff, 
  Volume2, 
  VolumeX, 
  Sparkles, 
  RefreshCw,
  PlusCircle
} from "lucide-react";
import { Message, Task, Habit } from "../types";
import { SpeechRecognizer, speakText, stopSpeaking } from "../utils/speech";

interface AssistantChatProps {
  messages: Message[];
  tasks: Task[];
  habits: Habit[];
  onSendMessage: (text: string) => Promise<void>;
  isGeneratingChat: boolean;
}

export default function AssistantChat({
  messages,
  tasks,
  habits,
  onSendMessage,
  isGeneratingChat
}: AssistantChatProps) {
  const [inputText, setInputText] = useState("");
  const [isDictating, setIsDictating] = useState(false);
  const [isSpeakingMsgId, setIsSpeakingMsgId] = useState<string | null>(null);
  const [recognizer] = useState(() => new SpeechRecognizer());

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isGeneratingChat]);

  // Handle dictating messages
  const handleDictateMsg = () => {
    if (isDictating) {
      recognizer.stop();
      setIsDictating(false);
    } else {
      setIsDictating(true);
      recognizer.start(
        (text) => {
          setInputText((prev) => (prev ? prev + " " + text : text));
        },
        () => setIsDictating(false),
        (err) => {
          console.error("Mic error:", err);
          setIsDictating(false);
        }
      );
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isGeneratingChat) return;

    const textToSend = inputText;
    setInputText("");
    await onSendMessage(textToSend);
  };

  const handleQuickPrompt = async (prompt: string) => {
    if (isGeneratingChat) return;
    await onSendMessage(prompt);
  };

  const handleSpeakMsg = (msgId: string, text: string) => {
    if (isSpeakingMsgId === msgId) {
      stopSpeaking();
      setIsSpeakingMsgId(null);
    } else {
      setIsSpeakingMsgId(msgId);
      speakText(
        text,
        undefined,
        () => setIsSpeakingMsgId(null)
      );
    }
  };

  const quickPrompts = [
    "What should I focus on right now?",
    "I am feeling overwhelmed. Help me prioritize.",
    "Draft an SOS delay request message for a teammate.",
    "Give me a 5-minute stress-relief breathing plan."
  ];

  return (
    <div className="flex flex-col h-[calc(100vh-180px)] bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
      
      {/* Header */}
      <div className="bg-white p-4 border-b border-slate-150 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-emerald-50 rounded-xl text-emerald-600 border border-emerald-100">
            <HelpCircle size={18} />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900 tracking-tight">AI Last-Minute Adviser</h2>
            <p className="text-[10px] text-slate-500 font-medium">Contextual deadline navigation & planning</p>
          </div>
        </div>
        <span className="text-[10px] bg-slate-50 px-2 py-0.5 border border-slate-150 text-slate-500 font-mono rounded">
          Gemini 2.5 Active
        </span>
      </div>

      {/* Messages Window */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-5">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center max-w-md mx-auto space-y-5">
            <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100 text-emerald-600 animate-pulse">
              <Sparkles size={28} />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-sm font-bold text-slate-800">How can I rescue your schedule today?</h3>
              <p className="text-xs text-slate-500 leading-relaxed font-medium">
                I have visibility over all your active tasks and streaks. Ask me to outline a checklist, draft emails to buy time, or re-arrange your calendar.
              </p>
            </div>

            {/* Quick Prompts cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full pt-4">
              {quickPrompts.map((prompt, idx) => (
                <button
                  key={idx}
                  onClick={() => handleQuickPrompt(prompt)}
                  className="p-3 text-left text-xs bg-slate-50 hover:bg-slate-100 text-slate-600 hover:text-slate-800 rounded-xl border border-slate-200 hover:border-slate-300 transition-all duration-150 flex items-start gap-1.5 cursor-pointer"
                >
                  <PlusCircle size={14} className="text-emerald-600 shrink-0 mt-0.5" />
                  <span>{prompt}</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            {messages.map((msg) => {
              const isUser = msg.role === "user";
              const isSpeaking = isSpeakingMsgId === msg.id;

              return (
                <div 
                  key={msg.id} 
                  className={`flex gap-3 max-w-[85%] ${isUser ? "ml-auto flex-row-reverse" : "mr-auto"}`}
                >
                  {/* Avatar */}
                  <div className={`w-8 h-8 rounded-full shrink-0 flex items-center justify-center border text-xs ${
                    isUser 
                      ? "bg-emerald-50 border-emerald-100 text-emerald-700" 
                      : "bg-slate-50 border-slate-200 text-slate-600"
                  }`}>
                    {isUser ? <User size={14} /> : <HelpCircle size={14} />}
                  </div>

                  {/* Body speech bubble */}
                  <div className={`p-4 rounded-2xl relative space-y-2 border text-xs leading-relaxed ${
                    isUser
                      ? "bg-emerald-600 border-emerald-500/20 text-white rounded-tr-none shadow-none"
                      : "bg-slate-50 border-slate-200 text-slate-800 rounded-tl-none font-sans"
                  }`}>
                    
                    {/* Message text with basic paragraph/bullet render support */}
                    <div className="space-y-1">
                      {msg.text.split("\n").map((line, idx) => {
                        // Bold highlights
                        let formattedLine = line;
                        const boldMatches = line.match(/\*\*(.*?)\*\*/g);
                        if (boldMatches) {
                          boldMatches.forEach(m => {
                            const word = m.replace(/\*\*/g, "");
                            formattedLine = formattedLine.replace(m, `<b>${word}</b>`);
                          });
                        }

                        // Bullet point rendering
                        if (line.trim().startsWith("- ") || line.trim().startsWith("* ")) {
                          return (
                            <li 
                              key={idx} 
                              className="ml-3 list-disc pt-0.5"
                              dangerouslySetInnerHTML={{ __html: formattedLine.trim().substring(2) }}
                            />
                          );
                        }
                        return (
                          <p 
                            key={idx} 
                            dangerouslySetInnerHTML={{ __html: formattedLine }} 
                          />
                        );
                      })}
                    </div>

                    {/* TTS Action speaker button */}
                    {!isUser && (
                      <div className="flex justify-end pt-1">
                        <button
                          onClick={() => handleSpeakMsg(msg.id, msg.text)}
                          title={isSpeaking ? "Stop Speaking" : "Read Aloud"}
                          className={`p-1 rounded-md transition-all cursor-pointer ${
                            isSpeaking 
                              ? "bg-emerald-50 text-emerald-600 border border-emerald-200" 
                              : "text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                          }`}
                        >
                          {isSpeaking ? <VolumeX size={12} /> : <Volume2 size={12} />}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {isGeneratingChat && (
              <div className="flex gap-3 max-w-[80%] mr-auto">
                <div className="w-8 h-8 rounded-full bg-slate-50 border border-slate-200 text-slate-600 shrink-0 flex items-center justify-center text-xs">
                  <HelpCircle size={14} />
                </div>
                <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl rounded-tl-none text-xs flex items-center gap-2">
                  <RefreshCw size={12} className="text-emerald-600 animate-spin" />
                  <span className="text-slate-550 font-medium">Deconstructing options...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input Tray Form */}
      <form onSubmit={handleSubmit} className="p-4 bg-white border-t border-slate-150 space-y-3">
        {/* Quick Suggestion buttons on tray */}
        {messages.length > 0 && (
          <div className="flex gap-2 overflow-x-auto pb-1 max-w-full scrollbar-none">
            <button
              type="button"
              onClick={() => handleQuickPrompt("What are my highest priority tasks left today?")}
              className="px-2.5 py-1 text-[10px] font-semibold bg-slate-50 text-slate-600 hover:text-slate-900 border border-slate-200 rounded-lg shrink-0 transition-all cursor-pointer"
            >
              📊 Check Priority Work
            </button>
            <button
              type="button"
              onClick={() => handleQuickPrompt("I need to email my teacher/boss to ask for a 1-day extension. Help me draft it.")}
              className="px-2.5 py-1 text-[10px] font-semibold bg-slate-50 text-slate-600 hover:text-slate-900 border border-slate-200 rounded-lg shrink-0 transition-all cursor-pointer"
            >
              ✉️ Draft Extension SOS
            </button>
            <button
              type="button"
              onClick={() => handleQuickPrompt("Are there any quick, easy wins I can check off to build momentum?")}
              className="px-2.5 py-1 text-[10px] font-semibold bg-slate-50 text-slate-600 hover:text-slate-900 border border-slate-200 rounded-lg shrink-0 transition-all cursor-pointer"
            >
              ⚡ Find Quick Wins
            </button>
          </div>
        )}

        <div className="flex gap-2">
          <div className="relative flex-1">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Type your question or request here..."
              className="w-full pr-12 pl-4 py-3 bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-none transition-all"
            />
            {recognizer.isSupported() && (
              <button
                type="button"
                onClick={handleDictateMsg}
                title="Voice dictation"
                className={`absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-lg transition-all cursor-pointer ${
                  isDictating 
                    ? "bg-emerald-50 text-emerald-600 animate-pulse border border-emerald-200" 
                    : "text-slate-400 hover:text-slate-600 hover:bg-slate-100"
                }`}
              >
                {isDictating ? <MicOff size={14} /> : <Mic size={14} />}
              </button>
            )}
          </div>

          <button
            type="submit"
            disabled={isGeneratingChat || !inputText.trim()}
            className="px-4.5 bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-600/40 text-white rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1.5 shrink-0 shadow-none cursor-pointer"
          >
            <Send size={14} />
          </button>
        </div>
      </form>

    </div>
  );
}
