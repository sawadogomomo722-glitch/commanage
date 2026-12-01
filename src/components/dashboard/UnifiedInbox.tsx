'use client'

import * as React from 'react'
import { useState, useEffect } from 'react'
import { Card } from '@/components/ui'
import { Button } from '@/components/ui'
import { Input } from '@/components/ui'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui'
import { ScrollArea } from '@/components/ui'
import { Separator } from '@/components/ui'
import { Badge } from '@/components/ui'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui'
import { formatDistanceToNow } from 'date-fns'
import { fr } from 'date-fns/locale'
import {
  MessageSquare, Mail, Send, Loader2, Search, Filter, MoreVertical,
  Check, X, Archive, AlertCircle, Bell, Bot, Sparkles, RotateCcw
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Conversation, Message } from '@/types'

type ConversationWithMeta = Conversation & {
  metadata?: {
    subject?: string
    priority?: string
    contact_submission_id?: string
    [key: string]: unknown
  }
}

interface UnifiedInboxProps {
  userId: string
  className?: string
}

export function UnifiedInbox({ userId, className }: UnifiedInboxProps) {
  const [conversations, setConversations] = useState<ConversationWithMeta[]>([])
  const [selectedConversation, setSelectedConversation] = useState<ConversationWithMeta | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSending, setIsSending] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterPlatform, setFilterPlatform] = useState<string>('all')
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [newMessage, setNewMessage] = useState('')
  const [showAIResponse, setShowAIResponse] = useState<{ message: string; conversationId: string } | null>(null)

  // Fetch conversations
  const fetchConversations = async () => {
    try {
      const params = new URLSearchParams()
      if (searchQuery) params.set('search', searchQuery)
      if (filterPlatform !== 'all') params.set('platform', filterPlatform)
      if (filterStatus !== 'all') params.set('status', filterStatus)

      const res = await fetch(`/api/conversations?${params}`)
      const data = await res.json()
      if (data.success) {
        setConversations(data.data)
      }
    } catch (error) {
      console.error('Fetch conversations error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  // Fetch messages for selected conversation
  const fetchMessages = async (conversationId: string) => {
    try {
      const res = await fetch(`/api/conversations/${conversationId}/messages`)
      const data = await res.json()
      if (data.success) {
        setMessages(data.data)
        // Mark as read
        await fetch(`/api/conversations/${conversationId}/read`, { method: 'POST' })
        updateConversationUnread(conversationId, 0)
      }
    } catch (error) {
      console.error('Fetch messages error:', error)
    }
  }

  const updateConversationUnread = (id: string, count: number) => {
    setConversations(prev => prev.map(c => c.id === id ? { ...c, unread_count: count } : c))
  }

  useEffect(() => {
    fetchConversations()
  }, [searchQuery, filterPlatform, filterStatus])

  useEffect(() => {
    if (selectedConversation) {
      fetchMessages(selectedConversation.id)
    } else {
      setMessages([])
    }
  }, [selectedConversation?.id])

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedConversation) return

    setIsSending(true)
    try {
      const res = await fetch(`/api/conversations/${selectedConversation.id}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: newMessage }),
      })

      const data = await res.json()
      if (data.success) {
        setMessages(prev => [...prev, data.data])
        setNewMessage('')
        updateConversationUnread(selectedConversation.id, 0)
      }
    } catch (error) {
      console.error('Send message error:', error)
    } finally {
      setIsSending(false)
    }
  }

  const handleAIReply = async (incomingMsg: string) => {
    if (!selectedConversation) return

    setShowAIResponse({ message: incomingMsg, conversationId: selectedConversation.id })

    try {
      const res = await fetch(`/api/ai/auto-reply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          conversation_id: selectedConversation.id,
          incoming_message: incomingMsg,
          participant_name: selectedConversation.participant_name,
        }),
      })

      const data = await res.json()
      if (data.success) {
        setShowAIResponse({
          message: incomingMsg,
          conversationId: selectedConversation.id,
        })
        // The AI response will appear in messages after fetch
        setTimeout(() => fetchMessages(selectedConversation.id), 1000)
      }
    } catch (error) {
      console.error('AI reply error:', error)
    }
  }

  const handleAction = async (action: 'archive' | 'close' | 'reopen', conversationId: string) => {
    try {
      await fetch(`/api/conversations/${conversationId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      })
      fetchConversations()
    } catch (error) {
      console.error('Action error:', error)
    }
  }

  const getPlatformIcon = (platform: string) => {
    switch (platform) {
      case 'FACEBOOK': return <MessageSquare className="h-4 w-4 text-blue-500" />
      case 'INSTAGRAM': return <Mail className="h-4 w-4 text-pink-500" />
      case 'TIKTOK': return <Sparkles className="h-4 w-4 text-purple-500" />
      case 'CONTACT': return <AlertCircle className="h-4 w-4 text-orange-500" />
      default: return <MessageSquare className="h-4 w-4" />
    }
  }

  const getPlatformLabel = (platform: string) => {
    const labels: Record<string, string> = {
      FACEBOOK: 'Facebook',
      INSTAGRAM: 'Instagram',
      TIKTOK: 'TikTok',
      CONTACT: 'Contact',
    }
    return labels[platform] || platform
  }

  const filteredConversations = conversations.filter(c => {
    if (filterPlatform !== 'all' && c.platform !== filterPlatform) return false
    if (filterStatus !== 'all' && c.status !== filterStatus) return false
    if (searchQuery) {
      const q = searchQuery.toLowerCase()
      return (
        c.participant_name.toLowerCase().includes(q) ||
        c.last_message?.toLowerCase().includes(q) ||
        c.metadata?.subject?.toLowerCase().includes(q)
      )
    }
    return true
  })

  return (
    <div className={cn('flex h-full flex-col', className)}>
      {/* Header & Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 border-b">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center">
            <MessageSquare className="h-5 w-5 text-white" />
          </div>
          <div>
            <h2 className="font-semibold">Boîte de réception unifiée</h2>
            <p className="text-sm text-muted-foreground">{filteredConversations.length} conversation(s)</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Rechercher..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="pl-8 w-64"
            />
          </div>

          <Select value={filterPlatform} onValueChange={setFilterPlatform}>
            <SelectTrigger className="w-[140px]">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue placeholder="Toutes plateformes" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Toutes</SelectItem>
              <SelectItem value="FACEBOOK">Facebook</SelectItem>
              <SelectItem value="INSTAGRAM">Instagram</SelectItem>
              <SelectItem value="TIKTOK">TikTok</SelectItem>
              <SelectItem value="CONTACT">Formulaire contact</SelectItem>
            </SelectContent>
          </Select>

          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Tous statuts" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous</SelectItem>
              <SelectItem value="OPEN">Ouvertes</SelectItem>
              <SelectItem value="CLOSED">Fermées</SelectItem>
              <SelectItem value="ARCHIVED">Archivées</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Conversations List */}
        <div className="w-full sm:w-96 border-r flex flex-col">
          {isLoading ? (
            <div className="flex-1 flex items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : filteredConversations.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground p-8">
              <MessageSquare className="h-12 w-12 mb-4 text-muted-foreground/30" />
              <p className="text-center">Aucune conversation</p>
              <p className="text-sm">Les messages apparaîtront ici</p>
            </div>
          ) : (
            <ScrollArea className="flex-1">
              <div className="p-2 space-y-1">
                {filteredConversations.map(conv => (
                  <button
                    key={conv.id}
                    onClick={() => setSelectedConversation(conv)}
                    className={cn(
                      'w-full p-3 rounded-lg text-left transition-all',
                      selectedConversation?.id === conv.id
                        ? 'bg-primary text-primary-foreground shadow-sm'
                        : 'hover:bg-muted/50'
                    )}
                  >
                    <div className="flex items-start gap-3">
                      <Avatar className="h-10 w-10 flex-shrink-0">
                        <AvatarImage src={conv.participant_avatar || undefined} alt={conv.participant_name} />
                        <AvatarFallback className="text-xs">
                          {conv.participant_name.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <p className={cn('font-medium truncate', selectedConversation?.id === conv.id ? 'text-primary-foreground' : '')}>
                            {conv.participant_name}
                          </p>
                          <span className="text-xs text-muted-foreground whitespace-nowrap">
                            {conv.last_message_at ? formatDistanceToNow(new Date(conv.last_message_at), { addSuffix: true, locale: fr }) : 'Nouveau'}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          {getPlatformIcon(conv.platform)}
                          <span className="text-xs text-muted-foreground truncate">{getPlatformLabel(conv.platform)}</span>
                          {conv.unread_count > 0 && (
                            <Badge variant="default" className="h-5 px-1.5 text-xs">
                              {conv.unread_count}
                            </Badge>
                          )}
                          {conv.metadata?.subject && (
                            <Badge variant="outline" className="h-5 px-1.5 text-xs">
                              {conv.metadata.subject}
                            </Badge>
                          )}
                          {conv.metadata?.priority === 'HIGH' && (
                            <Badge variant="destructive" className="h-5 px-1.5 text-xs">Urgent</Badge>
                          )}
                        </div>
                        <p className={cn('text-sm truncate mt-1', selectedConversation?.id === conv.id ? 'text-primary-foreground/80' : 'text-muted-foreground')}>
                          {conv.last_message || 'Nouvelle conversation'}
                        </p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </ScrollArea>
          )}
        </div>

        {/* Messages Area */}
        <div className="flex-1 flex flex-col min-w-0">
          {selectedConversation ? (
            <>
              {/* Conversation Header */}
              <div className="p-4 border-b flex items-center gap-3">
                <Avatar className="h-12 w-12">
                  <AvatarImage src={selectedConversation.participant_avatar || undefined} alt={selectedConversation.participant_name} />
                  <AvatarFallback>{selectedConversation.participant_name.charAt(0).toUpperCase()}</AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold truncate">{selectedConversation.participant_name}</h3>
                    {getPlatformIcon(selectedConversation.platform)}
                    <Badge variant="outline" className="text-xs">{getPlatformLabel(selectedConversation.platform)}</Badge>
                    {selectedConversation.metadata?.subject && (
                      <Badge variant="secondary" className="text-xs">{selectedConversation.metadata.subject}</Badge>
                    )}
                    {selectedConversation.metadata?.priority === 'HIGH' && (
                      <Badge variant="destructive" className="text-xs">Priorité haute</Badge>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground truncate">
                    {selectedConversation.platform === 'CONTACT'
                      ? `Email: ${selectedConversation.participant_id}`
                      : `ID: ${selectedConversation.participant_id}`}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  {selectedConversation.status === 'OPEN' && (
                    <>
                      <Button variant="ghost" size="icon" onClick={() => handleAction('archive', selectedConversation.id)} title="Archiver">
                        <Archive className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleAction('close', selectedConversation.id)} title="Fermer">
                        <Check className="h-4 w-4" />
                      </Button>
                    </>
                  )}
                  {selectedConversation.status !== 'OPEN' && (
                    <Button variant="ghost" size="icon" onClick={() => handleAction('reopen', selectedConversation.id)} title="Rouvrir">
                      <RotateCcw className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>

              {/* Messages */}
              <ScrollArea className="flex-1 p-4 space-y-4">
                {messages.length === 0 ? (
                  <div className="flex items-center justify-center h-full text-muted-foreground">
                    <p>Aucun message. Commencez la conversation !</p>
                  </div>
                ) : (
                  messages.map((msg, idx) => (
                    <div
                      key={msg.id}
                      className={cn(
                        'flex gap-3 animate-fade-in',
                        msg.is_from_me ? 'flex-row-reverse' : ''
                      )}
                    >
                      {!msg.is_from_me && (
                        <Avatar className="h-8 w-8 flex-shrink-0">
                          <AvatarImage src={msg.sender_avatar || undefined} alt={msg.sender_name} />
                          <AvatarFallback className="text-xs">{msg.sender_name.charAt(0).toUpperCase()}</AvatarFallback>
                        </Avatar>
                      )}

                      <div className={cn('flex-1 max-w-[70%]', msg.is_from_me ? 'text-right' : '')}>
                        <div className={cn(
                          'inline-block px-4 py-2 rounded-2xl',
                          msg.is_from_me
                            ? 'bg-primary text-primary-foreground rounded-tr-sm'
                            : 'bg-muted rounded-tl-sm'
                        )}>
                          {!msg.is_from_me && (
                            <p className="text-xs font-medium text-muted-foreground mb-1">{msg.sender_name}</p>
                          )}
                          <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                          <p className={cn('text-xs mt-1', msg.is_from_me ? 'text-primary-foreground/70' : 'text-muted-foreground')}>
                            {formatDistanceToNow(new Date(msg.created_at), { addSuffix: true, locale: fr })}
                          </p>
                        </div>

                        {/* AI Reply Button for incoming messages */}
                        {!msg.is_from_me && msg.type === 'TEXT' && (
                          <div className="flex justify-end mt-1" style={{ marginLeft: msg.is_from_me ? 'auto' : '0' }}>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7"
                              onClick={() => handleAIReply(msg.content)}
                              title="Générer une réponse IA"
                            >
                              <Bot className="h-4 w-4 text-purple-500" />
                            </Button>
                          </div>
                        )}
                      </div>

                      {msg.is_from_me && (
                        <div className="w-8 flex-shrink-0" />
                      )}
                    </div>
                  ))
                )}

                {/* AI Response Preview */}
                {showAIResponse && showAIResponse.conversationId === selectedConversation.id && (
                  <div className="flex gap-3 animate-slide-in" style={{ background: 'linear-gradient(135deg, #f3f4f6, #e5e7eb)' }}>
                    <Avatar className="h-8 w-8 flex-shrink-0 bg-purple-100">
                      <Bot className="h-4 w-4 text-purple-600" />
                    </Avatar>
                    <div className="flex-1">
                      <div className="bg-white p-3 rounded-2xl rounded-tl-sm border border-purple-100 shadow-sm">
                        <div className="flex items-center gap-2 mb-1">
                          <Sparkles className="h-4 w-4 text-purple-500" />
                          <span className="text-xs font-medium text-purple-700">Réponse suggérée par l'IA</span>
                        </div>
                        <p className="text-sm text-gray-700">{showAIResponse.message}</p>
                        <div className="flex gap-2 mt-2">
                          <Button size="sm" variant="default" className="bg-purple-600 hover:bg-purple-700" onClick={() => { setNewMessage(showAIResponse!.message); setShowAIResponse(null); }}>
                            Utiliser
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => setShowAIResponse(null)}>
                            Ignorer
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </ScrollArea>

              {/* Message Input */}
              <div className="p-4 border-t">
                <div className="flex gap-2">
                  <Input
                    value={newMessage}
                    onChange={e => setNewMessage(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSendMessage())}
                    placeholder="Écrire un message..."
                    className="flex-1"
                    disabled={isSending}
                  />
                  <Button onClick={handleSendMessage} disabled={isSending || !newMessage.trim()} loading={isSending}>
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground mt-1 text-right">
                  Entrée pour envoyer • Shift+Entrée pour nouvelle ligne
                </p>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-muted-foreground">
              <div className="text-center">
                <MessageSquare className="h-16 w-16 mx-auto mb-4 text-muted-foreground/30" />
                <h3 className="text-lg font-medium mb-1">Sélectionnez une conversation</h3>
                <p className="text-sm">Ou attendez un nouveau message</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}