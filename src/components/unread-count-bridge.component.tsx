import { FC, useEffect, useMemo, useRef } from 'react';

import { useAppSelector } from 'hooks';
import { useChatsSummary } from 'hooks/use-chats-summary.hook';
import { selectIncomingSoundEnabled } from 'store/slices/instances.slice';
import { isPageInIframe } from 'utils';

// Tells the Salesforce host (wachat whatsAppChat LWC) how many unread incoming
// messages there are, so the utility-bar button can show "WhatsApp (3)", highlight
// and chime while the panel is minimized. Source = getChats unreadCount (WhatsApp's
// own counter, already filtered by the middleware to this user's chats); archived
// chats don't count, like in WhatsApp. Only the number leaves the iframe.
// `sound` = the user's speaker toggle for this browser (default off, REQ-0039 ה7);
// wachat 0.6+ chimes only when it is true. It rides on every report, so the host
// always decides with the current choice when the count goes up.
export const UNREAD_COUNT_EVENT = 'unreadCount';

const UnreadCountBridge: FC = () => {
  const { data: chats, isSuccess, archivedChatIds } = useChatsSummary();
  const soundEnabled = useAppSelector(selectIncomingSoundEnabled);
  const lastSent = useRef<number | null>(null);

  const total = useMemo(
    () =>
      (chats ?? []).reduce(
        (sum, chat) =>
          archivedChatIds.has(chat.chatId) || typeof chat.unreadCount !== 'number'
            ? sum
            : sum + chat.unreadCount,
        0
      ),
    [chats, archivedChatIds]
  );

  useEffect(() => {
    if (!isSuccess || !isPageInIframe() || lastSent.current === total) return;
    lastSent.current = total;
    window.parent.postMessage(
      { event: UNREAD_COUNT_EVENT, count: total, sound: soundEnabled },
      '*'
    );
  }, [isSuccess, total, soundEnabled]);

  return null;
};

export default UnreadCountBridge;
