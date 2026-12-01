import { CSSProperties, FC, useState } from 'react';

import Icon, { SoundOutlined, UserAddOutlined } from '@ant-design/icons';
import { Button, Flex } from 'antd';
import { useTranslation } from 'react-i18next';

import AddNewChat from './add-new-chat.component';
import AuthorizationStatus from 'components/instance-auth/authorization-status.component';
import ChatList from 'components/shared/chat-list/chat-list.component';
import { useActions, useAppSelector } from 'hooks';
import { useInstanceSettings } from 'hooks/use-instance-settings.hook';
import { selectType } from 'store/slices/chat.slice';
import {
  selectCanViewAllChats,
  selectHostPlaysSound,
  selectIncomingSoundEnabled,
  selectInstance,
  selectIsLastMessagesSyncingAfterAuthorization,
} from 'store/slices/instances.slice';
import { StateInstanceEnum } from 'types';
import { isAuthorizedInstanceState, setIncomingSoundEnabled } from 'utils';

// antd's MutedOutlined is a speaker without waves - too close to "on" at a glance.
// Speaker + X, drawn to sit next to SoundOutlined.
const SpeakerOffSvg = () => (
  <svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" />
    <path d="M16 9.5l5 5M21 9.5l-5 5" />
  </svg>
);
const SpeakerOffIcon = (props: { style?: CSSProperties }) => (
  <Icon component={SpeakerOffSvg} className="anticon-muted" {...props} />
);

interface ChatsProps {
  // The archive folder (aside item 'archive'): same list, archived chats only.
  archived?: boolean;
}

const Chats: FC<ChatsProps> = ({ archived = false }) => {
  const type = useAppSelector(selectType);
  const instanceCredentials = useAppSelector(selectInstance);
  const isLastMessagesSyncingAfterAuthorization = useAppSelector(
    selectIsLastMessagesSyncingAfterAuthorization
  );
  const { setIsAuthorizingInstance, setIncomingSound } = useActions();

  const { t } = useTranslation();

  const { settings } = useInstanceSettings();

  // "New chat" by phone number only for users with "show all chats" (the
  // middleware's getGreen flag; the middleware also refuses checkWhatsapp
  // without it). Everyone else may only message chats that reach the list
  // through the opportunity filter. HF-00024 item ד.
  const canViewAllChats = useAppSelector(selectCanViewAllChats);
  const [isNewChatVisible, setIsNewChatVisible] = useState(false);
  const needToRenderNewChatBtn =
    canViewAllChats &&
    !archived &&
    isAuthorizedInstanceState(settings?.stateInstance) &&
    type !== 'instance-view-page' &&
    type !== 'one-chat-only';

  // Incoming-message sound toggle (REQ-0039 ה7): for every user, but only when
  // the Salesforce host announced it plays the chime (wachat 0.6+ in the utility
  // bar) - an older package would make it a dead switch. Per browser, default off.
  const hostPlaysSound = useAppSelector(selectHostPlaysSound);
  const soundEnabled = useAppSelector(selectIncomingSoundEnabled);
  const needToRenderSoundBtn =
    hostPlaysSound && type !== 'instance-view-page' && type !== 'one-chat-only';
  const soundLabel = t(soundEnabled ? 'INCOMING_SOUND_OFF' : 'INCOMING_SOUND_ON');
  const toggleSound = () => {
    setIncomingSoundEnabled(!soundEnabled);
    setIncomingSound(!soundEnabled);
  };

  return (
    <Flex className="chats" vertical>
      <Flex
        align="center"
        gap={8}
        style={{ padding: '6px 20px' }}
        justify={type === 'mobile-mode' ? 'end' : 'space-between'}
      >
        {type !== 'mobile-mode' && (
          <Flex gap={20} align="center">
            <p style={{ fontSize: '1.5rem' }}>{t(archived ? 'ARCHIVE_TITLE' : 'CHAT_HEADER')}</p>
            <AuthorizationStatus />
            {settings?.stateInstance === StateInstanceEnum.NotAuthorized &&
              !isLastMessagesSyncingAfterAuthorization && (
                <Button variant="outlined" onClick={() => setIsAuthorizingInstance(true)}>
                  {t('AUTHORIZE')}
                </Button>
              )}
          </Flex>
        )}
        {(needToRenderSoundBtn || needToRenderNewChatBtn) && (
          <Flex gap={4} align="center">
            {needToRenderSoundBtn && (
              <Button
                type="text"
                shape="circle"
                onClick={toggleSound}
                title={soundLabel}
                aria-label={soundLabel}
                aria-pressed={soundEnabled}
                icon={
                  soundEnabled ? (
                    <SoundOutlined style={{ fontSize: 20 }} />
                  ) : (
                    <SpeakerOffIcon style={{ fontSize: 20 }} />
                  )
                }
              />
            )}
            {needToRenderNewChatBtn && (
              <Button
                type="text"
                shape="circle"
                onClick={() => setIsNewChatVisible(true)}
                title={t('ADD_NEW_CHAT_HEADER')}
                aria-label={t('ADD_NEW_CHAT_HEADER')}
                icon={<UserAddOutlined style={{ fontSize: 20 }} />}
              />
            )}
          </Flex>
        )}
      </Flex>
      {(isAuthorizedInstanceState(settings?.stateInstance) ||
        settings?.stateInstance === StateInstanceEnum.Suspended ||
        isLastMessagesSyncingAfterAuthorization) && (
        <ChatList
          key={`${instanceCredentials?.idInstance}-${archived}`}
          archived={archived}
        />
      )}
      {needToRenderNewChatBtn && (
        <AddNewChat isVisible={isNewChatVisible} setIsVisible={setIsNewChatVisible} />
      )}
    </Flex>
  );
};

export default Chats;
