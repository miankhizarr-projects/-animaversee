
// Fix: Changed React import to a namespace import to solve JSX typing issues.
import * as React from 'react';
import { GoogleGenAI, LiveServerMessage, Modality, type Blob } from '@google/genai';
import { encode, decode, decodeAudioData, createBlob } from '../utils/audioUtils';

interface VoiceChatProps {
    isOpen: boolean;
    onClose: () => void;
}

/**
 * VOICE CHAT ASSISTANT
 * Utilizes the Gemini Live API for real-time voice interactions.
 * Ensure your environment variable `API_KEY` is valid.
 */
const VoiceChat: React.FC<VoiceChatProps> = ({ isOpen, onClose }) => {
    const [status, setStatus] = React.useState<'idle' | 'connecting' | 'listening' | 'speaking' | 'error'>('idle');
    const [transcript, setTranscript] = React.useState<{ speaker: 'user' | 'bot'; text: string }[]>([]);
    const [isSessionActive, setIsSessionActive] = React.useState(false);
    const sessionPromiseRef = React.useRef<Promise<any> | null>(null);
    const inputAudioContextRef = React.useRef<AudioContext | null>(null);
    const outputAudioContextRef = React.useRef<AudioContext | null>(null);
    const mediaStreamRef = React.useRef<MediaStream | null>(null);
    const scriptProcessorRef = React.useRef<ScriptProcessorNode | null>(null);
    const sourcesRef = React.useRef<Set<AudioBufferSourceNode>>(new Set());
    const nextStartTimeRef = React.useRef(0);
    const currentInputTranscriptionRef = React.useRef('');
    const currentOutputTranscriptionRef = React.useRef('');

    const stopSession = React.useCallback(async () => {
        setStatus('idle');
        setIsSessionActive(false);

        if (mediaStreamRef.current) {
            mediaStreamRef.current.getTracks().forEach(track => track.stop());
            mediaStreamRef.current = null;
        }

        if (scriptProcessorRef.current) {
            scriptProcessorRef.current.disconnect();
            scriptProcessorRef.current = null;
        }

        if (inputAudioContextRef.current && inputAudioContextRef.current.state !== 'closed') {
            await inputAudioContextRef.current.close();
            inputAudioContextRef.current = null;
        }
        if (outputAudioContextRef.current && outputAudioContextRef.current.state !== 'closed') {
            await outputAudioContextRef.current.close();
             outputAudioContextRef.current = null;
        }

        if (sessionPromiseRef.current) {
            try {
                const session = await sessionPromiseRef.current;
                session.close();
            } catch (e) {
                console.error("Error closing session:", e);
            } finally {
                sessionPromiseRef.current = null;
            }
        }
    }, []);
    
    const startSession = React.useCallback(async () => {
        if (isSessionActive) return;
        setStatus('connecting');
        setTranscript([]);
        
        // CHECK FOR API KEY
        if (!process.env.API_KEY) {
            console.error("API_KEY environment variable not set. Gemini Live requires an API key.");
            setStatus('error');
            return;
        }

        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            mediaStreamRef.current = stream;

            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

            inputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
            outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });

            sessionPromiseRef.current = ai.live.connect({
                model: 'gemini-2.5-flash-native-audio-preview-09-2025',
                callbacks: {
                    onopen: () => {
                        setIsSessionActive(true);
                        setStatus('listening');
                        const source = inputAudioContextRef.current!.createMediaStreamSource(stream);
                        scriptProcessorRef.current = inputAudioContextRef.current!.createScriptProcessor(4096, 1, 1);
                        
                        scriptProcessorRef.current.onaudioprocess = (audioProcessingEvent) => {
                            const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
                            const pcmBlob = createBlob(inputData);
                            sessionPromiseRef.current?.then((session) => {
                                session.sendRealtimeInput({ media: pcmBlob });
                            });
                        };
                        source.connect(scriptProcessorRef.current);
                        scriptProcessorRef.current.connect(inputAudioContextRef.current!.destination);
                    },
                    onmessage: async (message: LiveServerMessage) => {
                        if (message.serverContent?.outputTranscription) {
                           currentOutputTranscriptionRef.current += message.serverContent.outputTranscription.text;
                        }
                        if (message.serverContent?.inputTranscription) {
                            currentInputTranscriptionRef.current += message.serverContent.inputTranscription.text;
                        }
                        if (message.serverContent?.turnComplete) {
                            const fullInput = currentInputTranscriptionRef.current.trim();
                            const fullOutput = currentOutputTranscriptionRef.current.trim();
                            
                            setTranscript(prev => {
                                let newTranscript = [...prev];
                                if(fullInput) newTranscript.push({ speaker: 'user', text: fullInput });
                                if(fullOutput) newTranscript.push({ speaker: 'bot', text: fullOutput });
                                return newTranscript;
                            });

                            currentInputTranscriptionRef.current = '';
                            currentOutputTranscriptionRef.current = '';
                        }

                        const audioData = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
                        if (audioData) {
                            setStatus('speaking');
                            const outputCtx = outputAudioContextRef.current;
                            if (outputCtx) {
                                nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outputCtx.currentTime);
                                const audioBuffer = await decodeAudioData(decode(audioData), outputCtx, 24000, 1);
                                const source = outputCtx.createBufferSource();
                                source.buffer = audioBuffer;
                                source.connect(outputCtx.destination);
                                source.addEventListener('ended', () => {
                                    sourcesRef.current.delete(source);
                                    if(sourcesRef.current.size === 0) {
                                        setStatus('listening');
                                    }
                                });
                                source.start(nextStartTimeRef.current);
                                nextStartTimeRef.current += audioBuffer.duration;
                                sourcesRef.current.add(source);
                            }
                        }
                    },
                    onerror: (e: ErrorEvent) => {
                        console.error('Session error:', e);
                        setStatus('error');
                        stopSession();
                    },
                    onclose: (e: CloseEvent) => {
                        stopSession();
                    },
                },
                config: {
                    responseModalities: [Modality.AUDIO],
                    inputAudioTranscription: {},
                    outputAudioTranscription: {},
                    systemInstruction: 'You are a helpful and friendly assistant for AnimaVerse. If asked about the creator, the website was developed by MIAN (miiankhiizar@gmail.com).',
                },
            });
        } catch (error) {
            console.error('Failed to start session:', error);
            setStatus('error');
        }
    }, [isSessionActive, stopSession]);

    const handleButtonClick = () => {
        if (isSessionActive) {
            stopSession();
        } else {
            startSession();
        }
    };

    React.useEffect(() => {
        return () => {
            if(isSessionActive) {
                stopSession();
            }
        };
    }, [isSessionActive, stopSession]);

    if (!isOpen) return null;

    const getStatusText = () => {
        switch (status) {
            case 'connecting': return 'Connecting...';
            case 'listening': return 'Listening...';
            case 'speaking': return 'Speaking...';
            case 'error': return 'An error occurred. Please try again.';
            default: return 'Click the mic to start';
        }
    };
    
    return (
        <div className="fixed bottom-24 right-4 z-[1100] w-96 max-w-[90vw] bg-background-secondary rounded-lg shadow-2xl animate-fade-in" role="dialog" aria-modal="true">
            <header className="flex items-center justify-between p-3 border-b border-background-tertiary">
                <h3 className="font-semibold text-text-primary">Voice Assistant</h3>
                <button onClick={onClose} aria-label="Close voice chat" className="text-text-muted hover:text-text-primary text-2xl">
                    <i className="ri-close-line"></i>
                </button>
            </header>
            <div className="p-4 h-64 overflow-y-auto space-y-3 scrollbar-hide" aria-live="polite">
                {transcript.map((entry, index) => (
                    <div key={index} className={`flex ${entry.speaker === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <p className={`p-2 rounded-lg max-w-xs text-sm ${entry.speaker === 'user' ? 'bg-accent text-white' : 'bg-background-tertiary text-text-primary'}`}>
                           {entry.text}
                        </p>
                    </div>
                ))}
            </div>
            <footer className="p-4 border-t border-background-tertiary flex flex-col items-center gap-2">
                 <button 
                    onClick={handleButtonClick} 
                    className={`w-16 h-16 rounded-full flex items-center justify-center transition-colors text-white ${isSessionActive ? 'bg-red-500 hover:bg-red-600' : 'bg-accent hover:bg-accent-hover'}`}
                    aria-label={isSessionActive ? 'Stop session' : 'Start session'}
                >
                    {isSessionActive ? (
                        <i className="ri-stop-fill text-3xl"></i>
                    ) : (
                        <i className="ri-mic-fill text-3xl"></i>
                    )}
                 </button>
                 <p className="text-sm text-text-muted">{getStatusText()}</p>
            </footer>
        </div>
    );
};

export default VoiceChat;
