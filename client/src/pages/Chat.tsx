import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useSubscription } from "@/hooks/useSubscription";
import { useToast } from "@/hooks/use-toast";
import { useErrorHandler } from "@/hooks/useErrorHandler";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  MessageSquare, 
  Send, 
  Plus, 
  Trash2, 
  Bot, 
  User,
  MessageCircle,
  Sparkles
} from "lucide-react";
import { SubscriptionGuard } from "@/components/SubscriptionGuard";
import type { ChatConversation, ChatMessage } from "@shared/schema";

export default function Chat() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { canUseBasicAI, currentPlan } = useSubscription();
  const { toast } = useToast();
  const { handleError } = useErrorHandler();
  const queryClient = useQueryClient();
  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null);
  const [messageInput, setMessageInput] = useState("");

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      handleError(new Error("Unauthorized"), {
        customMessage: "Vous avez été déconnecté.",
        redirectToLogin: true
      });
    }
  }, [isAuthenticated, isLoading, handleError]);

  // Fetch conversations
  const { data: conversations = [], isLoading: conversationsLoading } = useQuery<ChatConversation[]>({
    queryKey: ["/api/chat/conversations"],
    enabled: isAuthenticated,
    retry: false,
  });

  // Fetch messages for selected conversation
  const { data: messages = [], isLoading: messagesLoading } = useQuery<ChatMessage[]>({
    queryKey: ["/api/chat/conversations", selectedConversationId, "messages"],
    enabled: isAuthenticated && !!selectedConversationId,
    retry: false,
  });

  // Create new conversation
  const createConversationMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/chat/conversations", {
        title: "New conversation"
      });
      return response.json();
    },
    onSuccess: (newConversation) => {
      queryClient.invalidateQueries({ queryKey: ["/api/chat/conversations"] });
      setSelectedConversationId(newConversation.id);
      toast({
        title: "New conversation created",
        description: "Start chatting with the AI assistant!",
      });
    },
    onError: (error) => {
      handleError(error, {
        customMessage: "Impossible de créer une nouvelle conversation."
      });
    },
  });

  // Send message
  const sendMessageMutation = useMutation({
    mutationFn: async ({ conversationId, content }: { conversationId: string; content: string }) => {
      const response = await apiRequest("POST", `/api/chat/conversations/${conversationId}/messages`, {
        content
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/chat/conversations", selectedConversationId, "messages"] });
      queryClient.invalidateQueries({ queryKey: ["/api/chat/conversations"] });
      setMessageInput("");
    },
    onError: (error) => {
      // Check if it's a subscription error
      if (error?.message?.includes('403') || error?.message?.includes('SUBSCRIPTION_REQUIRED')) {
        toast({
          title: "Abonnement requis",
          description: "Vous devez avoir un abonnement actif pour utiliser le chat IA.",
          variant: "destructive",
        });
        return;
      }
      handleError(error, {
        customMessage: "Impossible d'envoyer le message."
      });
    },
  });

  // Delete conversation
  const deleteConversationMutation = useMutation({
    mutationFn: async (conversationId: string) => {
      await apiRequest("DELETE", `/api/chat/conversations/${conversationId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/chat/conversations"] });
      if (selectedConversationId === deleteConversationMutation.variables) {
        setSelectedConversationId(null);
      }
      toast({
        title: "Conversation deleted",
        description: "The conversation has been deleted successfully.",
      });
    },
    onError: (error) => {
      handleError(error, {
        customMessage: "Impossible de supprimer la conversation."
      });
    },
  });

  const handleSendMessage = () => {
    if (!messageInput.trim() || !selectedConversationId) return;
    
    if (!canUseBasicAI) {
      toast({
        title: "Abonnement requis",
        description: "Vous devez avoir un abonnement actif pour utiliser le chat IA.",
        variant: "destructive",
      });
      return;
    }
    
    sendMessageMutation.mutate({
      conversationId: selectedConversationId,
      content: messageInput.trim()
    });
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar - Conversations List */}
      <div className="w-80 border-r border-border bg-card flex flex-col">
        <div className="p-4 border-b border-border">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <MessageSquare className="w-5 h-5" />
              AI Assistant
            </h2>
            {canUseBasicAI ? (
              <Button
                onClick={() => createConversationMutation.mutate()}
                disabled={createConversationMutation.isPending}
                size="sm"
                data-testid="new-conversation-btn"
              >
                <Plus className="w-4 h-4" />
              </Button>
            ) : (
              <SubscriptionGuard feature="Chat IA" showUpgradeCard={false}>
                <Button
                  disabled
                  size="sm"
                  data-testid="new-conversation-disabled"
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </SubscriptionGuard>
            )}
          </div>
          <p className="text-sm text-muted-foreground">
            Chat with our AI assistant to get help with website creation, content generation, and more.
          </p>
        </div>

        <ScrollArea className="flex-1">
          {conversationsLoading ? (
            <div className="p-4">
              <div className="space-y-3">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="h-12 bg-muted rounded animate-pulse" />
                ))}
              </div>
            </div>
          ) : conversations.length === 0 ? (
            <div className="p-4 text-center text-muted-foreground">
              <MessageCircle className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No conversations yet</p>
              <p className="text-xs">Start a new chat to begin</p>
            </div>
          ) : (
            <div className="p-2">
              {conversations.map((conversation) => (
                <div
                  key={conversation.id}
                  className={`p-3 rounded-lg cursor-pointer mb-2 transition-colors group ${
                    selectedConversationId === conversation.id
                      ? "bg-primary/10 border border-primary/20"
                      : "hover:bg-muted/50"
                  }`}
                  onClick={() => setSelectedConversationId(conversation.id)}
                  data-testid={`conversation-${conversation.id}`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">
                        {conversation.title || "New conversation"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {conversation.createdAt ? new Date(conversation.createdAt).toLocaleDateString() : 'Recently'}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteConversationMutation.mutate(conversation.id);
                      }}
                      disabled={deleteConversationMutation.isPending}
                      data-testid={`delete-conversation-${conversation.id}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {selectedConversationId ? (
          <>
            {/* Chat Header */}
            <div className="p-4 border-b border-border bg-card">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <h3 className="font-medium">AI Assistant</h3>
                  <p className="text-sm text-muted-foreground">
                    Ready to help with your website projects
                  </p>
                </div>
              </div>
            </div>

            {/* Messages Area */}
            <ScrollArea className="flex-1 p-4">
              {messagesLoading ? (
                <div className="space-y-4">
                  {[...Array(2)].map((_, i) => (
                    <div key={i} className="flex gap-3">
                      <div className="w-8 h-8 bg-muted rounded-full animate-pulse" />
                      <div className="flex-1 space-y-2">
                        <div className="h-4 bg-muted rounded animate-pulse" />
                        <div className="h-4 bg-muted rounded w-3/4 animate-pulse" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : messages.length === 0 ? (
                <div className="text-center py-12">
                  <Bot className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                  <h4 className="text-lg font-medium mb-2">Start a conversation</h4>
                  <p className="text-muted-foreground mb-4">
                    Ask me anything about website creation, content generation, or your business needs.
                  </p>
                  <div className="space-y-2 text-sm text-muted-foreground">
                    <p>💡 "How do I create a professional website?"</p>
                    <p>✨ "Generate content for my business"</p>
                    <p>🎨 "What colors work well together?"</p>
                  </div>
                </div>
              ) : (
                <div className="space-y-4 pb-4">
                  {messages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex gap-3 ${
                        message.role === 'user' ? 'justify-end' : 'justify-start'
                      }`}
                    >
                      {message.role === 'assistant' && (
                        <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                          <Bot className="w-4 h-4 text-primary" />
                        </div>
                      )}
                      <div
                        className={`max-w-[70%] px-4 py-2 rounded-2xl ${
                          message.role === 'user'
                            ? 'bg-primary text-primary-foreground ml-auto'
                            : 'bg-muted'
                        }`}
                        data-testid={`message-${message.id}`}
                      >
                        <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                      </div>
                      {message.role === 'user' && (
                        <div className="w-8 h-8 bg-secondary rounded-full flex items-center justify-center flex-shrink-0">
                          <User className="w-4 h-4" />
                        </div>
                      )}
                    </div>
                  ))}
                  {sendMessageMutation.isPending && (
                    <div className="flex gap-3 justify-start">
                      <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                        <Bot className="w-4 h-4 text-primary" />
                      </div>
                      <div className="bg-muted px-4 py-2 rounded-2xl">
                        <div className="flex gap-1">
                          <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" />
                          <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                          <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </ScrollArea>

            {/* Message Input */}
            <div className="p-4 border-t border-border bg-card">
              {canUseBasicAI ? (
                <div className="space-y-2">
                  <div className="flex gap-2">
                    <Input
                      value={messageInput}
                      onChange={(e) => setMessageInput(e.target.value)}
                      placeholder={`Tapez votre message... (Chat IA ${currentPlan === 'classic' ? 'Basique' : currentPlan === 'medium' ? 'Avancé' : 'PRO'})`}
                      onKeyDown={handleKeyPress}
                      disabled={sendMessageMutation.isPending}
                      className="flex-1"
                      data-testid="message-input"
                    />
                    <Button
                      onClick={handleSendMessage}
                      disabled={!messageInput.trim() || sendMessageMutation.isPending}
                      data-testid="send-message-btn"
                    >
                      <Send className="w-4 h-4" />
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground text-center">
                    {currentPlan === 'classic' && '✨ Assistant IA pour questions simples'}
                    {currentPlan === 'medium' && '🚀 Assistant IA avancé avec conseils SEO'}
                    {currentPlan === 'big' && '🎯 Assistant IA PRO avec support prioritaire'}
                  </p>
                </div>
              ) : (
                <div className="text-center">
                  <SubscriptionGuard feature="Chat IA">
                    <div></div>
                  </SubscriptionGuard>
                </div>
              )}
            </div>
          </>
        ) : (
          // No conversation selected
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <MessageSquare className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-xl font-medium mb-2">Welcome to AI Chat</h3>
              <p className="text-muted-foreground mb-6 max-w-sm">
                Select an existing conversation or create a new one to start chatting with our AI assistant.
              </p>
              {canUseBasicAI ? (
                <Button
                  onClick={() => createConversationMutation.mutate()}
                  disabled={createConversationMutation.isPending}
                  data-testid="start-new-chat-btn"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Démarrer un nouveau chat
                </Button>
              ) : (
                <SubscriptionGuard feature="Chat IA" showUpgradeCard={false}>
                  <Button disabled data-testid="start-new-chat-disabled">
                    <Plus className="w-4 h-4 mr-2" />
                    Démarrer un nouveau chat (Premium)
                  </Button>
                </SubscriptionGuard>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}