import linkedin from './linkedin.js';
import twitter from './twitter.js';
import facebook from './facebook.js';
import instagram from './instagram.js';

export const platforms = { linkedin, twitter, facebook, instagram };

export function selectPlatforms(enabled) {
  return enabled.map((name) => platforms[name]).filter(Boolean);
}
