import React, { useRef, useEffect, useState } from 'react';
import { Message, OutputFormat, ChatSession } from '../../types';
import { MessageBubble } from '../MessageBubble';
import { WelcomeScreen } from '../WelcomeScreen';
import { ArrowDown } from 'lucide-react';

interface MessageListProps {
  activeSession: ChatSession;
  isFreshSession: boolean;
  theme: 'dark' | 'light';
  authMode?: 'authenticated' | 'demo' | 'locked';
  isLoading: boolean;
  messagesContainerRef: React.RefObject<HTMLDivElement>;
  handleScroll: () => void;
  handlePromptSelect: (text: string, type: OutputFormat) => void;
  setPreviewMessageId: (id: string | null) => void;
  setPreviewCodeId: (id: string | null) => void;
  setPreviewStatistikId: (id: string | null) => void;
  setPreviewMindMapId: (id: string | null) => void;
  handleEditAndResend: (messageId: string, newText: string) => void;
  handleDeleteMessage: (messageId: string) => void;
  autoScrollEnabled: boolean;
}

export const MessageList: React.FC<MessageListProps> = ({
  activeSession,
  isFreshSession,
  theme,
  authMode,
  isLoading,
  messagesContainerRef,
  handleScroll, // original handleScroll from parent
  handlePromptSelect,
  setPreviewMessageId,
  setPreviewCodeId,
  setPreviewStatistikId,
  setPreviewMindMapId,
  handleEditAndResend,
  handleDeleteMessage,
  autoScrollEnabled // from parent
}) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [showScrollBottom, setShowScrollBottom] = useState(false);
  const autoScrollRef = useRef(true);
  const previousMessageCount = useRef(activeSession.messages.length);

  const onInternalScroll = (e: React.UIEvent<HTMLDivElement, UIEvent>) => {
    // call parent's handleScroll just in case
    handleScroll();

    if (messagesContainerRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = messagesContainerRef.current;
      const distanceToBottom = scrollHeight - scrollTop - clientHeight;
      const isAtBottom = distanceToBottom < 60;
      
      autoScrollRef.current = isAtBottom;
      setShowScrollBottom(!isAtBottom);
    }
  };

  useEffect(() => {
    // If a new user message is added, always snap to bottom
    const currentMessageCount = activeSession.messages.length;
    if (currentMessageCount > previousMessageCount.current) {
      autoScrollRef.current = true;
      setShowScrollBottom(false);
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    } else if (autoScrollRef.current) {
      // During stream we might not add new messages but update the last one
      messagesEndRef.current?.scrollIntoView({ behavior: 'auto' });
    }
    
    previousMessageCount.current = currentMessageCount;
  }, [activeSession.messages, isLoading]);

  const scrollToBottom = () => {
    autoScrollRef.current = true;
    setShowScrollBottom(false);
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="flex-1 overflow-hidden relative">
      <div 
        className="h-full overflow-y-auto p-2 md:p-6 scrollbar-thin scrollbar-thumb-rounded-md"
        ref={messagesContainerRef}
        onScroll={onInternalScroll}
      >
         <div className="w-full mx-auto flex flex-col min-h-full pb-4 px-4 md:px-8">
            
            {isFreshSession ? (
              <WelcomeScreen 
                theme={theme} 
                authMode={authMode}
                onPromptSelect={handlePromptSelect} 
                hideCards={true}
              />
            ) : (
              <div className="flex-1 space-y-3 md:space-y-6">
                {activeSession.messages.map((msg, index) => {
                  if (msg.id === 'init') return null;
                  const prevMsg = index > 0 ? activeSession.messages[index - 1] : null;
                  const contextText = prevMsg?.role === 'user' ? prevMsg.text : undefined;
                  return (
                    <MessageBubble 
                      key={msg.id} 
                      message={msg} 
                      contextText={contextText}
                      onViewDocument={(text) => setPreviewMessageId(msg.id)}
                      onViewCode={(text) => setPreviewCodeId(msg.id)}
                      onViewStatistik={(text) => setPreviewStatistikId(msg.id)}
                      onViewMindMap={(text) => setPreviewMindMapId(msg.id)}
                      onEditAndResend={handleEditAndResend}
                      onDeleteMessage={handleDeleteMessage}
                      theme={theme}
                      isGlobalLoading={isLoading}
                    />
                  );
                })}
                <div ref={messagesEndRef} />
              </div>
            )}
  
         </div>
      </div>
      
      {showScrollBottom && (
        <button
          onClick={scrollToBottom}
          className={`absolute bottom-4 right-4 p-2 rounded-full shadow-lg transition-all z-20 ${
            theme === 'dark'
              ? 'bg-indigo-600 text-white hover:bg-indigo-500'
              : 'bg-indigo-500 text-white hover:bg-indigo-600'
          }`}
          title="Scroll ke Bawah"
        >
          <ArrowDown size={20} />
        </button>
      )}
    </div>
  );
};
