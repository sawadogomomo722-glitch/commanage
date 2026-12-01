'use client'

import * as React from 'react'
import { DashboardLayout } from '@/components/layout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui'
import { Button } from '@/components/ui'
import { Badge } from '@/components/ui'
import { Input } from '@/components/ui'
import { Textarea } from '@/components/ui'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui'
import {
  Bot,
  Plus,
  Play,
  Pause,
  Trash2,
  Edit,
  Eye,
  Settings,
  Clock,
  Zap,
  Loader2,
  AlertCircle,
  CheckCircle,
  MoreVertical,
  Copy,
  BarChart3,
  Send,
  MessageSquare,
  UserPlus,
  FileText,
  Calendar,
  Bell,
} from 'lucide-react'
import { useAuth } from '@/hooks/use-auth'
import { cn, formatRelativeTime } from '@/lib/utils'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator, DropdownMenuLabel } from '@/components/ui'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui'
import { AutomationCard, AutomationBuilder } from '@/components/automations'

const AUTOMATION_TRIGGERS = ['SCHEDULE', 'WEBHOOK', 'MANUAL', 'AI_SUGGESTION'] as const
const AUTOMATION_STATUSES = ['ACTIVE', 'PAUSED', 'ERROR', 'DISABLED'] as const

const mockAutomations: {
  id: string
  name: string
  description: string
  trigger: string
  schedule: string | null
  accountId: string | null
  status: 'ACTIVE' | 'PAUSED' | 'ERROR' | 'DISABLED'
  lastRunAt: string | null
  nextRunAt: string | null
  runCount: number
  errorCount: number
  conditions: any[]
  actions: { type: string; config: any }[]
}[] = [
  {
    id: '1',
    name: 'Post quotidien motivation',
    description: 'Publie une citation motivationnelle chaque matin à 8h sur Facebook et Instagram',
    trigger: 'SCHEDULE',
    schedule: '0 8 * * *',
    accountId: '1',
    status: 'ACTIVE',
    lastRunAt: '2024-01-15T08:00:00Z',
    nextRunAt: '2024-01-16T08:00:00Z',
    runCount: 45,
    errorCount: 0,
    conditions: [],
    actions: [
      { type: 'CREATE_POST', config: { platform: 'BOTH', template: 'motivation', time: '08:00' } },
      { type: 'SCHEDULE_POST', config: { platform: 'BOTH', time: '08:00' } },
    ],
  },
  {
    id: '2',
    name: 'Analyse hebdo groupes',
    description: 'Analyse les nouveaux groupes sauvegardés chaque lundi et détecte les opportunités',
    trigger: 'SCHEDULE',
    schedule: '0 9 * * 1',
    accountId: null,
    status: 'ACTIVE',
    lastRunAt: '2024-01-15T09:00:00Z',
    nextRunAt: '2024-01-22T09:00:00Z',
    runCount: 12,
    errorCount: 1,
    conditions: [{ field: 'category', operator: 'IN', value: ['ENTREPRENEURS', 'NICHE'] }],
    actions: [
      { type: 'ANALYZE_GROUP', config: { minScore: 70 } },
      { type: 'SEND_NOTIFICATION', config: { channel: 'email', template: 'group_opportunities' } },
    ],
  },
  {
    id: '3',
    name: 'Réponse auto commentaires',
    description: 'Répond automatiquement aux commentaires contenant "prix" ou "tarif" sur les posts récents',
    trigger: 'WEBHOOK',
    schedule: null,
    accountId: '1',
    status: 'PAUSED',
    lastRunAt: '2024-01-10T14:00:00Z',
    nextRunAt: null,
    runCount: 8,
    errorCount: 2,
    conditions: [{ field: 'comment', operator: 'CONTAINS', value: 'prix' }],
    actions: [
      { type: 'PREPARE_COMMENT_REPLY', config: { template: 'price_inquiry' } },
    ],
  },
  {
    id: '4',
    name: 'Rapport mensuel stats',
    description: 'Génère et envoie un rapport mensuel des performances par email',
    trigger: 'SCHEDULE',
    schedule: '0 10 1 * *',
    accountId: null,
    status: 'ACTIVE',
    lastRunAt: '2024-01-01T10:00:00Z',
    nextRunAt: '2024-02-01T10:00:00Z',
    runCount: 3,
    errorCount: 0,
    conditions: [],
    actions: [
      { type: 'GENERATE_REPORT', config: { period: 'month', format: 'pdf' } },
      { type: 'SEND_NOTIFICATION', config: { channel: 'email', recipients: ['owner@company.com'] } },
    ],
  },
]

const AUTOMATION_ACTIONS = [
  { id: 'CREATE_POST', label: 'Créer une publication', icon: FileText },
  { id: 'SCHEDULE_POST', label: 'Programmer une publication', icon: Calendar },
  { id: 'SEND_MESSAGE', label: 'Envoyer un message', icon: Send },
  { id: 'ADD_PROSPECT', label: 'Ajouter un prospect', icon: UserPlus },
  { id: 'UPDATE_PROSPECT', label: 'Mettre à jour prospect', icon: UserPlus },
  { id: 'ANALYZE_GROUP', label: 'Analyser un groupe', icon: BarChart3 },
  { id: 'GENERATE_REPORT', label: 'Générer un rapport', icon: FileText },
  { id: 'SEND_NOTIFICATION', label: 'Envoyer notification', icon: Bell },
] as const

export default function AutomationsPage() {
  const { profile, isOwner } = useAuth()
  const [activeTab, setActiveTab] = React.useState('list')
  const [showCreate, setShowCreate] = React.useState(false)
  const [editingAutomation, setEditingAutomation] = React.useState<typeof mockAutomations[0] | null>(null)
  const [globalPause, setGlobalPause] = React.useState(false)

  const newAutomation = React.useRef({
    name: '',
    description: '',
    trigger: 'SCHEDULE' as typeof AUTOMATION_TRIGGERS[number],
    schedule: '',
    accountId: '',
    conditions: [] as any[],
    actions: [] as any[],
  })

  const activeCount = mockAutomations.filter(a => a.status === 'ACTIVE').length
  const pausedCount = mockAutomations.filter(a => a.status === 'PAUSED').length
  const errorCount = mockAutomations.filter(a => a.status === 'ERROR').length

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Automatisations</h1>
            <p className="text-muted-foreground">Créez des workflows automatiques pour gagner du temps</p>
          </div>
          <div className="flex gap-2">
            {isOwner && (
              <Button
                variant={globalPause ? 'destructive' : 'outline'}
                onClick={() => setGlobalPause(!globalPause)}
                className="gap-2"
              >
                {globalPause ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                {globalPause ? 'Tout réactiver' : 'Tout arrêter'}
              </Button>
            )}
            <Button onClick={() => setShowCreate(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Nouvelle automatisation
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card className="card-hover">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Actives</p>
                  <p className="text-2xl font-bold text-green-600">{activeCount}</p>
                </div>
                <div className="h-10 w-10 rounded-lg bg-green-100 flex items-center justify-center">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="card-hover">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">En pause</p>
                  <p className="text-2xl font-bold text-orange-600">{pausedCount}</p>
                </div>
                <div className="h-10 w-10 rounded-lg bg-orange-100 flex items-center justify-center">
                  <Pause className="h-5 w-5 text-orange-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="card-hover">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Erreurs</p>
                  <p className="text-2xl font-bold text-red-600">{errorCount}</p>
                </div>
                <div className="h-10 w-10 rounded-lg bg-red-100 flex items-center justify-center">
                  <AlertCircle className="h-5 w-5 text-red-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="card-hover">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total exécutions</p>
                  <p className="text-2xl font-bold">{mockAutomations.reduce((sum, a) => sum + a.runCount, 0)}</p>
                </div>
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Zap className="h-5 w-5 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList>
            <TabsTrigger value="list">Mes automatisations ({mockAutomations.length})</TabsTrigger>
            <TabsTrigger value="create">Créer</TabsTrigger>
            <TabsTrigger value="logs">Journaux</TabsTrigger>
            <TabsTrigger value="templates">Modèles</TabsTrigger>
          </TabsList>

          {/* List Tab */}
          <TabsContent value="list">
            <div className="space-y-4">
              {mockAutomations.map(automation => (
                <AutomationCard
                  key={automation.id}
                  automation={automation}
                  onEdit={() => setEditingAutomation(automation)}
                  onToggle={id => console.log('Toggle', id)}
                  onRun={id => console.log('Run', id)}
                  onDelete={id => console.log('Delete', id)}
                />
              ))}
              {mockAutomations.length === 0 && (
                <Card>
                  <CardContent className="p-12 text-center">
                    <Bot className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-medium mb-2">Aucune automatisation</h3>
                    <p className="text-muted-foreground mb-6">Créez votre première automatisation pour gagner du temps.</p>
                    <Button onClick={() => setShowCreate(true)}>
                      <Plus className="h-4 w-4 mr-2" />
                      Créer une automatisation
                    </Button>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          {/* Create Tab */}
          <TabsContent value="create">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bot className="h-5 w-5 text-purple-600" />
                  Créer une automatisation
                </CardTitle>
              </CardHeader>
              <CardContent>
                <AutomationBuilder
                  automation={newAutomation.current}
                  onSave={auto => console.log('Save', auto)}
                  onCancel={() => {}}
                  availableActions={AUTOMATION_ACTIONS}
                />
              </CardContent>
            </Card>
          </TabsContent>

          {/* Logs Tab */}
          <TabsContent value="logs">
            <Card>
              <CardContent className="p-6">
                <div className="space-y-3">
                  {[
                    { id: '1', automation: 'Post quotidien motivation', status: 'SUCCESS', triggeredBy: 'SCHEDULE', time: '2024-01-15T08:00:00Z', duration: '1.2s' },
                    { id: '2', automation: 'Analyse hebdo groupes', status: 'SUCCESS', triggeredBy: 'SCHEDULE', time: '2024-01-15T09:00:00Z', duration: '3.4s' },
                    { id: '3', automation: 'Réponse auto commentaires', status: 'FAILED', triggeredBy: 'WEBHOOK', time: '2024-01-14T14:00:00Z', duration: '0.8s', error: 'Token expiré' },
                    { id: '4', automation: 'Rapport mensuel stats', status: 'SUCCESS', triggeredBy: 'SCHEDULE', time: '2024-01-01T10:00:00Z', duration: '5.1s' },
                  ].map(log => (
                    <div key={log.id} className="flex items-center justify-between p-3 rounded-lg border">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-lg flex items-center justify-center bg-muted">
                          <Bot className="h-4 w-4 text-muted-foreground" />
                        </div>
                        <div>
                          <p className="font-medium">{log.automation}</p>
                          <p className="text-sm text-muted-foreground">{log.triggeredBy} • {formatRelativeTime(log.time)} • {log.duration}</p>
                        </div>
                      </div>
                      <Badge variant={log.status === 'SUCCESS' ? 'success' : 'destructive'}>
                        {log.status === 'SUCCESS' ? <CheckCircle className="h-3 w-3 mr-1" /> : <AlertCircle className="h-3 w-3 mr-1" />}
                        {log.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Templates Tab */}
          <TabsContent value="templates">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {[
                { name: 'Post quotidien', desc: 'Publication automatique quotidienne', icon: Calendar, category: 'Publication' },
                { name: 'Réponse commentaires', desc: 'Réponse auto aux questions fréquentes', icon: MessageSquare, category: 'Engagement' },
                { name: 'Analyse groupes', desc: 'Détection opportunités hebdomadaire', icon: BarChart3, category: 'Prospection' },
                { name: 'Rapport mensuel', desc: 'Envoi stats par email', icon: FileText, category: 'Analytics' },
                { name: 'Qualification leads', desc: 'Score prospects avec IA', icon: UserPlus, category: 'CRM' },
                { name: 'Veille concurrentielle', desc: 'Surveillance posts concurrents', icon: Eye, category: 'Veille' },
              ].map((template, i) => (
                <Card key={i} className="card-hover">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="h-10 w-10 rounded-lg bg-purple-100 flex items-center justify-center">
                        <template.icon className="h-5 w-5 text-purple-600" />
                      </div>
                      <div>
                        <h3 className="font-medium">{template.name}</h3>
                        <p className="text-sm text-muted-foreground">{template.category}</p>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground mb-4">{template.desc}</p>
                    <Button variant="outline" className="w-full" size="sm">
                      Utiliser ce modèle
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  )
}