"use client";

import React, { useEffect, useState } from "react";
import { useThreadStore } from "@/lib/thread-manager";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { SendHorizontalIcon, Edit3, Check, X, Copy, MoreHorizontal } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

interface MessageType {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

export const CustomAssistant = () => {
  const activeThread = useThreadStore((state) => state.getActiveThread());
  const addMessage = useThreadStore((state) => state.addMessage);
  const createThread = useThreadStore((state) => state.createThread);
  
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [streamingMessage, setStreamingMessage] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);

  // Initialize with first thread if none exists
  useEffect(() => {
    if (!activeThread) {
      createThread();
    }
  }, [activeThread, createThread]);

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !activeThread || isLoading) return;

    const userMessage = input.trim();
    setInput("");
    setIsLoading(true);
    setIsStreaming(true);
    setStreamingMessage("");

    // Add user message to thread store
    addMessage(activeThread.id, {
      role: 'user',
      content: userMessage,
    });

    try {
      console.log('Calling API with messages:', [
        ...activeThread.messages.map(msg => ({
          role: msg.role,
          content: msg.content,
        })),
        { role: 'user', content: userMessage }
      ]);

      // Call the API directly
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: [
            ...activeThread.messages.map(msg => ({
              role: msg.role,
              content: msg.content,
            })),
            { role: 'user', content: userMessage }
          ],
          threadId: activeThread.id,
        }),
      });

      console.log('API response status:', response.status);
      console.log('API response headers:', Object.fromEntries(response.headers.entries()));

      if (!response.ok) {
        const errorText = await response.text();
        console.error('API error response:', errorText);
        throw new Error(`API error: ${response.status} - ${errorText}`);
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error('No response body');
      }

      let assistantMessage = '';
      const decoder = new TextDecoder();
      let buffer = '';

      console.log('Starting to read stream...');
      while (true) {
        const { done, value } = await reader.read();
        if (done) {
          console.log('Stream reading complete');
          break;
        }

        const chunk = decoder.decode(value, { stream: true });
        console.log('Received chunk:', chunk);
        buffer += chunk;
        
        const lines = buffer.split('\n');
        buffer = lines.pop() || ''; // Keep incomplete line in buffer

        for (const line of lines) {
          if (line.trim()) {
            console.log('Processing line:', line);
            
            // Parse the AI SDK streaming format
            if (line.startsWith('0:')) {
              try {
                // This is a text chunk - parse the JSON string
                const textContent = JSON.parse(line.slice(2));
                console.log('Parsed text content:', textContent);
                assistantMessage += textContent;
                
                // Update streaming message in real-time for typing effect
                setStreamingMessage(assistantMessage);
              } catch {
                console.log('Failed to parse 0: line:', line);
              }
            }
            // Ignore other line types (f:, e:, d:) as they're metadata
          }
        }
      }

      console.log('Final assistant message:', assistantMessage);

      // Add assistant message to thread store
      if (assistantMessage) {
        addMessage(activeThread.id, {
          role: 'assistant',
          content: assistantMessage,
        });
      } else {
        throw new Error('No assistant message received');
      }
    } catch (error) {
      console.error('Error calling chat API:', error);
      // Add error message
      addMessage(activeThread.id, {
        role: 'assistant',
        content: "Sorry, I encountered an error. Please try again.",
      });
    } finally {
      setIsLoading(false);
      setIsStreaming(false);
      setStreamingMessage("");
    }
  };

  if (!activeThread) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-2">Welcome to ChatAI</h2>
          <p className="text-muted-foreground mb-4">Click &quot;New Chat&quot; to start a conversation</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col overflow-hidden">
      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto px-4 py-8">
        <div className="mx-auto max-w-3xl space-y-6">
          {activeThread.messages.length === 0 ? (
            <div className="text-center py-16">
              <div className="mb-8">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-white text-2xl font-bold">AI</span>
                </div>
                <h1 className="text-3xl font-semibold mb-2">How can I help you today?</h1>
                <p className="text-gray-600">I&apos;m ChatAI, your intelligent assistant. Ask me anything!</p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-w-4xl mx-auto">
                <Button
                  variant="outline"
                  className="p-6 h-auto text-left hover:bg-gray-50 border-gray-200"
                  onClick={() => setInput("Explain quantum computing in simple terms")}
                >
                  <div>
                    <div className="font-medium mb-1">💡 Explain concepts</div>
                    <div className="text-sm text-gray-600">Explain quantum computing in simple terms</div>
                  </div>
                </Button>
                
                <Button
                  variant="outline"
                  className="p-6 h-auto text-left hover:bg-gray-50 border-gray-200"
                  onClick={() => setInput("Write a Python function to sort a list")}
                >
                  <div>
                    <div className="font-medium mb-1">💻 Code assistance</div>
                    <div className="text-sm text-gray-600">Write a Python function to sort a list</div>
                  </div>
                </Button>
                
                <Button
                  variant="outline"
                  className="p-6 h-auto text-left hover:bg-gray-50 border-gray-200"
                  onClick={() => setInput("Help me plan a trip to Japan")}
                >
                  <div>
                    <div className="font-medium mb-1">🗺️ Planning help</div>
                    <div className="text-sm text-gray-600">Help me plan a trip to Japan</div>
                  </div>
                </Button>
              </div>
            </div>
          ) : (
            <>
              {activeThread.messages.map((message) => (
                <MessageBubble key={message.id} message={message} />
              ))}
              
              {/* Streaming message with typing animation */}
              {isStreaming && streamingMessage && (
                <div className="flex justify-start mb-4">
                  <div className="flex flex-row items-start space-x-3 max-w-[85%]">
                    {/* AI Avatar */}
                    <div className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium bg-green-500 text-white">
                      AI
                    </div>
                    
                    {/* Streaming content */}
                    <div className="bg-gray-100 text-gray-900 rounded-2xl px-4 py-3 mr-3">
                      <div className="text-sm leading-relaxed">
                        <div className="prose prose-sm max-w-none">
                          <ReactMarkdown 
                            components={{
                              p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
                              code: ({ children }) => <code className="bg-gray-200 px-1 py-0.5 rounded text-xs">{children}</code>,
                              pre: ({ children }) => <pre className="bg-gray-200 p-2 rounded mt-2 mb-2 overflow-x-auto">{children}</pre>,
                            }}
                          >
                            {streamingMessage}
                          </ReactMarkdown>
                        </div>
                        <span className="animate-pulse ml-1 text-green-500">▋</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
              
              {/* Loading indicator when starting */}
              {isLoading && !isStreaming && (
                <div className="flex justify-start mb-4">
                  <div className="flex flex-row items-start space-x-3 max-w-[85%]">
                    {/* AI Avatar */}
                    <div className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium bg-green-500 text-white">
                      AI
                    </div>
                    
                    {/* Loading animation */}
                    <div className="bg-gray-100 text-gray-900 rounded-2xl px-4 py-3 mr-3">
                      <div className="flex items-center space-x-1">
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Input Area */}
      <div className="border-t bg-background p-4">
        <div className="mx-auto max-w-3xl">
          <form onSubmit={handleFormSubmit} className="relative">
            <div className="relative flex items-end bg-gray-100 rounded-2xl border border-gray-200 focus-within:border-gray-300 transition-colors">
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Message ChatAI..."
                className="flex-1 min-h-[44px] max-h-32 resize-none border-0 bg-transparent px-4 py-3 focus:ring-0 focus:outline-none placeholder:text-gray-500"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleFormSubmit(e);
                  }
                }}
              />
              <Button
                type="submit"
                disabled={!input.trim() || isLoading}
                className="m-2 h-8 w-8 p-0 rounded-full bg-gray-800 hover:bg-gray-700 disabled:bg-gray-300"
                size="sm"
              >
                <SendHorizontalIcon className="size-4" />
              </Button>
            </div>
            <div className="text-xs text-gray-500 text-center mt-2">
              ChatAI can make mistakes. Consider checking important information.
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

// Message bubble component with better formatting and edit functionality
const MessageBubble = ({ message }: { message: MessageType }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedContent, setEditedContent] = useState(message.content);
  const updateMessage = useThreadStore((state) => state.updateMessage);
  const activeThread = useThreadStore((state) => state.getActiveThread());

  const handleEdit = () => {
    setIsEditing(true);
    setEditedContent(message.content);
  };

  const handleSave = () => {
    if (activeThread && editedContent.trim() !== message.content) {
      updateMessage(activeThread.id, message.id, editedContent.trim());
    }
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditedContent(message.content);
    setIsEditing(false);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
  };

  return (
    <div className={`group flex ${message.role === 'user' ? 'justify-end' : 'justify-start'} mb-4`}>
      <div className={`flex ${message.role === 'user' ? 'flex-row-reverse' : 'flex-row'} items-start space-x-3 max-w-[85%]`}>
        {/* Avatar */}
        <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
          message.role === 'user'
            ? 'bg-blue-500 text-white'
            : 'bg-green-500 text-white'
        }`}>
          {message.role === 'user' ? 'U' : 'AI'}
        </div>

        {/* Message content */}
        <div className={`relative rounded-2xl px-4 py-3 ${
          message.role === 'user'
            ? 'bg-blue-500 text-white ml-3'
            : 'bg-gray-100 text-gray-900 mr-3'
        }`}>
          {isEditing ? (
            <div className="space-y-2">
              <Textarea
                value={editedContent}
                onChange={(e) => setEditedContent(e.target.value)}
                className="min-h-[60px] text-sm bg-white border border-gray-300"
                autoFocus
              />
              <div className="flex gap-2">
                <Button size="sm" onClick={handleSave} className="h-7 px-2">
                  <Check className="w-3 h-3 mr-1" />
                  Save
                </Button>
                <Button size="sm" variant="outline" onClick={handleCancel} className="h-7 px-2">
                  <X className="w-3 h-3 mr-1" />
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <>
              <div className="text-sm leading-relaxed">
                {message.role === 'assistant' ? (
                  <div className="prose prose-sm max-w-none">
                    <ReactMarkdown
                      components={{
                        p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
                        code: ({ children }) => <code className="bg-gray-200 px-1 py-0.5 rounded text-xs">{children}</code>,
                        pre: ({ children }) => <pre className="bg-gray-200 p-2 rounded mt-2 mb-2 overflow-x-auto">{children}</pre>,
                      }}
                    >
                      {message.content}
                    </ReactMarkdown>
                  </div>
                ) : (
                  <div className="whitespace-pre-wrap">{message.content}</div>
                )}
              </div>

              {/* Message actions */}
              <div className={`absolute top-2 ${message.role === 'user' ? 'left-2' : 'right-2'} opacity-0 group-hover:opacity-100 transition-opacity`}>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 w-6 p-0 hover:bg-gray-200"
                    >
                      <MoreHorizontal className="h-3 w-3" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-40">
                    <DropdownMenuItem onClick={handleCopy}>
                      <Copy className="w-3 h-3 mr-2" />
                      Copy
                    </DropdownMenuItem>
                    {message.role === 'user' && (
                      <DropdownMenuItem onClick={handleEdit}>
                        <Edit3 className="w-3 h-3 mr-2" />
                        Edit
                      </DropdownMenuItem>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
