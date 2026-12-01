// Incoming-message sound preference (REQ-0039 item ה7, HF-00024).
// The chime itself is played by the Salesforce host (wachat whatsAppChat LWC, 0.6+);
// this app only keeps the user's choice and sends it with every unreadCount report.
// Kept per browser (localStorage), never on the Salesforce user. DEFAULT = OFF:
// a user who wants the sound turns it on for themselves. Storage unavailable
// (blocked third-party storage, private mode) = the default.

const INCOMING_SOUND_STORAGE_KEY = 'wachatIncomingSound';
const SOUND_ON = 'on';

export function getIncomingSoundEnabled(): boolean {
  try {
    return localStorage.getItem(INCOMING_SOUND_STORAGE_KEY) === SOUND_ON;
  } catch {
    return false;
  }
}

export function setIncomingSoundEnabled(enabled: boolean): void {
  try {
    if (enabled) {
      localStorage.setItem(INCOMING_SOUND_STORAGE_KEY, SOUND_ON);
    } else {
      localStorage.removeItem(INCOMING_SOUND_STORAGE_KEY);
    }
  } catch {
    // Not persisted; the choice still holds for this page load (redux state).
  }
}
