"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageSquare, X, Send, Bot, User, Minimize2 } from "lucide-react";
import { useRouter } from "next/navigation";

// Types
type Message = {
    id: string;
    text: string;
    sender: 'bot' | 'user';
    timestamp: Date;
    actions?: { label: string; action: () => void }[];
};

export default function ChatWidget() {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([]);
    const [inputValue, setInputValue] = useState("");
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const router = useRouter();

    // Auto-scroll to bottom
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isOpen]);

    // Initial Greeting
    useEffect(() => {
        if (messages.length === 0) {
            setTimeout(() => {
                addBotMessage("Greetings, Operative. I am C-Z0NE, your tactical support AI. How can I assist you today?", [
                    { label: "📦 Rent Gear", action: () => router.push("/rental") },
                    { label: "💰 Sell Console", action: () => router.push("/sell") },
                    { label: "👤 My Profile", action: () => router.push("/profile") },
                ]);
            }, 1000);
        }
    }, []);

    const addBotMessage = (text: string, actions?: { label: string; action: () => void }[]) => {
        setIsTyping(true);
        setTimeout(() => {
            const newMessage: Message = {
                id: Date.now().toString(),
                text,
                sender: 'bot',
                timestamp: new Date(),
                actions
            };
            setMessages(prev => [...prev, newMessage]);
            setIsTyping(false);
        }, 1500); // Simulate typing delay
    };

    const handleSendMessage = (e?: React.FormEvent) => {
        e?.preventDefault();
        if (!inputValue.trim()) return;

        // User Message
        const userMsg: Message = {
            id: Date.now().toString(),
            text: inputValue,
            sender: 'user',
            timestamp: new Date()
        };
        setMessages(prev => [...prev, userMsg]);
        setInputValue("");
        setIsTyping(true);

        // AI Logic (Simulated)
        const lowerInput = inputValue.toLowerCase();

        setTimeout(() => {
            if (lowerInput.includes("sell") || lowerInput.includes("trade")) {
                addBotMessage("Initiating trade-in protocols. You can get an instant quote for your device on our Sell page.", [
                    { label: "Go to Sell Page", action: () => router.push("/sell") }
                ]);
            } else if (lowerInput.includes("buy") || lowerInput.includes("shop")) {
                addBotMessage("Accessing inventory. We have the latest consoles and components available.", [
                    { label: "Browse Store", action: () => router.push("/buy") }
                ]);
            } else if (lowerInput.includes("rent") || lowerInput.includes("hire")) {
                addBotMessage("Tactical gear deployment available. Choose your loadout from our rental fleet.", [
                    { label: "View Rentals", action: () => router.push("/rental") }
                ]);
            } else if (lowerInput.includes("status") || lowerInput.includes("order") || lowerInput.includes("track")) {
                addBotMessage("You can track your active missions and orders in your operative dossier.", [
                    { label: "Check Status", action: () => router.push("/profile") }
                ]);
            } else if (lowerInput.includes("hello") || lowerInput.includes("hi")) {
                addBotMessage("System Online. Awaiting your command.");
            } else {
                addBotMessage("Command not recognized. I can assist with Buying, Selling, or Renting gear. Please specify your objective.", [
                    { label: "View Services", action: () => router.push("/") }
                ]);
            }
            setIsTyping(false); // Clear initial typing state (managed by addBotMessage mostly, but ensures safety)
        }, 500);
    };

    return (
        <>
            {/* FAB Trigger */}
            <AnimatePresence>
                {!isOpen && (
                    <motion.button
                        initial={{ scale: 0, rotate: 180 }}
                        animate={{ scale: 1, rotate: 0 }}
                        exit={{ scale: 0, rotate: -180 }}
                        onClick={() => setIsOpen(true)}
                        className="fixed bottom-6 right-6 z-[9999] w-14 h-14 bg-[#A855F7] rounded-full flex items-center justify-center shadow-lg shadow-[#A855F7]/30 border border-white/20 hover:scale-110 transition-transform group"
                    >
                        <Bot className="text-white w-7 h-7 group-hover:animate-pulse" />
                        <span className="absolute -top-1 -right-1 flex h-3 w-3">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#39ff14] opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-3 w-3 bg-[#39ff14]"></span>
                        </span>
                    </motion.button>
                )}
            </AnimatePresence>

            {/* Chat Window */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 50, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 50, scale: 0.9 }}
                        className="fixed bottom-6 right-6 z-[9999] w-[90vw] md:w-[400px] h-[600px] max-h-[80vh] bg-[#0A0A0A]/90 backdrop-blur-xl border border-white/10 rounded-3xl shadow-2xl flex flex-col overflow-hidden font-display"
                    >
                        {/* Header */}
                        <div className="p-4 bg-gradient-to-r from-[#A855F7]/20 to-transparent border-b border-white/5 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-[#A855F7]/20 rounded-xl flex items-center justify-center border border-[#A855F7]/30">
                                    <Bot className="text-[#A855F7]" size={20} />
                                </div>
                                <div>
                                    <div className="text-sm font-black text-white uppercase tracking-wider">C-Z0NE Bot</div>
                                    <div className="text-[10px] text-[#39ff14] font-medium flex items-center gap-1">
                                        <div className="w-1.5 h-1.5 rounded-full bg-[#39ff14] animate-pulse" />
                                        ONLINE
                                    </div>
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <button
                                    onClick={() => setIsOpen(false)}
                                    className="p-2 hover:bg-white/5 rounded-lg text-gray-400 hover:text-white transition-colors"
                                >
                                    <Minimize2 size={18} />
                                </button>
                            </div>
                        </div>

                        {/* Messages Area */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
                            {messages.map((msg) => (
                                <motion.div
                                    key={msg.id}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                                >
                                    <div className={`max-w-[80%] space-y-2`}>
                                        <div
                                            className={`p-3 rounded-2xl text-sm leading-relaxed ${msg.sender === 'user'
                                                    ? 'bg-[#A855F7] text-white rounded-tr-sm'
                                                    : 'bg-white/5 text-gray-200 border border-white/5 rounded-tl-sm'
                                                }`}
                                        >
                                            {msg.text}
                                        </div>

                                        {/* Action Buttons for Bot */}
                                        {msg.actions && (
                                            <div className="flex flex-wrap gap-2">
                                                {msg.actions.map((action, idx) => (
                                                    <button
                                                        key={idx}
                                                        onClick={action.action}
                                                        className="text-[10px] uppercase font-bold tracking-wider px-3 py-1.5 bg-[#A855F7]/10 hover:bg-[#A855F7]/20 text-[#A855F7] border border-[#A855F7]/20 rounded-full transition-all"
                                                    >
                                                        {action.label}
                                                    </button>
                                                ))}
                                            </div>
                                        )}

                                        <div className={`text-[9px] text-gray-500 uppercase tracking-widest ${msg.sender === 'user' ? 'text-right' : 'text-left'}`}>
                                            {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </div>
                                    </div>
                                </motion.div>
                            ))}

                            {isTyping && (
                                <div className="flex justify-start">
                                    <div className="bg-white/5 p-3 rounded-2xl rounded-tl-sm border border-white/5 flex gap-1 items-center">
                                        <div className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                                        <div className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                                        <div className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                                    </div>
                                </div>
                            )}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input Area */}
                        <form onSubmit={handleSendMessage} className="p-4 bg-[#0A0A0A] border-t border-white/5">
                            <div className="flex gap-2 bg-white/5 p-1 rounded-xl border border-white/5 focus-within:border-[#A855F7]/50 transition-colors">
                                <input
                                    type="text"
                                    value={inputValue}
                                    onChange={(e) => setInputValue(e.target.value)}
                                    placeholder="Type your directive..."
                                    className="flex-1 bg-transparent px-4 py-2 text-sm text-white placeholder-gray-500 focus:outline-none"
                                />
                                <button
                                    type="submit"
                                    disabled={!inputValue.trim()}
                                    className="p-2 bg-[#A855F7] hover:bg-[#9333ea] disabled:opacity-50 disabled:hover:bg-[#A855F7] text-white rounded-lg transition-colors shadow-lg shadow-[#A855F7]/20"
                                >
                                    <Send size={18} />
                                </button>
                            </div>
                        </form>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}
