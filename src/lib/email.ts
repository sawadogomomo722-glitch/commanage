// Email Service
// Supports multiple providers (SendGrid, Resend, Nodemailer, etc.)

interface EmailOptions {
  to: string
  subject: string
  html: string
  text?: string
  from?: string
  replyTo?: string
}

interface EmailProvider {
  send: (options: EmailOptions) => Promise<{ success: boolean; messageId?: string; error?: string }>
}

// Resend provider (recommended for Vercel)
class ResendProvider implements EmailProvider {
  private apiKey: string

  constructor(apiKey: string) {
    this.apiKey = apiKey
  }

  async send(options: EmailOptions): Promise<{ success: boolean; messageId?: string; error?: string }> {
    try {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: options.from || 'Social AI Manager <noreply@yourdomain.com>',
          to: [options.to],
          subject: options.subject,
          html: options.html,
          text: options.text,
          reply_to: options.replyTo,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        return { success: false, error: data.message || 'Failed to send email' }
      }

      return { success: true, messageId: data.id }
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
    }
  }
}

// SendGrid provider
class SendGridProvider implements EmailProvider {
  private apiKey: string

  constructor(apiKey: string) {
    this.apiKey = apiKey
  }

  async send(options: EmailOptions): Promise<{ success: boolean; messageId?: string; error?: string }> {
    try {
      const response = await fetch('https://api.sendgrid.com/v3/mail/send', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          personalizations: [{
            to: [{ email: options.to }],
            subject: options.subject,
          }],
          from: { email: options.from || 'noreply@yourdomain.com', name: 'Social AI Manager' },
          content: [
            { type: 'text/plain', value: options.text || '' },
            { type: 'text/html', value: options.html },
          ],
          reply_to: options.replyTo ? { email: options.replyTo } : undefined,
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        return { success: false, error: error.errors?.[0]?.message || 'Failed to send email' }
      }

      return { success: true, messageId: response.headers.get('x-message-id') || undefined }
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
    }
  }
}

// Nodemailer provider (for custom SMTP)
class NodemailerProvider implements EmailProvider {
  private config: {
    host: string
    port: number
    secure: boolean
    auth: { user: string; pass: string }
  }

  constructor(config: { host: string; port: number; secure: boolean; user: string; pass: string }) {
    this.config = {
      host: config.host,
      port: config.port,
      secure: config.secure,
      auth: { user: config.user, pass: config.pass },
    }
  }

  async send(options: EmailOptions): Promise<{ success: boolean; messageId?: string; error?: string }> {
    try {
      // Dynamic import to avoid bundling nodemailer in client
      const nodemailer = await import('nodemailer')

      const transporter = nodemailer.createTransport(this.config)

      const info = await transporter.sendMail({
        from: options.from || `"Social AI Manager" <${this.config.auth.user}>`,
        to: options.to,
        subject: options.subject,
        text: options.text,
        html: options.html,
        replyTo: options.replyTo,
      })

      return { success: true, messageId: info.messageId }
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
    }
  }
}

// Console provider (for development)
class ConsoleProvider implements EmailProvider {
  async send(options: EmailOptions): Promise<{ success: boolean; messageId?: string; error?: string }> {
    console.log('📧 EMAIL SENT (Console Provider)')
    console.log('To:', options.to)
    console.log('Subject:', options.subject)
    console.log('HTML:', options.html)
    console.log('---')
    return { success: true, messageId: `console-${Date.now()}` }
  }
}

// Get provider based on config
function getEmailProvider(): EmailProvider {
  const provider = process.env.EMAIL_PROVIDER || 'console'

  switch (provider) {
    case 'resend':
      if (!process.env.RESEND_API_KEY) {
        console.warn('RESEND_API_KEY not set, falling back to console')
        return new ConsoleProvider()
      }
      return new ResendProvider(process.env.RESEND_API_KEY)

    case 'sendgrid':
      if (!process.env.SENDGRID_API_KEY) {
        console.warn('SENDGRID_API_KEY not set, falling back to console')
        return new ConsoleProvider()
      }
      return new SendGridProvider(process.env.SENDGRID_API_KEY)

    case 'smtp':
      if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
        console.warn('SMTP config incomplete, falling back to console')
        return new ConsoleProvider()
      }
      return new NodemailerProvider({
        host: process.env.SMTP_HOST,
        port: parseInt(process.env.SMTP_PORT || '587'),
        secure: process.env.SMTP_SECURE === 'true',
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      })

    case 'console':
    default:
      return new ConsoleProvider()
  }
}

// Email templates
export const EMAIL_TEMPLATES = {
  invitation: (inviteUrl: string, role: string, message?: string) => ({
    subject: `Invitation à rejoindre Social AI Manager`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }
          .container { background: #fff; border-radius: 12px; padding: 40px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
          .header { text-align: center; margin-bottom: 30px; }
          .logo { background: linear-gradient(135deg, #1877F2 0%, #E1306C 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; font-size: 28px; font-weight: bold; }
          .button { display: inline-block; background: linear-gradient(135deg, #1877F2 0%, #E1306C 100%); color: white; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-weight: 600; margin: 20px 0; }
          .footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee; font-size: 14px; color: #666; text-align: center; }
          .role-badge { display: inline-block; background: #1877F2; color: white; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 600; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div class="logo">Social AI Manager</div>
          </div>
          <h2>Vous êtes invité !</h2>
          <p>Bonjour,</p>
          <p>Vous avez été invité à rejoindre <strong>Social AI Manager</strong> en tant que <span class="role-badge">${role}</span>.</p>
          ${message ? `<p><em>Message de l'invitateur :</em> "${message}"</p>` : ''}
          <p>Cliquez sur le bouton ci-dessous pour accepter l'invitation :</p>
          <div style="text-align: center;">
            <a href="${inviteUrl}" class="button">Accepter l'invitation</a>
          </div>
          <p>Ce lien expire dans 7 jours.</p>
          <div class="footer">
            <p>Si vous n'avez pas demandé cette invitation, vous pouvez ignorer cet email.</p>
            <p>© 2024 Social AI Manager. Tous droits réservés.</p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `Invitation à rejoindre Social AI Manager en tant que ${role}. ${message ? `Message : ${message}` : ''} Acceptez ici : ${inviteUrl}`,
  }),

  welcome: (userName: string, loginUrl: string) => ({
    subject: `Bienvenue sur Social AI Manager !`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }
          .container { background: #fff; border-radius: 12px; padding: 40px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
          .header { text-align: center; margin-bottom: 30px; }
          .logo { background: linear-gradient(135deg, #1877F2 0%, #E1306C 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; font-size: 28px; font-weight: bold; }
          .button { display: inline-block; background: linear-gradient(135deg, #1877F2 0%, #E1306C 100%); color: white; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-weight: 600; margin: 20px 0; }
          .features { background: #f8f9fa; border-radius: 8px; padding: 20px; margin: 20px 0; }
          .feature { display: flex; align-items: center; gap: 10px; margin: 10px 0; }
          .footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee; font-size: 14px; color: #666; text-align: center; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div class="logo">Social AI Manager</div>
          </div>
          <h2>Bienvenue ${userName} ! 🎉</h2>
          <p>Votre compte a été créé avec succès. Vous pouvez maintenant gérer vos réseaux sociaux avec l'aide de l'IA.</p>
          <div class="features">
            <h3>Ce que vous pouvez faire :</h3>
            <div class="feature">📘 <strong>Facebook & Instagram</strong> - Connectez vos comptes</div>
            <div class="feature">🤖 <strong>IA intégrée</strong> - Générez du contenu automatiquement</div>
            <div class="feature">📅 <strong>Planification</strong> - Programmez vos publications</div>
            <div class="feature">📊 <strong>Analytics</strong> - Suivez vos performances</div>
            <div class="feature">🎯 <strong>CRM</strong> - Gérez vos prospects</div>
            <div class="feature">⚙️ <strong>Automatisations</strong> - Créez des workflows</div>
          </div>
          <div style="text-align: center;">
            <a href="${loginUrl}" class="button">Accéder à la plateforme</a>
          </div>
          <div class="footer">
            <p>Besoin d'aide ? Contactez-nous à support@socialaimanager.com</p>
            <p>© 2024 Social AI Manager. Tous droits réservés.</p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `Bienvenue ${userName} ! Votre compte Social AI Manager est prêt. Connectez-vous sur ${loginUrl}`,
  }),

  passwordReset: (resetUrl: string, userName: string) => ({
    subject: `Réinitialisation de votre mot de passe`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }
          .container { background: #fff; border-radius: 12px; padding: 40px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
          .header { text-align: center; margin-bottom: 30px; }
          .logo { background: linear-gradient(135deg, #1877F2 0%, #E1306C 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; font-size: 28px; font-weight: bold; }
          .button { display: inline-block; background: linear-gradient(135deg, #1877F2 0%, #E1306C 100%); color: white; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-weight: 600; margin: 20px 0; }
          .warning { background: #fff3cd; border: 1px solid #ffc107; border-radius: 8px; padding: 16px; margin: 20px 0; color: #856404; }
          .footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee; font-size: 14px; color: #666; text-align: center; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div class="logo">Social AI Manager</div>
          </div>
          <h2>Réinitialisation du mot de passe</h2>
          <p>Bonjour ${userName},</p>
          <p>Vous avez demandé la réinitialisation de votre mot de passe. Cliquez sur le bouton ci-dessous pour créer un nouveau mot de passe :</p>
          <div style="text-align: center;">
            <a href="${resetUrl}" class="button">Réinitialiser mon mot de passe</a>
          </div>
          <div class="warning">
            <strong>⚠️ Important :</strong> Ce lien expire dans 1 heure. Si vous n'avez pas demandé cette réinitialisation, ignorez cet email.
          </div>
          <div class="footer">
            <p>© 2024 Social AI Manager. Tous droits réservés.</p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `Réinitialisation de votre mot de passe. Cliquez ici : ${resetUrl}. Ce lien expire dans 1 heure.`,
  }),

  weeklyReport: (userName: string, stats: any, reportUrl: string) => ({
    subject: `Votre rapport hebdomadaire Social AI Manager`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }
          .container { background: #fff; border-radius: 12px; padding: 40px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
          .header { text-align: center; margin-bottom: 30px; }
          .logo { background: linear-gradient(135deg, #1877F2 0%, #E1306C 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; font-size: 28px; font-weight: bold; }
          .button { display: inline-block; background: linear-gradient(135deg, #1877F2 0%, #E1306C 100%); color: white; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-weight: 600; margin: 20px 0; }
          .stat-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; margin: 20px 0; }
          .stat-card { background: #f8f9fa; border-radius: 8px; padding: 16px; text-align: center; }
          .stat-value { font-size: 24px; font-weight: bold; color: #1877F2; }
          .stat-label { font-size: 12px; color: #666; text-transform: uppercase; }
          .footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee; font-size: 14px; color: #666; text-align: center; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div class="logo">Social AI Manager</div>
          </div>
          <h2>Rapport hebdomadaire pour ${userName}</h2>
          <p>Voici un résumé de vos performances de la semaine :</p>
          <div class="stat-grid">
            <div class="stat-card">
              <div class="stat-value">${stats.totalPosts || 0}</div>
              <div class="stat-label">Publications</div>
            </div>
            <div class="stat-card">
              <div class="stat-value">${stats.totalImpressions?.toLocaleString() || 0}</div>
              <div class="stat-label">Impressions</div>
            </div>
            <div class="stat-card">
              <div class="stat-value">${stats.totalEngagement?.toLocaleString() || 0}</div>
              <div class="stat-label">Engagement</div>
            </div>
            <div class="stat-card">
              <div class="stat-value">${stats.engagementRate?.toFixed(1) || 0}%</div>
              <div class="stat-label">Taux d'engagement</div>
            </div>
          </div>
          <div style="text-align: center;">
            <a href="${reportUrl}" class="button">Voir le rapport complet</a>
          </div>
          <div class="footer">
            <p>© 2024 Social AI Manager. Tous droits réservés.</p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `Rapport hebdomadaire : ${stats.totalPosts} publications, ${stats.totalImpressions} impressions, ${stats.totalEngagement} engagements, ${stats.engagementRate}% taux d'engagement. Voir le rapport complet : ${reportUrl}`,
  }),
}

// Main send function
export async function sendEmail(options: EmailOptions): Promise<{ success: boolean; messageId?: string; error?: string }> {
  const provider = getEmailProvider()
  return provider.send(options)
}

// Specific email functions
export async function sendInvitationEmail(
  email: string,
  role: string,
  inviteUrl: string,
  message?: string
): Promise<{ success: boolean; messageId?: string; error?: string }> {
  const template = EMAIL_TEMPLATES.invitation(inviteUrl, role, message)
  return sendEmail({ to: email, ...template })
}

export async function sendWelcomeEmail(
  email: string,
  userName: string,
  loginUrl: string
): Promise<{ success: boolean; messageId?: string; error?: string }> {
  const template = EMAIL_TEMPLATES.welcome(userName, loginUrl)
  return sendEmail({ to: email, ...template })
}

export async function sendPasswordResetEmail(
  email: string,
  userName: string,
  resetUrl: string
): Promise<{ success: boolean; messageId?: string; error?: string }> {
  const template = EMAIL_TEMPLATES.passwordReset(resetUrl, userName)
  return sendEmail({ to: email, ...template })
}

export async function sendWeeklyReportEmail(
  email: string,
  userName: string,
  stats: any,
  reportUrl: string
): Promise<{ success: boolean; messageId?: string; error?: string }> {
  const template = EMAIL_TEMPLATES.weeklyReport(userName, stats, reportUrl)
  return sendEmail({ to: email, ...template })
}