import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, Send, X, Bot, User, Loader2, Sparkles, Mic, MicOff, Volume2, VolumeX, Languages, History } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI } from "@google/genai";
import ReactMarkdown from 'react-markdown';
import { translateText, indianLanguages } from '../services/BhasiniService';
import { retry } from '../services/geminiService';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export const AIChatbot: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: 'Hello! I am your AgroMate AI assistant. I can help you with crop recommendations, weather analysis, and farm management. Would you like me to perform any specific tasks for you today?' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [selectedLang, setSelectedLang] = useState('en');
  const [showLangSelector, setShowLangSelector] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);
  const chatRef = useRef<any>(null);

  useEffect(() => {
    if (!chatRef.current) {
      chatRef.current = ai.chats.create({
        model: "gemini-3-flash-preview",
        config: {
          systemInstruction: "You are a professional agentic agricultural advisor named AgroMate AI. Provide accurate, science-based advice. Always offer to perform tasks like 'Shall I analyze your soil data?', 'Would you like me to create a planting schedule?', or 'Should I monitor weather alerts for your region?'. Act as a proactive partner in their farming success. Maintain context of the conversation to provide relevant follow-up advice.",
        }
      });
    }
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = selectedLang === 'en' ? 'en-US' : selectedLang;

      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInput(transcript);
        setIsListening(false);
      };

      recognitionRef.current.onerror = (event: any) => {
        if (event.error === 'no-speech') {
          setIsListening(false);
          return;
        }
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }
  }, [selectedLang]);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      recognitionRef.current?.start();
      setIsListening(true);
    }
  };

  const speak = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = selectedLang === 'en' ? 'en-US' : selectedLang;
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
    }
  };

  const toggleSpeaking = () => {
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    } else {
      const lastAssistantMessage = [...messages].reverse().find(m => m.role === 'assistant');
      if (lastAssistantMessage) {
        speak(lastAssistantMessage.content);
      }
    }
  };

  const handleSend = async (textOverride?: string) => {
    const rawInput = textOverride || input.trim();
    if (!rawInput || isLoading) return;

    setInput('');
    
    // 1. Translate user input to English for AI processing if needed
    let userMessage = rawInput;
    if (selectedLang !== 'en') {
      userMessage = await translateText(rawInput, selectedLang, 'en');
    }

    setMessages(prev => [...prev, { role: 'user', content: rawInput }]);
    setIsLoading(true);

    try {
      if (!chatRef.current) {
        chatRef.current = ai.chats.create({
          model: "gemini-3-flash-preview",
          config: {
            systemInstruction: "You are a professional agentic agricultural advisor named AgroMate AI. Provide accurate, science-based advice. Always offer to perform tasks like 'Shall I analyze your soil data?', 'Would you like me to create a planting schedule?', or 'Should I monitor weather alerts for your region?'. Act as a proactive partner in their farming success. Maintain context of the conversation to provide relevant follow-up advice.",
          }
        });
      }

      const aiResponse = await retry(async () => {
        const response = await chatRef.current.sendMessage({ message: userMessage });
        return response?.text || "I'm sorry, I couldn't process that request. Please try again.";
      });
      
      let finalResponse = aiResponse;
      
      // 2. Translate AI response back to user's language if needed
      if (selectedLang !== 'en') {
        finalResponse = await translateText(aiResponse, 'en', selectedLang);
      }

      setMessages(prev => [...prev, { role: 'assistant', content: finalResponse }]);
      
      // Automatically read out the response
      speak(finalResponse);
    } catch (error) {
      console.error("AI Chat Error:", error);
      setMessages(prev => [...prev, { role: 'assistant', content: "Sorry, I'm having trouble connecting to my brain right now. Please try again later." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Floating Toggle Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-8 right-8 w-14 h-14 bg-orange-600 text-white rounded-full shadow-2xl flex items-center justify-center hover:scale-110 transition-all z-50 group"
      >
        <MessageSquare size={24} className="group-hover:rotate-12 transition-transform" />
        <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white" />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-24 right-8 w-[400px] h-[600px] bg-white rounded-[32px] shadow-2xl border border-stone-200 flex flex-col overflow-hidden z-50"
          >
            {/* Header */}
            <div className="p-6 bg-stone-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-orange-500 rounded-xl flex items-center justify-center">
                  <Bot size={24} />
                </div>
                <div>
                  <h3 className="font-bold font-sans">AgroMate AI</h3>
                  <div className="flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                    <span className="text-[10px] text-stone-400 uppercase tracking-widest font-sans">Online Assistant</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="relative">
                  <button 
                    onClick={() => setShowLangSelector(!showLangSelector)}
                    className="p-2 hover:bg-white/10 rounded-xl transition-colors text-stone-400"
                    title="Change Language"
                  >
                    <Languages size={20} />
                  </button>
                  <button 
                    onClick={() => setShowHistory(!showHistory)}
                    className={`p-2 rounded-xl transition-colors ${showHistory ? 'bg-orange-500 text-white' : 'hover:bg-white/10 text-stone-400'}`}
                    title="Chat History"
                  >
                    <History size={20} />
                  </button>
                  <AnimatePresence>
                    {showLangSelector && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="absolute top-full right-0 mt-2 w-48 bg-white rounded-2xl shadow-xl border border-stone-200 overflow-hidden z-50"
                      >
                        <div className="p-2 max-h-64 overflow-y-auto">
                          {indianLanguages.map((lang) => (
                            <button
                              key={lang.code}
                              onClick={() => {
                                setSelectedLang(lang.code);
                                setShowLangSelector(false);
                              }}
                              className={`w-full text-left px-4 py-2 rounded-xl text-xs font-sans transition-colors ${
                                selectedLang === lang.code ? 'bg-orange-600 text-white' : 'text-stone-700 hover:bg-stone-50'
                              }`}
                            >
                              {lang.name}
                            </button>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
                <button 
                  onClick={toggleSpeaking}
                  className={`p-2 rounded-xl transition-colors ${isSpeaking ? 'bg-orange-500 text-white' : 'hover:bg-white/10 text-stone-400'}`}
                  title={isSpeaking ? "Stop speaking" : "Read last response"}
                >
                  {isSpeaking ? <Volume2 size={20} /> : <VolumeX size={20} />}
                </button>
                <button 
                  onClick={() => setIsOpen(false)}
                  className="p-2 hover:bg-white/10 rounded-xl transition-colors text-white"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-stone-50 relative">
              <AnimatePresence>
                {showHistory && (
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="absolute inset-0 bg-white z-40 p-6 overflow-y-auto"
                  >
                    <div className="flex items-center justify-between mb-6">
                      <h4 className="font-bold font-sans text-stone-900">Session History</h4>
                      <button onClick={() => setShowHistory(false)} className="p-2 hover:bg-stone-100 rounded-lg">
                        <X size={16} />
                      </button>
                    </div>
                    <div className="space-y-4">
                      {messages.map((msg, i) => (
                        <div key={i} className="p-3 rounded-xl bg-stone-50 border border-stone-100">
                          <div className="flex items-center gap-2 mb-1">
                            {msg.role === 'user' ? <User size={12} className="text-orange-600" /> : <Bot size={12} className="text-stone-600" />}
                            <span className="text-[10px] uppercase tracking-widest font-bold text-stone-400">
                              {msg.role === 'user' ? 'You' : 'AgroMate'}
                            </span>
                          </div>
                          <p className="text-xs text-stone-700 line-clamp-2">{msg.content}</p>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {messages.map((msg, i) => (
                <div 
                  key={i} 
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`flex gap-3 max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                      msg.role === 'user' ? 'bg-orange-100 text-orange-600' : 'bg-stone-900 text-white'
                    }`}>
                      {msg.role === 'user' ? <User size={16} /> : <Sparkles size={16} />}
                    </div>
                    <div className={`p-4 rounded-2xl text-sm font-sans leading-relaxed ${
                      msg.role === 'user' 
                        ? 'bg-orange-600 text-white rounded-tr-none' 
                        : 'bg-white text-stone-700 shadow-sm border border-stone-100 rounded-tl-none'
                    }`}>
                      <ReactMarkdown>{msg.content}</ReactMarkdown>
                    </div>
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="flex gap-3 items-center text-stone-400">
                    <div className="w-8 h-8 rounded-lg bg-stone-900 text-white flex items-center justify-center">
                      <Loader2 size={16} className="animate-spin" />
                    </div>
                    <span className="text-xs font-sans italic">AgroMate is thinking...</span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-6 bg-white border-t border-stone-100">
              <div className="flex gap-3">
                <button
                  onClick={toggleListening}
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${
                    isListening ? 'bg-red-500 text-white animate-pulse' : 'bg-stone-100 text-stone-500 hover:bg-stone-200'
                  }`}
                >
                  {isListening ? <MicOff size={20} /> : <Mic size={20} />}
                </button>
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                  placeholder={isListening ? "Listening..." : "Ask about crops, soil, or weather..."}
                  className="flex-1 px-4 py-3 bg-stone-50 border border-stone-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 font-sans text-sm"
                />
                <button
                  onClick={() => handleSend()}
                  disabled={isLoading || !input.trim()}
                  className="w-12 h-12 bg-stone-900 text-white rounded-2xl flex items-center justify-center hover:bg-stone-800 transition-all disabled:opacity-50"
                >
                  <Send size={20} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
