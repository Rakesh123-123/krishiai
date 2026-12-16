import React, { useEffect, useRef, useState } from 'react';
import {
  Loader2,
  Mic,
  MicOff,
  Send,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import {
  deleteUserSubdoc,
  logAiUsage,
  saveChatMessage,
} from '../lib/firestoreService';
import type { LanguageCode } from '../lib/i18n';

const SUGGESTED_QUESTIONS: Record<LanguageCode, string[]> = {
  en: [
    'Why are my tomato leaves turning yellow?',
    'Which crop should I grow this season?',
    'How can I improve rice production?',
    'Which fertilizer is suitable for potatoes?',
    'What should I do if my crop gets infected?',
    'How can I calculate my farming profit?',
  ],
  hi: [
    'मेरे टमाटर की पत्तियाँ पीली क्यों हो रही हैं?',
    'इस मौसम में मुझे कौन सी फसल उगानी चाहिए?',
    'धान का उत्पादन कैसे बढ़ाया जाए?',
    'आलू के लिए कौन सा उर्वरक उपयुक्त है?',
    'फसल में रोग लगने पर क्या करें?',
    'खेती का लाभ कैसे निकालें?',
  ],
  bn: [
    'আমার টমেটো গাছের পাতা হলুদ হয়ে যাচ্ছে কেন?',
    'এই মৌসুমে কোন ফসল চাষ করা উচিত?',
    'ধানের ফলন কীভাবে বাড়ানো যায়?',
    'আলুর জন্য কোন সার উপযুক্ত?',
    'ফসলে রোগ লাগলে কী করব?',
    'চাষের লাভ কীভাবে হিসাব করব?',
  ],
};

interface LocalMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  isError?: boolean;
}

export function KrishiBotWidget() {
  const {
    firebaseUser,
    isGuest,
    userProfile,
    farms,
    weatherSnapshot,
    cropHistory,
    diseaseHistory,
    chatMessages,
    language,
    setLanguage,
    isKrishiBotOpen,
    setIsKrishiBotOpen,
    refreshUserData,
    notify,
  } = useApp();

  const [messages, setMessages] = useState<LocalMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [sending, setSending] = useState(false);
  const [listening, setListening] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  const listEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<{ stop: () => void } | null>(null);

  useEffect(() => {
    if (chatMessages.length > 0) {
      setMessages(chatMessages.map((m) => ({ id: m.id, role: m.role, text: m.text })));
    }
  }, [chatMessages]);

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isKrishiBotOpen]);

  useEffect(() => {
    return () => {
      window.speechSynthesis?.cancel();
      recognitionRef.current?.stop();
    };
  }, []);

  const speakText = (id: string, text: string) => {
    if (!('speechSynthesis' in window)) {
      notify('info', 'Text-to-speech is not supported in this browser.');
      return;
    }
    window.speechSynthesis.cancel();
    if (speakingId === id) {
      setSpeakingId(null);
      return;
    }
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = language === 'hi' ? 'hi-IN' : language === 'bn' ? 'bn-IN' : 'en-IN';
    utter.onend = () => setSpeakingId(null);
    utter.onerror = () => setSpeakingId(null);
    setSpeakingId(id);
    window.speechSynthesis.speak(utter);
  };

  const toggleVoiceInput = () => {
    const win = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
        stop: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
        stop: () => void;
      };
    };

    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      notify('info', 'Voice microphone input requires Chrome, Edge, or Android browser speech support.');
      return;
    }

    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    const rec = new SpeechRec();
    rec.lang = language === 'hi' ? 'hi-IN' : language === 'bn' ? 'bn-IN' : 'en-IN';
    rec.interimResults = false;
    rec.onresult = (e) => {
      const transcript = e.results?.[0]?.[0]?.transcript || '';
      if (transcript) {
        setInputText((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
    };
    rec.onerror = () => {
      setListening(false);
      notify('error', 'Could not capture microphone audio. Check mic permissions.');
    };
    rec.onend = () => setListening(false);
    recognitionRef.current = rec;
    setListening(true);
    rec.start();
  };

  const sendMessage = async (textToSend?: string) => {
    const query = (textToSend ?? inputText).trim();
    if (!query || sending) return;

    const userMsg: LocalMessage = { id: `u_${Date.now()}`, role: 'user', text: query };
    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputText('');
    setSending(true);

    try {
      const res = await fetch('/api/krishibot/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: query,
          history: messages.slice(-8).map((m) => ({ role: m.role, text: m.text })),
          language,
          appContext: {
            farmerName: userProfile?.fullName,
            state: userProfile?.state,
            district: userProfile?.district,
            farmsSummary: farms
              .slice(0, 3)
              .map((f) => `${f.farmName} (${f.landArea} ${f.areaUnit}, ${f.soilType}, ${f.currentCrops || 'no crop set'})`)
              .join('; '),
            weatherSummary: weatherSnapshot
              ? `${weatherSnapshot.locationName}: ${weatherSnapshot.temperature}°C, ${weatherSnapshot.condition}, Humidity ${weatherSnapshot.humidity}%, Rain prob ${weatherSnapshot.rainProbabilityMax}%`
              : '',
            recentRecommendation: cropHistory[0]
              ? `${cropHistory[0].topCrop} (${cropHistory[0].suitabilityScore}% match, ${cropHistory[0].season})`
              : '',
            recentDiseaseScan: diseaseHistory[0]
              ? `${diseaseHistory[0].cropType}: ${diseaseHistory[0].diseaseName} (${diseaseHistory[0].status})`
              : '',
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'KrishiBot error');

      const botMsg: LocalMessage = {
        id: `a_${Date.now()}`,
        role: 'assistant',
        text: data.reply,
      };
      setMessages((prev) => [...prev, botMsg]);

      if (firebaseUser && !isGuest) {
        await saveChatMessage(firebaseUser.uid, {
          role: 'user',
          text: query,
          language,
        });
        await saveChatMessage(firebaseUser.uid, {
          role: 'assistant',
          text: data.reply,
          language,
        });
        logAiUsage(firebaseUser.uid, 'krishibot');
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to reach KrishiBot.';
      setMessages((prev) => [
        ...prev,
        { id: `err_${Date.now()}`, role: 'assistant', text: msg, isError: true },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleClearChat = async () => {
    window.speechSynthesis?.cancel();
    setMessages([]);
    if (firebaseUser && !isGuest && chatMessages.length > 0) {
      await Promise.all(
        chatMessages.map((m) => deleteUserSubdoc(firebaseUser.uid, 'chatMessages', m.id).catch(() => {}))
      );
      refreshUserData();
    }
    notify('info', 'KrishiBot conversation cleared.');
  };

  return (
    <>
      {/* Floating KrishiBot Launcher */}
      {!isKrishiBotOpen && (
        <button
          onClick={() => setIsKrishiBotOpen(true)}
          aria-label="Open KrishiBot AI Assistant"
          className="fixed right-4 bottom-20 md:bottom-6 z-40 group flex items-center gap-2.5 pl-1.5 pr-4 py-1.5 rounded-full bg-[#14532d] hover:bg-[#166534] text-white shadow-lg border border-emerald-300/30 transition-transform hover:scale-[1.02] animate-float-slow"
        >
          <img
            src="/src/assets/images/krishibot_avatar_1797402401196.jpg"
            alt="KrishiBot"
            referrerPolicy="no-referrer"
            className="w-10 h-10 rounded-full object-cover bg-white"
          />
          <span className="text-xs font-semibold whitespace-nowrap">KrishiBot AI</span>
        </button>
      )}

      {/* Chat Modal / Drawer */}
      {isKrishiBotOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-end sm:p-5 bg-black/40 backdrop-blur-xs">
          <div className="w-full sm:max-w-lg h-[88vh] sm:h-[640px] flex flex-col bg-white dark:bg-[#0b2416] text-[#0d2818] dark:text-[#f2faf5] rounded-t-3xl sm:rounded-3xl border border-emerald-900/15 dark:border-emerald-200/20 shadow-2xl overflow-hidden">
            {/* Header */}
            <div className="px-5 py-3.5 bg-[#14532d] text-white flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src="/src/assets/images/krishibot_avatar_1797402401196.jpg"
                  alt="KrishiBot Avatar"
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 rounded-full object-cover bg-white shrink-0"
                />
                <div>
                  <div className="font-bold text-sm">KrishiBot</div>
                  <div className="text-[11px] text-emerald-200">Multilingual Farming AI</div>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                  aria-label="KrishiBot language"
                  className="px-2 py-1 rounded-lg bg-white/15 text-white text-xs font-medium focus:outline-none"
                >
                  <option value="en" className="text-black">English</option>
                  <option value="hi" className="text-black">हिन्दी</option>
                  <option value="bn" className="text-black">বাংলা</option>
                </select>
                <button
                  onClick={handleClearChat}
                  title="Clear chat"
                  className="p-2 rounded-lg hover:bg-white/15 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setIsKrishiBotOpen(false)}
                  aria-label="Close KrishiBot"
                  className="p-2 rounded-lg hover:bg-white/15 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.length === 0 && (
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-[#163d28] text-xs leading-relaxed">
                    Namaste! I am KrishiBot. I can check your farm profile, local weather, crop suitability, leaf diseases, fertilizers, mandi prices, and government schemes in English, Hindi, or Bengali.
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-emerald-950/65 dark:text-emerald-100/65 mb-2">
                      Suggested Farming Questions
                    </div>
                    <div className="flex flex-col gap-2">
                      {SUGGESTED_QUESTIONS[language].map((q) => (
                        <button
                          key={q}
                          onClick={() => sendMessage(q)}
                          className="text-left text-xs px-3.5 py-2.5 rounded-xl bg-[#f7faf7] dark:bg-[#071a10] border border-emerald-900/12 dark:border-emerald-200/15 hover:border-[#16a34a] transition-colors"
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs sm:text-sm whitespace-pre-wrap leading-relaxed ${
                      m.role === 'user'
                        ? 'bg-[#14532d] text-white'
                        : m.isError
                        ? 'bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-700 text-amber-950 dark:text-amber-200'
                        : 'bg-[#f7faf7] dark:bg-[#113220] border border-emerald-900/10 dark:border-emerald-200/10'
                    }`}
                  >
                    {m.text}
                  </div>
                  {m.role === 'assistant' && !m.isError && (
                    <button
                      onClick={() => speakText(m.id, m.text)}
                      className="mt-1 inline-flex items-center gap-1 text-[11px] text-[#15803d] dark:text-emerald-300 hover:underline px-1"
                    >
                      {speakingId === m.id ? (
                        <>
                          <VolumeX className="w-3.5 h-3.5" /> Stop Voice
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-3.5 h-3.5" /> Listen
                        </>
                      )}
                    </button>
                  )}
                </div>
              ))}

              {sending && (
                <div className="flex items-center gap-2 text-xs text-emerald-950/65 dark:text-emerald-100/65">
                  <Loader2 className="w-4 h-4 animate-spin text-[#16a34a]" />
                  KrishiBot is thinking...
                </div>
              )}
              <div ref={listEndRef} />
            </div>

            {/* Input Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
              className="p-3 border-t border-emerald-900/10 dark:border-emerald-200/10 flex items-center gap-2 bg-white dark:bg-[#0b2416]"
            >
              <button
                type="button"
                onClick={toggleVoiceInput}
                aria-label="Voice input"
                className={`min-h-[42px] min-w-[42px] flex items-center justify-center rounded-xl border transition-colors ${
                  listening
                    ? 'bg-red-600 text-white border-red-600'
                    : 'bg-[#f7faf7] dark:bg-[#071a10] border-emerald-900/15 dark:border-emerald-200/15'
                }`}
              >
                {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>

              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={
                  language === 'hi'
                    ? 'अपना खेती सवाल लिखें या बोलें...'
                    : language === 'bn'
                    ? 'আপনার চাষের প্রশ্ন লিখুন...'
                    : 'Ask KrishiBot anything about farming...'
                }
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#f7faf7] dark:bg-[#071a10] border border-emerald-900/15 dark:border-emerald-200/15 text-sm focus:outline-none focus:ring-2 focus:ring-[#16a34a]"
              />

              <button
                type="submit"
                disabled={sending || !inputText.trim()}
                aria-label="Send message"
                className="min-h-[42px] min-w-[42px] flex items-center justify-center rounded-xl bg-[#14532d] hover:bg-[#166534] text-white disabled:opacity-50 transition-colors"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
