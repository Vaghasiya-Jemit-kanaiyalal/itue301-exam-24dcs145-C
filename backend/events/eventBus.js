import { EventEmitter } from 'node:events';
import cache from '../cache/cache.js';

export const EVENTS = Object.freeze({
  USER_REGISTERED: 'user:registered',
  USER_LOGGED_IN: 'user:logged_in',
  USER_PROFILE_UPDATED: 'user:profile_updated',
});

class AppEventBus extends EventEmitter {}

export const eventBus = new AppEventBus();

export function registerEventListeners() {
  eventBus.on(EVENTS.USER_REGISTERED, ({ userId, email }) => {
    console.log(`[Event] User registered: ${userId} (${email})`);
  });

  eventBus.on(EVENTS.USER_LOGGED_IN, ({ userId }) => {
    console.log(`[Event] User logged in: ${userId}`);
  });

  eventBus.on(EVENTS.USER_PROFILE_UPDATED, ({ userId }) => {
    cache.del(`user:${userId}`);
    console.log(`[Event] Cleared cached profile for user: ${userId}`);
  });
}
