// Fix: Changed React import to a namespace import to solve JSX typing issues.
import * as React from 'react';
import ReactDOM from 'react-dom';
import Loader from './Loader';
import { Media, Character } from '../types';

interface AIAnalysisModalProps {
  type: 'anime' | 'manga' | 'character';
  target: Media | Character;
  onClose: () => void;
}

const AIAnalysisModal: React.FC<AIAnalysisModalProps> = ({ type, target, onClose }) => {
  // Fix: Used React.useState, React.useRef, React.useEffect after changing to namespace import.
  const [analysis, setAnalysis] = React.useState('');
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const modalRef = React.useRef<HTMLDivElement>(null);
  const analysisContentRef = React.useRef<HTMLDivElement>(null);

  // Simple markdown to HTML
  const formatText = (text: string) => {
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') // Bold
      .replace(/\*(.*?)\*/g, '<em>$1</em>')       // Italic
      .replace(/\n/g, '<br />');                  // New lines
  };

  React.useEffect(() => {
    const generateAnalysis = async () => {
      setLoading(true);
      setError(null);
      setAnalysis('');
      
      try {
        let prompt = '';
        if (type === 'character') {
          const char = target as Character;
          prompt = `Provide a deep psychological and personality analysis for the anime character "${char.name.full}". 
          Consider their role as a "${char.role}", their motivations, their complete character arc throughout the series, key relationships, and any notable psychological traits. 
          Present the analysis in a well-structured and engaging format with clear headings. Focus on insights that a dedicated fan would find interesting and revealing.`;
        } else {
          const media = target as Media;
          prompt = `Provide a deep and insightful analysis of the ${type} titled "${media.title.romaji}". 
          Cover its main themes, plot structure, character archetypes, artistic style, and overall cultural impact. 
          Who is the target audience for this ${type} and why? 
          For context, the provided description is: "${media.description?.replace(/<[^>]*>?/gm, '')}". 
          The genres are: ${media.genres.join(', ')}. 
          Present the analysis in a well-structured, engaging, and comprehensive format with clear headings.`;
        }
        
        const response = await fetch('/api/gemini-proxy', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                message: prompt,
            }),
        });

        setLoading(false);

        if (!response.ok || !response.body) {
            const errorData = await response.json();
            throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        
        while (true) {
            const { value, done } = await reader.read();
            if (done) break;
            setAnalysis(prev => prev + decoder.decode(value, { stream: true }));
        }

      } catch (err: any) {
        console.error("AI analysis failed:", err);
        setError(err.message || "Sorry, the AI assistant is unable to provide an analysis at this time. Please try again later.");
        setLoading(false);
      }
    };

    generateAnalysis();
  }, [target, type]);

  React.useEffect(() => {
    const handleKeydown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(e.target as Node)) {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeydown);
    document.addEventListener('mousedown', handleClickOutside);
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleKeydown);
      document.removeEventListener('mousedown', handleClickOutside);
      document.body.style.overflow = 'unset';
    };
  }, [onClose]);

  React.useEffect(() => {
    // Auto-scroll as new content is streamed in
    if (analysisContentRef.current) {
        analysisContentRef.current.scrollTop = analysisContentRef.current.scrollHeight;
    }
  }, [analysis]);

  const title = 'name' in target ? target.name.full : target.title.romaji;

  return ReactDOM.createPortal(
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[70] flex items-center justify-center p-4 animate-fade-in">
      <div 
        ref={modalRef} 
        className="bg-background-secondary rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col" 
        role="dialog" 
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        <div className="flex justify-between items-center p-4 border-b border-background-tertiary flex-shrink-0">
          <h3 id="modal-title" className="text-lg font-semibold text-text-primary capitalize flex items-center gap-2">
            <i className="ri-robot-2-line text-accent"></i>
            AI Analysis: {title}
          </h3>
          <button onClick={onClose} aria-label="Close modal" className="text-text-muted hover:text-text-primary transition-colors text-2xl">
            <i className="ri-close-line"></i>
          </button>
        </div>
        <div ref={analysisContentRef} className="overflow-y-auto scrollbar-hide p-6">
          {loading && <div className="h-64 flex flex-col items-center justify-center"><Loader /><p className="mt-4 text-text-muted">Analyzing, please wait...</p></div>}
          {error && <p className="text-center text-red-500">{error}</p>}
          {!loading && !error && (
            <div className="text-text-secondary leading-relaxed" dangerouslySetInnerHTML={{ __html: formatText(analysis) }}></div>
          )}
        </div>
      </div>
    </div>,
    document.getElementById('root')!
  );
};

export default AIAnalysisModal;