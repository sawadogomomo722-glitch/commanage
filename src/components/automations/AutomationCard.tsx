'use client'

import * as React from 'react'
import { Card, CardContent } from '@/components/ui'
import { Badge } from '@/components/ui'
import { Button } from '@/components/ui'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator, DropdownMenuLabel } from '@/components/ui'
import { Bot, Play, Pause, AlertCircle, Settings, Edit, Clock, Trash2, Copy, MoreVertical } from 'lucide-react'
import { cn, formatRelativeTime } from '@/lib/utils'

function renderIcon(icon: React.ComponentType<React.SVGProps<SVGSVGElement>> | undefined) {
  if (!icon) return null
  const Icon = icon
  return <Icon className="h-3 w-3" />
}

interface AutomationCardProps {
  automation: {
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
  }
  onEdit: () => void
  onToggle: (id: string) => void
  onRun: (id: string) => void
  onDelete: (id: string) => void
}

const AUTOMATION_ACTIONS = [
  { id: 'CREATE_POST', label: 'Créer une publication', icon: Bot },
  { id: 'SCHEDULE_POST', label: 'Programmer une publication', icon: Bot },
  { id: 'SEND_MESSAGE', label: 'Envoyer un message', icon: Bot },
  { id: 'ADD_PROSPECT', label: 'Ajouter un prospect', icon: Bot },
  { id: 'UPDATE_PROSPECT', label: 'Mettre à jour prospect', icon: Bot },
  { id: 'ANALYZE_GROUP', label: 'Analyser un groupe', icon: Bot },
  { id: 'GENERATE_REPORT', label: 'Générer un rapport', icon: Bot },
  { id: 'SEND_NOTIFICATION', label: 'Envoyer notification', icon: Bot },
] as const

export function AutomationCard({
  automation,
  onEdit,
  onToggle,
  onRun,
  onDelete,
}: AutomationCardProps) {
  const statusConfig = {
    ACTIVE: { label: 'Active', variant: 'success' as const, icon: Play },
    PAUSED: { label: 'En pause', variant: 'warning' as const, icon: Pause },
    ERROR: { label: 'Erreur', variant: 'destructive' as const, icon: AlertCircle },
    DISABLED: { label: 'Désactivée', variant: 'secondary' as const, icon: Settings },
  }

  const config = statusConfig[automation.status]

  return (
    <Card className="card-hover">
      <CardContent className="p-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-3 flex-wrap mb-2">
              <div className="h-10 w-10 rounded-lg bg-purple-100 flex items-center justify-center">
                <Bot className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <h3 className="font-semibold">{automation.name}</h3>
                <p className="text-sm text-muted-foreground">{automation.description}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 text-xs">
              <Badge variant="outline">{automation.trigger}</Badge>
              {automation.schedule && <Badge variant="outline"><Clock className="h-3 w-3 mr-1" /> {automation.schedule}</Badge>}
              <Badge variant={config.variant} className="gap-1">
                <config.icon className="h-3 w-3" />
                {config.label}
              </Badge>
              {automation.errorCount > 0 && (
                <Badge variant="destructive" className="gap-1">
                  <AlertCircle className="h-3 w-3" />
                  {automation.errorCount} erreurs
                </Badge>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden sm:block text-right text-sm text-muted-foreground">
              <p>Dernière exécution: {automation.lastRunAt ? formatRelativeTime(automation.lastRunAt) : 'Jamais'}</p>
              {automation.nextRunAt && <p>Prochaine: {formatRelativeTime(automation.nextRunAt)}</p>}
              <p>{automation.runCount} exécutions</p>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>{automation.name}</DropdownMenuLabel>
                <DropdownMenuItem onClick={onEdit}>
                  <Edit className="h-4 w-4 mr-2" />
                  Modifier
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onRun(automation.id)}>
                  <Play className="h-4 w-4 mr-2" />
                  Exécuter maintenant
                </DropdownMenuItem>
                {automation.status === 'ACTIVE' ? (
                  <DropdownMenuItem onClick={() => onToggle(automation.id)} className="text-orange-600">
                    <Pause className="h-4 w-4 mr-2" />
                    Mettre en pause
                  </DropdownMenuItem>
                ) : (
                  <DropdownMenuItem onClick={() => onToggle(automation.id)} className="text-green-600">
                    <Play className="h-4 w-4 mr-2" />
                    Activer
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem>
                  <Copy className="h-4 w-4 mr-2" />
                  Dupliquer
                </DropdownMenuItem>
                <DropdownMenuItem className="text-destructive" onClick={() => onDelete(automation.id)}>
                  <Trash2 className="h-4 w-4 mr-2" />
                  Supprimer
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t flex flex-wrap gap-2">
          {automation.actions.map((action, i) => {
            const actionDef = AUTOMATION_ACTIONS.find(a => a.id === action.type)
            return (
              <Badge key={i} variant="outline" className="gap-1 text-xs">
                {renderIcon(actionDef?.icon)}
                {actionDef?.label || action.type}
              </Badge>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}