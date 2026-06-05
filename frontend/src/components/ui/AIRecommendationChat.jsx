import { useRef, useState } from 'react';
import { Bot, Send, Sparkles, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../services/api';
import Button from './Button';

const AIRecommendationChat = () => {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('What jobs can I apply for right now?');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 'intro',
      role: 'assistant',
      text: 'Ask for job recommendations or type: "What is my application status?"',
      matches: [],
      statusItems: [],
      mode: 'intro',
    },
  ]);
  const debounceTimer = useRef(null);

  const sendMessage = () => {
    const value = input.trim();
    if (!value) return;

    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }

    debounceTimer.current = setTimeout(async () => {
      setMessages((prev) => [...prev, { id: `u-${Date.now()}`, role: 'user', text: value }]);
      setInput('');
      setLoading(true);

      try {
        const { data } = await api.post('/ai/recommendations', { question: value });
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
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
    }, 450);
  };

  return (
    <>
      <button
        onClick={() => setOpen((prev) => !prev)}
        className="fixed bottom-6 right-6 z-[90] inline-flex h-12 items-center gap-2 rounded-full bg-accent px-4 text-sm font-semibold text-accent-foreground shadow-sm transition-transform duration-200 hover:-translate-y-0.5"
      >
        <Sparkles size={16} />
        AI Coach
      </button>

      <AnimatePresence>
        {open ? (
          <motion.section
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.22, ease: 'easeInOut' }}
            className="fixed bottom-24 right-6 z-[95] flex h-[560px] w-[380px] max-w-[94vw] flex-col overflow-hidden rounded-2xl border border-border bg-card"
          >
            <header className="flex items-center justify-between border-b border-border px-4 py-3">
              <div className="flex items-center gap-2">
                <Bot size={16} className="text-accent" />
                <p className="text-sm font-semibold">CareerSync AI</p>
              </div>
              <button onClick={() => setOpen(false)} className="rounded-lg p-1 text-muted-foreground hover:bg-muted">
                <X size={16} />
              </button>
            </header>

            <div className="flex-1 space-y-3 overflow-auto p-4">
              {messages.map((msg) => (
                <div key={msg.id} className={msg.role === 'user' ? 'text-right' : 'text-left'}>
                  <div className={`inline-block max-w-[90%] rounded-xl px-3 py-2 text-sm ${msg.role === 'user' ? 'bg-accent text-accent-foreground' : 'bg-muted/50 text-foreground'}`}>
                    {msg.text}
                  </div>

                  {msg.role === 'assistant' && msg.mode === 'recommendations' && msg.matches?.length ? (
                    <div className="mt-2 space-y-2 text-left">
                      {msg.matches.slice(0, 3).map((match) => (
                        <div key={match.jobId} className="rounded-xl border border-border bg-background px-3 py-2 text-xs">
                          <p className="font-semibold">{match.title} • {match.company}</p>
                          <p className="mt-1 text-muted-foreground">Match {match.matchScore}% • Missing: {match.missingSkills?.slice(0, 3).join(', ') || 'None'}</p>
                        </div>
                      ))}
                    </div>
                  ) : null}

                  {msg.role === 'assistant' && msg.mode === 'application_status' && msg.statusItems?.length ? (
                    <div className="mt-2 space-y-2 text-left">
                      {msg.statusItems.slice(0, 4).map((item) => (
                        <div key={item.applicationId} className="rounded-xl border border-border bg-background px-3 py-2 text-xs">
                          <p className="font-semibold">{item.role} • {item.company}</p>
                          <p className="mt-1 text-muted-foreground">Status: {item.status} • Applied {new Date(item.appliedDate).toLocaleDateString('en-IN')}</p>
                          {item.latestNote ? <p className="mt-1 text-muted-foreground">Note: {item.latestNote}</p> : null}
                        </div>
                      ))}
                    </div>
                  ) : null}
                </div>
              ))}
              {loading ? <p className="text-xs text-muted-foreground">Analyzing your request...</p> : null}
            </div>

            <div className="border-t border-border p-3">
              <div className="flex gap-2">
                <input
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' && !event.shiftKey) {
                      event.preventDefault();
                      if (!loading) sendMessage();
                    }
                  }}
                  placeholder="Ask: jobs or application status"
                  className="h-10 flex-1 rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-accent"
                />
                <Button onClick={sendMessage} disabled={loading}>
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
