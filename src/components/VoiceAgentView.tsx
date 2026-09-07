import React, { useState, useEffect, useRef } from 'react';
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Square,
  Play,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Radio,
  Cpu,
  ArrowRight,
  RefreshCw,
  Send,
  Bot,
  User,
  Clock,
  CheckSquare,
  Target,
  ExternalLink,
  ChevronRight,
  Layers,
  Zap,
  Info,
  Sliders
} from 'lucide-react';
import {
  HQState,
  VoiceSession,
  VoiceMessage,
  VoiceState,
  Task,
  CompanyGoal,
  ApprovalRequest
} from '../types';
import { processVoiceCommand, createNewVoiceSession } from '../lib/api';

interface VoiceAgentViewProps {
  hqState: HQState;
  onRefreshState: () => Promise<void>;
  onNavigate: (view: string, subId?: string) => void;
  defaultPrompt?: string;
  isDrawerMode?: boolean;
  onCloseDrawer?: () => void;
}

const QUICK_COMMANDS = [
  "Atlas, give me today's business briefing.",
  "Atlas, what are the biggest problems right now?",
  "Ask Apollo to analyze our sales performance.",
  "Tell Hermes to prepare a marketing strategy.",
  "What is the workforce doing right now?",
  "Show pending approvals.",
  "Create a goal to increase monthly revenue by 20 percent by December.",
  "Create a high-priority task for Hermes to prepare a customer retention strategy.",
  "Why is our revenue down 8 percent?",
  "What should we do to fix this?"
];

export const VoiceAgentView: React.FC<VoiceAgentViewProps> = ({
  hqState,
  onRefreshState,
  onNavigate,
  defaultPrompt,
  isDrawerMode,
  onCloseDrawer
}) => {
  const [voiceState, setVoiceState] = useState<VoiceState>('IDLE');
  const [sessionId, setSessionId] = useState<string>('');
  const [transcriptHistory, setTranscriptHistory] = useState<VoiceMessage[]>([]);
  const [currentInput, setCurrentInput] = useState<string>('');
  const [statusMessage, setStatusMessage] = useState<string>('Ready for Founder instruction');
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isContinuous, setIsContinuous] = useState<boolean>(false);
  const [audioLevel, setAudioLevel] = useState<number>(0);
  const [micSupported, setMicSupported] = useState<boolean>(true);
  const [micPermissionDenied, setMicPermissionDenied] = useState<boolean>(false);
  const [activeSpeaker, setActiveSpeaker] = useState<{ name: string; title: string; avatar?: string }>({
    name: 'ATLAS AI (CEO)',
    title: 'Autonomous Chief Executive Officer & Orchestrator'
  });

  // Audio Context & Recognition references
  const recognitionRef = useRef<any>(null);
  const isListeningRef = useRef<boolean>(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const transcriptEndRef = useRef<HTMLDivElement>(null);

  // Initialize session
  useEffect(() => {
    const initSession = async () => {
      try {
        const newSess = await createNewVoiceSession();
        setSessionId(newSess.id);
        
        // Initial greeting message
        const welcomeMessage: VoiceMessage = {
          id: `vmsg-init`,
          sessionId: newSess.id,
          speaker: 'ATLAS',
          speakerTitle: 'AI CEO & Orchestrator',
          speakerAvatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80',
          text: `Good day, Alex. I am ATLAS, your Chief Executive Officer and central workforce orchestrator. You can speak naturally to direct our 9 specialized AI departments, check CONNECT business telemetry, create goals, delegate tasks, and authorize high-priority operations.`,
          spokenSummary: `Good day, Alex. ATLAS is online and ready for your strategic directive.`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          messageType: 'response',
          executionStatus: 'NONE'
        };
        setTranscriptHistory([welcomeMessage]);
      } catch (err) {
        console.warn('Voice session initialization error:', err);
      }
    };

    initSession();

    // Check Speech Recognition capability
    const SpeechRecognitionClass = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognitionClass) {
      setMicSupported(false);
    }

    return () => {
      stopListening();
      stopSpeech();
    };
  }, []);

  // Scroll to bottom of transcript
  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [transcriptHistory, voiceState]);

  // Handle default prompt if passed
  useEffect(() => {
    if (defaultPrompt && defaultPrompt.trim().length > 0) {
      handleProcessSpeech(defaultPrompt);
    }
  }, [defaultPrompt]);

  // Stop any active SpeechSynthesis
  const stopSpeech = () => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    if (voiceState === 'SPEAKING') {
      setVoiceState('IDLE');
      setStatusMessage('Speech paused. Ready for next command.');
    }
  };

  // Speak text using browser SpeechSynthesis
  const speakText = (text: string, onEndCallback?: () => void) => {
    if (isMuted || !text || typeof window === 'undefined' || !window.speechSynthesis) {
      if (onEndCallback) onEndCallback();
      return;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.05;
    utterance.pitch = 0.98;

    // Pick best natural sounding English voice
    const voices = window.speechSynthesis.getVoices();
    const englishVoice = voices.find(v => v.lang.startsWith('en') && (v.name.includes('Natural') || v.name.includes('Google') || v.name.includes('Daniel') || v.name.includes('Samantha'))) || voices.find(v => v.lang.startsWith('en'));
    if (englishVoice) {
      utterance.voice = englishVoice;
    }

    utterance.onstart = () => {
      setVoiceState('SPEAKING');
      setStatusMessage('ATLAS is responding...');
    };

    utterance.onend = () => {
      setVoiceState('IDLE');
      setStatusMessage('Ready for Founder instruction');
      if (onEndCallback) onEndCallback();
      if (isContinuous) {
        setTimeout(() => startListening(), 400);
      }
    };

    utterance.onerror = (e) => {
      console.warn('Speech synthesis notice:', e);
      setVoiceState('IDLE');
      setStatusMessage('Ready for Founder instruction');
      if (onEndCallback) onEndCallback();
    };

    window.speechSynthesis.speak(utterance);
  };

  // Start Speech Recognition
  const startListening = () => {
    // Interruption safety: if speaking, cancel immediately
    stopSpeech();

    const SpeechRecognitionClass = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognitionClass) {
      setMicSupported(false);
      setStatusMessage('Web Speech API is unavailable in this environment. Text mode active.');
      return;
    }

    try {
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch (e) {}
      }

      const recognition = new SpeechRecognitionClass();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        isListeningRef.current = true;
        setVoiceState('LISTENING');
        setStatusMessage('Listening to Founder...');
        initMicVisualizer();
      };

      recognition.onresult = (event: any) => {
        let interim = '';
        let final = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            final += event.results[i][0].transcript;
          } else {
            interim += event.results[i][0].transcript;
          }
        }

        const heard = final || interim;
        if (heard) {
          setCurrentInput(heard);
        }
      };

      recognition.onerror = (event: any) => {
        console.warn('Speech recognition event:', event.error);
        stopMicVisualizer();
        isListeningRef.current = false;

        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setMicPermissionDenied(true);
          setVoiceState('ERROR');
          setStatusMessage('Microphone access restricted. You can type instructions or click quick commands.');
        } else if (event.error === 'no-speech') {
          setVoiceState('IDLE');
          setStatusMessage('No speech detected. Ready for your instruction.');
        } else {
          setVoiceState('IDLE');
          setStatusMessage('Microphone idle. Ready for your instruction.');
        }
      };

      recognition.onend = () => {
        isListeningRef.current = false;
        stopMicVisualizer();

        if (currentInput.trim().length > 0) {
          const phrase = currentInput.trim();
          setCurrentInput('');
          handleProcessSpeech(phrase);
        } else {
          if (voiceState === 'LISTENING') {
            setVoiceState('IDLE');
            setStatusMessage('Ready for Founder instruction');
          }
        }
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err: any) {
      console.warn('Recognition start exception:', err);
      setVoiceState('ERROR');
      setStatusMessage('Voice recognition error. You can continue using text input.');
    }
  };

  const stopListening = () => {
    if (recognitionRef.current && isListeningRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {}
    }
    isListeningRef.current = false;
    stopMicVisualizer();
    if (voiceState === 'LISTENING') {
      setVoiceState('IDLE');
      setStatusMessage('Ready for Founder instruction');
    }
  };

  // Toggle Microphone
  const toggleListening = () => {
    if (voiceState === 'LISTENING') {
      stopListening();
    } else if (voiceState === 'SPEAKING') {
      stopSpeech();
      startListening();
    } else {
      startListening();
    }
  };

  // Audio waveform visualizer
  const initMicVisualizer = () => {
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      navigator.mediaDevices.getUserMedia({ audio: true }).then(stream => {
        try {
          const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
          audioContextRef.current = audioCtx;
          const analyser = audioCtx.createAnalyser();
          analyser.fftSize = 64;
          analyserRef.current = analyser;

          const source = audioCtx.createMediaStreamSource(stream);
          source.connect(analyser);

          const dataArray = new Uint8Array(analyser.frequencyBinCount);

          const updateMeter = () => {
            if (!isListeningRef.current) return;
            analyser.getByteFrequencyData(dataArray);
            let sum = 0;
            for (let i = 0; i < dataArray.length; i++) {
              sum += dataArray[i];
            }
            const avg = sum / dataArray.length;
            setAudioLevel(Math.min(100, Math.round((avg / 128) * 100)));
            animFrameRef.current = requestAnimationFrame(updateMeter);
          };

          updateMeter();
        } catch (e) {
          console.warn('AudioContext visualizer notice:', e);
        }
      }).catch(err => {
        console.warn('Mic visualizer media stream notice:', err);
      });
    }
  };

  const stopMicVisualizer = () => {
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    if (audioContextRef.current) {
      try { audioContextRef.current.close(); } catch (e) {}
      audioContextRef.current = null;
    }
    setAudioLevel(0);
  };

  // Main Speech Dispatcher
  const handleProcessSpeech = async (
    speechText: string,
    options?: { confirmed?: boolean; reject?: boolean }
  ) => {
    if (!speechText.trim() && !options?.confirmed && !options?.reject) return;

    // 1. Enter PROCESSING state
    setVoiceState('PROCESSING');
    setStatusMessage('Understanding your request...');

    try {
      // 2. Enter THINKING state briefly to simulate ATLAS neural orchestration
      setTimeout(() => {
        if (voiceState === 'PROCESSING') {
          setVoiceState('THINKING');
          setStatusMessage('ATLAS is planning & checking capability contracts...');
        }
      }, 300);

      const response = await processVoiceCommand({
        sessionId,
        transcript: speechText.trim(),
        confirmed: options?.confirmed,
        reject: options?.reject
      });

      if (!response.success) {
        throw new Error(response.error || 'Failed to process voice directive');
      }

      const { data } = response;

      // Update transcript history
      setTranscriptHistory(prev => {
        // Prevent duplicate founder message if already present
        const filtered = prev.filter(m => m.id !== data.founderMessage.id);
        return [...filtered, data.founderMessage, data.atlasMessage];
      });

      // Update active speaker info
      if (data.atlasMessage.speaker === 'ATLAS') {
        setActiveSpeaker({
          name: 'ATLAS AI (CEO)',
          title: 'Autonomous Chief Executive Officer & Orchestrator'
        });
      } else {
        setActiveSpeaker({
          name: `${data.atlasMessage.speaker} (AI Employee)`,
          title: data.atlasMessage.speakerTitle || 'Specialized AI Workforce Agent'
        });
      }

      // Sync overall application state
      await onRefreshState();

      // Speak response if not muted
      if (data.spokenSummary) {
        speakText(data.spokenSummary);
      } else {
        setVoiceState(data.state || 'IDLE');
        setStatusMessage(
          data.state === 'WAITING_FOR_APPROVAL'
            ? 'Founder approval required.'
            : 'Ready for Founder instruction'
        );
      }
    } catch (err: any) {
      console.error('Voice processing error:', err);
      setVoiceState('ERROR');
      setStatusMessage(`Voice error: ${err.message || 'Unable to complete directive'}`);

      // Add error message to transcript
      const errMessage: VoiceMessage = {
        id: `vmsg-err-${Date.now().toString(36)}`,
        sessionId,
        speaker: 'ATLAS',
        speakerTitle: 'AI CEO & Orchestrator',
        text: `I encountered an operational exception: ${err.message || 'System timeout'}. Security boundaries prevented unsanctioned operations. You may retry or inspect CONNECT contracts.`,
        spokenSummary: `Operational exception encountered. Security boundaries verified.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        messageType: 'error',
        executionStatus: 'FAILED'
      };
      setTranscriptHistory(prev => [...prev, errMessage]);
    }
  };

  // Submit manual text input
  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentInput.trim()) return;
    const phrase = currentInput.trim();
    setCurrentInput('');
    handleProcessSpeech(phrase);
  };

  // Status Badge Helpers
  const getStatusBadge = () => {
    switch (voiceState) {
      case 'LISTENING':
        return (
          <div className="flex items-center gap-2 px-3 py-1 bg-rose-500/15 border border-rose-500/30 rounded-full text-rose-300 text-xs font-semibold animate-pulse">
            <span className="w-2 h-2 rounded-full bg-rose-500"></span>
            <span>Listening...</span>
          </div>
        );
      case 'PROCESSING':
        return (
          <div className="flex items-center gap-2 px-3 py-1 bg-amber-500/15 border border-amber-500/30 rounded-full text-amber-300 text-xs font-semibold">
            <RefreshCw className="w-3 h-3 animate-spin text-amber-400" />
            <span>Understanding request...</span>
          </div>
        );
      case 'THINKING':
        return (
          <div className="flex items-center gap-2 px-3 py-1 bg-indigo-500/15 border border-indigo-500/30 rounded-full text-indigo-300 text-xs font-semibold">
            <Bot className="w-3.5 h-3.5 animate-bounce text-indigo-400" />
            <span>ATLAS Planning...</span>
          </div>
        );
      case 'EXECUTING':
        return (
          <div className="flex items-center gap-2 px-3 py-1 bg-emerald-500/15 border border-emerald-500/30 rounded-full text-emerald-300 text-xs font-semibold">
            <Cpu className="w-3.5 h-3.5 animate-spin text-emerald-400" />
            <span>Executing CONNECT Contract...</span>
          </div>
        );
      case 'WAITING_FOR_APPROVAL':
        return (
          <div className="flex items-center gap-2 px-3 py-1 bg-amber-500/20 border border-amber-500/50 rounded-full text-amber-300 text-xs font-semibold shadow-[0_0_12px_rgba(245,158,11,0.25)]">
            <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
            <span>Founder Approval Required</span>
          </div>
        );
      case 'SPEAKING':
        return (
          <div className="flex items-center gap-2 px-3 py-1 bg-cyan-500/15 border border-cyan-500/30 rounded-full text-cyan-300 text-xs font-semibold">
            <Volume2 className="w-3.5 h-3.5 animate-pulse text-cyan-400" />
            <span>ATLAS Responding...</span>
          </div>
        );
      case 'ERROR':
        return (
          <div className="flex items-center gap-2 px-3 py-1 bg-rose-500/20 border border-rose-500/40 rounded-full text-rose-300 text-xs font-semibold">
            <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
            <span>Voice Notice</span>
          </div>
        );
      case 'IDLE':
      default:
        return (
          <div className="flex items-center gap-2 px-3 py-1 bg-slate-800/60 border border-slate-700/50 rounded-full text-slate-300 text-xs font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
            <span>Voice Agent Ready</span>
          </div>
        );
    }
  };

  return (
    <div className={`space-y-6 ${isDrawerMode ? 'p-2' : ''}`}>
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/60 border border-slate-800/60 rounded-2xl p-4 sm:p-5 backdrop-blur-xl">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-indigo-600/30">
            <Mic className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-white tracking-tight">ADORBEE AI HQ Voice Agent</h1>
              <span className="px-2 py-0.5 rounded-md bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[10px] font-mono font-bold tracking-wider">
                CORE CAPABILITY
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Direct voice interface to ATLAS AI CEO, AI Workforce, and CONNECT capability contracts.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {getStatusBadge()}

          {/* Mute toggle */}
          <button
            onClick={() => {
              if (!isMuted) stopSpeech();
              setIsMuted(!isMuted);
            }}
            className={`p-2 rounded-xl border text-xs font-medium transition-all ${
              isMuted
                ? 'bg-rose-500/10 border-rose-500/30 text-rose-300 hover:bg-rose-500/20'
                : 'bg-slate-800/80 border-slate-700/50 text-slate-300 hover:bg-slate-700/60'
            }`}
            title={isMuted ? 'Unmute Audio Response' : 'Mute Audio Response'}
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          {/* Continuous mode toggle */}
          <button
            onClick={() => setIsContinuous(!isContinuous)}
            className={`px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all ${
              isContinuous
                ? 'bg-indigo-600/20 border-indigo-500/40 text-indigo-300 shadow-sm'
                : 'bg-slate-800/80 border-slate-700/50 text-slate-400 hover:text-slate-200'
            }`}
            title="Toggle Continuous Hands-Free Listening"
          >
            <Radio className={`w-3.5 h-3.5 ${isContinuous ? 'animate-pulse text-indigo-400' : ''}`} />
            <span className="hidden sm:inline">Continuous</span>
          </button>

          {isDrawerMode && onCloseDrawer && (
            <button
              onClick={onCloseDrawer}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-medium"
            >
              Close
            </button>
          )}
        </div>
      </div>

      {/* Main Interactive Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Voice Controller, Waveform & Quick Commands */}
        <div className="lg:col-span-5 space-y-6">
          {/* Microphone Orb & Control Deck */}
          <div className="bg-slate-900/80 border border-slate-800/80 rounded-3xl p-6 flex flex-col items-center justify-center text-center relative overflow-hidden shadow-2xl backdrop-blur-md">
            {/* Background ambient lighting */}
            <div
              className={`absolute inset-0 transition-opacity duration-700 pointer-events-none ${
                voiceState === 'LISTENING'
                  ? 'bg-rose-500/10 opacity-100'
                  : voiceState === 'SPEAKING'
                  ? 'bg-cyan-500/10 opacity-100'
                  : voiceState === 'THINKING' || voiceState === 'EXECUTING'
                  ? 'bg-indigo-500/10 opacity-100'
                  : 'bg-slate-950/40 opacity-0'
              }`}
            />

            {/* Current Active Speaker Persona Card */}
            <div className="w-full flex items-center justify-between pb-4 mb-4 border-b border-slate-800/60 relative z-10">
              <div className="flex items-center gap-2.5 text-left">
                <div className="w-7 h-7 rounded-lg bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-300 font-bold text-xs">
                  {activeSpeaker.name.charAt(0)}
                </div>
                <div>
                  <div className="text-xs font-bold text-white">{activeSpeaker.name}</div>
                  <div className="text-[10px] text-slate-400 truncate max-w-[180px]">{activeSpeaker.title}</div>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                <span className="text-[10px] font-mono text-emerald-400 font-bold">SYNAPSE ACTIVE</span>
              </div>
            </div>

            {/* Central Giant Microphone Button */}
            <div className="relative my-4 z-10">
              {/* Outer pulsing rings during listening */}
              {voiceState === 'LISTENING' && (
                <>
                  <div className="absolute -inset-4 rounded-full bg-rose-500/20 animate-ping pointer-events-none" />
                  <div className="absolute -inset-8 rounded-full bg-rose-500/10 animate-pulse pointer-events-none" />
                </>
              )}

              {voiceState === 'SPEAKING' && (
                <div className="absolute -inset-4 rounded-full bg-cyan-500/20 animate-pulse pointer-events-none" />
              )}

              {voiceState === 'THINKING' && (
                <div className="absolute -inset-4 rounded-full bg-indigo-500/20 animate-pulse pointer-events-none" />
              )}

              <button
                onClick={toggleListening}
                className={`w-28 h-28 sm:w-32 sm:h-32 rounded-full flex flex-col items-center justify-center transition-all transform active:scale-95 shadow-2xl relative z-10 ${
                  voiceState === 'LISTENING'
                    ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-rose-600/50 ring-4 ring-rose-400/40'
                    : voiceState === 'SPEAKING'
                    ? 'bg-cyan-600 hover:bg-cyan-500 text-white shadow-cyan-600/40 ring-4 ring-cyan-400/30'
                    : voiceState === 'PROCESSING' || voiceState === 'THINKING'
                    ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/40 ring-4 ring-indigo-400/30'
                    : 'bg-gradient-to-tr from-slate-800 to-slate-700 hover:from-indigo-600 hover:to-indigo-500 text-white shadow-indigo-900/30 hover:shadow-indigo-600/40 border border-slate-600/50'
                }`}
              >
                {voiceState === 'LISTENING' ? (
                  <>
                    <Mic className="w-10 h-10 animate-pulse" />
                    <span className="text-[10px] font-bold uppercase tracking-wider mt-1">Listening</span>
                  </>
                ) : voiceState === 'SPEAKING' ? (
                  <>
                    <Volume2 className="w-10 h-10 animate-bounce" />
                    <span className="text-[10px] font-bold uppercase tracking-wider mt-1">Speaking</span>
                  </>
                ) : voiceState === 'PROCESSING' || voiceState === 'THINKING' ? (
                  <>
                    <RefreshCw className="w-10 h-10 animate-spin" />
                    <span className="text-[10px] font-bold uppercase tracking-wider mt-1">Thinking</span>
                  </>
                ) : (
                  <>
                    <Mic className="w-10 h-10 text-indigo-300" />
                    <span className="text-[10px] font-bold uppercase tracking-wider mt-1 text-slate-300">Push To Talk</span>
                  </>
                )}
              </button>
            </div>

            {/* Dynamic Waveform Visualizer */}
            <div className="w-full flex items-center justify-center gap-1.5 h-10 my-2 z-10">
              {Array.from({ length: 18 }).map((_, idx) => {
                const isActive = voiceState === 'LISTENING' || voiceState === 'SPEAKING';
                const heightPercent = isActive
                  ? Math.max(15, Math.min(100, Math.sin((idx + audioLevel * 0.1) * 0.8) * 45 + 50))
                  : 12;

                return (
                  <div
                    key={idx}
                    className={`w-1.5 rounded-full transition-all duration-75 ${
                      voiceState === 'LISTENING'
                        ? 'bg-rose-400'
                        : voiceState === 'SPEAKING'
                        ? 'bg-cyan-400'
                        : voiceState === 'THINKING'
                        ? 'bg-indigo-400 animate-pulse'
                        : 'bg-slate-700/60'
                    }`}
                    style={{ height: `${heightPercent}%` }}
                  />
                );
              })}
            </div>

            {/* Live Status Text & Helper */}
            <div className="mt-2 text-center z-10">
              <p className="text-sm font-medium text-slate-200">{statusMessage}</p>
              <p className="text-[11px] text-slate-400 mt-1">
                {voiceState === 'LISTENING'
                  ? 'Speak clearly into your microphone...'
                  : voiceState === 'SPEAKING'
                  ? 'Click the microphone or press Stop to interrupt.'
                  : 'Click the button above or pick a sample command below.'}
              </p>
            </div>

            {/* Secondary Action Controls */}
            <div className="flex items-center justify-center gap-3 mt-4 pt-4 border-t border-slate-800/60 w-full z-10">
              <button
                onClick={stopSpeech}
                disabled={voiceState !== 'SPEAKING'}
                className="px-3.5 py-1.5 rounded-xl bg-slate-800/90 hover:bg-slate-700/80 text-slate-300 text-xs font-semibold flex items-center gap-1.5 disabled:opacity-40 transition-all"
              >
                <Square className="w-3.5 h-3.5 text-rose-400" />
                <span>Stop Speech</span>
              </button>

              <button
                onClick={() => {
                  stopSpeech();
                  setTranscriptHistory([]);
                }}
                className="px-3.5 py-1.5 rounded-xl bg-slate-800/90 hover:bg-slate-700/80 text-slate-300 text-xs font-semibold flex items-center gap-1.5 transition-all"
              >
                <RefreshCw className="w-3.5 h-3.5 text-slate-400" />
                <span>Clear Transcript</span>
              </button>
            </div>

            {/* Micro-permission / Fallback Alert if mic denied */}
            {micPermissionDenied && (
              <div className="mt-4 p-3 bg-rose-950/40 border border-rose-800/40 rounded-xl text-left flex items-start gap-2.5 text-xs text-rose-300 z-10">
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold">Microphone Permission Required:</span> If running in an iframe or preview sandbox, please grant microphone permissions in browser site settings, or use the instant text input below.
                </div>
              </div>
            )}
          </div>

          {/* Quick Voice Command Chips */}
          <div className="bg-slate-900/60 border border-slate-800/60 rounded-2xl p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                <span>Quick Spoken Commands</span>
              </div>
              <span className="text-[10px] text-slate-500 font-mono">1-Click Dispatch</span>
            </div>

            <div className="flex flex-wrap gap-2">
              {QUICK_COMMANDS.map((cmd, idx) => (
                <button
                  key={idx}
                  onClick={() => handleProcessSpeech(cmd)}
                  disabled={voiceState === 'PROCESSING' || voiceState === 'THINKING'}
                  className="px-3 py-1.5 rounded-xl bg-slate-800/50 hover:bg-indigo-600/20 border border-slate-700/50 hover:border-indigo-500/40 text-slate-300 hover:text-white text-xs text-left transition-all group disabled:opacity-50"
                >
                  <span className="group-hover:text-indigo-300">"{cmd}"</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Dynamic Transcript, Spoken Summary & Rich Cards */}
        <div className="lg:col-span-7 flex flex-col space-y-4">
          <div className="bg-slate-900/80 border border-slate-800/80 rounded-3xl p-4 sm:p-6 flex-1 flex flex-col h-[560px] shadow-2xl backdrop-blur-md overflow-hidden">
            {/* Transcript Header */}
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800/60">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></div>
                <h2 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
                  Live Executive Session Transcript
                </h2>
              </div>
              <span className="text-[10px] font-mono text-slate-500">
                Session ID: {sessionId || 'Initializing...'}
              </span>
            </div>

            {/* Scrollable Message List */}
            <div className="flex-1 overflow-y-auto space-y-4 pr-1">
              {transcriptHistory.map((msg, index) => {
                const isFounder = msg.speaker === 'FOUNDER';

                return (
                  <div
                    key={msg.id || index}
                    className={`flex flex-col ${isFounder ? 'items-end' : 'items-start'} space-y-1.5`}
                  >
                    {/* Speaker Header */}
                    <div className="flex items-center gap-2 text-[10px] text-slate-400 px-1">
                      {isFounder ? (
                        <>
                          <span className="font-semibold text-indigo-300">FOUNDER (Alex Rivera)</span>
                          <span>•</span>
                          <span>{msg.timestamp}</span>
                          <User className="w-3 h-3 text-indigo-400" />
                        </>
                      ) : (
                        <>
                          <Bot className="w-3 h-3 text-cyan-400" />
                          <span className="font-semibold text-cyan-300">{msg.speakerTitle || msg.speaker}</span>
                          <span>•</span>
                          <span>{msg.timestamp}</span>
                        </>
                      )}
                    </div>

                    {/* Message Bubble */}
                    <div
                      className={`max-w-[88%] sm:max-w-[82%] rounded-2xl p-4 text-xs leading-relaxed ${
                        isFounder
                          ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-tr-sm shadow-md shadow-indigo-900/20'
                          : 'bg-slate-800/80 border border-slate-700/60 text-slate-200 rounded-tl-sm shadow-sm'
                      }`}
                    >
                      {/* Spoken summary pill for AI responses */}
                      {!isFounder && msg.spokenSummary && (
                        <div className="mb-2.5 pb-2 border-b border-slate-700/60 flex items-start gap-2">
                          <Volume2 className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                          <div className="text-[11px] font-medium text-cyan-200 italic">
                            "{msg.spokenSummary}"
                          </div>
                        </div>
                      )}

                      {/* Full Message Text */}
                      <p className="whitespace-pre-line">{msg.text}</p>

                      {/* Rich Action Card Attachment */}
                      {msg.cardPayload && (
                        <div className="mt-3 pt-3 border-t border-slate-700/60">
                          {/* Briefing Telemetry Card */}
                          {msg.cardPayload.type === 'briefing' && (
                            <div className="bg-slate-900/70 border border-slate-700/50 rounded-xl p-3 space-y-2">
                              <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                                CONNECT Telemetry Snapshot
                              </div>
                              <div className="grid grid-cols-2 gap-2 text-[11px]">
                                <div className="bg-slate-800/60 p-2 rounded-lg">
                                  <span className="text-slate-400 block text-[10px]">MTD GMV</span>
                                  <span className="font-bold text-emerald-400 text-xs">
                                    ${(msg.cardPayload.data.revenue?.mtdGmv || 0).toLocaleString()}
                                  </span>
                                </div>
                                <div className="bg-slate-800/60 p-2 rounded-lg">
                                  <span className="text-slate-400 block text-[10px]">Blended ROAS</span>
                                  <span className="font-bold text-indigo-300 text-xs">
                                    {msg.cardPayload.data.revenue?.blendedRoas || 3.42}x
                                  </span>
                                </div>
                              </div>
                            </div>
                          )}

                          {/* Approval Card with One-Click Authorization */}
                          {msg.cardPayload.type === 'approval' && (
                            <div className="bg-amber-950/30 border border-amber-500/40 rounded-xl p-3.5 space-y-2.5">
                              <div className="flex items-center justify-between">
                                <span className="text-[10px] font-bold uppercase text-amber-400 flex items-center gap-1.5">
                                  <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                                  <span>Approval Required</span>
                                </span>
                                <span className="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-[9px] font-bold">
                                  {msg.cardPayload.data.riskLevel || 'HIGH RISK'}
                                </span>
                              </div>
                              <div className="text-xs font-semibold text-white">
                                {msg.cardPayload.data.title}
                              </div>
                              <p className="text-[11px] text-slate-300">
                                {msg.cardPayload.data.rationale}
                              </p>

                              {msg.cardPayload.data.status === 'pending' ? (
                                <div className="flex items-center gap-2 pt-1">
                                  <button
                                    onClick={() => handleProcessSpeech('Yes, approve it', { confirmed: true })}
                                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1 transition-all"
                                  >
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                    <span>Authorize Action</span>
                                  </button>
                                  <button
                                    onClick={() => handleProcessSpeech('No, cancel this action', { reject: true })}
                                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-medium transition-all"
                                  >
                                    Decline
                                  </button>
                                </div>
                              ) : (
                                <div className="flex items-center gap-1.5 text-emerald-400 text-xs font-semibold">
                                  <CheckCircle2 className="w-4 h-4" />
                                  <span>Authorized by Founder via Voice</span>
                                </div>
                              )}
                            </div>
                          )}

                          {/* Task Created Card */}
                          {msg.cardPayload.type === 'task' && (
                            <div className="bg-slate-900/70 border border-indigo-500/30 rounded-xl p-3.5 space-y-2">
                              <div className="flex items-center justify-between">
                                <span className="text-[10px] font-bold uppercase text-indigo-400 flex items-center gap-1">
                                  <CheckSquare className="w-3.5 h-3.5" />
                                  <span>Task Created</span>
                                </span>
                                <span className="px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 text-[9px] font-bold">
                                  {msg.cardPayload.data.priority || 'HIGH'}
                                </span>
                              </div>
                              <div className="text-xs font-semibold text-white">
                                {msg.cardPayload.data.title}
                              </div>
                              <div className="text-[11px] text-slate-400">
                                Assignee: <span className="text-slate-200">{msg.cardPayload.data.assignedEmployeeName || 'AI Workforce'}</span> ({msg.cardPayload.data.department})
                              </div>
                              <button
                                onClick={() => onNavigate('tasks')}
                                className="text-[11px] text-indigo-400 hover:text-indigo-300 flex items-center gap-1 mt-1 font-semibold"
                              >
                                <span>View in Task Engine</span>
                                <ArrowRight className="w-3 h-3" />
                              </button>
                            </div>
                          )}

                          {/* Goal Created Card */}
                          {msg.cardPayload.type === 'goal' && (
                            <div className="bg-slate-900/70 border border-emerald-500/30 rounded-xl p-3.5 space-y-2">
                              <div className="flex items-center justify-between">
                                <span className="text-[10px] font-bold uppercase text-emerald-400 flex items-center gap-1">
                                  <Target className="w-3.5 h-3.5" />
                                  <span>Company Milestone Registered</span>
                                </span>
                              </div>
                              <div className="text-xs font-semibold text-white">
                                {msg.cardPayload.data.title}
                              </div>
                              <div className="text-[11px] text-slate-300">
                                Target: <span className="text-emerald-400 font-bold">{msg.cardPayload.data.targetMetric}</span> • Deadline: {msg.cardPayload.data.deadline}
                              </div>
                              <button
                                onClick={() => onNavigate('goals')}
                                className="text-[11px] text-emerald-400 hover:text-emerald-300 flex items-center gap-1 mt-1 font-semibold"
                              >
                                <span>Inspect in Goals Engine</span>
                                <ArrowRight className="w-3 h-3" />
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}

              {/* In-progress Speech Recognition Interim Bubbles */}
              {voiceState === 'LISTENING' && currentInput && (
                <div className="flex flex-col items-end space-y-1">
                  <div className="text-[10px] text-slate-400 px-1">Hearing live speech...</div>
                  <div className="max-w-[80%] rounded-2xl p-3 text-xs bg-indigo-950/60 border border-indigo-500/40 text-indigo-200 italic">
                    "{currentInput}..."
                  </div>
                </div>
              )}

              {/* Thinking / Planning indicator */}
              {voiceState === 'THINKING' && (
                <div className="flex items-center gap-2 p-3 rounded-xl bg-slate-800/40 border border-slate-700/40 text-slate-300 text-xs w-fit">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-indigo-400" />
                  <span>ATLAS is formulating execution plan & querying CONNECT contracts...</span>
                </div>
              )}

              <div ref={transcriptEndRef} />
            </div>

            {/* Bottom Text Fallback Input Bar */}
            <form onSubmit={handleTextSubmit} className="mt-3 pt-3 border-t border-slate-800/60 flex items-center gap-2">
              <input
                type="text"
                value={currentInput}
                onChange={(e) => setCurrentInput(e.target.value)}
                placeholder="Speak above or type instruction here (e.g. 'Brief me', 'Ask Apollo to analyze sales')..."
                className="flex-1 bg-slate-800/70 border border-slate-700/50 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
              />
              <button
                type="submit"
                disabled={!currentInput.trim() || voiceState === 'PROCESSING' || voiceState === 'THINKING'}
                className="p-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white rounded-xl transition-colors shrink-0"
                title="Send Command"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
