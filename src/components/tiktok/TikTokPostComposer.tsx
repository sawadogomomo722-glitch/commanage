'use client'

import * as React from 'react'
import { useState, useCallback } from 'react'
import { Button } from '@/components/ui'
import { Textarea } from '@/components/ui'
import { Input } from '@/components/ui'
import { Label } from '@/components/ui'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui'
import { Card } from '@/components/ui'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui'
import { toast } from 'sonner'
import { Loader2, Video, Image, Hash, Music, Smile, Send, Clock, X, RotateCcw, Trash2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { TikTokPost, TikTokAccount } from '@/types'
import { TIKTOK_LIMITS } from '@/lib/constants'

interface TikTokPostComposerProps {
  accounts: TikTokAccount[]
  onPublish: (post: Partial<TikTokPost>) => Promise<void>
  onSchedule: (post: Partial<TikTokPost>, scheduledAt: Date) => Promise<void>
  initialPost?: Partial<TikTokPost>
}

export function TikTokPostComposer({ accounts, onPublish, onSchedule, initialPost }: TikTokPostComposerProps) {
  const [selectedAccount, setSelectedAccount] = useState<TikTokAccount | null>(
    initialPost?.account_id ? accounts.find(a => a.id === initialPost.account_id) || null : accounts[0] || null
  )
  const [caption, setCaption] = useState(initialPost?.content?.caption || '')
  const [hashtags, setHashtags] = useState<string[]>(initialPost?.content?.hashtags || [])
  const [mentions, setMentions] = useState<string[]>(initialPost?.content?.mentions || [])
  const [media, setMedia] = useState<Array<{type: 'VIDEO' | 'IMAGE'; url: string; thumbnail?: string; file?: File; duration?: number}>>(
    initialPost?.media?.map(m => ({ type: m.type as 'VIDEO' | 'IMAGE', url: m.url, thumbnail: m.thumbnail_url || undefined })) || []
  )
  const [privacyLevel, setPrivacyLevel] = useState<string>(initialPost?.content?.privacy_level || 'PUBLIC')
  const [allowComments, setAllowComments] = useState(initialPost?.content?.allow_comments ?? true)
  const [allowDuet, setAllowDuet] = useState(initialPost?.content?.allow_duet ?? true)
  const [allowStitch, setAllowStitch] = useState(initialPost?.content?.allow_stitch ?? true)
  const [brandContent, setBrandContent] = useState(initialPost?.content?.brand_content_toggle ?? false)
  const [musicId, setMusicId] = useState(initialPost?.content?.music_id || '')
  const [effects, setEffects] = useState<string[]>(initialPost?.content?.effects || [])
  const [location, setLocation] = useState(initialPost?.content?.location || '')
  const [scheduledAt, setScheduledAt] = useState<Date | null>(
    initialPost?.scheduled_at ? new Date(initialPost.scheduled_at) : null
  )
  const [isPublishing, setIsPublishing] = useState(false)
  const [activeTab, setActiveTab] = useState<string>('content')

  const charCount = caption.length + hashtags.join(' ').length + mentions.join(' ').length
  const maxChars = TIKTOK_LIMITS.maxCaptionLength
  const remainingChars = maxChars - charCount
  const isOverLimit = remainingChars < 0

  const handleMediaUpload = useCallback(async (files: FileList) => {
    const newMedia = Array.from(files).slice(0, TIKTOK_LIMITS.maxPhotoCount - media.length)
    for (const file of newMedia) {
      const url = URL.createObjectURL(file)
      const isVideo = file.type.startsWith('video/')
      setMedia(prev => [...prev, {
        type: isVideo ? 'VIDEO' : 'IMAGE',
        url,
        file,
      }])
    }
  }, [media.length])

  const removeMedia = (index: number) => {
    setMedia(prev => prev.filter((_, i) => i !== index))
  }

  const addHashtag = (tag: string) => {
    const cleanTag = tag.replace(/^#/, '').trim()
    if (cleanTag && !hashtags.includes(cleanTag) && hashtags.length < TIKTOK_LIMITS.maxHashtags) {
      setHashtags(prev => [...prev, cleanTag])
    }
  }

  const removeHashtag = (tag: string) => {
    setHashtags(prev => prev.filter(t => t !== tag))
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      addHashtag(e.currentTarget.value)
      e.currentTarget.value = ''
    }
  }

  const validateAndSubmit = async (action: 'publish' | 'schedule') => {
    if (!selectedAccount) {
      toast.error('Sélectionnez un compte TikTok')
      return
    }
    if (!caption.trim() && media.length === 0) {
      toast.error('Ajoutez du contenu (texte ou média)')
      return
    }
    if (isOverLimit) {
      toast.error(`Dépassement de ${-remainingChars} caractères`)
      return
    }
    if (media.some(m => m.type === 'VIDEO' && m.duration && m.duration > TIKTOK_LIMITS.maxVideoLength)) {
      toast.error(`Vidéo trop longue (max ${TIKTOK_LIMITS.maxVideoLength / 60} min)`)
      return
    }

    setIsPublishing(true)
    try {
      const postData: Partial<TikTokPost> = {
        account_id: selectedAccount.id,
        status: action === 'publish' ? 'PUBLISHING' : 'SCHEDULED',
        content: {
          caption,
          hashtags,
          mentions,
          location: location || null,
          music_id: musicId || null,
          effects,
          privacy_level: privacyLevel as 'PUBLIC' | 'FRIENDS' | 'PRIVATE',
          allow_comments: allowComments,
          allow_duet: allowDuet,
          allow_stitch: allowStitch,
          brand_content_toggle: brandContent,
        },
        media: media.map((m, i) => ({
          id: `media_${Date.now()}_${i}`,
          type: m.type,
          url: m.url,
          thumbnail_url: m.thumbnail || null,
          alt_text: null,
          width: null,
          height: null,
          duration: m.duration || null,
          file_size: m.file?.size || null,
          sort_order: i,
        })),
        scheduled_at: action === 'schedule' ? scheduledAt?.toISOString() || null : null,
      }

      if (action === 'publish') {
        await onPublish(postData)
        toast.success('Vidéo publiée sur TikTok ! 🎉')
      } else {
        if (!scheduledAt) {
          toast.error('Sélectionnez une date de programmation')
          return
        }
        await onSchedule(postData, scheduledAt)
        toast.success('Vidéo programmée ! 📅')
      }
    } catch (error) {
      toast.error('Erreur lors de la publication')
      console.error(error)
    } finally {
      setIsPublishing(false)
    }
  }

  return (
    <Card className="w-full max-w-3xl mx-auto">
      {/* Account Selector */}
      {accounts.length > 1 && (
        <div className="p-4 border-b">
          <Label className="block text-sm font-medium mb-2">Compte TikTok</Label>
          <Select value={selectedAccount?.id || ''} onValueChange={id => setSelectedAccount(accounts.find(a => a.id === id) || null)}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Sélectionner un compte" />
            </SelectTrigger>
            <SelectContent>
              {accounts.map(acc => (
                <SelectItem key={acc.id} value={acc.id}>
                  <div className="flex items-center gap-2">
                    <img src={acc.avatar_url || '/default-avatar.png'} alt="" className="h-5 w-5 rounded" />
                    <span>@{acc.username}</span>
                    {acc.is_verified && <span className="text-blue-500">✓</span>}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="border-b">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="content">Contenu</TabsTrigger>
          <TabsTrigger value="media">Médias</TabsTrigger>
          <TabsTrigger value="settings">Paramètres</TabsTrigger>
        </TabsList>

        {/* Content Tab */}
        <TabsContent value="content" className="p-4 space-y-4">
          <div>
            <Label className="flex items-center justify-between">
              <span>Légende</span>
              <span className={cn('text-sm', isOverLimit ? 'text-red-500' : 'text-muted-foreground')}>
                {remainingChars}/{maxChars}
              </span>
            </Label>
            <Textarea
              value={caption}
              onChange={e => setCaption(e.target.value)}
              placeholder="Qu'est-ce qui se passe ? #TikTok #Viral"
              className="min-h-[100px]"
              maxLength={maxChars}
            />
          </div>

          {/* Hashtags */}
          <div>
            <Label className="flex items-center gap-1">
              <Hash className="h-4 w-4" /> Hashtags ({hashtags.length}/{TIKTOK_LIMITS.maxHashtags})
            </Label>
            <div className="flex flex-wrap gap-2 mt-2">
              {hashtags.map(tag => (
                <span key={tag} className="inline-flex items-center gap-1 px-2 py-1 bg-primary/10 text-primary rounded-full text-sm">
                  #{tag}
                  <button onClick={() => removeHashtag(tag)} className="hover:text-red-500"><X className="h-3 w-3" /></button>
                </span>
              ))}
              <Input
                placeholder="Ajouter #hashtag + Entrée"
                onKeyDown={handleKeyDown}
                className="w-auto min-w-[200px]"
                disabled={hashtags.length >= TIKTOK_LIMITS.maxHashtags}
              />
            </div>
          </div>

          {/* Mentions */}
          <div>
            <Label className="flex items-center gap-1">
              <Smile className="h-4 w-4" /> Mentions (@username)
            </Label>
            <Input
              placeholder="Ajouter des mentions (séparées par des virgules)"
              value={mentions.join(', ')}
              onChange={e => setMentions(e.target.value.split(',').map(m => m.trim().replace(/^@/, '')).filter(Boolean))}
            />
          </div>
        </TabsContent>

        {/* Media Tab */}
        <TabsContent value="media" className="p-4 space-y-4">
          <Label className="block">
            <span className="flex items-center gap-1"><Video className="h-4 w-4" /> Vidéo / <Image className="h-4 w-4" /> Carrousel</span>
            <span className="text-muted-foreground ml-2">Max {TIKTOK_LIMITS.maxPhotoCount} fichiers, {TIKTOK_LIMITS.maxVideoLength / 60} min max</span>
          </Label>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {media.map((m, i) => (
              <div key={i} className="relative aspect-video rounded-lg overflow-hidden border">
                {m.type === 'VIDEO' ? (
                  <video src={m.url} className="w-full h-full object-cover" muted />
                ) : (
                  <img src={m.url} alt="" className="w-full h-full object-cover" />
                )}
                <div className="absolute top-1 right-1">
                  <button onClick={() => removeMedia(i)} className="p-1 bg-black/50 text-white rounded-full hover:bg-red-500"><X className="h-4 w-4" /></button>
                </div>
                <div className="absolute bottom-1 left-1 right-1 flex justify-between px-1">
                  <span className="text-xs bg-black/50 text-white px-1 rounded">{m.type}</span>
                  {m.duration && <span className="text-xs bg-black/50 text-white px-1 rounded">{Math.floor(m.duration / 60)}:{String(m.duration % 60).padStart(2, '0')}</span>}
                </div>
              </div>
            ))}
            <label className="col-span-full aspect-video rounded-lg border-2 border-dashed border-muted-foreground/20 flex flex-col items-center justify-center cursor-pointer hover:border-primary/50 transition-colors">
              <input type="file" accept="video/*,image/*" multiple onChange={e => e.target.files && handleMediaUpload(e.target.files)} className="hidden" />
              <Video className="h-8 w-8 text-muted-foreground/50 mb-2" />
              <span className="text-sm text-muted-foreground">Glisser-déposer ou cliquer</span>
            </label>
          </div>

          {media.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <Video className="h-12 w-12 mx-auto mb-2 text-muted-foreground/30" />
              <p>Aucun média ajouté. TikTok recommande au moins une vidéo.</p>
            </div>
          )}
        </TabsContent>

        {/* Settings Tab */}
        <TabsContent value="settings" className="p-4 space-y-4">
          <div className="space-y-3">
            <Label>Confidentialité</Label>
            <Select value={privacyLevel} onValueChange={setPrivacyLevel}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="PUBLIC">Public - Tout le monde peut voir</SelectItem>
                <SelectItem value="FRIENDS">Amis - Abonnés mutuels uniquement</SelectItem>
                <SelectItem value="PRIVATE">Privé - Moi seulement</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Interactions</Label>
            <div className="grid grid-cols-3 gap-2">
              <label className="flex items-center gap-2 p-2 rounded border hover:bg-muted cursor-pointer">
                <input type="checkbox" checked={allowComments} onChange={e => setAllowComments(e.target.checked)} className="h-4 w-4" />
                <span className="text-sm">Commentaires</span>
              </label>
              <label className="flex items-center gap-2 p-2 rounded border hover:bg-muted cursor-pointer">
                <input type="checkbox" checked={allowDuet} onChange={e => setAllowDuet(e.target.checked)} className="h-4 w-4" />
                <span className="text-sm">Duo</span>
              </label>
              <label className="flex items-center gap-2 p-2 rounded border hover:bg-muted cursor-pointer">
                <input type="checkbox" checked={allowStitch} onChange={e => setAllowStitch(e.target.checked)} className="h-4 w-4" />
                <span className="text-sm">Collage</span>
              </label>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Contenu marqué</Label>
            <label className="flex items-center gap-2 p-2 rounded border hover:bg-muted cursor-pointer">
              <input type="checkbox" checked={brandContent} onChange={e => setBrandContent(e.target.checked)} className="h-4 w-4" />
              <span className="text-sm">Contenu sponsorisé / partenariat</span>
            </label>
          </div>

          <div className="space-y-2">
            <Label>Localisation (optionnel)</Label>
            <Input
              placeholder="Ajouter un lieu"
              value={location}
              onChange={e => setLocation(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label>Musique / Son (ID TikTok)</Label>
            <Input
              placeholder="ID du son TikTok (optionnel)"
              value={musicId}
              onChange={e => setMusicId(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label>Effets (IDs séparés par virgules)</Label>
            <Input
              placeholder="effet1, effet2"
              value={effects.join(', ')}
              onChange={e => setEffects(e.target.value.split(',').map(e => e.trim()).filter(Boolean))}
            />
          </div>

          {/* Scheduling */}
          <div className="pt-4 border-t">
            <Label className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              <span>Programmer la publication</span>
            </Label>
            <div className="flex gap-2">
              <Input
                type="datetime-local"
                value={scheduledAt ? scheduledAt.toISOString().slice(0, 16) : ''}
                onChange={e => setScheduledAt(e.target.value ? new Date(e.target.value) : null)}
                className="flex-1"
              />
              {scheduledAt && (
                <Button variant="outline" size="sm" onClick={() => setScheduledAt(null)}>
                  <RotateCcw className="h-4 w-4 mr-1" /> Annuler
                </Button>
              )}
            </div>
          </div>
        </TabsContent>
      </Tabs>

      {/* Actions */}
      <div className="p-4 border-t flex items-center justify-end gap-3">
        <Button variant="outline" onClick={() => {}} disabled={isPublishing}>
          <Trash2 className="h-4 w-4 mr-1" /> Brouillon
        </Button>
        {scheduledAt ? (
          <Button onClick={() => validateAndSubmit('schedule')} disabled={isPublishing} loading={isPublishing}>
            <Clock className="h-4 w-4 mr-1" /> Programmer
          </Button>
        ) : (
          <Button onClick={() => validateAndSubmit('publish')} disabled={isPublishing} loading={isPublishing} className="bg-pink-600 hover:bg-pink-700">
            <Send className="h-4 w-4 mr-1" /> Publier sur TikTok
          </Button>
        )}
      </div>
    </Card>
  )
}