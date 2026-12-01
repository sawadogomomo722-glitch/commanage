// Meta Publishing Functions

const META_GRAPH_URL = 'https://graph.facebook.com/v19.0'

export interface PublishResult {
  success: boolean
  postId?: string
  url?: string
  error?: string
  errorCode?: number
}

export interface PostContent {
  facebook_text?: string
  instagram_text?: string
  hashtags?: string[]
  link?: string
  link_title?: string
  link_description?: string
  location?: string
  tagged_users?: string[]
}

export interface PostMedia {
  type: 'IMAGE' | 'VIDEO' | 'CAROUSEL' | 'REEL' | 'STORY' | 'LINK'
  url: string
  thumbnail_url?: string
  alt_text?: string
}

// Publish to Facebook Page
export async function publishToFacebook(
  accessToken: string,
  content: PostContent,
  media: PostMedia[]
): Promise<PublishResult> {
  try {
    // Prepare message
    let message = content.facebook_text || content.instagram_text || ''
    if (content.hashtags && content.hashtags.length > 0) {
      message += '\n\n' + content.hashtags.map(h => `#${h}`).join(' ')
    }
    if (content.link) {
      message += `\n\n${content.link}`
    }

    const publishData: any = {
      message,
      access_token: accessToken,
    }

    // Handle link posts
    if (content.link && !media.length) {
      publishData.link = content.link
      if (content.link_title) publishData.name = content.link_title
      if (content.link_description) publishData.description = content.link_description
    }

    // Handle location
    if (content.location) {
      publishData.place = content.location
    }

    // Handle tagged users
    if (content.tagged_users && content.tagged_users.length > 0) {
      publishData.tags = content.tagged_users
    }

    // Handle media
    if (media.length > 0) {
      const mediaType = media[0].type

      if (mediaType === 'IMAGE' || mediaType === 'CAROUSEL') {
        // For single image or carousel, upload photos first
        const attachedMedia = await Promise.all(
          media.map(async (m, index) => {
            // In production, upload to Facebook first and get media_fbid
            // For now, assume URL is accessible
            return { media_fbid: m.url } // This would be the actual uploaded photo ID
          })
        )

        if (media.length === 1) {
          publishData.attached_media = [{ media_fbid: media[0].url }]
        } else {
          publishData.attached_media = attachedMedia
        }
      } else if (mediaType === 'VIDEO' || mediaType === 'REEL') {
        // Video upload requires different endpoint
        publishData.media_type = 'VIDEO'
        publishData.source = media[0].url
        if (media[0].thumbnail_url) {
          publishData.thumb = media[0].thumbnail_url
        }
        if (content.hashtags) {
          publishData.description = message
        }
      }
    }

    // Determine endpoint
    const isVideo = media.some(m => m.type === 'VIDEO' || m.type === 'REEL')
    const endpoint = isVideo ? `${META_GRAPH_URL}/me/videos` : `${META_GRAPH_URL}/me/feed`

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(publishData),
    })

    const data = await response.json()

    if (!response.ok) {
      return {
        success: false,
        error: data.error?.message || 'Erreur de publication Facebook',
        errorCode: data.error?.code,
      }
    }

    return {
      success: true,
      postId: data.id,
      url: `https://facebook.com/${data.id.replace('_', '/posts/')}`,
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Erreur inconnue',
    }
  }
}

// Publish to Instagram
export async function publishToInstagram(
  accessToken: string,
  content: PostContent,
  media: PostMedia[]
): Promise<PublishResult> {
  try {
    if (media.length === 0) {
      return {
        success: false,
        error: 'Instagram nécessite au moins un média (image ou vidéo)',
      }
    }

    // Prepare caption
    let caption = content.instagram_text || content.facebook_text || ''
    if (content.hashtags && content.hashtags.length > 0) {
      caption += '\n\n' + content.hashtags.map(h => `#${h}`).join(' ')
    }
    if (content.link) {
      caption += `\n\n${content.link}`
    }

    const mediaType = media[0].type

    // Step 1: Create media container
    let containerResponse: any
    let containerId: string

    if (mediaType === 'IMAGE' || mediaType === 'CAROUSEL') {
      // For carousel, need to create multiple containers then a carousel container
      if (media.length > 1 && mediaType === 'CAROUSEL') {
        // Create child containers
        const childIds = await Promise.all(
          media.map(async (m) => {
            const childResp = await fetch(`${META_GRAPH_URL}/me/media`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                image_url: m.url,
                is_carousel_item: true,
                access_token: accessToken,
              }),
            })
            const childData = await childResp.json()
            if (!childResp.ok) throw new Error(childData.error?.message)
            return childData.id
          })
        )

        // Create carousel container
        const carouselResp = await fetch(`${META_GRAPH_URL}/me/media`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            media_type: 'CAROUSEL',
            children: childIds.join(','),
            caption,
            access_token: accessToken,
          }),
        })
        containerResponse = await carouselResp.json()
      } else {
        // Single image
        const imageResp = await fetch(`${META_GRAPH_URL}/me/media`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            image_url: media[0].url,
            caption,
            access_token: accessToken,
          }),
        })
        containerResponse = await imageResp.json()
      }
    } else if (mediaType === 'VIDEO' || mediaType === 'REEL') {
      // Video/Reel
      const videoResp = await fetch(`${META_GRAPH_URL}/me/media`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          media_type: mediaType === 'REEL' ? 'REELS' : 'VIDEO',
          video_url: media[0].url,
          caption,
          thumb_url: media[0].thumbnail_url,
          access_token: accessToken,
        }),
      })
      containerResponse = await videoResp.json()
    } else {
      return {
        success: false,
        error: `Type de média non supporté: ${mediaType}`,
      }
    }

    if (!containerResponse.id) {
      return {
        success: false,
        error: containerResponse.error?.message || 'Erreur création conteneur Instagram',
      }
    }

    containerId = containerResponse.id

    // Step 2: Publish the container
    const publishResp = await fetch(`${META_GRAPH_URL}/me/media_publish`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        creation_id: containerId,
        access_token: accessToken,
      }),
    })

    const publishData = await publishResp.json()

    if (!publishResp.ok) {
      return {
        success: false,
        error: publishData.error?.message || 'Erreur publication Instagram',
        errorCode: publishData.error?.code,
      }
    }

    return {
      success: true,
      postId: publishData.id,
      url: `https://instagram.com/p/${publishData.id}`,
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Erreur inconnue',
    }
  }
}

// Upload media to Facebook (for images/videos)
export async function uploadMediaToFacebook(
  accessToken: string,
  mediaUrl: string,
  type: 'photo' | 'video'
): Promise<{ id: string } | { error: string }> {
  try {
    const formData = new FormData()
    formData.append('access_token', accessToken)
    formData.append(type === 'photo' ? 'url' : 'file_url', mediaUrl)

    const endpoint = type === 'photo'
      ? `${META_GRAPH_URL}/me/photos`
      : `${META_GRAPH_URL}/me/videos`

    const response = await fetch(endpoint, {
      method: 'POST',
      body: formData,
    })

    return response.json()
  } catch (error) {
    return { error: error instanceof Error ? error.message : 'Upload failed' }
  }
}

// Get page access token from user token
export async function getPageAccessToken(userAccessToken: string, pageId: string): Promise<string> {
  const response = await fetch(
    `${META_GRAPH_URL}/${pageId}?fields=access_token&access_token=${userAccessToken}`
  )
  const data = await response.json()

  if (data.error) {
    throw new Error(data.error.message)
  }

  return data.access_token
}

// Get Instagram Business Account from Page
export async function getInstagramBusinessAccount(pageAccessToken: string, pageId: string): Promise<string | null> {
  const response = await fetch(
    `${META_GRAPH_URL}/${pageId}?fields=instagram_business_account&access_token=${pageAccessToken}`
  )
  const data = await response.json()

  if (data.error) {
    throw new Error(data.error.message)
  }

  return data.instagram_business_account?.id || null
}