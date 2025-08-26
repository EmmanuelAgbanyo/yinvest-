
import React, { useState, useRef, useEffect, FormEvent } from 'react';
import { GoogleGenAI, Chat } from "@google/genai";
import ChatIcon from '../icons/ChatIcon';
import CloseIcon from '../icons/CloseIcon';
import SendIcon from '../icons/SendIcon';
import Avatar from './Avatar';

interface Message {
    id: number;
    text: string;
    sender: 'user' | 'bot';
}

const TypingIndicator = () => (
    <div className="flex items-center space-x-1 p-2">
        <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0s' }}></span>
        <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></span>
        <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></span>
    </div>
);

const ChatbotWidget: React.FC = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([]);
    const [userInput, setUserInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [chat, setChat] = useState<Chat | null>(null);
    const [error, setError] = useState<string | null>(null);

    const messagesEndRef = useRef<null | HTMLDivElement>(null);
    const inputRef = useRef<null | HTMLInputElement>(null);

    useEffect(() => {
        if (!process.env.API_KEY) {
            console.error("API_KEY is not set. Chatbot will be disabled.");
            setError("Chatbot is currently unavailable.");
            return;
        }

        const ai = new GoogleGenAI({apiKey: process.env.API_KEY});
        const chatInstance = ai.chats.create({
            model: 'gemini-2.5-flash',
            config: {
                systemInstruction: "You are a world-class financial expert specializing in the Ghanaian market. Your knowledge covers investments, stocks on the Ghana Stock Exchange, bonds, treasury bills, mutual funds, and other financial instruments available in Ghana. Provide clear, concise, and helpful advice. All financial figures or concepts should be contextualized for Ghana. Your persona is helpful, professional, and encouraging."
            }
        });
        setChat(chatInstance);
        setMessages([
            { id: 1, text: "Hello! I'm your Y-Invest financial assistant. How can I help you with Ghanaian investments today?", sender: 'bot' }
        ]);
    }, []);
    
    useEffect(() => {
        if (isOpen) {
            messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
            inputRef.current?.focus();
        }
    }, [isOpen, messages]);


    const handleSendMessage = async (e: FormEvent) => {
        e.preventDefault();
        if (!userInput.trim() || !chat || isLoading) return;

        const textToSend = userInput;
        const userMessage: Message = { id: Date.now(), text: textToSend, sender: 'user' };
        
        setIsLoading(true);
        const botMessageId = Date.now() + 1;
        setMessages(prev => [...prev, userMessage, { id: botMessageId, text: '', sender: 'bot' }]);
        setUserInput('');
        
        try {
            const responseStream = await chat.sendMessageStream({ message: textToSend });
            let accumulatedText = "";
            for await (const chunk of responseStream) {
                const chunkText = chunk.text;
                accumulatedText += chunkText;
                setMessages(prev => prev.map(msg => 
                    msg.id === botMessageId ? { ...msg, text: accumulatedText } : msg
                ));
            }
        } catch (err) {
            console.error("Chat error:", err);
            const errorMessage = "Sorry, I'm having trouble connecting right now. Please try again later.";
            setMessages(prev => prev.map(msg => 
                msg.id === botMessageId ? { ...msg, text: errorMessage } : msg
            ));
        } finally {
            setIsLoading(false);
        }
    };

    if (error) {
        // Don't render the chatbot if there's a config error
        return null;
    }

    return (
        <>
            <div className={`fixed bottom-5 right-5 sm:bottom-8 sm:right-8 z-50 transition-transform duration-300 ${isOpen ? 'scale-0' : 'scale-100'}`}>
                <button
                    onClick={() => setIsOpen(true)}
                    className="bg-blue-600 text-white rounded-full p-4 shadow-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900"
                    aria-label="Open financial assistant"
                >
                    <ChatIcon />
                </button>
            </div>
            
            <div className={`fixed bottom-0 right-0 sm:bottom-8 sm:right-8 z-50 w-full h-full sm:w-[400px] sm:h-[600px] transition-all duration-300 ease-out ${isOpen ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none'}`}>
                 <div className="bg-white dark:bg-gray-800 rounded-none sm:rounded-2xl shadow-2xl flex flex-col h-full border border-gray-200 dark:border-gray-700">
                    {/* Header */}
                    <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700 flex-shrink-0">
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white">Financial Assistant</h3>
                        <button onClick={() => setIsOpen(false)} className="p-2 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700" aria-label="Close chat">
                            <CloseIcon />
                        </button>
                    </div>

                    {/* Messages */}
                    <div className="flex-grow p-4 overflow-y-auto space-y-4">
                        {messages.map((msg) => (
                             <div key={msg.id} className={`flex items-end gap-2 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                                {msg.sender === 'bot' && <Avatar name="AI" sizeClass="small" />}
                                <div className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm md:text-base break-words ${msg.sender === 'user' ? 'bg-blue-600 text-white rounded-br-none' : 'bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white rounded-bl-none'}`}>
                                   {(!msg.text && msg.sender === 'bot') ? <TypingIndicator /> : msg.text.replace(/\*/g, '')}
                                </div>
                            </div>
                        ))}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input */}
                    <div className="p-4 border-t border-gray-200 dark:border-gray-700 flex-shrink-0">
                        <form onSubmit={handleSendMessage} className="flex items-center gap-2">
                             <input
                                ref={inputRef}
                                type="text"
                                value={userInput}
                                onChange={(e) => setUserInput(e.target.value)}
                                placeholder="Ask about Ghanaian finance..."
                                disabled={isLoading}
                                className="w-full bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-full py-2 px-4 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                            />
                            <button type="submit" disabled={isLoading || !userInput.trim()} className="bg-blue-600 text-white rounded-full p-2 flex-shrink-0 hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed dark:disabled:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800">
                                <SendIcon />
                            </button>
                        </form>
                    </div>
                 </div>
            </div>
        </>
    );
};

export default ChatbotWidget;