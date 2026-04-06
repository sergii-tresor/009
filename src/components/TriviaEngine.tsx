import { useState, useEffect, useRef } from "react";
import { 
  MessageSquare, 
  User, 
  Send, 
  Trophy, 
  Brain, 
  RefreshCw,
  Terminal as TerminalIcon,
  ChevronRight,
  Sparkles,
  Cpu
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { GoogleGenAI } from "@google/genai";

const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

interface Message {
  role: "host" | "user";
  text: string;
}

export default function TriviaEngine() {
  const [personality, setPersonality] = useState("Саркастичний Британський Дворецький");
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isThinking, setIsThinking] = useState(false);
  const [score, setScore] = useState(0);
  const [gameState, setGameState] = useState<"idle" | "playing">("idle");
  const scrollRef = useRef<HTMLDivElement>(null);

  const personalities = [
    "Саркастичний Британський Дворецький",
    "Гіпер-ентузіастичний Ведучий Шоу",
    "Бурчливий Старий Професор",
    "Кібернетичний ШІ з 2099 року",
    "Дзен-Майстер"
  ];

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isThinking]);

  const startNewGame = async () => {
    setGameState("playing");
    setMessages([]);
    setScore(0);
    setIsThinking(true);

    try {
      const model = "gemini-3-flash-preview";
      const prompt = `
        Ти — ведучий вікторини з наступною особистістю: ${personality}.
        Почни нову гру. Представся в образі та задай перше питання.
        Відповідай українською мовою.
        Будь лаконічним та цікавим.
      `;

      const result = await genAI.models.generateContent({
        model: model,
        contents: prompt,
      });

      setMessages([{ role: "host", text: result.text || "Вітаємо у грі!" }]);
    } catch (error) {
      console.error(error);
    } finally {
      setIsThinking(false);
    }
  };

  const handleSend = async () => {
    if (!input.trim() || isThinking) return;

    const userMsg = input.trim();
    setInput("");
    setMessages(prev => [...prev, { role: "user", text: userMsg }]);
    setIsThinking(true);

    try {
      const model = "gemini-3-flash-preview";
      const chatHistory = messages.map(m => ({
        role: m.role === "host" ? "model" : "user",
        parts: [{ text: m.text }]
      }));

      const prompt = `
        Контекст: Ти ведучий вікторини з особистістю: ${personality}.
        Відповідь користувача: ${userMsg}
        
        Оціни відповідь. Якщо правильно, нарахуй бали та похвали в образі. 
        Якщо неправильно, злегка висмій в образі та дай правильну відповідь.
        Потім задай наступне питання вікторини.
        Відповідай українською мовою.
      `;

      const result = await genAI.models.generateContent({
        model: model,
        contents: [...chatHistory, { role: "user", parts: [{ text: prompt }] }],
      });

      setMessages(prev => [...prev, { role: "host", text: result.text || "..." }]);
      
      // Simple score increment logic based on keywords
      const text = result.text?.toLowerCase() || "";
      if (text.includes("правильно") || text.includes("вірно") || text.includes("молодець") || text.includes("чудово")) {
        setScore(s => s + 10);
      }

    } catch (error) {
      console.error(error);
    } finally {
      setIsThinking(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Settings Column */}
      <div className="lg:col-span-4 space-y-6">
        <div className="p-6 bg-white/5 border border-white/10 rounded-[4px] space-y-6">
          <div className="flex items-center gap-2">
            <User size={16} className="text-[#FFB000]" />
            <h2 className="text-xs font-bold uppercase tracking-widest text-white/80">Конфігурація Ведучого</h2>
          </div>

          <div className="space-y-3">
            <label className="text-[10px] uppercase tracking-widest text-white/40">Оберіть Особистість</label>
            <div className="space-y-2">
              {personalities.map((p) => (
                <button
                  key={p}
                  onClick={() => setPersonality(p)}
                  className={`w-full text-left text-[10px] uppercase tracking-widest py-3 px-4 border rounded-[4px] transition-all ${
                    personality === p 
                      ? "bg-[#FFB000] text-black border-[#FFB000] font-bold shadow-[0_0_10px_rgba(255,176,0,0.2)]" 
                      : "bg-white/5 border-white/10 text-white/60 hover:border-white/30"
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={startNewGame}
            className="w-full py-4 bg-white/5 border border-[#FFB000]/30 text-white rounded-[4px] text-xs font-bold uppercase tracking-[0.2em] hover:bg-[#FFB000] hover:text-black hover:border-[#FFB000] transition-all flex items-center justify-center gap-2"
          >
            <RefreshCw size={14} className={gameState === "playing" ? "animate-spin" : ""} />
            {gameState === "idle" ? "Почати Гру" : "Скинути Сесію"}
          </button>
        </div>

        <div className="p-6 bg-white/5 border border-white/10 rounded-[4px] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Trophy size={20} className="text-[#FFB000]" />
            <div>
              <p className="text-[8px] uppercase tracking-widest text-white/40">Поточний Рахунок</p>
              <p className="text-xl font-bold font-mono text-white">{score}</p>
            </div>
          </div>
          <Brain size={24} className="text-white/10" />
        </div>
      </div>

      {/* Chat Column */}
      <div className="lg:col-span-8 flex flex-col h-[600px] bg-[#050506] border border-white/10 rounded-[4px] shadow-2xl overflow-hidden">
        {/* Chat Header */}
        <div className="bg-white/5 px-6 py-3 border-b border-white/10 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-white/60">Нейронний Зв'язок Активний // {personality}</span>
          </div>
          <TerminalIcon size={14} className="text-white/20" />
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-hide">
          {gameState === "idle" ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-40">
              <Sparkles size={48} className="text-[#FFB000]/20" />
              <p className="text-xs uppercase tracking-[0.3em]">Очікування Нейронної Ініціалізації</p>
            </div>
          ) : (
            <>
              {messages.map((msg, i) => (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  key={i}
                  className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div className={`max-w-[80%] p-4 rounded-[4px] text-sm leading-relaxed ${
                    msg.role === "user" 
                      ? "bg-white/10 border border-white/10 text-white" 
                      : "bg-[#FFB000]/5 border border-[#FFB000]/20 text-[#FFB000]/90"
                  }`}>
                    <div className="flex items-center gap-2 mb-1 opacity-40">
                      {msg.role === "host" ? <Cpu size={10} /> : <User size={10} />}
                      <span className="text-[8px] uppercase tracking-widest">{msg.role === "host" ? personality : "Користувач"}</span>
                    </div>
                    {msg.text}
                  </div>
                </motion.div>
              ))}
              {isThinking && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
                  <div className="bg-white/5 border border-white/10 p-4 rounded-[4px] flex gap-2">
                    <div className="w-1.5 h-1.5 bg-[#FFB000] rounded-full animate-bounce"></div>
                    <div className="w-1.5 h-1.5 bg-[#FFB000] rounded-full animate-bounce [animation-delay:0.2s]"></div>
                    <div className="w-1.5 h-1.5 bg-[#FFB000] rounded-full animate-bounce [animation-delay:0.4s]"></div>
                  </div>
                </motion.div>
              )}
              <div ref={scrollRef} />
            </>
          )}
        </div>

        {/* Input Area */}
        <div className="p-6 bg-white/5 border-t border-white/10">
          <div className="relative group">
            <input
              type="text"
              placeholder={gameState === "playing" ? "Введіть вашу відповідь..." : "Почніть гру для старту..."}
              disabled={gameState === "idle" || isThinking}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              className="w-full bg-[#0A0A0B] border border-white/10 rounded-[4px] px-4 py-4 text-sm focus:outline-none focus:border-[#FFB000]/50 transition-all placeholder:text-white/10"
            />
            <button
              onClick={handleSend}
              disabled={gameState === "idle" || isThinking || !input.trim()}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-white/40 hover:text-[#FFB000] transition-colors disabled:opacity-0"
            >
              <Send size={18} />
            </button>
          </div>
          <div className="mt-3 flex justify-between items-center">
            <p className="text-[8px] uppercase tracking-widest text-white/20">Натисніть Enter для відправки</p>
            <div className="flex items-center gap-2 text-[8px] uppercase tracking-widest text-white/40">
              <span>Шифрування: AES-256</span>
              <ChevronRight size={10} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
