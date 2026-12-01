'use client'

import * as React from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui'
import { Button } from '@/components/ui'
import { Input } from '@/components/ui'
import { Textarea } from '@/components/ui'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui'
import { Badge } from '@/components/ui'
import { Bot, Plus, Trash2, Calendar, Send, UserPlus, BarChart3, FileText, Bell } from 'lucide-react'

const AUTOMATION_TRIGGERS = ['SCHEDULE', 'WEBHOOK', 'MANUAL', 'AI_SUGGESTION'] as const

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

interface AutomationBuilderProps {
  automation: {
    name: string
    description: string
    trigger: string
    schedule: string
    actions: { type: string; config: any }[]
  }
  onSave: (auto: any) => void
  onCancel: () => void
  availableActions: typeof AUTOMATION_ACTIONS
}

function renderIcon(icon: React.ComponentType<React.SVGProps<SVGSVGElement>> | undefined) {
  if (!icon) return null
  const Icon = icon
  return <Icon className="h-3 w-3" />
}

export function AutomationBuilder({
  automation,
  onSave,
  onCancel,
  availableActions,
}: AutomationBuilderProps) {
  const [steps, setSteps] = React.useState(automation.actions || [])

  const addAction = (actionId: string) => {
    const action = availableActions.find(a => a.id === actionId)
    if (action) {
      setSteps([...steps, { type: action.id, config: {} }])
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Nom"
          value={automation.name}
          onChange={e => { automation.name = e.target.value }}
          required
        />
        <Select value={automation.trigger} onValueChange={v => { automation.trigger = v }}>
          <SelectTrigger><SelectValue placeholder="Déclencheur" /></SelectTrigger>
          <SelectContent>
            {AUTOMATION_TRIGGERS.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
          </SelectContent>
        </Select>
        {automation.trigger === 'SCHEDULE' && (
          <Input
            label="Cron Schedule"
            value={automation.schedule}
            onChange={e => { automation.schedule = e.target.value }}
            placeholder="0 8 * * *"
          />
        )}
      </div>

      <Textarea
        label="Description"
        value={automation.description}
        onChange={e => { automation.description = e.target.value }}
        rows={3}
      />

      <div>
        <h4 className="font-medium mb-3">Actions ({steps.length})</h4>
        <div className="space-y-2">
          {steps.map((step, index) => (
            <div key={index} className="flex items-center gap-2 p-3 rounded-lg border">
              <span className="text-sm font-medium text-muted-foreground">{index + 1}.</span>
              <Badge variant="outline" className="gap-1">
                {renderIcon(availableActions.find(a => a.id === step.type)?.icon)}
                {availableActions.find(a => a.id === step.type)?.label || step.type}
              </Badge>
              <Button variant="ghost" size="icon" onClick={() => setSteps(steps.filter((_, i) => i !== index))}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
          {steps.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-4">Aucune action ajoutée</p>
          )}
        </div>
        <div className="flex flex-wrap gap-2 mt-3">
          {availableActions.map(action => (
            <Button key={action.id} variant="outline" size="sm" onClick={() => addAction(action.id)} className="gap-1">
              {renderIcon(action.icon)}
              {action.label}
            </Button>
          ))}
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-4 border-t">
        <Button variant="outline" onClick={onCancel}>Annuler</Button>
        <Button onClick={() => onSave({ ...automation, actions: steps })}>
          <Plus className="h-4 w-4 mr-2" />
          Enregistrer
        </Button>
      </div>
    </div>
  )
}