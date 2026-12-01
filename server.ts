import express from 'express';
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
  app.use(express.json());

  // Create transporter for Spaceship SMTP
  const getTransporter = () => {
    let host = process.env.SPACESHIP_SMTP_HOST || process.env.SMTP_HOST || 'mail.spacemail.com';
    // Spaceship's official mail service hostname is mail.spacemail.com
    // Normalize if user entered mail.spaceship.com or smtp.spaceship.com which do not resolve
    if (host === 'mail.spaceship.com' || host === 'smtp.spaceship.com') {
      host = 'mail.spacemail.com';
    }

    const port = parseInt(process.env.SPACESHIP_SMTP_PORT || process.env.SMTP_PORT || '465', 10);
    const user = process.env.SPACESHIP_SMTP_USER || process.env.SMTP_USER || '';
    const pass = process.env.SPACESHIP_SMTP_PASS || process.env.SMTP_PASS || '';

    return {
      transporter: nodemailer.createTransport({
        host,
        port,
        secure: port === 465, // true for 465, false for 587
        auth: user && pass ? {
          user,
          pass,
        } : undefined,
        connectionTimeout: 10000,
        greetingTimeout: 10000,
      }),
      isConfigured: Boolean(user && pass),
      host,
    };
  };

  // API endpoint for sending emails via Spaceship SMTP
  app.post('/api/send-email', async (req, res) => {
    try {
      const { to, subject, html, text } = req.body;
      if (!to || !subject) {
        return res.status(400).json({ error: 'Missing required fields: to, subject' });
      }

      const { transporter, isConfigured, host } = getTransporter();

      if (!isConfigured) {
        console.warn('Spaceship SMTP credentials not fully configured in Secrets. Simulating dispatch.');
        return res.json({
          success: true,
          simulated: true,
          message: 'SMTP credentials missing; message logged safely'
        });
      }

      const fromEmail = process.env.SPACESHIP_SMTP_FROM || process.env.SMTP_FROM || process.env.SPACESHIP_SMTP_USER || process.env.SMTP_USER;

      const info = await transporter.sendMail({
        from: `"Momël POS" <${fromEmail}>`,
        to,
        subject,
        text: text || '',
        html: html || text || '',
      });

      console.log('Email sent successfully via Spaceship SMTP:', info.messageId);
      return res.json({ success: true, messageId: info.messageId });
    } catch (error: any) {
      console.error('Error sending email via Spaceship SMTP:', error);
      // Return 200 with error details or fallback so client app workflow does not break if DNS/credentials fail
      return res.status(200).json({
        success: false,
        warning: error.message || 'SMTP delivery issue',
        code: error.code || 'SMTP_ERROR'
      });
    }
  });

  // API endpoint for PayTech payment initiation
  app.post('/api/paytech/request-payment', async (req, res) => {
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

      const {
        item_name,
        item_price,
        ref_command,
        command_name,
        custom_field,
        success_url,
        cancel_url,
        target_payment
      } = req.body;

      // Extract public HTTPS base URL for IPN and redirects
      const host = req.get('x-forwarded-host') || req.get('host') || '';
      let baseHttpsUrl = '';
      if (process.env.APP_URL && process.env.APP_URL.startsWith('https://')) {
        baseHttpsUrl = process.env.APP_URL;
      } else if (host && !host.includes('localhost') && !host.includes('127.0.0.1')) {
        baseHttpsUrl = `https://${host}`;
      }

      const numericPrice = Math.round(Number(item_price)) || 8000;
      const cleanRefCommand = (ref_command || `CMD-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`).replace(/[^a-zA-Z0-9_-]/g, '');

      // Construct PayTech API compliant body
      const payload: Record<string, any> = {
        item_name: String(item_name || 'Abonnement Momël POS'),
        item_price: numericPrice,
        currency: 'XOF',
        ref_command: cleanRefCommand,
        command_name: String(command_name || `Abonnement Momël POS - ${item_name || 'Licence'}`),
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

  // PayTech IPN Webhook endpoint
  app.post('/api/paytech-ipn', async (req, res) => {
    try {
      console.log('Received PayTech IPN Notification:', req.body);
      return res.status(200).send('IPN Received');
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
