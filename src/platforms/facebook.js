import { config } from '../config.js';

const LIMIT = 5000;

export default {
  name: 'facebook',
  limit: LIMIT,
  isConfigured() {
    return Boolean(config.facebook.pageId && config.facebook.pageAccessToken);
  },
  async publish(text) {
    const url = `https://graph.facebook.com/v20.0/${config.facebook.pageId}/feed`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: text, access_token: config.facebook.pageAccessToken }),
    });
    if (!res.ok) throw new Error(`Facebook ${res.status}: ${await res.text()}`);
    const data = await res.json();
    return { id: data.id || 'ok' };
  },
};
