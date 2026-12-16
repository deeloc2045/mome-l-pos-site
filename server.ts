import express from 'express';
import crypto from 'crypto';
import nodemailer from 'nodemailer';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  // --------------------------------------------------------------------------
  // Sécurité : Videur (Bouncer), Piège à bots (Honeypot) & Limiteur de vitesse
  // --------------------------------------------------------------------------
  const bannedIps = new Map<string, number>();
  const rateBuckets = new Map<string, { count: number; resetAt: number }>();

  const getClientIp = (req: express.Request): string => {
    const fwd = req.headers['x-forwarded-for'];
    const raw = Array.isArray(fwd) ? fwd[0] : (fwd || req.ip || req.socket.remoteAddress || 'unknown');
    return String(raw).split(',')[0].trim();
  };

  const createRateLimiter = (keyPrefix: string, maxRequests: number, windowMs: number) => {
    return (req: express.Request, res: express.Response, next: express.NextFunction) => {
      const ip = getClientIp(req);
      const key = `${keyPrefix}:${ip}`;
      const now = Date.now();
      const bucket = rateBuckets.get(key);

      if (!bucket || now > bucket.resetAt) {
        rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
        return next();
      }

      if (bucket.count >= maxRequests) {
        res.setHeader('Retry-After', String(Math.ceil((bucket.resetAt - now) / 1000)));
        return res.status(429).json({
          error: 'Trop de requêtes. Veuillez patienter avant de réessayer.',
        });
      }

      bucket.count += 1;
      return next();
    };
  };

  setInterval(() => {
    const now = Date.now();
    for (const [ip, until] of bannedIps.entries()) {
      if (now > until) bannedIps.delete(ip);
    }
    for (const [key, bucket] of rateBuckets.entries()) {
      if (now > bucket.resetAt) rateBuckets.delete(key);
    }
  }, 10 * 60 * 1000).unref();

  const MALICIOUS_UA_REGEX = /(httrack|webcopier|offline explorer|teleport|sitegrabber|sqlmap|nikto|nmap|masscan|gobuster|dirbuster|wfuzz|hydra|acunetix|nessus|zgrab|scrapy)/i;
  const SENSITIVE_PATH_REGEX = /(\/\.env|\/\.git|\/\.htaccess|\/\.DS_Store|\/package(-lock)?\.json|\/tsconfig\.json|\/server\.ts|\/supabase\/|\/wp-admin|\/wp-login|\/wp-content|\/phpmyadmin|\.(map|sql|bak|log|php)$)/i;
  const PREDICTABLE_ADMIN_PATH_REGEX = /^\/(admin(\/.*)?|login-admin(\/.*)?|dashboard(\/.*)?|wp-admin(\/.*)?)$/i;
  const HONEYPOT_PATHS = new Set(['/trap-bot', '/admin-secret-backup', '/api/internal/dump', '/backup.sql', '/config.json']);

  const adminFailures = new Map<string, { count: number; lockedUntil: number }>();

  const recordAuditLog = async (ip: string, eventType: string, details: string, email?: string) => {
    const supabaseUrl = (process.env.VITE_SUPABASE_URL || '').trim();
    const supabaseKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY || '').trim();
    if (!supabaseUrl || !supabaseKey) return;
    try {
      await fetch(`${supabaseUrl}/rest/v1/audit_logs`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
          Prefer: 'return=minimal',
        },
        body: JSON.stringify({
          ip_address: ip,
          event_type: eventType,
          details,
          email: email || null,
          created_at: new Date().toISOString(),
        }),
      });
    } catch {
      // Do not fail request if audit insert fails
    }
  };

  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('Content-Security-Policy', "frame-ancestors 'self'");
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'geolocation=(), microphone=(), camera=()');
    if (process.env.NODE_ENV === 'production') {
      res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }

    const ip = getClientIp(req);
    const bannedUntil = bannedIps.get(ip);
    if (bannedUntil && Date.now() < bannedUntil) {
      return res.status(403).send('Accès refusé.');
    }

    const ua = String(req.headers['user-agent'] || '');
    if (MALICIOUS_UA_REGEX.test(ua)) {
      bannedIps.set(ip, Date.now() + 24 * 60 * 60 * 1000);
      return res.status(403).send('Accès refusé.');
    }

    const cleanPath = req.path.toLowerCase();
    if (HONEYPOT_PATHS.has(cleanPath)) {
      bannedIps.set(ip, Date.now() + 24 * 60 * 60 * 1000);
      console.warn(`[HONEYPOT] IP bannie 24h: ${ip} -> ${cleanPath}`);
      return res.status(403).send('Accès refusé.');
    }

    if (SENSITIVE_PATH_REGEX.test(cleanPath) || PREDICTABLE_ADMIN_PATH_REGEX.test(cleanPath)) {
      return res.status(404).send('Not found');
    }

    return next();
  });

  app.use(createRateLimiter('global', 120, 60 * 1000));
  app.use(express.json({ limit: '100kb' }));

  const emailLimiter = createRateLimiter('send_email', 5, 15 * 60 * 1000);
  const paytechLimiter = createRateLimiter('paytech_init', 10, 15 * 60 * 1000);

  // Admin brute-force lock status
  app.get('/api/admin/lock-status', (req, res) => {
    const ip = getClientIp(req);
    const entry = adminFailures.get(ip);
    const now = Date.now();
    if (entry && entry.lockedUntil > now) {
      return res.json({
        locked: true,
        retryAfterSeconds: Math.ceil((entry.lockedUntil - now) / 1000),
        remainingAttempts: 0,
      });
    }
    return res.json({
      locked: false,
      retryAfterSeconds: 0,
      remainingAttempts: Math.max(0, 3 - (entry?.count || 0)),
    });
  });

  // Admin login attempt + honeypot + 3-strike 15-min lockout + audit_logs
  app.post('/api/admin/login-attempt', async (req, res) => {
    const ip = getClientIp(req);
    const now = Date.now();
    const { email, success, website_url } = req.body || {};

    if (typeof website_url === 'string' && website_url.trim().length > 0) {
      bannedIps.set(ip, now + 24 * 60 * 60 * 1000);
      await recordAuditLog(ip, 'HONEYPOT_ADMIN_FORM', 'Bot rempli le champ piège website_url', typeof email === 'string' ? email : undefined);
      return res.status(403).json({ error: 'Accès refusé.' });
    }

    if (typeof email !== 'string' || email.length > 160 || typeof success !== 'boolean') {
      return res.status(400).json({ error: 'Payload invalide.' });
    }

    const existing = adminFailures.get(ip);
    if (existing && existing.lockedUntil > now) {
      return res.status(429).json({
        error: 'Trop de tentatives. Réessayez dans 15 minutes.',
        retryAfterSeconds: Math.ceil((existing.lockedUntil - now) / 1000),
      });
    }

    if (success) {
      adminFailures.delete(ip);
      await recordAuditLog(ip, 'ADMIN_LOGIN_SUCCESS', 'Authentification admin validée', email);
      return res.json({ ok: true });
    }

    const nextCount = (existing?.count || 0) + 1;
    if (nextCount >= 3) {
      const lockMs = 15 * 60 * 1000;
      adminFailures.set(ip, { count: nextCount, lockedUntil: now + lockMs });
      await recordAuditLog(ip, 'ADMIN_BRUTE_FORCE_LOCK', '3 échecs de connexion - blocage 15 minutes', email);
      return res.status(429).json({
        error: '3 tentatives échouées. Compte bloqué 15 minutes.',
        retryAfterSeconds: 900,
      });
    }

    adminFailures.set(ip, { count: nextCount, lockedUntil: 0 });
    await recordAuditLog(ip, 'ADMIN_LOGIN_FAILED', `Échec tentative ${nextCount}/3`, email);
    return res.json({ ok: false, remainingAttempts: 3 - nextCount });
  });

  // Create transporter for Spaceship / Spacemail SMTP
  const getTransporter = () => {
    let host = (process.env.SPACESHIP_SMTP_HOST || process.env.SPACEMAIL_SMTP_HOST || process.env.SMTP_HOST || 'mail.spacemail.com').trim();
    // Spaceship's official mail service hostname is mail.spacemail.com
    // Normalize if user entered mail.spaceship.com or smtp.spaceship.com which do not resolve
    if (host === 'mail.spaceship.com' || host === 'smtp.spaceship.com') {
      host = 'mail.spacemail.com';
    }

    const port = parseInt(process.env.SPACESHIP_SMTP_PORT || process.env.SPACEMAIL_SMTP_PORT || process.env.SMTP_PORT || '465', 10);
    const secure = process.env.SPACEMAIL_SMTP_SECURE !== 'false' && port === 465;
    const user = (process.env.SPACESHIP_SMTP_USER || process.env.SPACEMAIL_SMTP_USER || process.env.SMTP_USER || '').trim();
    const pass = (process.env.SPACESHIP_SMTP_PASS || process.env.SPACEMAIL_SMTP_PASS || process.env.SMTP_PASS || '').trim();

    return {
      transporter: nodemailer.createTransport({
        host,
        port,
        secure, // true for 465, false for 587
        auth: user && pass ? {
          user,
          pass,
        } : undefined,
        connectionTimeout: 10000,
        greetingTimeout: 10000,
        tls: {
          rejectUnauthorized: true,
        },
      }),
      isConfigured: Boolean(user && pass),
      host,
      port,
      user,
    };
  };

  const buildSiteEmailHtml = (subject: string, bodyText: string) => {
    const safeBody = bodyText
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/\n/g, '<br/>');

    return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${subject}</title>
</head>
<body style="background-color: #0A0A0A; color: #FFFFFF; font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; padding: 40px 16px; margin: 0;">
  <div style="max-width: 600px; margin: 0 auto; background-color: #1A1A1A; border: 1px solid rgba(225, 29, 72, 0.3); border-radius: 24px; padding: 40px 32px; box-shadow: 0 20px 50px rgba(0, 0, 0, 0.8);">
    <div style="text-align: center; margin-bottom: 28px;">
      <div style="display: inline-block; width: 50px; height: 50px; background-color: #E11D48; border-radius: 14px; line-height: 50px; text-align: center; color: #FFFFFF; font-size: 24px; font-weight: 900; margin-bottom: 14px;">⚡</div>
      <h1 style="color: #FFFFFF; font-size: 24px; font-weight: 900; text-transform: uppercase; font-style: italic; margin: 0; letter-spacing: -1px;">Momël POS</h1>
      <p style="color: #E11D48; font-size: 10px; text-transform: uppercase; letter-spacing: 3px; margin: 6px 0 0 0; font-weight: 900;">La Caisse Intelligente du Sénégal</p>
    </div>

    <div style="background-color: #0A0A0A; border: 1px solid rgba(225, 29, 72, 0.2); border-radius: 16px; padding: 28px 24px; margin-bottom: 28px;">
      <p style="color: #F4F4F5; font-size: 14px; line-height: 1.7; margin: 0;">${safeBody}</p>
    </div>

    <p style="color: #71717A; font-size: 11px; line-height: 1.6; text-align: center; margin: 0;">
      © 2026 Momël POS · Tonss Production · Dakar, Sénégal
    </p>
  </div>
</body>
</html>`;
  };

  // Check SMTP configuration status (no internal host/port/user leak)
  app.get('/api/smtp-status', (_req, res) => {
    const { isConfigured } = getTransporter();
    res.json({
      configured: isConfigured,
    });
  });

  // API endpoint for sending emails via Spaceship SMTP
  app.post('/api/send-email', emailLimiter, async (req, res) => {
    try {
      const { to, subject, html, text } = req.body || {};
      if (
        typeof to !== 'string' ||
        typeof subject !== 'string' ||
        !to.includes('@') ||
        to.length > 160 ||
        subject.length === 0 ||
        subject.length > 200 ||
        (html !== undefined && typeof html !== 'string') ||
        (text !== undefined && typeof text !== 'string')
      ) {
        return res.status(400).json({ error: 'Payload JSON invalide.' });
      }

      const { transporter, isConfigured } = getTransporter();

      if (!isConfigured) {
        console.warn('Spaceship SMTP credentials not fully configured in Secrets. Simulating dispatch.');
        return res.json({
          success: true,
          simulated: true,
          message: 'SMTP credentials missing; message logged safely'
        });
      }

      const rawFrom = (process.env.SPACESHIP_SMTP_FROM || process.env.SPACEMAIL_FROM_EMAIL || process.env.SMTP_FROM || process.env.SPACESHIP_SMTP_USER || process.env.SPACEMAIL_SMTP_USER || process.env.SMTP_USER || '').trim();
      const fromAddress = rawFrom.includes('<') ? rawFrom : `"Momël POS" <${rawFrom}>`;

      const info = await transporter.sendMail({
        from: fromAddress,
        to,
        subject,
        text: text || '',
        html: html || buildSiteEmailHtml(subject, text || ''),
      });

      console.log('Email sent successfully via Spaceship SMTP:', info.messageId);
      return res.json({ success: true, messageId: info.messageId });
    } catch (error: any) {
      console.error('Error sending email via Spaceship SMTP:', error);
      const isProd = process.env.NODE_ENV === 'production';
      return res.status(200).json({
        success: false,
        warning: isProd ? 'Erreur de livraison SMTP' : (error.message || 'SMTP delivery issue'),
        code: isProd ? 'SMTP_ERROR' : (error.code || 'SMTP_ERROR'),
      });
    }
  });

  // API endpoint for PayTech payment initiation
  app.post('/api/paytech/request-payment', paytechLimiter, async (req, res) => {
    try {
      const apiKey = (process.env.PAYTECH_API_KEY || process.env.VITE_PAYTECH_API_KEY || '').trim();
      const apiSecret = (process.env.PAYTECH_API_SECRET || process.env.VITE_PAYTECH_API_SECRET || '').trim();

      if (!apiKey || !apiSecret) {
        return res.status(200).json({
          success: -1,
          message: 'Les identifiants PAYTECH_API_KEY et PAYTECH_API_SECRET ne sont pas configurés dans les Secrets du serveur.',
        });
      }

      // PayTech enum for env is strictly "prod" or "test" (never "live")
      const rawEnv = (process.env.PAYTECH_ENV || req.body.env || 'prod').toString().toLowerCase();
      const env = (rawEnv === 'test') ? 'test' : 'prod';

      const SERVER_PLAN_PRICES: Record<string, { price: number; label: string }> = {
        mensuel: { price: 8000, label: 'Abonnement Mensuel Momël POS' },
        annuel: { price: 80000, label: 'Abonnement Annuel Momël POS' },
        vie: { price: 120000, label: 'Licence à Vie Momël POS' },
      };

      const {
        plan,
        item_name,
        ref_command,
        command_name,
        custom_field,
        success_url,
        cancel_url,
        target_payment
      } = req.body || {};

      const normalizedPlan = typeof plan === 'string' ? plan.toLowerCase().trim() : '';
      const serverPlan = SERVER_PLAN_PRICES[normalizedPlan];

      if (!serverPlan) {
        return res.status(400).json({ success: -1, error: 'Forfait invalide ou non reconnu.' });
      }

      // Extract public HTTPS base URL for IPN and redirects
      const host = req.get('x-forwarded-host') || req.get('host') || '';
      let baseHttpsUrl = '';
      if (process.env.APP_URL && process.env.APP_URL.startsWith('https://')) {
        baseHttpsUrl = process.env.APP_URL;
      } else if (host && !host.includes('localhost') && !host.includes('127.0.0.1')) {
        baseHttpsUrl = `https://${host}`;
      }

      const numericPrice = serverPlan.price;
      const cleanRefCommand = (ref_command || `CMD-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`).replace(/[^a-zA-Z0-9_-]/g, '');

      // Construct PayTech API compliant body (authoritative server price)
      const payload: Record<string, any> = {
        item_name: serverPlan.label,
        item_price: numericPrice,
        currency: 'XOF',
        ref_command: cleanRefCommand,
        command_name: String(command_name || `${serverPlan.label} (${String(item_name || '')})`),
        env,
      };

      // PayTech strictly rejects ipn_url if not absolute HTTPS
      if (baseHttpsUrl) {
        payload.ipn_url = `${baseHttpsUrl}/api/paytech-ipn`;
      }

      if (success_url && typeof success_url === 'string' && success_url.startsWith('https://')) {
        payload.success_url = success_url;
      } else if (baseHttpsUrl) {
        payload.success_url = `${baseHttpsUrl}?payment=success&ref=${cleanRefCommand}`;
      }

      if (cancel_url && typeof cancel_url === 'string' && cancel_url.startsWith('https://')) {
        payload.cancel_url = cancel_url;
      } else if (baseHttpsUrl) {
        payload.cancel_url = `${baseHttpsUrl}?payment=cancel&ref=${cleanRefCommand}`;
      }

      if (custom_field) {
        payload.custom_field = typeof custom_field === 'object' ? JSON.stringify(custom_field) : String(custom_field);
      }

      if (target_payment) {
        payload.target_payment = Array.isArray(target_payment) ? target_payment.join(',') : String(target_payment);
      }

      const paytechResponse = await fetch('https://paytech.sn/api/payment/request-payment', {
        method: 'POST',
        headers: {
          'API_KEY': apiKey,
          'API_SECRET': apiSecret,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data: any = await paytechResponse.json();
      if (data && data.success !== 1) {
        // Normalize error/errors field from PayTech response
        let errDetail = '';
        if (Array.isArray(data.errors) && data.errors.length > 0) {
          errDetail = data.errors.join(' ');
        } else if (Array.isArray(data.error) && data.error.length > 0) {
          errDetail = data.error.join(' ');
        } else if (typeof data.error === 'string') {
          errDetail = data.error;
        } else if (typeof data.message === 'string') {
          errDetail = data.message;
        } else if (Array.isArray(data.message) && data.message.length > 0) {
          errDetail = data.message.join(' ');
        }
        console.warn('PayTech API response failed:', data);
        return res.json({
          ...data,
          message: errDetail || data.message || 'Erreur PayTech SN'
        });
      }
      return res.json(data);
    } catch (error: any) {
      console.error('Error creating PayTech payment request:', error);
      return res.status(500).json({ success: -1, error: error.message || 'PayTech request failed' });
    }
  });

  // PayTech IPN Webhook endpoint with SHA-256 signature verification
  app.post('/api/paytech-ipn', async (req, res) => {
    try {
      const apiKey = (process.env.PAYTECH_API_KEY || '').trim();
      const apiSecret = (process.env.PAYTECH_API_SECRET || '').trim();
      const { api_key_sha256, api_secret_sha256 } = req.body || {};

      if (!apiKey || !apiSecret || typeof api_key_sha256 !== 'string' || typeof api_secret_sha256 !== 'string') {
        return res.status(403).send('Forbidden: invalid IPN signature');
      }

      const expectedKeyHash = crypto.createHash('sha256').update(apiKey).digest('hex');
      const expectedSecretHash = crypto.createHash('sha256').update(apiSecret).digest('hex');

      const keyMatch =
        api_key_sha256.length === expectedKeyHash.length &&
        crypto.timingSafeEqual(Buffer.from(api_key_sha256), Buffer.from(expectedKeyHash));
      const secretMatch =
        api_secret_sha256.length === expectedSecretHash.length &&
        crypto.timingSafeEqual(Buffer.from(api_secret_sha256), Buffer.from(expectedSecretHash));

      if (!keyMatch || !secretMatch) {
        await recordAuditLog(getClientIp(req), 'IPN_SIGNATURE_FAILED', 'Signature PayTech IPN invalide');
        return res.status(403).send('Forbidden: signature mismatch');
      }

      return res.status(200).send('IPN Verified');
    } catch (err: any) {
      console.error('PayTech IPN error:', err);
      return res.status(500).send('IPN Error');
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  const port = parseInt(process.env.PORT || '3000', 10);
  app.listen(port, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${port}`);
  });
}

startServer();
