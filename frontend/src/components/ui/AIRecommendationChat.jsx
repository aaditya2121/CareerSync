import { useEffect, useRef, useState } from 'react';
import { Bot, Send, Sparkles, Trash2, User, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import api from '../../services/api';
import Button from './Button';

const suggestedPrompts = [
  'What jobs match my skills?',
  'What is my application status?',
  'Show me internship opportunities',
  'Which companies are hiring now?',
];

const TypingIndicator = () => (
  <div className="flex items-center gap-1.5 px-3 py-2">
    {[0, 1, 2].map((i) => (
      <motion.span
        key={i}
        className="h-1.5 w-1.5 rounded-full bg-muted-foreground/60"
        animate={{ y: [0, -4, 0] }}
        transition={{ duration: 0.5, repeat: Infinity, delay: i * 0.15, ease: 'easeInOut' }}
      />
    ))}
  </div>
);

const AIRecommendationChat = () => {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 'intro',
      role: 'assistant',
      text: 'Hi! I am your AI Coach. Ask about job recommendations, application status, or career advice.',
      matches: [],
      statusItems: [],
      mode: 'intro',
    },
  ]);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const debounceTimer = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  const sendMessage = (text) => {
    const value = (text || input).trim();
    if (!value) return;

    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }

    debounceTimer.current = setTimeout(async () => {
      setMessages((prev) => [...prev, { id: 'u-' + Date.now(), role: 'user', text: value }]);
      setInput('');
      setLoading(true);

      try {
        const { data } = await api.post('/ai/recommendations', { question: value });
        setMessages((prev) => [
          ...prev,
          {
            id: 'a-' + Date.now(),
            role: 'assistant',
            text: data.aiSummary || 'I found an update for you.',
            matches: data.matches || [],
            statusItems: data.statusItems || [],
            mode: data.mode || 'recommendations',
            usedAI: data.usedAI,
          },
        ]);
      } catch (error) {
        toast.error(error.response?.data?.message || 'Recommendation service unavailable');
      } finally {
        setLoading(false);
      }
    }, 350);
  };

  const clearConversation = () => {
    setMessages([messages[0]]);
  };

  const renderMatches = (msg) => {
    if (msg.role !== 'assistant' || msg.mode !== 'recommendations' || !msg.matches?.length) return null;
    return (
      <div className="space-y-1.5">
        {msg.matches.slice(0, 3).map((match) => (
          <div key={match.jobId} className="rounded-xl border border-border bg-background px-3 py-2 text-xs">
            <p className="font-semibold">{match.title} - {match.company}</p>
            <p className="mt-1 text-muted-foreground">
              Match {match.matchScore}% - Missing: {match.missingSkills?.slice(0, 3).join(', ') || 'None'}
            </p>
          </div>
        ))}
      </div>
    );
  };

  const renderStatusItems = (msg) => {
    if (msg.role !== 'assistant' || msg.mode !== 'application_status' || !msg.statusItems?.length) return null;
    return (
      <div className="space-y-1.5">
        {msg.statusItems.slice(0, 4).map((item) => (
          <div key={item.applicationId} className="rounded-xl border border-border bg-background px-3 py-2 text-xs">
            <p className="font-semibold">{item.role} - {item.company}</p>
            <p className="mt-1 text-muted-foreground">
              Status: {item.status} - Applied {new Date(item.appliedDate).toLocaleDateString('en-IN')}
            </p>
            {item.latestNote ? <p className="mt-1 text-muted-foreground">Note: {item.latestNote}</p> : null}
          </div>
        ))}
      </div>
    );
  };

  return (
    <>
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setOpen((prev) => !prev)}
        className="fixed bottom-6 right-6 z-[90] inline-flex h-12 items-center gap-2 rounded-full bg-accent px-5 text-sm font-semibold text-accent-foreground shadow-glow transition-shadow duration-300 hover:shadow-lg"
      >
        <Sparkles size={16} />
        AI Coach
      </motion.button>

      <AnimatePresence>
        {open ? (
          <motion.section
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
            className="fixed bottom-24 right-6 z-[95] flex h-[580px] max-h-[calc(100vh-120px)] w-[400px] max-w-[94vw] flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-soft"
          >
            <header className="flex items-center justify-between border-b border-border px-4 py-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-accent/10 text-accent">
                  <Bot size={16} />
                </span>
                <div>
                  <p className="text-sm font-semibold">CareerSync AI</p>
                  <p className="text-[10px] text-muted-foreground">Powered by AI</p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={clearConversation}
                  className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  aria-label="Clear conversation"
                >
                  <Trash2 size={14} />
                </button>
                <button
                  onClick={() => setOpen(false)}
                  className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  aria-label="Close chat"
                >
                  <X size={16} />
                </button>
              </div>
            </header>

            <div className="flex-1 space-y-3 overflow-auto p-4">
              {messages.map((msg) => {
                const isUser = msg.role === 'user';
                return (
                  <div key={msg.id} className={'flex gap-2.5 ' + (isUser ? 'justify-end' : 'justify-start')}>
                    {!isUser ? (
                      <span className="mt-1 flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg bg-accent/10 text-accent">
                        <Bot size={14} />
                      </span>
                    ) : null}

                    <div className="max-w-[82%] space-y-2">
                      <div
                        className={
                          'rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ' +
                          (isUser
                            ? 'rounded-br-md bg-accent text-accent-foreground'
                            : 'rounded-bl-md bg-muted/70 text-foreground')
                        }
                      >
                        {!isUser ? (
                          <ReactMarkdown
                            components={{
                              p: ({ node, ...props }) => <p className="mb-2 last:mb-0" {...props} />,
                              ul: ({ node, ...props }) => <ul className="list-disc pl-4 mb-2 space-y-1.5" {...props} />,
                              ol: ({ node, ...props }) => <ol className="list-decimal pl-4 mb-2 space-y-1.5" {...props} />,
                              li: ({ node, ...props }) => <li className="pl-0.5" {...props} />,
                              strong: ({ node, ...props }) => <strong className="font-semibold" {...props} />,
                              h1: ({ node, ...props }) => <h1 className="font-bold text-base mb-2 mt-3 first:mt-0" {...props} />,
                              h2: ({ node, ...props }) => <h2 className="font-bold text-[15px] mb-2 mt-3 first:mt-0" {...props} />,
                              h3: ({ node, ...props }) => <h3 className="font-bold text-sm mb-2 mt-3 first:mt-0" {...props} />,
                            }}
                          >
                            {msg.text}
                          </ReactMarkdown>
                        ) : (
                          msg.text
                        )}
                      </div>
                      {renderMatches(msg)}
                      {renderStatusItems(msg)}
                    </div>

                    {isUser ? (
                      <span className="mt-1 flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                        <User size={14} />
                      </span>
                    ) : null}
                  </div>
                );
              })}

              {loading ? (
                <div className="flex gap-2.5">
                  <span className="mt-1 flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg bg-accent/10 text-accent">
                    <Bot size={14} />
                  </span>
                  <div className="rounded-2xl rounded-bl-md bg-muted/70">
                    <TypingIndicator />
                  </div>
                </div>
              ) : null}

              <div ref={messagesEndRef} />
            </div>

            {messages.length <= 1 && !loading ? (
              <div className="flex flex-wrap gap-1.5 border-t border-border px-3 py-2.5">
                {suggestedPrompts.map((prompt) => (
                  <button
                    key={prompt}
                    onClick={() => sendMessage(prompt)}
                    className="rounded-full border border-border bg-muted/40 px-2.5 py-1 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            ) : null}

            <div className="border-t border-border p-3">
              <div className="flex gap-2">
                <input
                  ref={inputRef}
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' && !event.shiftKey) {
                      event.preventDefault();
                      if (!loading) sendMessage();
                    }
                  }}
                  placeholder="Ask about jobs or applications..."
                  className="h-10 flex-1 rounded-xl border border-border bg-background px-3 text-sm outline-none transition focus:border-accent"
                />
                <Button onClick={() => sendMessage()} disabled={loading || !input.trim()} size="sm" className="h-10 w-10 !px-0">
                  <Send size={14} />
                </Button>
              </div>
            </div>
          </motion.section>
        ) : null}
      </AnimatePresence>
    </>
  );
};

export default AIRecommendationChat;
