import { useEffect, useRef, useState } from 'react';
import { useChatStream } from '@/hooks/use-chat-stream';
import { useCreateGeminiConversation, type FinancialProfile } from '@workspace/api-client-react';
import { Send, Bot, User, BrainCircuit, Sparkles } from 'lucide-react';
import { LoadingSpinner } from './ui/LoadingSpinner';

export function ChatTab({ profile }: { profile: FinancialProfile }) {
  const [conversationId, setConversationId] = useState<number | null>(null);
  const [input, setInput] = useState('');
  const { mutateAsync: createConvo, isPending: isCreating } = useCreateGeminiConversation();
  
  const { messages, sendMessage, isStreaming } = useChatStream(conversationId);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isStreaming]);

  // Create initial conversation
  useEffect(() => {
    if (!conversationId && !isCreating) {
      createConvo({ data: { title: "Financial Advice Session" } })
        .then(res => setConversationId(res.id))
        .catch(console.error);
    }
  }, [conversationId, createConvo, isCreating]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isStreaming || !conversationId) return;

    sendMessage({
      content: input,
      financialContext: JSON.stringify(profile) // Pass profile context implicitly
    });
    setInput('');
  };

  if (!conversationId) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center">
        <LoadingSpinner size={32} />
        <p className="mt-4 text-muted-foreground">Initializing AI connection...</p>
      </div>
    );
  }

  return (
    <div className="h-[75vh] flex flex-col glass-card rounded-3xl overflow-hidden relative">
      
      {/* Chat Header */}
      <div className="px-6 py-4 border-b border-border/50 bg-background/50 backdrop-blur flex justify-between items-center z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-primary to-accent flex items-center justify-center shadow-lg">
            <BrainCircuit className="text-white w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-foreground">Gemini Advisor</h3>
            <p className="text-xs text-success flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-success animate-pulse"></span> Online & contextualized to your profile
            </p>
          </div>
        </div>
      </div>

      {/* Messages Area */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 scroll-smooth z-0">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center max-w-md mx-auto opacity-70">
            <img 
              src={`${import.meta.env.BASE_URL}images/empty-chat.png`} 
              alt="AI Core" 
              className="w-48 h-48 object-cover rounded-full mb-6 filter drop-shadow-2xl opacity-80"
            />
            <h4 className="text-xl font-bold font-display text-foreground mb-2">I'm ready to help!</h4>
            <p className="text-sm text-muted-foreground">
              Ask me specific questions about your cash flow, how to prioritize your debt, or what investment vehicles suit your profile best.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-2">
              {["How can I optimize my taxes?", "Should I pay off debt or invest?", "Review my emergency fund"].map(q => (
                <button 
                  key={q} 
                  onClick={() => setInput(q)}
                  className="px-3 py-1.5 rounded-full bg-secondary text-secondary-foreground text-xs font-medium hover:bg-primary/10 interactive"
                >
                  "{q}"
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg, i) => (
            <div 
              key={msg.id || i} 
              className={`flex gap-4 max-w-[85%] ${msg.role === 'user' ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}
            >
              <div className={`w-8 h-8 shrink-0 rounded-full flex items-center justify-center ${msg.role === 'user' ? 'bg-primary/10 text-primary' : 'bg-primary text-primary-foreground shadow-md'}`}>
                {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
              </div>
              <div 
                className={`p-4 rounded-2xl ${
                  msg.role === 'user' 
                    ? 'bg-primary text-primary-foreground rounded-tr-sm' 
                    : 'bg-card border border-border shadow-sm rounded-tl-sm text-foreground/90 prose prose-sm max-w-none'
                }`}
              >
                {/* Basic markdown rendering substitute for plain text */}
                {msg.content ? (
                  msg.content.split('\n').map((line, j) => (
                    <span key={j}>
                      {line.replace(/\*\*(.*?)\*\*/g, '$1')} 
                      {j < msg.content.split('\n').length - 1 && <br />}
                    </span>
                  ))
                ) : (
                  <span className="flex items-center gap-2 text-muted-foreground">
                    <Sparkles className="animate-spin w-4 h-4" /> Thinking...
                  </span>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Input Area */}
      <div className="p-4 bg-background/80 backdrop-blur border-t border-border z-10">
        <form onSubmit={handleSubmit} className="relative flex items-center max-w-4xl mx-auto">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask your AI financial advisor..."
            disabled={isStreaming}
            className="w-full pl-6 pr-14 py-4 rounded-full bg-card border-2 border-border focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all shadow-sm disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={!input.trim() || isStreaming}
            className="absolute right-2 w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover:bg-primary/90 disabled:opacity-50 interactive shadow-md"
          >
            <Send size={18} className="ml-1" />
          </button>
        </form>
      </div>
    </div>
  );
}
