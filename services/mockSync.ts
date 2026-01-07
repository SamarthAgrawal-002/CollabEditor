
import { SyncMessage } from '../types';

/**
 * Real Cross-Tab Sync using BroadcastChannel
 * This allows multiple tabs of the same browser to actually collaborate.
 */
class RealSyncServer {
  private channel: BroadcastChannel;
  private handlers: Set<(msg: SyncMessage) => void> = new Set();

  constructor() {
    this.channel = new BroadcastChannel('nexus_sync_channel');
    this.channel.onmessage = (event) => {
      this.handlers.forEach(handler => handler(event.data));
    };
  }

  subscribe(handler: (msg: SyncMessage) => void) {
    this.handlers.add(handler);
    return () => this.handlers.delete(handler);
  }

  broadcast(message: SyncMessage) {
    // Send to other tabs
    this.channel.postMessage(message);
    // Also notify local handlers (for single-tab logic if needed)
    // but usually we want to avoid double-processing our own messages.
  }
}

export const syncServer = new RealSyncServer();
