import React, { useEffect, useRef, useState } from 'react';
import {
  FileSpreadsheet,
  FileText,
  Globe,
  ImagePlus,
  Loader2,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  Sparkles,
  Square,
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
import {
  downloadCsvReport,
  downloadPdfReport,
  downloadTextReport,
  type ReportSection,
} from '../lib/reportDownload';

type VoiceName = 'Zephyr' | 'Kore' | 'Puck' | 'Charon';

interface ChatSource {
  title: string;
  url: string;
}

interface ChatReport {
  title: string;
  subtitle?: string;
  filename: string;
  sections: ReportSection[];
}

interface LocalMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  imagePreview?: string;
  sources?: ChatSource[];
  report?: ChatReport;
  statusNote?: string;
  isError?: boolean;
  retryQuery?: string;
}

const VOICE_OPTIONS: Array<{ id: VoiceName; label: Record<LanguageCode, string> }> = [
  { id: 'Zephyr', label: { en: 'Zephyr (Warm)', hi: 'ज़ेफ़िर (मधुर)', bn: 'জেফির (আন্তরিক)' } },
  { id: 'Kore', label: { en: 'Kore (Clear)', hi: 'कोर (स्पष्ट)', bn: 'কোর (স্পষ্ট)' } },
  { id: 'Puck', label: { en: 'Puck (Bright)', hi: 'पक (सक्रिय)', bn: 'পাক (প্রাণবন্ত)' } },
  { id: 'Charon', label: { en: 'Charon (Calm)', hi: 'कैरन (शांत)', bn: 'ক্যারন (শান্ত)' } },
];

const SUGGESTED_QUESTIONS: Record<LanguageCode, string[]> = {
  en: [
    'Why are my tomato leaves turning yellow?',
    'Which crop should I grow this season?',
    'Create a PDF farm action plan for my fields',
    'How can I improve rice production?',
    'Which fertilizer is suitable for potatoes?',
    'What are the latest PM-KISAN & crop scheme updates?',
  ],
  hi: [
    'मेरे टमाटर की पत्तियाँ पीली क्यों हो रही हैं?',
    'इस मौसम में मुझे कौन सी फसल उगानी चाहिए?',
    'मेरे खेत के लिए PDF कार्य योजना रिपोर्ट बनाएं',
    'धान का उत्पादन कैसे बढ़ाया जाए?',
    'आलू के लिए कौन सा उर्वरक उपयुक्त है?',
    'PM-KISAN और सरकारी योजनाओं की ताज़ा जानकारी क्या है?',
  ],
  bn: [
    'আমার টমেটো গাছের পাতা হলুদ হয়ে যাচ্ছে কেন?',
    'এই মৌসুমে কোন ফসল চাষ করা উচিত?',
    'আমার জমির জন্য একটি PDF কর্মপরিকল্পনা রিপোর্ট তৈরি করুন',
    'ধানের ফলন কীভাবে বাড়ানো যায়?',
    'আলুর জন্য কোন সার উপযুক্ত?',
    'PM-KISAN ও সরকারি প্রকল্পের সর্বশেষ তথ্য কী?',
  ],
};

const QUICK_FOLLOW_UPS: Record<LanguageCode, string[]> = {
  en: ['Make a PDF report', 'Organic option?', 'Exact timing?'],
  hi: ['PDF रिपोर्ट बनाओ', 'जैविक उपाय बताएं', 'सही समय क्या है?'],
  bn: ['PDF রিপোর্ট তৈরি করুন', 'জৈব উপায় বলুন', 'সঠিক সময় কখন?'],
};

const BOT_UI: Record<
  LanguageCode,
  {
    placeholder: string;
    autoSpeak: string;
    stopGenerating: string;
    preparingVoice: string;
    transcribing: string;
    recording: string;
    retry: string;
    cleared: string;
    voiceUnsupported: string;
    micDenied: string;
    micError: string;
    voiceFallbackInfo: string;
    sendError: string;
    clearTitle: string;
    autoSpeakTitle: string;
    aiVoiceBadge: string;
    webSearch: string;
    deepMode: string;
    makePdf: string;
    makingPdf: string;
    attachPhoto: string;
    photoAttached: string;
    savePdf: string;
    downloadPdf: string;
    downloadCsv: string;
    downloadTxt: string;
    reportReady: string;
    sectionsCount: string;
    sourcesLabel: string;
    reportDownloaded: string;
    pdfError: string;
    emptySpeech: string;
    voiceLabel: string;
    imageTooLarge: string;
  }
> = {
  en: {
    placeholder: 'Ask anything, attach a photo, or ask for a PDF report...',
    autoSpeak: 'Auto-voice',
    stopGenerating: 'Stop',
    preparingVoice: 'Preparing voice...',
    transcribing: 'Transcribing voice...',
    recording: 'Listening... tap mic to stop',
    retry: 'Retry',
    cleared: 'KrishiBot conversation cleared.',
    voiceUnsupported: 'Voice playback is not supported in this browser.',
    micDenied: 'Microphone permission was denied. Please allow mic access in your browser.',
    micError: 'Could not capture microphone audio. Please try again.',
    voiceFallbackInfo: 'Using device voice while neural AI voice is busy.',
    sendError: 'Unable to reach KrishiBot right now. Please try again.',
    clearTitle: 'Clear chat',
    autoSpeakTitle: 'Automatically read replies aloud & auto-send voice questions',
    aiVoiceBadge: 'Advanced AI • Voice & PDF Reports',
    webSearch: 'Web',
    deepMode: 'Deep',
    makePdf: 'PDF Report',
    makingPdf: 'Building PDF...',
    attachPhoto: 'Attach crop or leaf photo',
    photoAttached: 'Photo attached — ask a question or send directly',
    savePdf: 'PDF',
    downloadPdf: 'Download PDF',
    downloadCsv: 'CSV',
    downloadTxt: 'TXT',
    reportReady: 'AI Report Ready',
    sectionsCount: 'sections',
    sourcesLabel: 'Sources',
    reportDownloaded: 'downloaded successfully.',
    pdfError: 'Could not export PDF right now. Please try again.',
    emptySpeech: 'Did not catch clear speech. Please speak closer to the mic.',
    voiceLabel: 'Voice',
    imageTooLarge: 'Could not read that image. Please try a JPG or PNG photo.',
  },
  hi: {
    placeholder: 'सवाल लिखें, फ़ोटो जोड़ें या PDF रिपोर्ट मांगें...',
    autoSpeak: 'ऑटो-आवाज़',
    stopGenerating: 'रोकें',
    preparingVoice: 'आवाज़ तैयार हो रही है...',
    transcribing: 'आवाज़ लिखी जा रही है...',
    recording: 'सुन रहा हूँ... रोकने के लिए माइक दबाएं',
    retry: 'फिर कोशिश करें',
    cleared: 'कृषिबॉट बातचीत साफ़ कर दी गई।',
    voiceUnsupported: 'इस ब्राउज़र में आवाज़ प्लेबैक उपलब्ध नहीं है।',
    micDenied: 'माइक्रोफ़ोन की अनुमति नहीं मिली। कृपया ब्राउज़र सेटिंग्स में अनुमति दें।',
    micError: 'माइक से आवाज़ रिकॉर्ड नहीं हो सकी। कृपया फिर कोशिश करें।',
    voiceFallbackInfo: 'AI आवाज़ व्यस्त है, इसलिए फ़ोन की आवाज़ का उपयोग हो रहा है।',
    sendError: 'कृषिबॉट से अभी संपर्क नहीं हो सका। कृपया फिर प्रयास करें।',
    clearTitle: 'चैट साफ़ करें',
    autoSpeakTitle: 'जवाब अपने आप पढ़कर सुनाएं',
    aiVoiceBadge: 'उन्नत AI • आवाज़ व PDF रिपोर्ट',
    webSearch: 'वेब खोज',
    deepMode: 'गहन',
    makePdf: 'PDF रिपोर्ट',
    makingPdf: 'PDF बन रहा है...',
    attachPhoto: 'फ़सल या पत्ते की फ़ोटो जोड़ें',
    photoAttached: 'फ़ोटो जुड़ गई — सवाल लिखें या सीधे भेजें',
    savePdf: 'PDF',
    downloadPdf: 'PDF डाउनलोड करें',
    downloadCsv: 'CSV',
    downloadTxt: 'TXT',
    reportReady: 'AI रिपोर्ट तैयार है',
    sectionsCount: 'खंड',
    sourcesLabel: 'स्रोत',
    reportDownloaded: 'सफलतापूर्वक डाउनलोड हो गया।',
    pdfError: 'अभी PDF तैयार नहीं हो सकी। कृपया फिर प्रयास करें।',
    emptySpeech: 'आवाज़ स्पष्ट नहीं मिली। कृपया माइक के पास बोलें।',
    voiceLabel: 'आवाज़',
    imageTooLarge: 'फ़ोटो पढ़ी नहीं जा सकी। कृपया JPG या PNG फ़ोटो चुनें।',
  },
  bn: {
    placeholder: 'প্রশ্ন লিখুন, ছবি দিন বা PDF রিপোর্ট চান...',
    autoSpeak: 'অটো-ভয়েস',
    stopGenerating: 'থামান',
    preparingVoice: 'ভয়েস তৈরি হচ্ছে...',
    transcribing: 'ভয়েস লেখা হচ্ছে...',
    recording: 'শুনছি... থামাতে মাইকে চাপুন',
    retry: 'আবার চেষ্টা করুন',
    cleared: 'কৃষিবট কথোপকথন মুছে ফেলা হয়েছে।',
    voiceUnsupported: 'এই ব্রাউজারে ভয়েস প্লেব্যাক সমর্থিত নয়।',
    micDenied: 'মাইক্রোফোনের অনুমতি দেওয়া হয়নি। ব্রাউজার সেটিংস থেকে অনুমতি দিন।',
    micError: 'মাইক্রোফোন অডিও রেকর্ড করা যায়নি। আবার চেষ্টা করুন।',
    voiceFallbackInfo: 'AI ভয়েস ব্যস্ত থাকায় ডিভাইসের ভয়েস ব্যবহার করা হচ্ছে।',
    sendError: 'এই মুহূর্তে কৃষিবটে সংযোগ করা যাচ্ছে না। আবার চেষ্টা করুন।',
    clearTitle: 'চ্যাট মুছুন',
    autoSpeakTitle: 'উত্তরগুলো স্বয়ংক্রিয়ভাবে পড়ে শোনান',
    aiVoiceBadge: 'উন্নত AI • ভয়েস ও PDF রিপোর্ট',
    webSearch: 'ওয়েব',
    deepMode: 'গভীর',
    makePdf: 'PDF রিপোর্ট',
    makingPdf: 'PDF তৈরি হচ্ছে...',
    attachPhoto: 'ফসল বা পাতার ছবি যুক্ত করুন',
    photoAttached: 'ছবি যুক্ত হয়েছে — প্রশ্ন লিখুন বা সরাসরি পাঠান',
    savePdf: 'PDF',
    downloadPdf: 'PDF ডাউনলোড',
    downloadCsv: 'CSV',
    downloadTxt: 'TXT',
    reportReady: 'AI রিপোর্ট প্রস্তুত',
    sectionsCount: 'অংশ',
    sourcesLabel: 'তথ্যসূত্র',
    reportDownloaded: 'সফলভাবে ডাউনলোড হয়েছে।',
    pdfError: 'এখন PDF তৈরি করা যায়নি। আবার চেষ্টা করুন।',
    emptySpeech: 'কথা স্পষ্ট শোনা যায়নি। মাইকের কাছে বলুন।',
    voiceLabel: 'কণ্ঠ',
    imageTooLarge: 'ছবি পড়া যায়নি। JPG বা PNG ছবি দিন।',
  },
};

function stripMarkdownForSpeech(raw: string): string {
  return raw
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/__([^_]+)__/g, '$1')
    .replace(/^#{1,6}\s*/gm, '')
    .replace(/^\s*[-*•]\s+/gm, '')
    .replace(/^\s*\d+[.)]\s+/gm, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[|~^<>]/g, ' ')
    .replace(/\s*\n+\s*/g, '. ')
    .replace(/\.{2,}/g, '.')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function renderInlineBold(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function FormattedBotMessage({ text }: { text: string }) {
  const lines = text.split('\n');
  const blocks: React.ReactNode[] = [];
  let listItems: string[] = [];
  let orderedItems: string[] = [];

  const flushLists = (keyPrefix: string) => {
    if (listItems.length > 0) {
      blocks.push(
        <ul key={`${keyPrefix}-ul`} className="list-disc pl-4 space-y-1 my-1.5">
          {listItems.map((item, idx) => (
            <li key={idx}>{renderInlineBold(item)}</li>
          ))}
        </ul>
      );
      listItems = [];
    }
    if (orderedItems.length > 0) {
      blocks.push(
        <ol key={`${keyPrefix}-ol`} className="list-decimal pl-4 space-y-1 my-1.5">
          {orderedItems.map((item, idx) => (
            <li key={idx}>{renderInlineBold(item)}</li>
          ))}
        </ol>
      );
      orderedItems = [];
    }
  };

  lines.forEach((rawLine, index) => {
    const line = rawLine.trim();
    if (!line) {
      flushLists(`br-${index}`);
      return;
    }
    const bulletMatch = line.match(/^[-*•]\s+(.+)/);
    if (bulletMatch) {
      if (orderedItems.length > 0) flushLists(`sw-${index}`);
      listItems.push(bulletMatch[1]);
      return;
    }
    const orderedMatch = line.match(/^\d+[.)]\s+(.+)/);
    if (orderedMatch) {
      if (listItems.length > 0) flushLists(`sw-${index}`);
      orderedItems.push(orderedMatch[1]);
      return;
    }
    flushLists(`p-${index}`);
    const headingMatch = line.match(/^#{1,4}\s+(.+)/);
    if (headingMatch) {
      blocks.push(
        <div key={`h-${index}`} className="font-bold mt-2 mb-1">
          {renderInlineBold(headingMatch[1])}
        </div>
      );
    } else {
      blocks.push(
        <p key={`p-${index}`} className={blocks.length > 0 ? 'mt-1.5' : ''}>
          {renderInlineBold(line)}
        </p>
      );
    }
  });
  flushLists('end');

  return <div className="space-y-0.5 leading-relaxed">{blocks}</div>;
}

function messageTextToSections(text: string, heading: string): ReportSection[] {
  const lines = text
    .split('\n')
    .map((l) => l.trim().replace(/^[-*•]\s+/, '').replace(/^#{1,4}\s+/, ''))
    .filter(Boolean);
  return [{ heading, lines: lines.length ? lines : [text] }];
}

function pickBestBrowserVoice(lang: LanguageCode): SpeechSynthesisVoice | null {
  if (!('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  const targetPrefix = lang === 'hi' ? 'hi' : lang === 'bn' ? 'bn' : 'en-IN';
  const fallbackPrefix = lang === 'hi' ? 'hi' : lang === 'bn' ? 'bn' : 'en';

  const exact = voices.find(
    (v) => v.lang.toLowerCase() === (lang === 'hi' ? 'hi-in' : lang === 'bn' ? 'bn-in' : 'en-in')
  );
  if (exact) return exact;

  const googleMatch = voices.find(
    (v) => v.lang.toLowerCase().startsWith(targetPrefix.toLowerCase()) && /google|natural|neural/i.test(v.name)
  );
  if (googleMatch) return googleMatch;

  return voices.find((v) => v.lang.toLowerCase().startsWith(fallbackPrefix.toLowerCase())) || null;
}

async function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const maxSide = 1024;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

function base64ToArrayBuffer(base64: string): ArrayBuffer {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Could not encode audio'));
    reader.readAsDataURL(blob);
  });
}

function pickSupportedAudioMime(): string {
  if (typeof MediaRecorder === 'undefined') return '';
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/ogg;codecs=opus',
    'audio/ogg',
  ];
  return candidates.find((m) => MediaRecorder.isTypeSupported(m)) || '';
}

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function KrishiBotWidget() {
  const {
    firebaseUser,
    isGuest,
    guestName,
    userProfile,
    farms,
    weatherSnapshot,
    cropHistory,
    diseaseHistory,
    chatMessages,
    language,
    setLanguage,
    t,
    isKrishiBotOpen,
    setIsKrishiBotOpen,
    refreshUserData,
    notify,
  } = useApp();

  const ui = BOT_UI[language] || BOT_UI.en;

  const [messages, setMessages] = useState<LocalMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [attachedImage, setAttachedImage] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [streamingId, setStreamingId] = useState<string | null>(null);
  const [generatingPdf, setGeneratingPdf] = useState(false);
  const [downloadingKey, setDownloadingKey] = useState<string | null>(null);

  // Voice Input states
  const [listening, setListening] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [transcribing, setTranscribing] = useState(false);

  // Voice Output states
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [loadingVoiceId, setLoadingVoiceId] = useState<string | null>(null);
  const [autoSpeak, setAutoSpeak] = useState<boolean>(
    () => localStorage.getItem('krishiai_bot_autospeak') === '1'
  );
  const [voiceName, setVoiceName] = useState<VoiceName>(() => {
    const saved = localStorage.getItem('krishiai_bot_voice') as VoiceName | null;
    return saved && ['Zephyr', 'Kore', 'Puck', 'Charon'].includes(saved) ? saved : 'Zephyr';
  });

  // Advanced AI toggles
  const [webSearch, setWebSearch] = useState<boolean>(true);
  const [deepMode, setDeepMode] = useState<boolean>(false);

  const listEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Recording / fallback recognition refs
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const recordTimerRef = useRef<number | null>(null);
  const recognitionRef = useRef<{ stop: () => void } | null>(null);

  // Persistent AudioContext & <audio> element unlocked on user gesture
  const audioCtxRef = useRef<AudioContext | null>(null);
  const bufferSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const audioDataCacheRef = useRef<Map<string, { base64: string; mimeType: string }>>(new Map());

  const streamAbortRef = useRef<AbortController | null>(null);
  const ttsAbortRef = useRef<AbortController | null>(null);
  const ownerKeyRef = useRef<string>('');
  const hasLocalEditsRef = useRef<boolean>(false);
  const sendingRef = useRef<boolean>(false);
  sendingRef.current = sending;
  const savedIdsRef = useRef<Set<string>>(new Set());
  const autoSpeakRef = useRef<boolean>(autoSpeak);
  autoSpeakRef.current = autoSpeak;
  const voiceNameRef = useRef<VoiceName>(voiceName);
  voiceNameRef.current = voiceName;

  const unlockAudio = () => {
    try {
      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
          audioCtxRef.current = new AudioCtx();
        }
        if (audioCtxRef.current.state === 'suspended') {
          void audioCtxRef.current.resume().catch(() => {});
        }
      }
      if (!audioElRef.current) {
        audioElRef.current = new Audio();
      }
    } catch {
      // Ignore if AudioContext is unavailable
    }
  };

  const stopAllAudio = () => {
    ttsAbortRef.current?.abort();
    ttsAbortRef.current = null;
    if (bufferSourceRef.current) {
      try {
        bufferSourceRef.current.onended = null;
        bufferSourceRef.current.stop();
      } catch {
        // already stopped
      }
      bufferSourceRef.current = null;
    }
    if (audioElRef.current) {
      audioElRef.current.pause();
      audioElRef.current.currentTime = 0;
    }
    window.speechSynthesis?.cancel();
    setSpeakingId(null);
    setLoadingVoiceId(null);
  };

  const stopRecordingTracks = () => {
    if (recordTimerRef.current !== null) {
      window.clearInterval(recordTimerRef.current);
      recordTimerRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    setRecordingSeconds(0);
  };

  // Sync messages cleanly on login, logout, account switch, or initial Firestore load
  useEffect(() => {
    const ownerKey = firebaseUser ? `user:${firebaseUser.uid}` : isGuest ? 'guest' : 'anon';
    const ownerChanged = ownerKeyRef.current !== ownerKey;
    if (ownerChanged) {
      ownerKeyRef.current = ownerKey;
      hasLocalEditsRef.current = false;
      savedIdsRef.current.clear();
      stopAllAudio();
      streamAbortRef.current?.abort();
      setSending(false);
      setStreamingId(null);
      if (!firebaseUser || isGuest) {
        setMessages([]);
        return;
      }
      setMessages(chatMessages.map((m) => ({ id: m.id, role: m.role, text: m.text })));
      return;
    }
    if (firebaseUser && !isGuest && !sendingRef.current && !hasLocalEditsRef.current) {
      setMessages(chatMessages.map((m) => ({ id: m.id, role: m.role, text: m.text })));
    }
  }, [firebaseUser, isGuest, chatMessages]);

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isKrishiBotOpen]);

  useEffect(() => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
    }
    return () => {
      stopAllAudio();
      stopRecordingTracks();
      streamAbortRef.current?.abort();
      recognitionRef.current?.stop();
    };
  }, []);

  const toggleAutoSpeak = () => {
    unlockAudio();
    setAutoSpeak((prev) => {
      const next = !prev;
      localStorage.setItem('krishiai_bot_autospeak', next ? '1' : '0');
      if (!next) stopAllAudio();
      return next;
    });
  };

  const handleVoiceChange = (next: VoiceName) => {
    unlockAudio();
    setVoiceName(next);
    localStorage.setItem('krishiai_bot_voice', next);
  };

  const speakWithBrowserFallback = (id: string, text: string, lang: LanguageCode) => {
    if (!('speechSynthesis' in window)) {
      notify('info', ui.voiceUnsupported);
      setSpeakingId(null);
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(stripMarkdownForSpeech(text));
    utter.lang = lang === 'hi' ? 'hi-IN' : lang === 'bn' ? 'bn-IN' : 'en-IN';
    const bestVoice = pickBestBrowserVoice(lang);
    if (bestVoice) utter.voice = bestVoice;
    utter.rate = 0.96;
    utter.pitch = 1.0;
    utter.onend = () => setSpeakingId(null);
    utter.onerror = () => setSpeakingId(null);
    setSpeakingId(id);
    window.speechSynthesis.speak(utter);
  };

  const playBase64Audio = async (
    id: string,
    base64: string,
    mimeType: string,
    fallbackText: string,
    lang: LanguageCode
  ) => {
    // 1. Prefer Web Audio API (AudioContext) — immune to async autoplay restrictions once unlocked
    try {
      const ctx = audioCtxRef.current;
      if (ctx && ctx.state !== 'closed') {
        if (ctx.state === 'suspended') {
          await ctx.resume().catch(() => {});
        }
        const arrayBuf = base64ToArrayBuffer(base64);
        const audioBuffer = await ctx.decodeAudioData(arrayBuf.slice(0));
        const source = ctx.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(ctx.destination);
        source.onended = () => {
          if (bufferSourceRef.current === source) bufferSourceRef.current = null;
          setSpeakingId(null);
        };
        bufferSourceRef.current = source;
        setSpeakingId(id);
        source.start(0);
        return;
      }
    } catch {
      // Fall through to persistent HTMLAudioElement
    }

    // 2. Fallback to persistent HTMLAudioElement
    try {
      const buf = base64ToArrayBuffer(base64);
      const blob = new Blob([buf], { type: mimeType || 'audio/wav' });
      const url = URL.createObjectURL(blob);
      const el = audioElRef.current || new Audio();
      audioElRef.current = el;
      el.src = url;
      el.onended = () => {
        URL.revokeObjectURL(url);
        setSpeakingId(null);
      };
      el.onerror = () => {
        URL.revokeObjectURL(url);
        speakWithBrowserFallback(id, fallbackText, lang);
      };
      setSpeakingId(id);
      await el.play();
      return;
    } catch {
      // 3. Final fallback to browser SpeechSynthesis
      speakWithBrowserFallback(id, fallbackText, lang);
    }
  };

  const speakText = async (id: string, text: string, targetLang?: LanguageCode) => {
    unlockAudio();
    const lang = targetLang || language;
    const chosenVoice = voiceNameRef.current;
    const isSameActive = speakingId === id || loadingVoiceId === id;
    stopAllAudio();
    if (isSameActive) return;

    const clean = stripMarkdownForSpeech(text);
    if (!clean) return;

    const cacheKey = `${lang}::${chosenVoice}::${clean}`;
    const cached = audioDataCacheRef.current.get(cacheKey);
    if (cached) {
      await playBase64Audio(id, cached.base64, cached.mimeType, text, lang);
      return;
    }

    const controller = new AbortController();
    ttsAbortRef.current = controller;
    setLoadingVoiceId(id);

    try {
      const res = await fetch('/api/krishibot/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, language: lang, voice: chosenVoice }),
        signal: controller.signal,
      });

      if (!res.ok) {
        throw new Error(`TTS HTTP ${res.status}`);
      }
      const data = (await res.json()) as { audioBase64?: string; mimeType?: string };
      if (!data.audioBase64) throw new Error('Empty audio payload');
      if (controller.signal.aborted) return;

      const mimeType = data.mimeType || 'audio/wav';
      if (audioDataCacheRef.current.size >= 24) {
        const firstKey = audioDataCacheRef.current.keys().next().value;
        if (firstKey) audioDataCacheRef.current.delete(firstKey);
      }
      audioDataCacheRef.current.set(cacheKey, { base64: data.audioBase64, mimeType });

      setLoadingVoiceId(null);
      await playBase64Audio(id, data.audioBase64, mimeType, text, lang);
    } catch (err) {
      if (controller.signal.aborted) {
        setLoadingVoiceId(null);
        return;
      }
      setLoadingVoiceId(null);
      if (err instanceof Error && !err.message.includes('abort')) {
        notify('info', ui.voiceFallbackInfo);
      }
      speakWithBrowserFallback(id, text, lang);
    }
  };

  const transcribeAudioBlob = async (blob: Blob, shouldAutoSend: boolean) => {
    setTranscribing(true);
    try {
      const audioDataUrl = await blobToDataUrl(blob);
      const res = await fetch('/api/krishibot/transcribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ audioDataUrl, language }),
      });
      const data = (await res.json()) as { transcript?: string; error?: string };
      if (!res.ok) {
        throw new Error(data.error || ui.micError);
      }
      const transcript = (data.transcript || '').trim();
      if (!transcript) {
        notify('info', ui.emptySpeech);
        return;
      }
      if (shouldAutoSend) {
        void sendMessage(transcript);
      } else {
        setInputText((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
    } catch (err) {
      notify('error', err instanceof Error ? err.message : ui.micError);
    } finally {
      setTranscribing(false);
    }
  };

  const startBrowserSpeechFallback = () => {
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
      notify('error', ui.micError);
      return;
    }

    const rec = new SpeechRec();
    rec.lang = language === 'hi' ? 'hi-IN' : language === 'bn' ? 'bn-IN' : 'en-IN';
    rec.interimResults = false;
    rec.onresult = (e) => {
      const transcript = e.results?.[0]?.[0]?.transcript || '';
      if (transcript) {
        if (autoSpeakRef.current) {
          void sendMessage(transcript);
        } else {
          setInputText((prev) => (prev ? `${prev} ${transcript}` : transcript));
        }
      }
    };
    rec.onerror = () => {
      setListening(false);
      notify('error', ui.micError);
    };
    rec.onend = () => setListening(false);
    recognitionRef.current = rec;
    setListening(true);
    rec.start();
  };

  const toggleVoiceInput = async () => {
    unlockAudio();
    stopAllAudio();

    if (transcribing) return;

    // Stop active recording
    if (listening) {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      } else if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setListening(false);
      return;
    }

    // Prefer universal MediaRecorder + Gemini 3.5 Transcribe
    if (typeof MediaRecorder !== 'undefined' && navigator.mediaDevices?.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaStreamRef.current = stream;
        const mimeType = pickSupportedAudioMime();
        const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
        recordedChunksRef.current = [];
        mediaRecorderRef.current = recorder;

        recorder.ondataavailable = (evt) => {
          if (evt.data && evt.data.size > 0) {
            recordedChunksRef.current.push(evt.data);
          }
        };

        recorder.onstop = () => {
          stopRecordingTracks();
          const finalMime = recorder.mimeType || mimeType || 'audio/webm';
          const blob = new Blob(recordedChunksRef.current, { type: finalMime });
          recordedChunksRef.current = [];
          if (blob.size > 400) {
            void transcribeAudioBlob(blob, autoSpeakRef.current);
          } else {
            notify('info', ui.emptySpeech);
          }
        };

        recorder.start();
        setRecordingSeconds(0);
        setListening(true);
        recordTimerRef.current = window.setInterval(() => {
          setRecordingSeconds((sec) => {
            if (sec >= 59) {
              if (mediaRecorderRef.current?.state !== 'inactive') {
                mediaRecorderRef.current?.stop();
                setListening(false);
              }
              return sec;
            }
            return sec + 1;
          });
        }, 1000);
        return;
      } catch (err) {
        stopRecordingTracks();
        const isDenied =
          err instanceof DOMException && (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError');
        if (isDenied) {
          notify('error', ui.micDenied);
          return;
        }
        startBrowserSpeechFallback();
        return;
      }
    }

    startBrowserSpeechFallback();
  };

  const handleImagePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file);
      setAttachedImage(dataUrl);
    } catch {
      notify('error', ui.imageTooLarge);
    }
  };

  const buildAppContext = () => ({
    farmerName: userProfile?.fullName || guestName || undefined,
    state: userProfile?.state,
    district: userProfile?.district,
    farmsSummary: farms
      .slice(0, 3)
      .map(
        (f) =>
          `${f.farmName} (${f.landArea} ${f.areaUnit}, ${f.soilType}, ${f.currentCrops || 'no crop set'})`
      )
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
  });

  const handleReportDownload = async (
    report: ChatReport,
    format: 'pdf' | 'csv' | 'txt',
    key: string
  ) => {
    setDownloadingKey(`${key}:${format}`);
    try {
      if (format === 'pdf') {
        await downloadPdfReport(report.filename, report.title, report.sections, {
          subtitle: report.subtitle,
          language,
        });
      } else if (format === 'csv') {
        downloadCsvReport(report.filename, report.title, report.sections, {
          subtitle: report.subtitle,
          language,
        });
      } else {
        downloadTextReport(report.filename, report.title, report.sections, {
          subtitle: report.subtitle,
          language,
        });
      }
      notify('success', `${format.toUpperCase()} ${ui.reportDownloaded}`);
    } catch {
      notify('error', ui.pdfError);
    } finally {
      setDownloadingKey(null);
    }
  };

  const handleGenerateAiReport = async () => {
    if (generatingPdf || sending) return;
    unlockAudio();
    hasLocalEditsRef.current = true;
    setGeneratingPdf(true);
    try {
      const historySnapshot = messages
        .filter((m) => !m.isError && m.text.trim())
        .slice(-12)
        .map((m) => ({ role: m.role, text: m.text }));

      const res = await fetch('/api/krishibot/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: inputText.trim() || undefined,
          history: historySnapshot,
          language,
          appContext: buildAppContext(),
        }),
      });
      const data = (await res.json()) as { report?: ChatReport; error?: string };
      if (!res.ok || !data.report) {
        throw new Error(data.error || ui.pdfError);
      }

      const report = data.report;
      const msgId = `r_${Date.now()}`;
      const confirmText =
        language === 'hi'
          ? `आपकी रिपोर्ट **"${report.title}"** तैयार है। नीचे दिए गए बटन से PDF, CSV या TXT के रूप में डाउनलोड करें।`
          : language === 'bn'
          ? `আপনার রিপোর্ট **"${report.title}"** প্রস্তুত। নিচের বোতাম থেকে PDF, CSV বা TXT হিসেবে ডাউনলোড করুন।`
          : `Your report **"${report.title}"** is ready. Tap below to download it as a PDF, CSV, or TXT file.`;

      setMessages((prev) => [
        ...prev,
        { id: msgId, role: 'assistant', text: confirmText, report },
      ]);
      if (inputText.trim()) setInputText('');

      if (firebaseUser && !isGuest) {
        logAiUsage(firebaseUser.uid, 'krishibot');
      }
      if (autoSpeakRef.current) {
        void speakText(msgId, confirmText, language);
      }
    } catch (err) {
      notify('error', err instanceof Error ? err.message : ui.pdfError);
    } finally {
      setGeneratingPdf(false);
    }
  };

  const stopGenerating = () => {
    streamAbortRef.current?.abort();
    streamAbortRef.current = null;
    setSending(false);
    setStreamingId(null);
  };

  const sendMessage = async (textToSend?: string, isRetry = false) => {
    const query = (textToSend ?? inputText).trim();
    const imageToSend = !textToSend && !isRetry ? attachedImage : null;
    if ((!query && !imageToSend) || sending) return;

    unlockAudio();
    stopAllAudio();
    const requestLang = language;
    const displayQuery =
      query ||
      (requestLang === 'hi'
        ? 'कृपया इस फ़सल की फ़ोटो की जांच करें और सलाह दें।'
        : requestLang === 'bn'
        ? 'দয়া করে এই ফসলের ছবিটি পরীক্ষা করে পরামর্শ দিন।'
        : 'Please inspect this crop photo and advise.');

    const historySnapshot = messages
      .filter((m) => !m.isError && m.text.trim())
      .slice(-10)
      .map((m) => ({ role: m.role, text: m.text }));

    hasLocalEditsRef.current = true;
    const userLocalId = `u_${Date.now()}`;
    const assistantId = `a_${Date.now()}`;
    if (!isRetry) {
      const userMsg: LocalMessage = {
        id: userLocalId,
        role: 'user',
        text: displayQuery,
        imagePreview: imageToSend || undefined,
      };
      setMessages((prev) => [...prev, userMsg, { id: assistantId, role: 'assistant', text: '' }]);
      if (!textToSend) setInputText('');
      if (imageToSend) setAttachedImage(null);
    } else {
      setMessages((prev) => [
        ...prev.filter((m) => !(m.isError && m.retryQuery === displayQuery)),
        { id: assistantId, role: 'assistant', text: '' },
      ]);
    }

    setSending(true);
    setStreamingId(assistantId);

    const controller = new AbortController();
    streamAbortRef.current = controller;
    let accumulated = '';
    let collectedSources: ChatSource[] = [];
    let collectedReport: ChatReport | undefined;

    const processSseFrame = (frame: string) => {
      const lines = frame.split(/\r?\n/);
      for (const rawLine of lines) {
        const line = rawLine.trim();
        if (!line.startsWith('data:')) continue;
        const jsonStr = line.slice(5).trim();
        if (!jsonStr) continue;
        let parsed: {
          delta?: string;
          status?: string;
          sources?: ChatSource[];
          report?: ChatReport;
          done?: boolean;
          error?: string;
        } = {};
        try {
          parsed = JSON.parse(jsonStr);
        } catch {
          continue;
        }
        if (parsed.error) {
          throw new Error(parsed.error);
        }
        if (parsed.status) {
          setMessages((prev) =>
            prev.map((m) => (m.id === assistantId ? { ...m, statusNote: parsed.status } : m))
          );
        }
        if (parsed.sources && Array.isArray(parsed.sources)) {
          collectedSources = parsed.sources;
          const sourcesSnap = collectedSources;
          setMessages((prev) =>
            prev.map((m) => (m.id === assistantId ? { ...m, sources: sourcesSnap } : m))
          );
        }
        if (parsed.report) {
          collectedReport = parsed.report;
          const reportSnap = collectedReport;
          setMessages((prev) =>
            prev.map((m) => (m.id === assistantId ? { ...m, report: reportSnap } : m))
          );
        }
        if (parsed.delta) {
          accumulated += parsed.delta;
          const snapshot = accumulated;
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId ? { ...m, text: snapshot, statusNote: undefined } : m
            )
          );
        }
      }
    };

    const runJsonFallback = async (payload: string) => {
      const fallbackRes = await fetch('/api/krishibot/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
        signal: controller.signal,
      });
      const fallbackData = (await fallbackRes.json()) as {
        reply?: string;
        sources?: ChatSource[];
        report?: ChatReport;
        error?: string;
      };
      if (!fallbackRes.ok) throw new Error(fallbackData.error || ui.sendError);
      accumulated = fallbackData.reply || '';
      collectedSources = fallbackData.sources || [];
      collectedReport = fallbackData.report;
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? {
                ...m,
                text: accumulated,
                sources: collectedSources.length ? collectedSources : m.sources,
                report: collectedReport || m.report,
                statusNote: undefined,
              }
            : m
        )
      );
    };

    try {
      const payload = JSON.stringify({
        message: displayQuery,
        history: historySnapshot,
        language: requestLang,
        imageDataUrl: imageToSend || undefined,
        enableSearch: webSearch,
        deepMode,
        appContext: buildAppContext(),
      });

      const res = await fetch('/api/krishibot/chat/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
        signal: controller.signal,
      });

      if (!res.ok || !res.body) {
        await runJsonFallback(payload);
      } else {
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
          const { value, done } = await reader.read();
          if (done) {
            buffer += decoder.decode();
            if (buffer.trim()) {
              processSseFrame(buffer);
            }
            break;
          }
          buffer += decoder.decode(value, { stream: true });

          const events = buffer.split(/\r?\n\r?\n/);
          buffer = events.pop() || '';

          for (const evt of events) {
            processSseFrame(evt);
          }
        }

        if (!accumulated.trim() && !collectedReport && !controller.signal.aborted) {
          await runJsonFallback(payload);
        }
      }

      if (!accumulated.trim() && !collectedReport) {
        throw new Error(ui.sendError);
      }

      if (!accumulated.trim() && collectedReport) {
        accumulated =
          requestLang === 'hi'
            ? `आपकी रिपोर्ट **"${collectedReport.title}"** तैयार है।`
            : requestLang === 'bn'
            ? `আপনার রিপোর্ট **"${collectedReport.title}"** প্রস্তুত।`
            : `Your report **"${collectedReport.title}"** is ready below.`;
        const snap = accumulated;
        setMessages((prev) =>
          prev.map((m) => (m.id === assistantId ? { ...m, text: snap, statusNote: undefined } : m))
        );
      }

      if (firebaseUser && !isGuest) {
        const [savedUserId, savedAssistantId] = await Promise.all([
          !isRetry
            ? saveChatMessage(firebaseUser.uid, {
                role: 'user',
                text: displayQuery,
                language: requestLang,
              }).catch(() => null)
            : Promise.resolve(null),
          saveChatMessage(firebaseUser.uid, {
            role: 'assistant',
            text: accumulated,
            language: requestLang,
          }).catch(() => null),
        ]);
        if (savedUserId) savedIdsRef.current.add(savedUserId);
        if (savedAssistantId) savedIdsRef.current.add(savedAssistantId);
        logAiUsage(firebaseUser.uid, 'krishibot');
      }

      if (autoSpeakRef.current && accumulated.trim()) {
        void speakText(assistantId, accumulated, requestLang);
      }
    } catch (err) {
      if (controller.signal.aborted) {
        if (!accumulated.trim() && !collectedReport) {
          setMessages((prev) => prev.filter((m) => m.id !== assistantId));
        }
      } else {
        const msg = err instanceof Error ? err.message : ui.sendError;
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? { ...m, text: msg, isError: true, statusNote: undefined, retryQuery: displayQuery }
              : m
          )
        );
      }
    } finally {
      if (streamAbortRef.current === controller) {
        streamAbortRef.current = null;
      }
      setSending(false);
      setStreamingId(null);
    }
  };

  const handleClearChat = async () => {
    stopAllAudio();
    stopGenerating();
    hasLocalEditsRef.current = true;
    setMessages([]);
    const idsToDelete = new Set<string>([
      ...chatMessages.map((m) => m.id),
      ...Array.from(savedIdsRef.current),
    ]);
    savedIdsRef.current.clear();
    if (firebaseUser && !isGuest && idsToDelete.size > 0) {
      await Promise.all(
        Array.from(idsToDelete).map((id) =>
          deleteUserSubdoc(firebaseUser.uid, 'chatMessages', id).catch(() => {})
        )
      );
      refreshUserData();
    }
    notify('info', ui.cleared);
  };

  const handleClose = () => {
    stopAllAudio();
    if (listening && mediaRecorderRef.current?.state !== 'inactive') {
      mediaRecorderRef.current?.stop();
      setListening(false);
    }
    setIsKrishiBotOpen(false);
  };

  const lastMessage = messages[messages.length - 1];
  const showFollowUps = !sending && lastMessage?.role === 'assistant' && !lastMessage.isError;

  return (
    <>
      {/* Floating KrishiBot Launcher */}
      {!isKrishiBotOpen && (
        <button
          onClick={() => {
            unlockAudio();
            setIsKrishiBotOpen(true);
          }}
          aria-label="Open KrishiBot AI Assistant"
          className="fixed right-4 bottom-20 md:bottom-6 z-40 group flex items-center gap-2.5 pl-1.5 pr-4 py-1.5 rounded-full bg-[#718F72] hover:bg-[#5D7A5E] text-white shadow-lg border border-emerald-300/30 transition-transform hover:scale-[1.02] animate-float-slow"
        >
          <img
            src="/src/assets/images/krishibot_avatar_1797402401196.jpg"
            alt="KrishiBot"
            referrerPolicy="no-referrer"
            className="w-10 h-10 rounded-full object-cover bg-[#FAFCF8]"
          />
          <span className="text-xs font-semibold whitespace-nowrap">{t.krishiBotAiBtn}</span>
        </button>
      )}

      {/* Chat Modal / Drawer */}
      {isKrishiBotOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-end sm:p-5 bg-black/40 backdrop-blur-xs">
          <div className="w-full sm:max-w-xl h-[90vh] sm:h-[700px] flex flex-col bg-[#FAFCF8] dark:bg-[#212E24] text-[#26362A] dark:text-[#EEF3EC] rounded-t-3xl sm:rounded-3xl border border-emerald-900/15 dark:border-emerald-200/20 shadow-2xl overflow-hidden">
            {/* Header */}
            <div className="px-4 py-3 bg-[#718F72] text-white flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <img
                  src="/src/assets/images/krishibot_avatar_1797402401196.jpg"
                  alt="KrishiBot Avatar"
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 rounded-full object-cover bg-[#FAFCF8] shrink-0"
                />
                <div className="min-w-0">
                  <div className="font-bold text-sm truncate">{t.krishiBotTitle}</div>
                  <div className="text-[11px] text-emerald-200 truncate">{ui.aiVoiceBadge}</div>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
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
                  title={ui.clearTitle}
                  className="p-2 rounded-lg hover:bg-white/15 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <button
                  onClick={handleClose}
                  aria-label="Close KrishiBot"
                  className="p-2 rounded-lg hover:bg-white/15 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Compact AI Controls Toolbar */}
            <div className="px-3 py-2 bg-[#EEF3EC] dark:bg-[#253429] border-b border-emerald-900/10 dark:border-emerald-200/10 flex flex-wrap items-center justify-between gap-1.5 text-[11px]">
              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  type="button"
                  onClick={() => setWebSearch((v) => !v)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-medium border transition-colors ${
                    webSearch
                      ? 'bg-[#718F72] text-white border-[#718F72]'
                      : 'bg-[#FAFCF8] dark:bg-[#1A241C] border-emerald-900/15 dark:border-emerald-200/15 text-emerald-950/75 dark:text-emerald-100/75'
                  }`}
                >
                  <Globe className="w-3 h-3" />
                  {ui.webSearch}
                </button>

                <button
                  type="button"
                  onClick={() => setDeepMode((v) => !v)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-medium border transition-colors ${
                    deepMode
                      ? 'bg-[#567257] text-white border-[#567257]'
                      : 'bg-[#FAFCF8] dark:bg-[#1A241C] border-emerald-900/15 dark:border-emerald-200/15 text-emerald-950/75 dark:text-emerald-100/75'
                  }`}
                >
                  <Sparkles className="w-3 h-3" />
                  {ui.deepMode}
                </button>

                <button
                  type="button"
                  onClick={toggleAutoSpeak}
                  title={ui.autoSpeakTitle}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-medium border transition-colors ${
                    autoSpeak
                      ? 'bg-[#718F72] text-white border-[#718F72]'
                      : 'bg-[#FAFCF8] dark:bg-[#1A241C] border-emerald-900/15 dark:border-emerald-200/15 text-emerald-950/75 dark:text-emerald-100/75'
                  }`}
                >
                  {autoSpeak ? <Volume2 className="w-3 h-3" /> : <VolumeX className="w-3 h-3" />}
                  {ui.autoSpeak}
                </button>

                <select
                  value={voiceName}
                  onChange={(e) => handleVoiceChange(e.target.value as VoiceName)}
                  aria-label={ui.voiceLabel}
                  className="px-2 py-1 rounded-lg bg-[#FAFCF8] dark:bg-[#1A241C] border border-emerald-900/15 dark:border-emerald-200/15 text-[11px] font-medium focus:outline-none"
                >
                  {VOICE_OPTIONS.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.label[language] || v.label.en}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={handleGenerateAiReport}
                disabled={generatingPdf || sending}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-semibold bg-[#FAFCF8] dark:bg-[#2D3F31] text-[#718F72] dark:text-emerald-200 border border-[#718F72]/25 dark:border-emerald-300/25 hover:bg-emerald-100/60 dark:hover:bg-[#374C3C] disabled:opacity-50 transition-colors"
              >
                {generatingPdf ? (
                  <>
                    <Loader2 className="w-3 h-3 animate-spin" />
                    {ui.makingPdf}
                  </>
                ) : (
                  <>
                    <FileText className="w-3 h-3" />
                    {ui.makePdf}
                  </>
                )}
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.length === 0 && (
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-[#2D3F31] text-xs sm:text-sm leading-relaxed">
                    {t.krishiBotWelcome}
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-emerald-950/65 dark:text-emerald-100/65 mb-2">
                      {t.suggestedQuestions}
                    </div>
                    <div className="flex flex-col gap-2">
                      {(SUGGESTED_QUESTIONS[language] || SUGGESTED_QUESTIONS.en).map((q) => (
                        <button
                          key={q}
                          onClick={() => sendMessage(q)}
                          className="text-left text-xs px-3.5 py-2.5 rounded-xl bg-[#E9EFE6] dark:bg-[#1A241C] border border-emerald-900/12 dark:border-emerald-200/15 hover:border-[#718F72] transition-colors"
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
                    className={`max-w-[90%] rounded-2xl px-4 py-3 text-xs sm:text-sm leading-relaxed ${
                      m.role === 'user'
                        ? 'bg-[#718F72] text-white whitespace-pre-wrap'
                        : m.isError
                        ? 'bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-700 text-amber-950 dark:text-amber-200'
                        : 'bg-[#E9EFE6] dark:bg-[#2D3F31] border border-emerald-900/10 dark:border-emerald-200/10'
                    }`}
                  >
                    {m.imagePreview && (
                      <img
                        src={m.imagePreview}
                        alt="Uploaded crop photo"
                        className="mb-2 max-h-44 rounded-xl object-cover border border-white/20"
                      />
                    )}

                    {m.role === 'assistant' && !m.isError ? (
                      m.text ? (
                        <FormattedBotMessage text={m.text} />
                      ) : (
                        <span className="inline-flex items-center gap-2 text-xs text-emerald-950/65 dark:text-emerald-100/65">
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-[#718F72]" />
                          {m.statusNote || t.krishiBotThinking}
                        </span>
                      )
                    ) : (
                      m.text
                    )}

                    {/* Grounded Web Search Sources */}
                    {m.sources && m.sources.length > 0 && (
                      <div className="mt-2.5 pt-2 border-t border-emerald-900/10 dark:border-emerald-200/10 flex flex-wrap items-center gap-1.5">
                        <span className="text-[10px] font-semibold uppercase tracking-wide opacity-65">
                          {ui.sourcesLabel}:
                        </span>
                        {m.sources.map((src) => (
                          <a
                            key={src.url}
                            href={src.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-100/70 dark:bg-emerald-900/40 text-[#718F72] dark:text-emerald-200 text-[10px] hover:underline max-w-[180px] truncate"
                          >
                            <Globe className="w-2.5 h-2.5 shrink-0" />
                            <span className="truncate">{src.title}</span>
                          </a>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* AI-Generated Downloadable PDF Report Card */}
                  {m.report && (
                    <div className="mt-2 w-full max-w-[90%] rounded-2xl bg-emerald-50 dark:bg-[#2D3F31] border border-[#718F72]/20 dark:border-emerald-300/20 p-3.5 space-y-2.5">
                      <div className="flex items-start gap-2.5">
                        <div className="p-2 rounded-xl bg-[#718F72] text-white shrink-0">
                          <FileText className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-[10px] font-semibold uppercase tracking-wide text-[#567257] dark:text-emerald-300">
                            {ui.reportReady} · {m.report.sections.length} {ui.sectionsCount}
                          </div>
                          <div className="text-xs sm:text-sm font-bold leading-snug">
                            {m.report.title}
                          </div>
                          {m.report.subtitle && (
                            <div className="text-[11px] opacity-75 truncate">{m.report.subtitle}</div>
                          )}
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => handleReportDownload(m.report!, 'pdf', m.id)}
                          disabled={downloadingKey !== null}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#718F72] hover:bg-[#5D7A5E] text-white text-[11px] font-semibold disabled:opacity-60"
                        >
                          {downloadingKey === `${m.id}:pdf` ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <FileText className="w-3.5 h-3.5" />
                          )}
                          {ui.downloadPdf}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleReportDownload(m.report!, 'csv', m.id)}
                          disabled={downloadingKey !== null}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#FAFCF8] dark:bg-[#212E24] border border-emerald-900/15 dark:border-emerald-200/15 text-[11px] font-medium hover:border-[#718F72]"
                        >
                          <FileSpreadsheet className="w-3.5 h-3.5 text-[#567257]" />
                          {ui.downloadCsv}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleReportDownload(m.report!, 'txt', m.id)}
                          disabled={downloadingKey !== null}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#FAFCF8] dark:bg-[#212E24] border border-emerald-900/15 dark:border-emerald-200/15 text-[11px] font-medium hover:border-[#718F72]"
                        >
                          <FileText className="w-3.5 h-3.5 opacity-70" />
                          {ui.downloadTxt}
                        </button>
                      </div>
                    </div>
                  )}

                  {m.role === 'assistant' && m.isError && m.retryQuery && (
                    <button
                      onClick={() => sendMessage(m.retryQuery, true)}
                      className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-amber-800 dark:text-amber-300 hover:underline px-1"
                    >
                      <RotateCcw className="w-3 h-3" /> {ui.retry}
                    </button>
                  )}

                  {m.role === 'assistant' && !m.isError && m.text && streamingId !== m.id && (
                    <div className="mt-1 flex items-center gap-3 px-1">
                      <button
                        onClick={() => speakText(m.id, m.text)}
                        className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#567257] dark:text-emerald-300 hover:underline"
                      >
                        {loadingVoiceId === m.id ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" /> {ui.preparingVoice}
                          </>
                        ) : speakingId === m.id ? (
                          <>
                            <VolumeX className="w-3.5 h-3.5" /> {t.stopVoiceLabel}
                          </>
                        ) : (
                          <>
                            <Volume2 className="w-3.5 h-3.5" /> {t.listenLabel}
                          </>
                        )}
                      </button>

                      {!m.report && (
                        <button
                          type="button"
                          onClick={() =>
                            handleReportDownload(
                              {
                                title:
                                  language === 'hi'
                                    ? 'कृषिबॉट सलाह रिपोर्ट'
                                    : language === 'bn'
                                    ? 'কৃষিবট পরামর্শ রিপোর্ট'
                                    : 'KrishiBot Advisory Summary',
                                subtitle: userProfile?.state
                                  ? `${userProfile.district ? `${userProfile.district}, ` : ''}${userProfile.state}`
                                  : undefined,
                                filename: `KrishiBot-Advice-${Date.now()}`,
                                sections: messageTextToSections(
                                  m.text,
                                  language === 'hi'
                                    ? 'मुख्य सलाह'
                                    : language === 'bn'
                                    ? 'মূল পরামর্শ'
                                    : 'AI Advisory'
                                ),
                              },
                              'pdf',
                              `msg-${m.id}`
                            )
                          }
                          disabled={downloadingKey !== null}
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-950/65 dark:text-emerald-100/70 hover:text-[#718F72] dark:hover:text-emerald-300 hover:underline"
                        >
                          {downloadingKey === `msg-${m.id}:pdf` ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          ) : (
                            <FileText className="w-3 h-3" />
                          )}
                          {ui.savePdf}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))}

              {showFollowUps && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {(QUICK_FOLLOW_UPS[language] || QUICK_FOLLOW_UPS.en).map((chip) => (
                    <button
                      key={chip}
                      onClick={() => sendMessage(chip)}
                      className="text-[11px] px-3 py-1.5 rounded-full bg-emerald-50 dark:bg-[#2D3F31] border border-emerald-900/12 dark:border-emerald-200/15 hover:border-[#718F72] transition-colors"
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              )}

              <div ref={listEndRef} />
            </div>

            {/* Attached Photo Preview / Live Recording Banner */}
            {(attachedImage || listening || transcribing) && (
              <div className="px-3 py-2 border-t border-emerald-900/10 dark:border-emerald-200/10 bg-[#E9EFE6] dark:bg-[#253429] flex items-center justify-between gap-2 text-xs">
                {attachedImage && (
                  <div className="flex items-center gap-2 min-w-0">
                    <img
                      src={attachedImage}
                      alt="Attached preview"
                      className="w-10 h-10 rounded-lg object-cover border border-emerald-900/15"
                    />
                    <span className="truncate opacity-80">{ui.photoAttached}</span>
                    <button
                      type="button"
                      onClick={() => setAttachedImage(null)}
                      aria-label="Remove photo"
                      className="p-1 rounded-full hover:bg-emerald-900/10"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {listening && (
                  <div className="flex items-center gap-2 text-red-600 dark:text-red-400 font-semibold">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-pulse" />
                    <span>
                      {ui.recording} ({formatDuration(recordingSeconds)})
                    </span>
                  </div>
                )}

                {transcribing && (
                  <div className="flex items-center gap-2 text-[#567257] dark:text-emerald-300 font-medium">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>{ui.transcribing}</span>
                  </div>
                )}
              </div>
            )}

            {/* Input Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void sendMessage();
              }}
              className="p-3 border-t border-emerald-900/10 dark:border-emerald-200/10 flex items-center gap-2 bg-[#FAFCF8] dark:bg-[#212E24]"
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImagePick}
                className="hidden"
              />

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                title={ui.attachPhoto}
                aria-label={ui.attachPhoto}
                className="min-h-[42px] min-w-[42px] flex items-center justify-center rounded-xl border bg-[#E9EFE6] dark:bg-[#1A241C] border-emerald-900/15 dark:border-emerald-200/15 hover:border-[#718F72] transition-colors"
              >
                <ImagePlus className="w-4 h-4 text-[#567257] dark:text-emerald-300" />
              </button>

              <button
                type="button"
                onClick={() => void toggleVoiceInput()}
                disabled={transcribing}
                aria-label="Voice input"
                title={listening ? ui.recording : 'Voice input'}
                className={`min-h-[42px] min-w-[42px] flex items-center justify-center rounded-xl border transition-colors disabled:opacity-60 ${
                  listening
                    ? 'bg-red-600 text-white border-red-600 animate-pulse'
                    : 'bg-[#E9EFE6] dark:bg-[#1A241C] border-emerald-900/15 dark:border-emerald-200/15 hover:border-[#718F72]'
                }`}
              >
                {transcribing ? (
                  <Loader2 className="w-4 h-4 animate-spin text-[#567257]" />
                ) : listening ? (
                  <MicOff className="w-4 h-4" />
                ) : (
                  <Mic className="w-4 h-4" />
                )}
              </button>

              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={ui.placeholder}
                className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl bg-[#E9EFE6] dark:bg-[#1A241C] border border-emerald-900/15 dark:border-emerald-200/15 text-sm focus:outline-none focus:ring-2 focus:ring-[#718F72]"
              />

              {sending ? (
                <button
                  type="button"
                  onClick={stopGenerating}
                  aria-label={ui.stopGenerating}
                  title={ui.stopGenerating}
                  className="min-h-[42px] min-w-[42px] flex items-center justify-center rounded-xl bg-red-600 hover:bg-red-700 text-white transition-colors"
                >
                  <Square className="w-4 h-4 fill-current" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={!inputText.trim() && !attachedImage}
                  aria-label="Send message"
                  className="min-h-[42px] min-w-[42px] flex items-center justify-center rounded-xl bg-[#718F72] hover:bg-[#5D7A5E] text-white disabled:opacity-50 transition-colors"
                >
                  <Send className="w-4 h-4" />
                </button>
              )}
            </form>
          </div>
        </div>
      )}
    </>
  );
}
