// AI Provider Abstraction Layer
// Supports OpenAI, Anthropic, and Demo modes

export interface AIProvider {
  name: string
  defaultModel: string
  models: string[]
  chat: (options: ChatOptions) => Promise<ChatResponse>
}

export interface ChatOptions {
  messages: ChatMessage[]
  model: string
  temperature: number
  maxTokens: number
  tools?: AITool[]
  toolChoice?: 'auto' | 'none' | { type: 'function'; function: { name: string } }
}

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant' | 'tool'
  content: string
  tool_calls?: ToolCall[]
  tool_call_id?: string
}

export interface ToolCall {
  id: string
  name: string
  arguments: Record<string, unknown>
}

export interface ChatResponse {
  content: string
  toolCalls?: ToolCall[]
  usage?: {
    promptTokens: number
    completionTokens: number
    totalTokens: number
  }
}

export interface AITool {
  name: string
  description: string
  parameters: Record<string, unknown>
  required_permissions: string[]
}

// Demo provider - returns simulated responses
class DemoProvider implements AIProvider {
  name = 'demo'
  defaultModel = 'demo-model'
  models = ['demo-model']

  async chat(options: ChatOptions): Promise<ChatResponse> {
    const lastMessage = options.messages[options.messages.length - 1]
    const userContent = lastMessage.content.toLowerCase()

    // Simulate tool calls based on keywords
    let toolCalls: ToolCall[] | undefined
    let content = ''

    if (userContent.includes('post') || userContent.includes('publier') || userContent.includes('créer')) {
      toolCalls = [{
        id: `call_${Date.now()}`,
        name: 'create_post',
        arguments: {
          platform: 'BOTH',
          facebook_text: 'Nouveau post généré par IA ! 🚀',
          instagram_text: 'Nouveau post généré par IA ! 🚀 #socialmedia #ai',
          hashtags: ['socialmedia', 'ai', 'marketing'],
        },
      }]
      content = 'Je vais créer une publication pour vous. Voici une proposition :'
    } else if (userContent.includes('prospect') || userContent.includes('client')) {
      toolCalls = [{
        id: `call_${Date.now()}`,
        name: 'search_prospects',
        arguments: { query: 'nouveaux prospects', limit: 5 },
      }]
      content = 'Je recherche des prospects pour vous...'
    } else if (userContent.includes('groupe') || userContent.includes('group')) {
      toolCalls = [{
        id: `call_${Date.now()}`,
        name: 'search_groups',
        arguments: { query: 'marketing digital', category: 'ENTREPRENEURS' },
      }]
      content = 'Je recherche des groupes pertinents...'
    } else if (userContent.includes('stat') || userContent.includes('analytic') || userContent.includes('performance')) {
      toolCalls = [{
        id: `call_${Date.now()}`,
        name: 'get_statistics',
        arguments: { period: 'month', platform: 'ALL' },
      }]
      content = 'Je récupère vos statistiques...'
    } else if (userContent.includes('automat') || userContent.includes('workflow')) {
      content = 'Je peux vous aider à créer des automatisations. Voulez-vous que je vous montre les modèles disponibles ?'
    } else {
      content = `Mode démo : J'ai bien reçu votre message "${lastMessage.content}". En mode démo, je simule les réponses de l'IA. Configurez une clé API OpenAI ou Anthropic dans les paramètres pour activer l'IA réelle.`
    }

    // Simulate delay
    await new Promise(resolve => setTimeout(resolve, 500 + Math.random() * 1000))

    return {
      content,
      toolCalls,
      usage: { promptTokens: 100, completionTokens: 50, totalTokens: 150 },
    }
  }
}

// OpenAI provider
class OpenAIProvider implements AIProvider {
  name = 'openai'
  defaultModel = 'gpt-4o-mini'
  models = ['gpt-4o', 'gpt-4o-mini', 'gpt-4-turbo', 'gpt-3.5-turbo']

  private apiKey: string
  private baseUrl = 'https://api.openai.com/v1'

  constructor(apiKey: string) {
    this.apiKey = apiKey
  }

  async chat(options: ChatOptions): Promise<ChatResponse> {
    const response = await fetch(`${this.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: options.model,
        messages: options.messages,
        temperature: options.temperature,
        max_tokens: options.maxTokens,
        tools: options.tools?.map(t => ({
          type: 'function',
          function: {
            name: t.name,
            description: t.description,
            parameters: t.parameters,
          },
        })),
        tool_choice: options.toolChoice,
      }),
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(`OpenAI API error: ${error.error?.message || response.statusText}`)
    }

    const data = await response.json()
    const choice = data.choices[0]

    return {
      content: choice.message.content || '',
      toolCalls: choice.message.tool_calls?.map((tc: any) => ({
        id: tc.id,
        name: tc.function.name,
        arguments: JSON.parse(tc.function.arguments),
      })),
      usage: data.usage,
    }
  }
}

// Anthropic provider
class AnthropicProvider implements AIProvider {
  name = 'anthropic'
  defaultModel = 'claude-3-5-haiku-latest'
  models = ['claude-3-5-sonnet-latest', 'claude-3-5-haiku-latest', 'claude-3-opus-latest']

  private apiKey: string
  private baseUrl = 'https://api.anthropic.com/v1'

  constructor(apiKey: string) {
    this.apiKey = apiKey
  }

  async chat(options: ChatOptions): Promise<ChatResponse> {
    // Convert tools to Anthropic format
    const tools = options.tools?.map(t => ({
      name: t.name,
      description: t.description,
      input_schema: t.parameters,
    }))

    // Separate system message
    const systemMessage = options.messages.find(m => m.role === 'system')?.content || ''
    const messages = options.messages.filter(m => m.role !== 'system')

    const response = await fetch(`${this.baseUrl}/messages`, {
      method: 'POST',
      headers: {
        'x-api-key': this.apiKey,
        'anthropic-version': '2023-06-01',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: options.model,
        system: systemMessage,
        messages: messages.map(m => ({
          role: m.role === 'tool' ? 'user' : m.role,
          content: m.role === 'tool'
            ? `[Tool Result: ${m.content}]`
            : m.content,
        })),
        temperature: options.temperature,
        max_tokens: options.maxTokens,
        tools,
        tool_choice: options.toolChoice === 'auto' ? { type: 'auto' } : undefined,
      }),
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(`Anthropic API error: ${error.error?.message || response.statusText}`)
    }

    const data = await response.json()

    const toolCalls = data.content
      .filter((c: any) => c.type === 'tool_use')
      .map((c: any) => ({
        id: c.id,
        name: c.name,
        arguments: c.input,
      }))

    const content = data.content
      .filter((c: any) => c.type === 'text')
      .map((c: any) => c.text)
      .join('')

    return {
      content,
      toolCalls: toolCalls.length > 0 ? toolCalls : undefined,
      usage: {
        promptTokens: data.usage.input_tokens,
        completionTokens: data.usage.output_tokens,
        totalTokens: data.usage.input_tokens + data.usage.output_tokens,
      },
    }
  }
}

// Provider registry
const providers: Record<string, AIProvider> = {
  demo: new DemoProvider(),
}

export const AI_PROVIDERS = {
  openai: {
    name: 'OpenAI',
    models: ['gpt-4o', 'gpt-4o-mini', 'gpt-4-turbo', 'gpt-3.5-turbo'],
    defaultModel: 'gpt-4o-mini',
  },
  anthropic: {
    name: 'Anthropic',
    models: ['claude-3-5-sonnet-latest', 'claude-3-5-haiku-latest', 'claude-3-opus-latest'],
    defaultModel: 'claude-3-5-haiku-latest',
  },
  demo: {
    name: 'Démo (Simulé)',
    models: ['demo-model'],
    defaultModel: 'demo-model',
  },
}

export function getAIProvider(providerName: string, apiKey?: string): AIProvider {
  // Return cached provider if exists
  if (providers[providerName]) {
    return providers[providerName]
  }

  // Create new provider instance
  let provider: AIProvider
  switch (providerName) {
    case 'openai':
      if (!apiKey) throw new Error('OpenAI API key required')
      provider = new OpenAIProvider(apiKey)
      break
    case 'anthropic':
      if (!apiKey) throw new Error('Anthropic API key required')
      provider = new AnthropicProvider(apiKey)
      break
    case 'demo':
      provider = new DemoProvider()
      break
    default:
      throw new Error(`Unknown provider: ${providerName}`)
  }

  providers[providerName] = provider
  return provider
}

export async function getActiveProvider(supabase: any, userId: string): Promise<{ provider: AIProvider; providerName: string }> {
  // Get user's preferred provider from settings
  const { data: settings } = await supabase
    .from('owner_settings')
    .select('ai_provider')
    .single()

  const providerName = settings?.ai_provider || 'demo'

  // Get API key if not demo
  let apiKey: string | undefined
  if (providerName !== 'demo') {
    const { data: providerSettings } = await supabase
      .from('ai_provider_settings')
      .select('api_key_encrypted')
      .eq('provider', providerName)
      .eq('is_active', true)
      .eq('is_default', true)
      .single()

    if (providerSettings?.api_key_encrypted) {
      const { decrypt } = await import('@/lib/crypto')
      apiKey = decrypt(providerSettings.api_key_encrypted)
    }
  }

  return {
    provider: getAIProvider(providerName, apiKey),
    providerName,
  }
}