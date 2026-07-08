import { config } from '../config.js';

const LIMIT = 3000;

export default {
  name: 'linkedin',
  limit: LIMIT,
  isConfigured() {
    return Boolean(config.linkedin.accessToken && config.linkedin.authorUrn);
  },
  async publish(text) {
    const body = {
      author: config.linkedin.authorUrn,
      lifecycleState: 'PUBLISHED',
      specificContent: {
        'com.linkedin.ugc.ShareContent': {
          shareCommentary: { text },
          shareMediaCategory: 'NONE',
        },
      },
      visibility: { 'com.linkedin.ugc.MemberNetworkVisibility': 'PUBLIC' },
    };
    const res = await fetch('https://api.linkedin.com/v2/ugcPosts', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${config.linkedin.accessToken}`,
        'Content-Type': 'application/json',
        'X-Restli-Protocol-Version': '2.0.0',
      },
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error(`LinkedIn ${res.status}: ${await res.text()}`);
    return { id: res.headers.get('x-restli-id') || 'ok' };
  },
};
