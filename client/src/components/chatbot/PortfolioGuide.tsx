import { useEffect, useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import ReactMarkdown from "react-markdown";

import remarkGfm from "remark-gfm";
import {
  MessageCircle,
  X,
  Send,
  Loader2,
  ArrowLeft,
  Copy,
  Check,
} from "lucide-react";

import chatbotIcon from "../../assets/icons/chatbot.png";
import {
  sendChatMessage,
  type ChatHistoryItem,
} from "../../services/chatService";

type SectionInfo = {
  id: string;
  title: string;
  message: string;
};

type ChatMessage = ChatHistoryItem & {
  id: number;
  

};

const sections: SectionInfo[] = [
  {
    id: "home",
    title: "Welcome!",
    message:
      "Hey there! Welcome to my portfolio. I'm your virtual guide. Let me help you explore my work and experience.",
  },
  {
    id: "skills",
    title: "My Skills",
    message:
      "Here you can explore my technical skills, technologies, and tools that I use to build applications.Click on moving skill to get detail",
  },
  {
    id: "about",
    title: "About Me",
    message:
      "Want to know more about me? Explore my background, professional experience, and achievements here. Click on certificate to get all certificate " ,
  },
  {
    id: "education",
    title: "Academic Timeline",
    message:
      "Explore my academic background, including my degree, institutions, and study timeline.",
  },
  {
    id: "projects",
    title: "My Projects",
    message:
      "Explore my projects, the technologies I used, and links to their GitHub repositories and live demos.",
  },
];
const ignoredSectionIds = ["contact"];

function PortfolioGuide() {
  const [activeSection, setActiveSection] = useState<SectionInfo | null>(
    sections[0],
  );
  const [isOpen, setIsOpen] = useState(true);
  const [isVisible, setIsVisible] = useState(true);

  // Chat states
  const [activeView, setActiveView] = useState<"guide" | "chat">("guide");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [copiedMessageId, setCopiedMessageId] = useState<number | null>(null);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const messageEndRef = useRef<HTMLDivElement>(null);

  const handleCopy = async (text: string, id: number) => {
    try {
      await navigator.clipboard.writeText(text);

      setCopiedMessageId(id);

      setTimeout(() => {
        setCopiedMessageId(null);
      }, 2000);
    } catch (error) {
      console.error("Unable to copy message:", error);
    }
  };

  // Existing section detection
  useEffect(() => {
    const observedSections = new Map<string, IntersectionObserverEntry>();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          observedSections.set(entry.target.id, entry);
        });

        if (
          ignoredSectionIds.some(
            (id) => observedSections.get(id)?.isIntersecting,
          )
        ) {
          setActiveSection(null);
          return;
        }

        const visibleSections = sections
          .map((section) => ({
            section,
            entry: observedSections.get(section.id),
          }))
          .filter(
            (item): item is { section: SectionInfo; entry: IntersectionObserverEntry } =>
              Boolean(item.entry?.isIntersecting),
          );

        const educationSection = visibleSections.find(
          ({ section }) => section.id === "education",
        );
        const activeSections = visibleSections
          .sort(
            (a, b) =>
              b.entry.intersectionRatio - a.entry.intersectionRatio,
          );

        setActiveSection(educationSection?.section ?? activeSections[0]?.section ?? null);
      },
      {
        threshold: [0.2, 0.4, 0.6],
        rootMargin: "-15% 0px -15% 0px",
      },
    );

    [...sections.map(({ id }) => id), ...ignoredSectionIds].forEach((id) => {
      const element = document.getElementById(id);

      if (element) {
        observer.observe(element);
      }
    });

    return () => observer.disconnect();
  }, []);

  // Automatically scroll to latest message
  useEffect(() => {
    messageEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, isLoading]);

  // Send message to Gemini
  const handleSendMessage = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const userMessage = input.trim();

    if (!userMessage || isLoading) return;

    setInput("");
    setError("");

    const newUserMessage: ChatMessage = {
      id: Date.now(),
      role: "user",
      text: userMessage,
    };

    // Save visitor message
    setMessages((prev) => [...prev, newUserMessage]);

    try {
      setIsLoading(true);

      // Send previous conversation as history
      const history: ChatHistoryItem[] = messages.map(({ role, text }) => ({
        role,
        text,
      }));

      const response = await sendChatMessage(userMessage, history);

      // Save Gemini response
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          role: "model",
          text: response,
        },
      ]);
    } catch (err) {
      console.error("Portfolio AI Error:", err);

      setError("Unable to connect with the AI assistant. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  if (!isVisible) return null;

  return (
    <motion.div
      initial={{ opacity: 0, x: 80 }}
      animate={{
        opacity: 1,
        x: 0,
        y: activeSection
          ? sections.findIndex((section) => section.id === activeSection.id) *
            -8
          : 0,
      }}
      transition={{ type: "spring", stiffness: 100, damping: 18 }}
      className="fixed bottom-6 right-6 z-[60] flex flex-col items-end"
    >
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            className="mb-4 w-[min(260px,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-[#FACC15]/30 bg-[#111113] text-white shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/10 p-3">
              <div className="flex items-center gap-2">
                <img
                  src={chatbotIcon}
                  alt=""
                  className="h-9 w-9 object-contain"
                />

                <div>
                  <h3 className="text-sm font-bold">
                    {activeView === "chat"
                      ? "AI Portfolio Assistant"
                      : "Portfolio Guide"}
                  </h3>

                  <p className="text-[10px] text-green-400">● Online</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                {activeView === "chat" && (
                  <button
                    onClick={() => setActiveView("guide")}
                    aria-label="Back to guide"
                    className="text-zinc-400 transition hover:text-[#FACC15]"
                  >
                    <ArrowLeft size={18} />
                  </button>
                )}

                <button
                  onClick={() => setIsOpen(false)}
                  aria-label="Close assistant"
                  className="text-zinc-400 transition hover:text-white"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            <AnimatePresence mode="wait">
              {activeView === "guide" ? (
                /* Guide View */
                <motion.div
                  key="guide"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  className="p-3"
                >
                  <AnimatePresence mode="wait">
                    {activeSection && (
                      <motion.div
                        key={activeSection.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.25 }}
                      >
                        <h4 className="mb-1 text-sm font-semibold text-[#FACC15]">
                          {activeSection.title}
                        </h4>

                        <p className="text-xs leading-5 text-zinc-300">
                          {activeSection.message}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div className="mt-3 border-t border-white/10 pt-2">
                    <button
                      onClick={() => setActiveView("chat")}
                      className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#FACC15] py-2 text-xs font-bold text-black transition hover:bg-yellow-300"
                    >
                      <MessageCircle size={15} />
                      Chat with me
                    </button>
                  </div>
                </motion.div>
              ) : (
                /* Chat View */
                <motion.div
                  key="chat"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                >
                  {/* Messages */}
                  <div className="flex h-[260px] flex-col gap-3 overflow-y-auto overflow-x-hidden p-3">
                    {/* Welcome message */}
                    {messages.length === 0 && (
                      <div className="my-auto">
                        <div className="mb-4 text-center">
                          <img
                            src={chatbotIcon}
                            alt=""
                            className="mx-auto mb-3 h-12 w-12 object-contain"
                          />

                          <h4 className="mb-2 text-sm font-semibold text-[#FACC15]">
                            Hello! 👋
                          </h4>

                          <p className="text-xs leading-6 text-zinc-400">
                            I'm your AI portfolio assistant. What would you like
                            to know about the developer?
                          </p>
                        </div>

                        <div className="space-y-2">
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                            Suggested questions
                          </p>

                          {[
                            "Tell me about your technical skills.",
                            "Show me your best projects.",
                            "Tell me about your education.",
                            "What experience do you have?",
                          ].map((question) => (
                            <button
                              key={question}
                              onClick={() => setInput(question)}
                              className="block w-full rounded-lg border border-white/10 bg-[#202024] px-3 py-2 text-left text-xs text-zinc-300 transition hover:border-[#FACC15]/50 hover:bg-[#FACC15]/10 hover:text-[#FACC15]"
                            >
                              {question}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {messages.map((message) => (
                      <div
                        key={message.id}
                        className={`flex w-full ${
                          message.role === "user"
                            ? "justify-end"
                            : "justify-start"
                        }`}
                      >
                        <div
                          className={`max-w-[88%] min-w-0 rounded-2xl px-3 py-3 text-xs leading-6 break-words ${
                            message.role === "user"
                              ? "rounded-br-sm bg-[#FACC15] text-black"
                              : "rounded-bl-sm border border-white/10 bg-[#202024] text-zinc-200"
                          }`}
                        >
                          {message.role === "user" ? (
                            <p className="whitespace-pre-wrap">
                              {message.text}
                            </p>
                          ) : (
                            <div className="space-y-2">
                              <ReactMarkdown
                                remarkPlugins={[remarkGfm]}
                                components={{
                                  h1: ({ children }) => (
                                    <h1 className="mb-2 text-base font-bold text-[#FACC15]">
                                      {children}
                                    </h1>
                                  ),
                                  h2: ({ children }) => (
                                    <h2 className="mb-2 text-sm font-bold text-[#FACC15]">
                                      {children}
                                    </h2>
                                  ),
                                  h3: ({ children }) => (
                                    <h3 className="font-semibold text-[#FACC15]">
                                      {children}
                                    </h3>
                                  ),
                                  p: ({ children }) => (
                                    <p className="mb-2 whitespace-pre-wrap leading-6 last:mb-0">
                                      {children}
                                    </p>
                                  ),
                                  ul: ({ children }) => (
                                    <ul className="mb-2 list-disc space-y-1 pl-5">
                                      {children}
                                    </ul>
                                  ),
                                  ol: ({ children }) => (
                                    <ol className="mb-2 list-decimal space-y-1 pl-5">
                                      {children}
                                    </ol>
                                  ),
                                  li: ({ children }) => (
                                    <li className="pl-1">{children}</li>
                                  ),
                                  strong: ({ children }) => (
                                    <strong className="font-bold text-white">
                                      {children}
                                    </strong>
                                  ),
                                  code: ({ children }) => (
                                    <code className="rounded bg-black/40 px-1 py-0.5 text-[#FACC15]">
                                      {children}
                                    </code>
                                  ),
                                }}
                              >
                                {message.text}
                              </ReactMarkdown>
                              {message.role === "model" && (
                                <div className="mt-2 flex justify-end border-t border-white/10 pt-2">
                                  <button
                                    onClick={() =>
                                      handleCopy(message.text, message.id)
                                    }
                                    className="flex items-center gap-1 text-[10px] text-zinc-400 transition hover:text-[#FACC15]"
                                    title="Copy response"
                                  >
                                    {copiedMessageId === message.id ? (
                                      <>
                                        <Check size={12} />
                                        Copied
                                      </>
                                    ) : (
                                      <>
                                        <Copy size={12} />
                                        Copy
                                      </>
                                    )}
                                  </button>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}

                    {/* Loading indicator */}
                    {isLoading && (
                      <div className="flex justify-start">
                        <div className="flex items-center gap-2 rounded-xl bg-[#202024] px-3 py-2 text-xs text-zinc-400">
                          <Loader2
                            size={14}
                            className="animate-spin text-[#FACC15]"
                          />
                          AI is thinking...
                        </div>
                      </div>
                    )}

                    {error && (
                      <p className="text-center text-xs text-red-400">
                        {error}
                      </p>
                    )}

                    <div ref={messageEndRef} />
                  </div>

                  {/* Input */}
                  <form
                    onSubmit={handleSendMessage}
                    className="flex items-center gap-2 border-t border-white/10 p-3"
                  >
                    <input
                      type="text"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      placeholder="Ask something..."
                      maxLength={1000}
                      disabled={isLoading}
                      className="min-w-0 flex-1 rounded-lg border border-white/10 bg-[#202024] px-3 py-2.5 text-xs text-white outline-none placeholder:text-zinc-500 focus:border-[#FACC15]/60 disabled:opacity-50"
                    />

                    <button
                      type="submit"
                      disabled={!input.trim() || isLoading}
                      aria-label="Send message"
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#FACC15] text-black transition hover:bg-yellow-300 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Send size={16} />
                    </button>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Assistant Button */}
      {!isOpen && (
        <motion.button
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.92 }}
          onClick={() => setIsOpen(true)}
          className="flex h-14 w-14 items-center justify-center rounded-full bg-transparent"
          aria-label="Open portfolio assistant"
        >
          <img
            src={chatbotIcon}
            alt=""
            className="h-58 w-40 object-contain drop-shadow-[0_15px_8px_rgba(0,0,0,0.35)]"
          />
        </motion.button>
      )}

      {/* Hide Assistant */}
      <button
        onClick={() => setIsVisible(false)}
        className="mt-2 text-[10px] text-zinc-500 hover:text-white"
      ></button>
    </motion.div>
  );
}

export default PortfolioGuide;
