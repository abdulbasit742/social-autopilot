import crypto from 'node:crypto';
import { config } from '../config.js';

const LIMIT = 280;

// OAuth 1.0a signing for POST /2/tweets (user context).
function oauthHeader(method, url, cfg) {
  const oauth = {
    oauth_consumer_key: cfg.apiKey,
    oauth_nonce: crypto.randomBytes(16).toString('hex'),
    oauth_signature_method: 'HMAC-SHA1',
    oauth_timestamp: Math.floor(Date.now() / 1000).toString(),
    oauth_token: cfg.accessToken,
    oauth_version: '1.0',
  };
  const params = Object.keys(oauth)
    .sort()
    .map((k) => `${encodeURIComponent(k)}=${encodeURIComponent(oauth[k])}`)
    .join('&');
  const base = [method.toUpperCase(), encodeURIComponent(url), encodeURIComponent(params)].join('&');
  const signingKey = `${encodeURIComponent(cfg.apiSecret)}&${encodeURIComponent(cfg.accessSecret)}`;
  const signature = crypto.createHmac('sha1', signingKey).update(base).digest('base64');
  const header =
    'OAuth ' +
    Object.entries({ ...oauth, oauth_signature: signature })
      .sort()
      .map(([k, v]) => `${encodeURIComponent(k)}="${encodeURIComponent(v)}"`)
      .join(', ');
  return header;
}

export default {
  name: 'twitter',
  limit: LIMIT,
  isConfigured() {
    const c = config.twitter;
    return Boolean(c.apiKey && c.apiSecret && c.accessToken && c.accessSecret);
  },
  async publish(text) {
    const url = 'https://api.twitter.com/2/tweets';
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: oauthHeader('POST', url, config.twitter),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ text }),
    });
    if (!res.ok) throw new Error(`Twitter ${res.status}: ${await res.text()}`);
    const data = await res.json();
    return { id: data.data?.id || 'ok' };
  },
};
