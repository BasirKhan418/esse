import { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Mic, MicOff } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export function AIAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: 'Hello! I\'m your AI shopping assistant. I can help you find organic products, answer questions, and provide personalized recommendations. How can I help you today?',
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);
  const { user, profile } = useAuth();

  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = 'en-US';
      recognitionRef.current.maxAlternatives = 1;

      recognitionRef.current.onstart = () => {
        console.log('🎤 Microphone activated - listening for speech');
      };

      recognitionRef.current.onspeechstart = () => {
        console.log('🗣️ Speech detected - processing...');
      };

      recognitionRef.current.onresult = (event: any) => {
        console.log('✅ Speech recognized:', event.results[0][0].transcript);
        const transcript = event.results[0][0].transcript;
        setInput(transcript);

        setTimeout(() => {
          if (transcript.trim()) {
            handleSendMessage();
          }
        }, 100);
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error('❌ Speech error:', event.error);
        setIsListening(false);

        if (event.error === 'no-speech') {
          alert('⚠️ No speech detected.\n\nTips:\n• Speak louder and clearer\n• Check microphone settings\n• Ensure microphone is not muted\n• Try shorter phrases');
        } else if (event.error === 'audio-capture') {
          alert('⚠️ Microphone not found or not working.\n\nPlease check:\n• Microphone is connected\n• Microphone permissions are granted\n• No other app is using the microphone');
        } else if (event.error === 'not-allowed') {
          alert('⚠️ Microphone access denied.\n\nPlease:\n• Click the lock icon in address bar\n• Allow microphone access\n• Refresh the page');
        }
      };

      recognitionRef.current.onspeechend = () => {
        console.log('🛑 Speech ended');
        recognitionRef.current.stop();
      };

      recognitionRef.current.onend = () => {
        console.log('⏹️ Recognition stopped');
        setIsListening(false);
      };
    }
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const toggleVoiceRecognition = () => {
    if (!recognitionRef.current) {
      alert('⚠️ Speech recognition is not supported in your browser.\n\nPlease use:\n• Chrome (recommended)\n• Microsoft Edge\n• Safari');
      return;
    }

    if (isListening) {
      try {
        recognitionRef.current.stop();
      } catch (error) {
        console.error('Error stopping recognition:', error);
        setIsListening(false);
      }
    } else {
      try {
        console.log('▶️ Starting speech recognition...');
        recognitionRef.current.start();
        setIsListening(true);
      } catch (error: any) {
        console.error('Error starting recognition:', error);

        if (error.message && error.message.includes('already started')) {
          recognitionRef.current.stop();
          setTimeout(() => {
            try {
              recognitionRef.current.start();
              setIsListening(true);
            } catch (e) {
              alert('⚠️ Could not start voice recognition. Please try again.');
            }
          }, 200);
        } else {
          alert('⚠️ Could not start voice recognition.\n\nPlease check:\n• Microphone permissions\n• Microphone is not in use by another app\n• Browser supports Web Speech API');
          setIsListening(false);
        }
      }
    }
  };

  const speakResponse = (text: string) => {
    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();

        const cleanText = text.replace(/[💡🌱🏢💰🛒👋]/g, '').substring(0, 200);

        const utterance = new SpeechSynthesisUtterance(cleanText);
        utterance.rate = 0.9;
        utterance.pitch = 1;
        utterance.volume = 1;
        utterance.lang = 'en-US';

        utterance.onerror = (event) => {
          console.error('Speech synthesis error:', event);
        };

        window.speechSynthesis.speak(utterance);
      } catch (error) {
        console.error('Error speaking response:', error);
      }
    }
  };

  const logBehavior = async (eventType: string, productId?: string) => {
    try {
      await supabase.from('user_behavior').insert({
        user_id: user?.id,
        session_id: sessionStorage.getItem('session_id') || crypto.randomUUID(),
        event_type: eventType,
        product_id: productId,
        metadata: { source: 'chatbot' }
      });
    } catch (error) {
      console.error('Error logging behavior:', error);
    }
  };

  const getSmartResponse = (userInput: string, products: any[]): string => {
    const lowerInput = userInput.toLowerCase();

    if (lowerInput.includes('hello') || lowerInput.includes('hi') || lowerInput.includes('hey')) {
      return `Hello! 👋 I'm your organic products assistant. We have ${products.length} premium organic products available. What are you looking for today?`;
    }

    if (lowerInput.includes('help')) {
      return "I can help you find organic products, check prices, and answer questions. Try asking about specific products like rice, oil, honey, or spices!";
    }

    if (lowerInput.includes('price') || lowerInput.includes('cost') || lowerInput.includes('cheap')) {
      const affordable = products.filter(p => parseFloat(p.price) < 400);
      if (affordable.length > 0) {
        const list = affordable.slice(0, 3).map(p => `${p.name} (₹${p.price})`).join(', ');
        return `💰 Here are some affordable options: ${list}. All certified organic!`;
      }
      return "💰 Our products are competitively priced. Check out our Products page for current pricing.";
    }

    const matchedProducts = products.filter(p =>
      lowerInput.split(' ').some(word =>
        word.length > 3 && p.name.toLowerCase().includes(word)
      )
    );

    if (matchedProducts.length > 0) {
      const product = matchedProducts[0];
      return `🌱 ${product.name} is available for ₹${product.price}. ${product.description || 'A premium organic product.'} Would you like to know more?`;
    }

    if (lowerInput.includes('organic') || lowerInput.includes('product')) {
      if (products.length > 0) {
        const random = products.sort(() => 0.5 - Math.random()).slice(0, 3);
        const list = random.map(p => `${p.name} (₹${p.price})`).join(', ');
        return `🌱 Popular organic products: ${list}. All certified and in stock!`;
      }
    }

    return `I'm here to help! We have ${products.length} organic products including rice, oils, spices, and more. What would you like to know?`;
  };

  const handleSendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userInput = input;
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: userInput,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    await logBehavior('search', undefined);

    try {
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

      let messageContent = '';
      let usedRealAI = false;

      if (supabaseUrl && supabaseKey) {
        try {
          const functionUrl = `${supabaseUrl}/functions/v1/ai-assistant`;
          console.log('🤖 Attempting real AI via edge function...');

          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 10000);

          const response = await fetch(functionUrl, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${supabaseKey}`
            },
            body: JSON.stringify({
              message: userInput,
              userId: user?.id,
              userRole: profile?.role,
              conversationHistory: messages.slice(-5).map(m => ({
                role: m.role,
                content: m.content
              }))
            }),
            signal: controller.signal
          });

          clearTimeout(timeoutId);

          if (response.ok) {
            const data = await response.json();
            console.log('✅ Real AI response received!', data.debug);

            messageContent = data.message || '';
            usedRealAI = true;

            if (data.debug?.usedAI) {
              console.log('🎉 Using OpenAI GPT for intelligent responses!');
            }

            if (data.recommendedProducts) {
              data.recommendedProducts.forEach((productId: string) => {
                logBehavior('view', productId);
              });
            }
          } else {
            console.warn('⚠️ Edge function failed, falling back to local mode');
          }
        } catch (edgeError: any) {
          console.warn('⚠️ Could not reach edge function, using local fallback:', edgeError.message);
        }
      }

      if (!usedRealAI) {
        console.log('💡 Using local intelligent responses');
        const { data: products } = await supabase
          .from('products')
          .select('id, name, description, price')
          .eq('is_active', true)
          .limit(20);

        messageContent = getSmartResponse(userInput, products || []);
      }

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: messageContent || "I'm here to help! Ask me about our organic products.",
        timestamp: new Date()
      };

      setMessages(prev => [...prev, assistantMessage]);
      speakResponse(messageContent);
    } catch (error: any) {
      console.error('Chat error:', error);

      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: "I'm here to help! Ask me about our organic products, pricing, or anything else.",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <>
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 bg-blue-600 text-white p-4 rounded-full shadow-lg hover:bg-green-700 transition-all hover:scale-110 z-50"
        >
          <MessageCircle className="w-6 h-6" />
        </button>
      )}

      {isOpen && (
        <div className="fixed bottom-6 right-6 w-96 h-[600px] bg-white rounded-lg shadow-2xl flex flex-col z-50 border border-gray-200">
          <div className="bg-gradient-to-r from-blue-600 to-green-700 text-white p-4 rounded-t-lg flex justify-between items-center">
            <div>
              <h3 className="font-semibold text-lg">AI Shopping Assistant</h3>
              <p className="text-sm text-blue-100">Always here to help</p>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-white hover:bg-white/20 rounded-full p-1 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] p-3 rounded-lg ${
                    message.role === 'user'
                      ? 'bg-blue-600 text-white rounded-br-none'
                      : 'bg-white text-gray-800 rounded-bl-none shadow'
                  }`}
                >
                  <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                  <p
                    className={`text-xs mt-1 ${
                      message.role === 'user' ? 'text-blue-100' : 'text-gray-400'
                    }`}
                  >
                    {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-white text-gray-800 p-3 rounded-lg rounded-bl-none shadow">
                  <div className="flex gap-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="p-4 border-t bg-white rounded-b-lg">
            {isListening && (
              <div className="mb-2 p-3 text-sm text-center bg-red-50 text-red-700 font-medium rounded-lg border-2 border-red-300 shadow-sm">
                <div className="flex items-center justify-center gap-2">
                  <Mic className="w-5 h-5 animate-pulse" />
                  <div>
                    <div className="font-bold animate-pulse">🎤 LISTENING NOW</div>
                    <div className="text-xs mt-1 text-red-600">Speak clearly into your microphone</div>
                  </div>
                </div>
              </div>
            )}
            <div className="flex gap-2">
              <button
                onClick={toggleVoiceRecognition}
                disabled={!recognitionRef.current}
                className={`p-2 rounded-lg transition-colors ${
                  isListening
                    ? 'bg-blue-500 text-white hover:bg-red-600 animate-pulse'
                    : recognitionRef.current
                    ? 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                }`}
                title={
                  !recognitionRef.current
                    ? 'Voice input not supported in this browser'
                    : isListening
                    ? 'Click to stop recording and send message'
                    : 'Click to start voice input (microphone permission required)'
                }
              >
                {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
              </button>
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask me anything..."
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                data-send-message
                onClick={handleSendMessage}
                disabled={!input.trim() || isLoading}
                className="bg-blue-600 text-white p-2 rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                title="Send message"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
