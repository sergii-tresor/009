/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from "react";
import { 
  Terminal, 
  Cpu, 
  Zap, 
  Layers, 
  Maximize2, 
  Copy, 
  Check, 
  RefreshCw, 
  Monitor,
  Settings,
  ChevronRight,
  Info,
  Brain,
  Sparkles,
  Dices,
  Wand2,
  Palette
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { GoogleGenAI } from "@google/genai";
import TriviaEngine from "./components/TriviaEngine";

// Initialize Gemini
const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

type AppMode = "prompt" | "trivia";
type Theme = "tresor" | "landing";

export default function App() {
  const [mode, setMode] = useState<AppMode>("prompt");
  const [theme, setTheme] = useState<Theme>("landing");
  const [subject, setSubject] = useState("");
  const [atmosphere, setAtmosphere] = useState("");
  const [techLevel, setTechLevel] = useState("Кінематографічний 8K");
  const [output, setOutput] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [isImproving, setIsImproving] = useState<{subject: boolean, atmosphere: boolean}>({ subject: false, atmosphere: false });
  const [copied, setCopied] = useState(false);
  const [terminalLines, setTerminalLines] = useState<string[]>([]);
  const [asciiFrame, setAsciiFrame] = useState(0);
  const terminalContainerRef = useRef<HTMLDivElement>(null);

  const asciiFrames = [
    "(◕‿◕)\n <)  )>\n  /  \\",
    "(◕‿◕)\n /(  /(\n  /  \\"
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setAsciiFrame(prev => (prev + 1) % asciiFrames.length);
    }, 400);
    return () => clearInterval(interval);
  }, []);

  const themeColors = {
    tresor: {
      primary: "#FF0000",
      glow: "rgba(255, 0, 0, 0.4)",
      glowLight: "rgba(255, 0, 0, 0.2)",
      bg: "#050505",
      accent: "#FFFFFF"
    },
    landing: {
      primary: "#FFB000",
      glow: "rgba(255, 176, 0, 0.4)",
      glowLight: "rgba(255, 176, 0, 0.2)",
      bg: "#0A0A0B",
      accent: "#FFFFFF"
    }
  };

  const currentColors = themeColors[theme];

  const techLevels = [
    "Кінематографічний 8K",
    "Гіперреалізм",
    "Індустріальний Бруталізм",
    "Нуар Естетика",
    "Кібер-Органіка",
    "Архітектурна Візуалізація",
    "UX/UI Дизайн-Система",
    "Преміальний Веб-Інтерфейс",
    "3D Рендер Нерухомості",
    "Мінімалістичний Фронтенд",
    "Диджитал-Арт Агенції",
    "Корпоративна Айдентика",
    "Генеративний Веб-Дизайн",
    "Естетика Скляного Морфізму",
    "Високотехнологічний Прототип"
  ];

  const addTerminalLine = (line: string) => {
    setTerminalLines(prev => [...prev, `> ${line}`]);
  };

  const randomizeField = (field: "subject" | "atmosphere") => {
    const subjects = [
      "Бруталістичний моноліт у пустелі",
      "Плавучий кібернетичний сад",
      "Покинута радянська дослідницька станція",
      "Футуристичний скляний собор",
      "Глибоководний індустріальний завод",
      "Неонова алея після дощу",
      "Мінімалістична бетонна вілла в Альпах",
      "Колосальна іржава шестерня в лісі"
    ];
    const atmospheres = [
      "Туман, бурштинове освітлення, кінематографічний пил",
      "Золота година, довгі тіні, високий контраст",
      "Опівнічний синій, неонові акценти, сильний дощ",
      "Ефірний туман, м'яке об'ємне світло",
      "Різке сонячне світло, глибокі тіні, пустельний серпанок",
      "Холодний індустріальний синій, мерехтливі вогні",
      "Теплий захід сонця, відблиски лінз, кінематографічне зерно",
      "Похмуро, капризно, ненасичені тони"
    ];

    if (field === "subject") {
      const rand = subjects[Math.floor(Math.random() * subjects.length)];
      setSubject(rand);
      addTerminalLine(`РАНДОМІЗАЦІЯ ОБ'ЄКТА: ${rand}`);
    } else {
      const rand = atmospheres[Math.floor(Math.random() * atmospheres.length)];
      setAtmosphere(rand);
      addTerminalLine(`РАНДОМІЗАЦІЯ АТМОСФЕРИ: ${rand}`);
    }
  };

  const applyPreset = (presetTheme: Theme) => {
    const presets = {
      tresor: {
        subject: "Агресивний індустріальний комплекс з червоним неоном",
        atmosphere: "Сирий бетон, глибокі тіні, тривожне червоне світло, бруталізм"
      },
      landing: {
        subject: "Елегантний скляний офіс диджитал-агенції",
        atmosphere: "Золота година, м'які відблиски, преміальні матеріали, люксовий мінімалізм"
      }
    };

    const selected = presets[presetTheme];
    setSubject(selected.subject);
    setAtmosphere(selected.atmosphere);
    setTheme(presetTheme);
    addTerminalLine(`ЗАСТОСОВАНО ПРЕСЕТ ${presetTheme.toUpperCase()}: ${selected.subject}`);
  };

  const improveField = async (field: "subject" | "atmosphere") => {
    const currentValue = field === "subject" ? subject : atmosphere;
    if (!currentValue) {
      addTerminalLine(`ПОМИЛКА: Неможливо покращити порожнє поле ${field}.`);
      return;
    }

    setIsImproving(prev => ({ ...prev, [field]: true }));
    addTerminalLine(`ПОКРАЩЕННЯ ${field === "subject" ? "ОБ'ЄКТА" : "АТМОСФЕРИ"}: ${currentValue}`);

    try {
      const model = "gemini-3.1-flash-lite-preview";
      const prompt = `
        Act as a high-end prompt engineer for Higgsfield Visual Engine.
        Improve the following ${field} to be more cinematic, detailed, and professional.
        Keep it concise (under 15 words).
        Current ${field}: ${currentValue}
        Output in Ukrainian.
        Output ONLY the improved string. No quotes, no explanations.
      `;

      const response = await genAI.models.generateContent({
        model: model,
        contents: prompt,
      });

      const improved = response.text?.trim() || currentValue;
      
      if (field === "subject") setSubject(improved);
      else setAtmosphere(improved);
      
      addTerminalLine(`${field === "subject" ? "ОБ'ЄКТ" : "АТМОСФЕРУ"} ПОКРАЩЕНО: ${improved}`);
    } catch (error) {
      console.error(error);
      addTerminalLine(`ПОМИЛКА: Не вдалося покращити ${field}.`);
    } finally {
      setIsImproving(prev => ({ ...prev, [field]: false }));
    }
  };

  useEffect(() => {
    if (terminalContainerRef.current) {
      terminalContainerRef.current.scrollTop = terminalContainerRef.current.scrollHeight;
    }
  }, [terminalLines]);

  const generatePrompt = async () => {
    if (!subject) {
      addTerminalLine("ПОМИЛКА: Відсутній параметр об'єкта.");
      return;
    }

    setIsGenerating(true);
    setTerminalLines(["ІНІЦІАЛІЗАЦІЯ ПРОТОКОЛУ ОРКЕСТРАЦІЇ...", `ОБ'ЄКТ: ${subject}`, `АТМОСФЕРА: ${atmosphere || "За замовчуванням"}`, `ТЕХНІЧНИЙ РІВЕНЬ: ${techLevel}`]);
    
    // Scroll to terminal/output on mobile when generation starts
    if (window.innerWidth < 1024) {
      terminalContainerRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    
    try {
      addTerminalLine("ПІДКЛЮЧЕННЯ ДО ВІЗУАЛЬНОГО ДВИГУНА...");
      
      const model = "gemini-3-flash-preview";
      const prompt = `
        Act as a Higgsfield Visual Engine expert. 
        Construct a high-end cinematic prompt based on these parameters:
        Subject: ${subject}
        Atmosphere: ${atmosphere}
        Tech Level: ${techLevel}
        Theme Context: ${theme === 'tresor' ? 'Aggressive, industrial, red-toned, underground, brutalist' : 'Luxury, premium, amber/gold tones, clean, professional, high-end agency'}
        
        Formula: Subject + Environment + Lighting + Camera + Technical Specifications.
        Style: ${theme === 'tresor' ? 'Industrial brutalism, high contrast, moody, sharp details, red accents' : 'Luxury minimalism, soft reflections, premium materials, amber glow, clean lines'}.
        
        Output ONLY the final prompt string. No explanations.
      `;

      const response = await genAI.models.generateContent({
        model: model,
        contents: prompt,
      });

      const result = response.text || "";
      
      addTerminalLine("СИНТЕЗ ПАРАМЕТРІВ...");
      setTimeout(() => {
        addTerminalLine("ПРОМПТ УСПІШНО ЗГЕНЕРОВАНО.");
        setOutput(result.trim());
        setIsGenerating(false);
      }, 1000);

    } catch (error) {
      console.error(error);
      addTerminalLine("КРИТИЧНА ПОМИЛКА: СИНТЕЗ ПРОВАЛЕНО.");
      setIsGenerating(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div 
      className="min-h-screen text-white font-sans selection:text-black overflow-x-hidden transition-colors duration-500"
      style={{ 
        backgroundColor: currentColors.bg,
        // @ts-ignore
        "--primary-color": currentColors.primary,
        "--glow-color": currentColors.glow,
        "--selection-bg": currentColors.primary
      }}
    >
      <style>{`
        ::selection { background: ${currentColors.primary}; color: black; }
      `}</style>

      {/* Background Grid Effect */}
      <div className="fixed inset-0 pointer-events-none opacity-10">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff10_1px,transparent_1px),linear-gradient(to_bottom,#ffffff10_1px,transparent_1px)] bg-[size:40px_40px]"></div>
      </div>

      {/* Header */}
      <header className="relative z-20 border-b border-white/5 backdrop-blur-md px-6 py-4 flex justify-between items-center sticky top-0" style={{ backgroundColor: `${currentColors.bg}CC` }}>
        <div className="flex items-center gap-3">
          <div className="relative">
            <div 
              className="w-8 h-8 flex items-center justify-center rounded-[4px] transition-all duration-500 shadow-lg relative z-10"
              style={{ backgroundColor: currentColors.primary, boxShadow: `0 0 15px ${currentColors.glow}` }}
            >
              <Cpu size={18} className="text-black" />
            </div>
            <pre 
              className="absolute -left-12 -top-2 text-[8px] font-mono opacity-40 pointer-events-none select-none leading-tight"
              style={{ color: currentColors.primary }}
            >
              {asciiFrames[asciiFrame]}
            </pre>
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-[0.2em] uppercase">AI Оркестратор</h1>
            <p className="text-[10px] text-white/40 uppercase tracking-widest">Візуальний Двигун Higgsfield v2.4</p>
          </div>
        </div>

        {/* Mode Switcher */}
        <div className="flex bg-white/5 p-1 rounded-[4px] border border-white/10">
          <button 
            onClick={() => setMode("prompt")}
            className={`px-4 py-1.5 rounded-[2px] text-[10px] uppercase tracking-widest font-bold transition-all flex items-center gap-2 ${
              mode === "prompt" ? "text-black shadow-lg" : "text-white/40 hover:text-white/60"
            }`}
            style={mode === "prompt" ? { backgroundColor: currentColors.primary, boxShadow: `0 0 10px ${currentColors.glowLight}` } : {}}
          >
            <Zap size={12} />
            Генератор
          </button>
          <button 
            onClick={() => setMode("trivia")}
            className={`px-4 py-1.5 rounded-[2px] text-[10px] uppercase tracking-widest font-bold transition-all flex items-center gap-2 ${
              mode === "trivia" ? "text-black shadow-lg" : "text-white/40 hover:text-white/60"
            }`}
            style={mode === "trivia" ? { backgroundColor: currentColors.primary, boxShadow: `0 0 10px ${currentColors.glowLight}` } : {}}
          >
            <Brain size={12} />
            Вікторина
          </button>
        </div>

        <div className="hidden md:flex items-center gap-4">
          {/* Theme Switcher */}
          <div className="flex bg-white/5 p-1 rounded-[4px] border border-white/10 mr-4">
            <button 
              onClick={() => setTheme("tresor")}
              className={`px-3 py-1 rounded-[2px] text-[8px] uppercase tracking-widest font-bold transition-all ${
                theme === "tresor" ? "bg-red-600 text-white" : "text-white/40 hover:text-white/60"
              }`}
            >
              Tresor
            </button>
            <button 
              onClick={() => setTheme("landing")}
              className={`px-3 py-1 rounded-[2px] text-[8px] uppercase tracking-widest font-bold transition-all ${
                theme === "landing" ? "bg-amber-500 text-black" : "text-white/40 hover:text-white/60"
              }`}
            >
              Landing
            </button>
          </div>

          <div className="flex items-center gap-6 text-[10px] tracking-widest uppercase text-white/60">
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></div>
              Система Онлайн
            </div>
            <Monitor size={14} className="hover:text-white cursor-pointer transition-colors" style={{ color: currentColors.primary }} />
            <Settings size={14} className="hover:text-white cursor-pointer transition-colors" style={{ color: currentColors.primary }} />
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-6xl mx-auto p-8">
        <AnimatePresence mode="wait">
          {mode === "prompt" ? (
            <motion.div 
              key="prompt"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8"
            >
              {/* Left Column: Inputs */}
              <div className="lg:col-span-5 space-y-8">
                <section className="space-y-6">
                  <div className="flex items-center gap-2 mb-2">
                    <Layers size={16} style={{ color: currentColors.primary }} />
                    <h2 className="text-xs font-bold uppercase tracking-widest text-white/80">Конфігурація Параметрів</h2>
                  </div>

                  {/* Subject Input */}
                  <div className="space-y-3">
                    <div className="flex justify-between items-center px-1">
                      <label className="text-[10px] uppercase tracking-widest text-white/40">Об'єкт</label>
                    </div>
                    <div className="relative group">
                      <input 
                        type="text"
                        placeholder="напр. Бруталістичний моноліт у пустелі..."
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-[4px] px-4 py-3 text-sm focus:outline-none transition-all placeholder:text-white/20"
                        style={{ borderLeft: `2px solid ${currentColors.primary}` }}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button 
                        onClick={() => randomizeField("subject")}
                        className="flex items-center justify-center gap-2 py-3 bg-white/5 border border-white/10 rounded-[4px] text-[10px] uppercase tracking-widest font-bold hover:bg-white/10 transition-all group"
                      >
                        <Dices size={14} className="group-hover:rotate-12 transition-transform" style={{ color: currentColors.primary }} />
                        Рандом
                      </button>
                      <button 
                        onClick={() => improveField("subject")}
                        disabled={isImproving.subject || !subject}
                        className={`flex items-center justify-center gap-2 py-3 bg-white/5 border border-white/10 rounded-[4px] text-[10px] uppercase tracking-widest font-bold transition-all group ${isImproving.subject ? "opacity-50" : "hover:bg-white/10"}`}
                      >
                        <Wand2 size={14} className={isImproving.subject ? "animate-spin" : "group-hover:scale-110 transition-transform"} style={{ color: currentColors.primary }} />
                        Покращити
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-2 mt-2">
                      <button 
                        onClick={() => applyPreset("tresor")}
                        className="flex items-center justify-center gap-2 py-3 bg-white/5 border border-white/10 rounded-[4px] text-[10px] uppercase tracking-widest font-bold hover:bg-white/10 transition-all group"
                      >
                        <Palette size={14} className="text-red-500 group-hover:scale-110 transition-transform" />
                        Пре-мейд Tresor
                      </button>
                      <button 
                        onClick={() => applyPreset("landing")}
                        className="flex items-center justify-center gap-2 py-3 bg-white/5 border border-white/10 rounded-[4px] text-[10px] uppercase tracking-widest font-bold hover:bg-white/10 transition-all group"
                      >
                        <Palette size={14} className="text-amber-500 group-hover:scale-110 transition-transform" />
                        Пре-мейд Landing
                      </button>
                    </div>
                  </div>

                  {/* Atmosphere Input */}
                  <div className="space-y-3">
                    <div className="flex justify-between items-center px-1">
                      <label className="text-[10px] uppercase tracking-widest text-white/40">Атмосфера</label>
                    </div>
                    <div className="relative group">
                      <input 
                        type="text"
                        placeholder="напр. Туман, бурштинове світло..."
                        value={atmosphere}
                        onChange={(e) => setAtmosphere(e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-[4px] px-4 py-3 text-sm focus:outline-none transition-all placeholder:text-white/20"
                        style={{ borderLeft: `2px solid ${currentColors.primary}` }}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button 
                        onClick={() => randomizeField("atmosphere")}
                        className="flex items-center justify-center gap-2 py-3 bg-white/5 border border-white/10 rounded-[4px] text-[10px] uppercase tracking-widest font-bold hover:bg-white/10 transition-all group"
                      >
                        <Dices size={14} className="group-hover:rotate-12 transition-transform" style={{ color: currentColors.primary }} />
                        Рандом
                      </button>
                      <button 
                        onClick={() => improveField("atmosphere")}
                        disabled={isImproving.atmosphere || !atmosphere}
                        className={`flex items-center justify-center gap-2 py-3 bg-white/5 border border-white/10 rounded-[4px] text-[10px] uppercase tracking-widest font-bold transition-all group ${isImproving.atmosphere ? "opacity-50" : "hover:bg-white/10"}`}
                      >
                        <Wand2 size={14} className={isImproving.atmosphere ? "animate-spin" : "group-hover:scale-110 transition-transform"} style={{ color: currentColors.primary }} />
                        Покращити
                      </button>
                    </div>
                  </div>

                  {/* Tech Level Selector */}
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase tracking-widest text-white/40 ml-1">Технічна Якість</label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {techLevels.map((level) => (
                        <button
                          key={level}
                          onClick={() => setTechLevel(level)}
                          className={`text-[9px] uppercase tracking-widest py-2 px-2 border rounded-[4px] transition-all min-h-[44px] flex items-center justify-center text-center ${
                            techLevel === level 
                              ? "text-black font-bold shadow-lg" 
                              : "bg-white/5 border-white/10 text-white/60 hover:border-white/30"
                          }`}
                          style={techLevel === level ? { backgroundColor: currentColors.primary, borderColor: currentColors.primary, boxShadow: `0 0 10px ${currentColors.glowLight}` } : {}}
                        >
                          {level}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Generate Button */}
                  <button
                    onClick={generatePrompt}
                    disabled={isGenerating || !subject}
                    className={`w-full py-4 rounded-[4px] flex items-center justify-center gap-3 transition-all relative overflow-hidden group border ${
                      isGenerating || !subject 
                        ? "bg-white/5 text-white/20 border-white/10 cursor-not-allowed" 
                        : "bg-white/5 text-white hover:text-black"
                    }`}
                    style={!isGenerating && subject ? { borderColor: `${currentColors.primary}55` } : {}}
                  >
                    <div 
                      className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                      style={{ backgroundColor: currentColors.primary }}
                    ></div>
                    <div className="relative z-10 flex items-center gap-3">
                      {isGenerating ? (
                        <RefreshCw size={18} className="animate-spin" />
                      ) : (
                        <Zap size={18} className={subject ? "transition-colors" : ""} style={{ color: subject ? currentColors.primary : "inherit" }} />
                      )}
                      <span className="text-xs font-bold uppercase tracking-[0.2em]">
                        {isGenerating ? "Синтез..." : "Почати Генерацію"}
                      </span>
                    </div>
                  </button>
                </section>

                {/* Info Card */}
                <div className="p-4 bg-white/5 border border-white/10 rounded-[4px] flex gap-4">
                  <Info size={20} className="shrink-0" style={{ color: currentColors.primary }} />
                  <p className="text-[10px] leading-relaxed text-white/40 uppercase tracking-wider">
                    AI Оркестратор використовує формулу Higgsfield: 
                    <span className="text-white/60"> [Об'єкт] + [Середовище] + [Освітлення] + [Камера] </span> 
                    для забезпечення максимальної якості результату.
                  </p>
                </div>
              </div>

              {/* Right Column: Output & Terminal */}
              <div className="lg:col-span-7 space-y-6">
                
                {/* Terminal Window */}
                <div className="bg-[#050506] border border-white/10 rounded-[4px] overflow-hidden flex flex-col h-[200px] shadow-2xl">
                  <div className="bg-white/5 px-4 py-2 border-b border-white/10 flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <Terminal size={12} style={{ color: currentColors.primary }} />
                      <span className="text-[10px] font-bold uppercase tracking-widest text-white/60">Системна Консоль</span>
                    </div>
                    <div className="flex gap-1.5">
                      <div className="w-2 h-2 rounded-full bg-white/10"></div>
                      <div className="w-2 h-2 rounded-full bg-white/10"></div>
                      <div className="w-2 h-2 rounded-full" style={{ backgroundColor: `${currentColors.primary}66` }}></div>
                    </div>
                  </div>
                  <div 
                    ref={terminalContainerRef}
                    className="p-4 font-mono text-[10px] text-green-500/80 overflow-y-auto space-y-1 flex-1 scrollbar-hide"
                  >
                    {terminalLines.length === 0 && <div className="animate-pulse">_ ОЧІКУВАННЯ ВВОДУ...</div>}
                    {terminalLines.map((line, i) => (
                      <motion.div 
                        initial={{ opacity: 0, x: -5 }}
                        animate={{ opacity: 1, x: 0 }}
                        key={i}
                      >
                        {line}
                      </motion.div>
                    ))}
                  </div>
                </div>

                {/* Output Card */}
                <div className="relative group">
                  <div 
                    className="absolute -inset-0.5 rounded-[4px] blur opacity-0 group-hover:opacity-100 transition duration-1000"
                    style={{ background: `linear-gradient(90deg, transparent, ${currentColors.glowLight}, transparent)` }}
                  ></div>
                  <div className="relative bg-white/5 border border-white/10 rounded-[4px] p-8 min-h-[300px] flex flex-col justify-between backdrop-blur-xl">
                    <div className="flex justify-between items-start mb-6">
                      <div className="flex items-center gap-2">
                        <Maximize2 size={16} style={{ color: currentColors.primary }} />
                        <h3 className="text-xs font-bold uppercase tracking-widest text-white/80">Результат Генерації</h3>
                      </div>
                      <button 
                        onClick={copyToClipboard}
                        disabled={!output}
                        className={`p-2 rounded-[4px] transition-all ${
                          output 
                            ? "text-white/60" 
                            : "text-white/10 cursor-not-allowed"
                        }`}
                        style={output ? { backgroundColor: `${currentColors.primary}22`, color: currentColors.primary } : {}}
                      >
                        {copied ? <Check size={16} /> : <Copy size={16} />}
                      </button>
                    </div>

                    <div className="flex-1 flex items-center justify-center">
                      <AnimatePresence mode="wait">
                        {output ? (
                          <motion.p 
                            key="output"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="text-lg font-medium leading-relaxed text-center text-white/90"
                          >
                            "{output}"
                          </motion.p>
                        ) : (
                          <motion.div 
                            key="placeholder"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="text-center space-y-4"
                          >
                            <div className="w-12 h-12 border-2 border-white/5 rounded-full mx-auto animate-spin" style={{ borderTopColor: currentColors.primary }}></div>
                            <p className="text-[10px] uppercase tracking-widest text-white/20">Очікування Оркестрації</p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    <div className="mt-8 pt-6 border-t border-white/5 flex justify-between items-center">
                      <div className="flex gap-4">
                        <div className="flex flex-col">
                          <span className="text-[8px] uppercase tracking-widest text-white/30">Токени</span>
                          <span className="text-[10px] font-mono text-white/60">{output ? Math.floor(output.split(' ').length * 1.5) : 0}</span>
                        </div>
                        <div className="flex flex-col">
                          <span className="text-[8px] uppercase tracking-widest text-white/30">Затримка</span>
                          <span className="text-[10px] font-mono text-white/60">{output ? "1.2s" : "0.0s"}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest" style={{ color: `${currentColors.primary}99` }}>
                        <span>Двигун Готовий</span>
                        <ChevronRight size={12} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="trivia"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <TriviaEngine />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="relative z-10 mt-12 border-t border-white/5 p-8 text-center">
        <p className="text-[9px] uppercase tracking-[0.3em] text-white/20">
          Розроблено для Kyiv Architecture Collective &copy; 2026 // Захищений Доступ
        </p>
      </footer>
    </div>
  );
}
