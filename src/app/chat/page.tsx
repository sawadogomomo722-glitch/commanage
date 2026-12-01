'use client'

import * as React from 'react'
import { DashboardLayout } from '@/components/layout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui'
import { Button } from '@/components/ui'
import { Input } from '@/components/ui'
import { Textarea } from '@/components/ui'
import { ScrollArea } from '@/components/ui'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui'
import { Badge } from '@/components/ui'
import { Separator } from '@/components/ui'
import {
  MessageSquare,
  Send,
  Bot,
  User,
  Sparkles,
  Copy,
  Check,
  Loader2,
  Paperclip,
  Mic,
  MoreVertical,
  Smile,
  Image,
  FileText,
  Trash2,
  Edit,
  ChevronDown,
} from 'lucide-react'
import { useAuth } from '@/hooks/use-auth'
import { cn, formatRelativeTime, generateId } from '@/lib/utils'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui'

function renderIcon(icon: React.ComponentType<React.SVGProps<SVGSVGElement>> | undefined) {
  if (!icon) return null
  const Icon = icon
  return <Icon className="h-3 w-3" />
}

interface Message {
  id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  timestamp: Date
  toolCalls?: ToolCall[]
  isStreaming?: boolean
}

interface ToolCall {
  id: string
  name: string
  arguments: Record<string, unknown>
  result?: unknown
}

const AI_TOOLS = [
  { id: 'create_draft', name: 'Créer un brouillon', icon: FileText, description: 'Créer une publication pour Facebook/Instagram' },
  { id: 'schedule_post', name: 'Programmer', icon: ChevronDown, description: 'Programmer une publication' },
  { id: 'publish_post', name: 'Publier', icon: Send, description: 'Publier immédiatement' },
  { id: 'search_saved_groups', name: 'Rechercher groupes', icon: User, description: 'Trouver des groupes Facebook pertinents' },
  { id: 'analyze_prospect', name: 'Analyser prospect', icon: Sparkles, description: 'Qualifier un prospect avec l\'IA' },
  { id: 'create_prospect', name: 'Créer prospect', icon: User, description: 'Ajouter un prospect au CRM' },
  { id: 'prepare_comment_reply', name: 'Répondre commentaire', icon: MessageSquare, description: 'Générer une réponse professionnelle' },
  { id: 'get_social_statistics', name: 'Statistiques', icon: FileText, description: 'Voir les performances de vos comptes' },
  { id: 'get_connected_accounts', name: 'Comptes connectés', icon: User, description: 'Lister vos comptes Facebook/Instagram' },
]

const SUGGESTIONS = [
  'Prépare une publication pour Facebook et Instagram sur les tendances marketing 2024',
  'Trouve des groupes Facebook pour entrepreneurs à Paris',
  'Analyse les commentaires de ma dernière publication',
  'Programme un post pour demain 10h sur les conseils productivité',
  'Crée un prospect à partir de ce commentaire Instagram',
  'Donne-moi les statistiques de mes comptes cette semaine',
]

export default function ChatPage() {
  const { profile } = useAuth()
  const [messages, setMessages] = React.useState<Message[]>([
    {
      id: generateId(),
      role: 'assistant',
      content: `Bonjour ! Je suis votre assistant IA pour gérer Facebook et Instagram. Je peux vous aider à :

• **Créer et programmer** des publications
• **Rechercher des groupes** Facebook pertinents
• **Analyser et qualifier** vos prospects
• **Répondre aux commentaires** et messages
• **Voir vos statistiques** de performance
• **Gérer vos comptes** connectés

Comment puis-je vous aider aujourd'hui ?`,
      timestamp: new Date(),
    },
  ])
  const [input, setInput] = React.useState('')
  const [isLoading, setIsLoading] = React.useState(false)
  const [showTools, setShowTools] = React.useState(false)
  const [selectedSuggestion, setSelectedSuggestion] = React.useState<string | null>(null)
  const messagesEndRef = React.useRef<HTMLDivElement>(null)
  const textareaRef = React.useRef<HTMLTextAreaElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  React.useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSendMessage = async (content: string) => {
    if (!content.trim() || isLoading) return

    const userMessage: Message = {
      id: generateId(),
      role: 'user',
      content: content.trim(),
      timestamp: new Date(),
    }

    setMessages(prev => [...prev, userMessage])
    setInput('')
    setIsLoading(true)

    // Simulate AI response (replace with real API call)
    await simulateAIResponse(content.trim())
    setIsLoading(false)
  }

  const simulateAIResponse = async (userInput: string) => {
    // Simulate typing delay
    await new Promise(resolve => setTimeout(resolve, 1000))

    let response = ''
    let toolCalls: ToolCall[] = []

    // Simple keyword-based responses for demo
    const lowerInput = userInput.toLowerCase()

    if (lowerInput.includes('publication') || lowerInput.includes('post') || lowerInput.includes('publier')) {
      response = `Je peux vous aider à créer une publication ! Pour cela, j'ai besoin de quelques informations :

1. **Plateforme(s)** : Facebook, Instagram ou les deux ?
2. **Sujet** : De quoi voulez-vous parler ?
3. **Ton** : Professionnel, décontracté, inspirant, éducatif ?
4. **Média** : Avez-vous des images/vidéos ou voulez-vous que je suggère des idées ?
5. **Programmation** : Publication immédiate ou programmée ?

Dites-moi ce que vous avez en tête et je préparerai un brouillon !`

      toolCalls = [{
        id: generateId(),
        name: 'create_draft',
        arguments: { platform: 'BOTH', topic: userInput },
      }]
    } else if (lowerInput.includes('groupe') || lowerInput.includes('group')) {
      response = `Je vais rechercher des groupes Facebook pertinents pour vous.

Pour affiner la recherche, dites-moi :
- **Thématique** : Entrepreneuriat, vente, marketing, local, niche spécifique ?
- **Localisation** : Ville, région, pays ou international ?
- **Type** : Groupes publics, privés, acheteurs/vendeurs, networking ?

Exemple : *"Groupes d'entrepreneurs à Lyon pour le e-commerce"*`
      toolCalls = [{
        id: generateId(),
        name: 'search_saved_groups',
        arguments: { query: userInput },
      }]
    } else if (lowerInput.includes('prospect') || lowerInput.includes('client') || lowerInput.includes('lead')) {
      response = `Je peux vous aider à gérer vos prospects !

Options disponibles :
- **Créer un prospect** : Donnez-moi le nom, source (groupe, commentaire, DM), et infos disponibles
- **Analyser un prospect** : Partagez les détails et je qualifierai l'intérêt
- **Lister les prospects** : Voir vos prospects par statut (Nouveau, À contacter, Intéressé, Client)

Comment voulez-vous procéder ?`
      toolCalls = [{
        id: generateId(),
        name: 'create_prospect',
        arguments: { source: 'CHAT', details: userInput },
      }]
    } else if (lowerInput.includes('statistique') || lowerInput.includes('performance') || lowerInput.includes('analytics') || lowerInput.includes('résultat')) {
      response = `Voici un aperçu de vos performances (données de démonstration) :

**📊 Cette semaine :**
- Publications : 5 (Facebook: 3, Instagram: 2)
- Portée totale : 12.4K
- Engagement : 892 (likes, commentaires, partages)
- Taux d'engagement : 7.2%
- Nouveaux abonnés : +47

**🏆 Top publications :**
1. "Lancement produit" - 3.2K portée, 245 engagement
2. "Conseils productivité" - 2.8K portée, 189 engagement

Voulez-vous un rapport détaillé pour une période ou un compte spécifique ?`
      toolCalls = [{
        id: generateId(),
        name: 'get_social_statistics',
        arguments: { period: 'week' },
      }]
    } else if (lowerInput.includes('compte') || lowerInput.includes('connect') || lowerInput.includes('facebook') || lowerInput.includes('instagram')) {
      response = `Voici vos comptes connectés (démonstration) :

**📘 Facebook :**
- Ma Page Entreprise (@mapage) - 12.5K abonnés ✅ Actif
- Page Secondaire (@page2) - 3.1K abonnés ⏳ En attente

**📷 Instagram :**
- Mon Compte Pro (@moncompte) - 8.2K abonnés ✅ Actif

Vous pouvez :
- Connecter un nouveau compte Facebook/Instagram
- Vérifier le statut des tokens
- Déconnecter un compte

Besoin d'aide pour une connexion ?`
      toolCalls = [{
        id: generateId(),
        name: 'get_connected_accounts',
        arguments: {},
      }]
    } else if (lowerInput.includes('commentaire') || lowerInput.includes('message') || lowerInput.includes('répondre') || lowerInput.includes('reply')) {
      response = `Je peux vous aider à gérer vos commentaires et messages !

**Options :**
- **Répondre à un commentaire** : Donnez-moi le contenu du commentaire et je génère une réponse professionnelle
- **Voir les commentaires récents** : Liste des derniers commentaires sur vos publications
- **Messages privés** : Voir vos DM Messenger/Instagram (si permissions accordées)

Collez le commentaire ici et je préparerai une réponse adaptée.`
      toolCalls = [{
        id: generateId(),
        name: 'prepare_comment_reply',
        arguments: { comment: userInput },
      }]
    } else if (lowerInput.includes('programmer') || lowerInput.includes('planifier') || lowerInput.includes('schedule') || lowerInput.includes('calendrier')) {
      response = `Je peux programmer votre publication !

Dites-moi :
1. **Contenu** : Le texte (ou je peux le créer)
2. **Date/Heure** : Quand publier ? (ex: "demain 10h", "lundi prochain 14h30")
3. **Plateforme(s)** : Facebook, Instagram, ou les deux
4. **Compte** : Lequel de vos comptes connectés

Exemple : *"Programme le post sur la productivité pour mercredi 9h sur Facebook et Instagram"*`
      toolCalls = [{
        id: generateId(),
        name: 'schedule_post',
        arguments: { content: userInput },
      }]
    } else {
      response = `Je comprends ! Pour mieux vous aider, voici ce que je peux faire :

**📝 Publications**
- Créer un brouillon pour Facebook/Instagram
- Programmer une publication
- Publier immédiatement

**🔍 Groupes & Prospection**
- Rechercher des groupes Facebook
- Créer/analyser des prospects
- Suivre les opportunités

**💬 Engagement**
- Répondre aux commentaires
- Voir les messages
- Gérer les conversations

**📊 Analyse**
- Statistiques de performance
- Top publications
- Rapports automatisés

**⚙️ Comptes**
- Lister comptes connectés
- Connecter nouveaux comptes
- Vérifier tokens

Essayez : *"Crée un post pour Instagram sur les erreurs à éviter en marketing"*`
    }

    const assistantMessage: Message = {
      id: generateId(),
      role: 'assistant',
      content: response,
      timestamp: new Date(),
      toolCalls: toolCalls.length > 0 ? toolCalls : undefined,
    }

    setMessages(prev => [...prev, assistantMessage])
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage(input)
    }
  }

  const handleSuggestionClick = (suggestion: string) => {
    setSelectedSuggestion(suggestion)
    setInput(suggestion)
    handleSendMessage(suggestion)
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
  }

  return (
    <DashboardLayout>
      <div className="h-[calc(100vh-4rem)] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b p-4 bg-card">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-purple-500 flex items-center justify-center">
              <Bot className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold">Chat IA</h1>
              <p className="text-sm text-muted-foreground">Assistant pour Facebook & Instagram</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="gap-1">
              <Sparkles className="h-3 w-3" />
              Mode démo
            </Badge>
            <Button variant="ghost" size="icon" className="h-9 w-9">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Chat Messages */}
        <div className="flex-1 overflow-hidden flex flex-col">
          <ScrollArea className="flex-1 p-4 space-y-6">
            {messages.map((message) => (
              <div key={message.id} className={cn('flex gap-3', message.role === 'user' && 'flex-row-reverse')}>
                <Avatar className="h-8 w-8 flex-shrink-0">
                  {message.role === 'user' ? (
                    <AvatarFallback name={profile?.full_name || 'User'} />
                  ) : (
                    <>
                      <AvatarImage src="/bot-avatar.png" alt="IA" />
                      <AvatarFallback>🤖</AvatarFallback>
                    </>
                  )}
                </Avatar>
                <div className={cn('flex-1 max-w-[80%]', message.role === 'user' && 'text-right')}>
                  <div className={cn(
                    'inline-block px-4 py-2 rounded-2xl text-sm',
                    message.role === 'user'
                      ? 'bg-primary text-primary-foreground rounded-br-md'
                      : 'bg-muted text-muted-foreground rounded-bl-md'
                  )}>
                    <div className="whitespace-pre-wrap">{message.content}</div>

                    {message.toolCalls && message.toolCalls.length > 0 && (
                      <div className="mt-2 space-y-1">
                        {message.toolCalls.map((tool) => {
                          const toolDef = AI_TOOLS.find(t => t.id === tool.name)
                          return (
                            <TooltipProvider key={tool.id}>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Badge variant="outline" className="gap-1 text-xs cursor-help">
                                    {renderIcon(toolDef?.icon)}
                                    {tool.name}
                                  </Badge>
                                </TooltipTrigger>
                                <TooltipContent>
                                  <p>{toolDef?.description || tool.name}</p>
                                  <p className="text-xs text-muted-foreground mt-1">
                                    Arguments: {JSON.stringify(tool.arguments).slice(0, 100)}...
                                  </p>
                                </TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                          )
                        })}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-2 mt-1 justify-end">
                    <span className="text-xs text-muted-foreground">{formatRelativeTime(message.timestamp)}</span>
                    {message.role === 'assistant' && (
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <button
                              onClick={() => copyToClipboard(message.content)}
                              className="p-1 text-muted-foreground hover:text-foreground transition-colors"
                              aria-label="Copier"
                            >
                              <Copy className="h-3 w-3" />
                            </button>
                          </TooltipTrigger>
                          <TooltipContent side="top">Copié</TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    )}
                  </div>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </ScrollArea>

          {/* Suggestions */}
          {!isLoading && messages.length <= 2 && (
            <div className="border-t p-4 bg-card">
              <p className="text-sm text-muted-foreground mb-3">Suggestions pour commencer :</p>
              <div className="flex flex-wrap gap-2">
                {SUGGESTIONS.map((suggestion) => (
                  <Button
                    key={suggestion}
                    variant="outline"
                    size="sm"
                    onClick={() => handleSuggestionClick(suggestion)}
                    className="h-auto px-3 py-2 text-left min-w-0"
                  >
                    {suggestion}
                  </Button>
                ))}
              </div>
            </div>
          )}

          {/* Input Area */}
          <div className="border-t p-4 bg-card">
            <div className="flex items-end gap-2">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-10 w-10" aria-label="Pièce jointe">
                      <Paperclip className="h-4 w-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="top">Joindre un fichier</TooltipContent>
                </Tooltip>
              </TooltipProvider>

              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-10 w-10" aria-label="Image">
                      <Image className="h-4 w-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="top">Ajouter une image</TooltipContent>
                </Tooltip>
              </TooltipProvider>

              <Textarea
                ref={textareaRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Messagez l'IA... (Entrée pour envoyer, Maj+Entrée pour nouvelle ligne)"
                className="flex-1 min-h-[44px] max-h-48 resize-none pr-10"
                disabled={isLoading}
                rows={1}
              />

              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-10 w-10" aria-label="Microphone">
                      <Mic className="h-4 w-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="top">Message vocal</TooltipContent>
                </Tooltip>
              </TooltipProvider>

              <Button
                onClick={() => handleSendMessage(input)}
                disabled={!input.trim() || isLoading}
                size="icon"
                className="h-10 w-10 rounded-full bg-primary text-primary-foreground"
                aria-label={isLoading ? 'En cours...' : 'Envoyer'}
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground text-center mt-2">
              Mode démo - Les réponses sont simulées. Connectez votre clé API OpenAI/Anthropic pour activer l'IA réelle.
            </p>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}