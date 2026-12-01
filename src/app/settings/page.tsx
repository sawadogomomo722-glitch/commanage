'use client'

import * as React from 'react'
import { DashboardLayout } from '@/components/layout'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui'
import { Button } from '@/components/ui'
import { Input } from '@/components/ui'
import { Label } from '@/components/ui'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui'
import { Switch } from '@/components/ui'
import { Separator } from '@/components/ui'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui'
import { Badge } from '@/components/ui'
import {
  User,
  Bell,
  Shield,
  Key,
  Palette,
  Database,
  Mail,
  Globe,
  Save,
  Loader2,
  CheckCircle,
  Camera,
  Trash2,
  Eye,
  EyeOff,
} from 'lucide-react'
import { useAuth } from '@/hooks/use-auth'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import { Textarea } from '@/components/ui'
import Link from 'next/link'
import { Users, FileText, Bot, BarChart3, Crown, Facebook, Instagram, Clock } from 'lucide-react'

function renderIcon(icon: React.ComponentType<React.SVGProps<SVGSVGElement>> | undefined) {
  if (!icon) return null
  const Icon = icon
  return <Icon className="h-4 w-4" />
}

export default function SettingsPage() {
  const { profile, user, refreshProfile } = useAuth()
  const [activeTab, setActiveTab] = React.useState('profile')
  const [isSaving, setIsSaving] = React.useState(false)
  const [showPassword, setShowPassword] = React.useState(false)

  const [profileData, setProfileData] = React.useState({
    fullName: profile?.full_name || '',
    email: user?.email || '',
    bio: '',
    website: '',
    location: '',
  })

  const [notifications, setNotifications] = React.useState({
    email: true,
    push: true,
    newComment: true,
    newMessage: true,
    newProspect: true,
    scheduledPost: true,
    automationError: true,
    weeklyReport: true,
    monthlyReport: false,
  })

  const [securityData, setSecurityData] = React.useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
    twoFactorEnabled: false,
  })

  const [appearance, setAppearance] = React.useState({
    theme: 'system' as 'light' | 'dark' | 'system',
    language: 'fr',
    timezone: 'Europe/Paris',
    dateFormat: 'DD/MM/YYYY',
    compactMode: false,
  })

  const handleSave = async (section: string) => {
    setIsSaving(true)
    await new Promise(resolve => setTimeout(resolve, 1000))
    toast.success(`${section} sauvegardé`)
    setIsSaving(false)
    if (section === 'Profil') await refreshProfile()
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold">Paramètres</h1>
          <p className="text-muted-foreground">Gérez vos préférences et configuration</p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="profile"><User className="h-4 w-4 mr-2" /> Profil</TabsTrigger>
            <TabsTrigger value="notifications"><Bell className="h-4 w-4 mr-2" /> Notifications</TabsTrigger>
            <TabsTrigger value="security"><Shield className="h-4 w-4 mr-2" /> Sécurité</TabsTrigger>
            <TabsTrigger value="appearance"><Palette className="h-4 w-4 mr-2" /> Apparence</TabsTrigger>
            <TabsTrigger value="integrations"><Globe className="h-4 w-4 mr-2" /> Intégrations</TabsTrigger>
            <TabsTrigger value="data"><Database className="h-4 w-4 mr-2" /> Données</TabsTrigger>
          </TabsList>

          {/* Profile Tab */}
          <TabsContent value="profile">
            <div className="grid gap-6 lg:grid-cols-3">
              <Card>
                <CardHeader>
                  <CardTitle>Photo de profil</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-4">
                    <Avatar className="h-20 w-20">
                      <AvatarImage src={user?.user_metadata?.avatar_url || profile?.avatar_url || undefined} alt="" />
                      <AvatarFallback name={profile?.full_name || user?.email || 'User'} />
                    </Avatar>
                    <div>
                      <p className="font-medium">{profile?.full_name || 'Sans nom'}</p>
                      <p className="text-sm text-muted-foreground">{user?.email}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" className="gap-2">
                      <Camera className="h-4 w-4" />
                      Changer
                    </Button>
                    <Button variant="ghost" className="text-destructive gap-2">
                      <Trash2 className="h-4 w-4" />
                      Supprimer
                    </Button>
                  </div>
                  <p className="text-sm text-muted-foreground">Formats acceptés : JPG, PNG, WebP. Max 2 Mo.</p>
                </CardContent>
              </Card>

              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle>Informations personnelles</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="fullName">Nom complet</Label>
                      <Input
                        id="fullName"
                        value={profileData.fullName}
                        onChange={e => setProfileData({...profileData, fullName: e.target.value})}
                        placeholder="Votre nom"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        type="email"
                        value={profileData.email}
                        disabled
                        className="bg-muted"
                      />
                      <p className="text-xs text-muted-foreground">L'email ne peut pas être modifié ici.</p>
                    </div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="location">Localisation</Label>
                      <Input
                        id="location"
                        value={profileData.location}
                        onChange={e => setProfileData({...profileData, location: e.target.value})}
                        placeholder="Ville, Pays"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="website">Site web</Label>
                      <Input
                        id="website"
                        type="url"
                        value={profileData.website}
                        onChange={e => setProfileData({...profileData, website: e.target.value})}
                        placeholder="https://votre-site.com"
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="bio">Bio</Label>
                    <Textarea
                      id="bio"
                      value={profileData.bio}
                      onChange={e => setProfileData({...profileData, bio: e.target.value})}
                      placeholder="Parlez un peu de vous..."
                      rows={3}
                    />
                  </div>
                  <div className="flex justify-end pt-4 border-t">
                    <Button onClick={() => handleSave('Profil')} loading={isSaving}>
                      <Save className="h-4 w-4 mr-2" />
                      Enregistrer
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card className="lg:col-span-3">
                <CardHeader>
                  <CardTitle>Rôle et permissions</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Rôle actuel</p>
                      <p className="text-sm text-muted-foreground">{profile?.role}</p>
                    </div>
                    <Badge variant={profile?.role === 'OWNER' ? 'default' : profile?.role === 'ADMIN' ? 'secondary' : 'outline'} className="text-lg px-3 py-1">
                      {profile?.role === 'OWNER' && <Crown className="h-4 w-4 mr-1" />}
                      {profile?.role}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mt-4">Vos permissions sont gérées par le propriétaire de la plateforme.</p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Notifications Tab */}
          <TabsContent value="notifications">
            <Card>
              <CardHeader>
                <CardTitle>Préférences de notification</CardTitle>
                <CardDescription>Choisissez ce dont vous voulez être informé</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h4 className="font-medium mb-4">Canaux</h4>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="flex items-center gap-3 p-3 rounded-lg border hover:bg-muted/50 cursor-pointer">
                      <Switch checked={notifications.email} onCheckedChange={v => setNotifications({...notifications, email: v})} />
                      <div>
                        <p className="font-medium">Email</p>
                        <p className="text-sm text-muted-foreground">Recevoir les notifications par email</p>
                      </div>
                    </label>
                    <label className="flex items-center gap-3 p-3 rounded-lg border hover:bg-muted/50 cursor-pointer">
                      <Switch checked={notifications.push} onCheckedChange={v => setNotifications({...notifications, push: v})} />
                      <div>
                        <p className="font-medium">Push (navigateur)</p>
                        <p className="text-sm text-muted-foreground">Notifications dans le navigateur</p>
                      </div>
                    </label>
                  </div>
                </div>

                <Separator />

                <div>
                  <h4 className="font-medium mb-4">Types de notifications</h4>
                  <div className="space-y-3">
                    {[
                      { key: 'newComment', label: 'Nouveau commentaire', desc: 'Quelqu\'un commente vos publications' },
                      { key: 'newMessage', label: 'Nouveau message', desc: 'Message privé reçu' },
                      { key: 'newProspect', label: 'Nouveau prospect', desc: 'Prospect détecté ou ajouté' },
                      { key: 'scheduledPost', label: 'Publication programmée', desc: 'Rappel avant publication' },
                      { key: 'automationError', label: 'Erreur automatisation', desc: 'Une automatisation a échoué' },
                      { key: 'weeklyReport', label: 'Rapport hebdomadaire', desc: 'Résumé des performances chaque semaine' },
                      { key: 'monthlyReport', label: 'Rapport mensuel', desc: 'Rapport détaillé chaque mois' },
                    ].map(item => (
                      <label key={item.key} className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50 cursor-pointer">
                        <div>
                          <p className="font-medium">{item.label}</p>
                          <p className="text-sm text-muted-foreground">{item.desc}</p>
                        </div>
                        <Switch
                          checked={notifications[item.key as keyof typeof notifications]}
                          onCheckedChange={v => setNotifications({...notifications, [item.key]: v})}
                        />
                      </label>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end pt-4 border-t">
                  <Button onClick={() => handleSave('Notifications')} loading={isSaving}>
                    <Save className="h-4 w-4 mr-2" />
                    Enregistrer
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Security Tab */}
          <TabsContent value="security">
            <Card>
              <CardHeader>
                <CardTitle>Mot de passe</CardTitle>
                <CardDescription>Changez votre mot de passe régulièrement</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="currentPassword">Mot de passe actuel</Label>
                    <div className="relative">
                      <Input
                        id="currentPassword"
                        type={showPassword ? 'text' : 'password'}
                        value={securityData.currentPassword}
                        onChange={e => setSecurityData({...securityData, currentPassword: e.target.value})}
                        placeholder="••••••••"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="newPassword">Nouveau mot de passe</Label>
                    <Input
                      id="newPassword"
                      type={showPassword ? 'text' : 'password'}
                      value={securityData.newPassword}
                      onChange={e => setSecurityData({...securityData, newPassword: e.target.value})}
                      placeholder="••••••••"
                    />
                    <p className="text-xs text-muted-foreground">Minimum 8 caractères, une majuscule, une minuscule, un chiffre</p>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="confirmPassword">Confirmer le mot de passe</Label>
                    <Input
                      id="confirmPassword"
                      type={showPassword ? 'text' : 'password'}
                      value={securityData.confirmPassword}
                      onChange={e => setSecurityData({...securityData, confirmPassword: e.target.value})}
                      placeholder="••••••••"
                    />
                  </div>
                </div>
                <Button onClick={() => handleSave('Sécurité')} loading={isSaving} disabled={!securityData.newPassword || securityData.newPassword !== securityData.confirmPassword}>
                  <Save className="h-4 w-4 mr-2" />
                  Mettre à jour le mot de passe
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Authentification à deux facteurs (2FA)</CardTitle>
                <CardDescription>Ajoutez une couche de sécurité supplémentaire</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <label className="flex items-center justify-between p-3 rounded-lg border">
                  <div>
                    <p className="font-medium">Activer la 2FA</p>
                    <p className="text-sm text-muted-foreground">Utilisez une application d'authentification (Google Authenticator, Authy, etc.)</p>
                  </div>
                  <Switch checked={securityData.twoFactorEnabled} onCheckedChange={v => setSecurityData({...securityData, twoFactorEnabled: v})} />
                </label>
                {securityData.twoFactorEnabled && (
                  <div className="space-y-2 p-3 rounded-lg bg-green-50 border border-green-200">
                    <p className="font-medium text-green-800 flex items-center gap-2">
                      <CheckCircle className="h-4 w-4" />
                      2FA activée
                    </p>
                    <Button variant="outline" size="sm">Générer codes de secours</Button>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Sessions actives</CardTitle>
                <CardDescription>Gérez vos connexions actuelles</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between p-3 rounded-lg border">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Globe className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">Cette session</p>
                      <p className="text-sm text-muted-foreground">Chrome sur Windows • Il y a 5 min</p>
                    </div>
                  </div>
                  <Badge variant="success">Active</Badge>
                </div>
                <p className="text-sm text-muted-foreground">Aucune autre session active</p>
                <Button variant="outline" className="w-full">
                  Révoquer toutes les autres sessions
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Appearance Tab */}
          <TabsContent value="appearance">
            <Card>
              <CardHeader>
                <CardTitle>Thème et affichage</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <Label>Thème</Label>
                  <Select value={appearance.theme} onValueChange={v => setAppearance({...appearance, theme: v as any})}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="light">Clair</SelectItem>
                      <SelectItem value="dark">Sombre</SelectItem>
                      <SelectItem value="system">Système</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="language">Langue</Label>
                    <Select value={appearance.language} onValueChange={v => setAppearance({...appearance, language: v})}>
                      <SelectTrigger id="language"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="fr">Français</SelectItem>
                        <SelectItem value="en">English</SelectItem>
                        <SelectItem value="es">Español</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="timezone">Fuseau horaire</Label>
                    <Select value={appearance.timezone} onValueChange={v => setAppearance({...appearance, timezone: v})}>
                      <SelectTrigger id="timezone"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Europe/Paris">Europe/Paris (UTC+1/+2)</SelectItem>
                        <SelectItem value="UTC">UTC</SelectItem>
                        <SelectItem value="America/New_York">New York (UTC-5/-4)</SelectItem>
                        <SelectItem value="America/Los_Angeles">Los Angeles (UTC-8/-7)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="dateFormat">Format de date</Label>
                    <Select value={appearance.dateFormat} onValueChange={v => setAppearance({...appearance, dateFormat: v})}>
                      <SelectTrigger id="dateFormat"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="DD/MM/YYYY">JJ/MM/AAAA</SelectItem>
                        <SelectItem value="MM/DD/YYYY">MM/JJ/AAAA</SelectItem>
                        <SelectItem value="YYYY-MM-DD">AAAA-MM-JJ</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <label className="flex items-center justify-between p-3 rounded-lg border">
                  <div>
                    <p className="font-medium">Mode compact</p>
                    <p className="text-sm text-muted-foreground">Réduit l'espacement pour voir plus de contenu</p>
                  </div>
                  <Switch checked={appearance.compactMode} onCheckedChange={v => setAppearance({...appearance, compactMode: v})} />
                </label>

                <div className="flex justify-end pt-4 border-t">
                  <Button onClick={() => handleSave('Apparence')} loading={isSaving}>
                    <Save className="h-4 w-4 mr-2" />
                    Enregistrer
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Integrations Tab */}
          <TabsContent value="integrations">
            <Card>
              <CardHeader>
                <CardTitle>Comptes connectés</CardTitle>
                <CardDescription>Gérez vos connexions Facebook et Instagram</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-3 rounded-lg border">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center">
                      <Facebook className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium">Facebook</p>
                      <p className="text-sm text-muted-foreground">3 Pages connectées • Token valide</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" asChild>
                      <Link href="/facebook">Gérer</Link>
                    </Button>
                    <Button variant="ghost" size="sm" className="text-destructive">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg border">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-lg bg-pink-100 flex items-center justify-center">
                      <Instagram className="h-5 w-5 text-pink-600" />
                    </div>
                    <div>
                      <p className="font-medium">Instagram</p>
                      <p className="text-sm text-muted-foreground">2 comptes connectés • Tokens valides</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" asChild>
                      <Link href="/instagram">Gérer</Link>
                    </Button>
                    <Button variant="ghost" size="sm" className="text-destructive">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Fournisseur IA</CardTitle>
                <CardDescription>Configurez votre clé API pour activer l'IA</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 rounded-lg bg-yellow-50 border border-yellow-200">
                  <p className="text-sm text-yellow-800">
                    <strong>Mode démo actif :</strong> Les réponses de l'IA sont simulées. Configurez une clé API OpenAI ou Anthropic pour activer l'IA réelle.
                  </p>
                </div>
                <div className="space-y-4">
                  <Select defaultValue="demo">
                    <SelectTrigger><SelectValue placeholder="Fournisseur" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="demo">Démo (simulé)</SelectItem>
                      <SelectItem value="openai">OpenAI (GPT-4o, GPT-4o-mini)</SelectItem>
                      <SelectItem value="anthropic">Anthropic (Claude 3.5 Sonnet/Haiku)</SelectItem>
                    </SelectContent>
                  </Select>
                  <Input type="password" placeholder="Clé API (configurée côté serveur)" disabled />
                  <p className="text-sm text-muted-foreground">La clé API doit être configurée dans les variables d'environnement du serveur pour des raisons de sécurité.</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Data Tab */}
          <TabsContent value="data">
            <Card>
              <CardHeader>
                <CardTitle>Export des données</CardTitle>
                <CardDescription>Téléchargez une copie de vos données</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-3">
                  {[
                    { title: 'Profil', desc: 'Informations personnelles', icon: User },
                    { title: 'Publications', desc: 'Tous vos posts et brouillons', icon: FileText },
                    { title: 'Prospects', desc: 'Base de données CRM', icon: Users },
                    { title: 'Groupes', desc: 'Groupes sauvegardés', icon: Users },
                    { title: 'Automatisations', desc: 'Règles et journaux', icon: Bot },
                    { title: 'Statistiques', desc: 'Données d\'analytics', icon: BarChart3 },
                  ].map(item => (
                    <Button key={item.title} variant="outline" className="gap-2" asChild>
                      <Link href={`/api/export/${item.title.toLowerCase()}`}>
                        {renderIcon(item.icon)}
                        <span>{item.title}</span>
                      </Link>
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="border-destructive">
              <CardHeader>
                <CardTitle className="text-destructive flex items-center gap-2">
                  <Trash2 className="h-5 w-5" />
                  Zone de danger
                </CardTitle>
                <CardDescription>Actions irréversibles</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-3 rounded-lg border border-destructive/20 bg-destructive/5">
                  <div>
                    <p className="font-medium text-destructive">Supprimer mon compte</p>
                    <p className="text-sm text-muted-foreground">Supprime définitivement toutes vos données. Cette action est irréversible.</p>
                  </div>
                  <Button variant="destructive">Supprimer le compte</Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  )
}

