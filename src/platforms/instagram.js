import { config } from '../config.js';

// Instagram Graph API posts require an image/video. Text-only is not supported
// by the API. This adapter is a stub that flags that requirement clearly so the
// pipeline stays honest instead of silently doing nothing.
const LIMIT = 2200;

export default {
  name: 'instagram',
  limit: LIMIT,
  isConfigured() {
    return Boolean(config.instagram.accountId && config.instagram.accessToken);
  },
  async publish(text, post) {
    if (!post?.image) {
      throw new Error('Instagram requires an image/video URL. Add "image" to the queue item.');
    }
    const create = await fetch(
      `https://graph.facebook.com/v20.0/${config.instagram.accountId}/media`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          image_url: post.image,
          caption: text,
          access_token: config.instagram.accessToken,
        }),
      }
    );
    if (!create.ok) throw new Error(`Instagram(create) ${create.status}: ${await create.text()}`);
    const { id: creationId } = await create.json();
    const publish = await fetch(
      `https://graph.facebook.com/v20.0/${config.instagram.accountId}/media_publish`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ creation_id: creationId, access_token: config.instagram.accessToken }),
      }
    );
    if (!publish.ok) throw new Error(`Instagram(publish) ${publish.status}: ${await publish.text()}`);
    const data = await publish.json();
    return { id: data.id || 'ok' };
  },
};
