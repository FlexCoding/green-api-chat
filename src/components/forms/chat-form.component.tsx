import { FC, useCallback, useEffect, useRef, useState } from 'react';

import { SendOutlined } from '@ant-design/icons';
import { Button, Flex, Form } from 'antd';
import { useTranslation } from 'react-i18next';

import ChatFormatMenu from 'components/forms/chat-form/chat-format-menu.component';
import ChatLinkModal, {
  LinkModalFormValues,
} from 'components/forms/chat-form/chat-link-modal.component';
import { useChatMessageFormatting } from 'components/forms/chat-form/use-chat-message-formatting.hook';
import { useChatMessageSubmit } from 'components/forms/chat-form/use-chat-message-submit.hook';
import { ReplyMessage } from 'components/full-chat/user-side/chats/reply-message.component';
import ContentEditableTextArea, {
  ContentEditableTextAreaRef,
} from 'components/UI/content-editable-text-area.component';
import SelectSendingMode from 'components/UI/select/select-sending-mode.component';
import { useAppSelector, useFormWithLanguageValidation } from 'hooks';
import { useIsMaxInstance } from 'hooks/use-is-max-instance';
import { useIsTelegramInstance } from 'hooks/use-is-telegram-instance';
import {
  selectActiveChat,
  selectReplyMessage,
  selectMiniVersion,
  selectType,
} from 'store/slices/chat.slice';
import { selectInstance } from 'store/slices/instances.slice';
import { selectPlatform } from 'store/slices/user.slice';
import { ActiveChat, ChatFormValues, FOCUS_COMPOSER_DOM_EVENT } from 'types';

// True when the chat runs inside a host page (e.g. the Salesforce component).
const isEmbeddedFrame = () => {
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
};

const ChatForm: FC = () => {
  const instanceCredentials = useAppSelector(selectInstance);
  const activeChat = useAppSelector(selectActiveChat) as ActiveChat;
  const isMiniVersion = useAppSelector(selectMiniVersion);
  const platform = useAppSelector(selectPlatform);
  const replyMessage = useAppSelector(selectReplyMessage);
  const type = useAppSelector(selectType);
  const isMax = useIsMaxInstance();
  const isTelegram = useIsTelegramInstance();
  const isLinkFeatureEnabled = isMax || isTelegram;
  const monospaceFormatStyle = isMax ? 'max' : isTelegram ? 'telegram' : 'default';

  const { t } = useTranslation();

  const [form] = useFormWithLanguageValidation<ChatFormValues>();
  const messageEditorRef = useRef<ContentEditableTextAreaRef>(null);

  const [inputValue, setInputValue] = useState('');
  const [linkForm] = Form.useForm<LinkModalFormValues>();

  const onInputChange = useCallback(
    (value: string) => {
      setInputValue(value);
      form.setFieldValue('message', value);
    },
    [form]
  );

  const { onSendMessage, isSendMessageLoading } = useChatMessageSubmit({
    form,
    instanceCredentials,
    activeChat,
    replyMessage,
    setInputValue,
    messageEditorRef,
    t,
  });

  const {
    formatMenu,
    isLinkModalOpen,
    onTextAreaContextMenu,
    onSelectMessageFormat,
    onOpenFormattingSubmenu,
    onBackToFormatMenuRoot,
    onOpenLinkModal,
    onCancelLinkModal,
    onInsertLink,
    onEditorKeyDown,
  } = useChatMessageFormatting({
    form,
    linkForm,
    isLinkFeatureEnabled,
    inputValue,
    setInputValue,
    messageEditorRef,
  });

  useEffect(() => {
    form.setFields([{ name: 'message', errors: [] }]);
  }, [activeChat.chatId, form]);

  // REQ-0114 A: the caret lands in the compose box when the form mounts and on every
  // switch to another chat. Inside an iframe the host reloads the frame (mount) or
  // pushes a chat switch on every Salesforce record navigation; neither may pull the
  // caret out of the Salesforce page, so when embedded we focus only when this frame
  // already has focus. Standalone (not in an iframe) still focuses on mount.
  const lastFocusedChatIdRef = useRef(activeChat.chatId);

  useEffect(() => {
    if (platform !== 'web' || type === 'mobile-mode') return;

    const isChatSwitch = lastFocusedChatIdRef.current !== activeChat.chatId;
    lastFocusedChatIdRef.current = activeChat.chatId;

    if ((isChatSwitch || isEmbeddedFrame()) && !document.hasFocus()) return;

    messageEditorRef.current?.focus();
  }, [platform, type, activeChat.chatId]);

  // The host (wachat 0.7+) asks for the caret when the user opens the chat window.
  useEffect(() => {
    if (platform !== 'web' || type === 'mobile-mode') return;

    const onFocusRequest = () => messageEditorRef.current?.focus();
    window.addEventListener(FOCUS_COMPOSER_DOM_EVENT, onFocusRequest);

    return () => window.removeEventListener(FOCUS_COMPOSER_DOM_EVENT, onFocusRequest);
  }, [platform, type]);

  return (
    <Form
      name="chat-form"
      className="chat-form bg-color-second relative"
      onFinish={onSendMessage}
      onSubmitCapture={() => form.setFields([{ name: 'response', errors: [], warnings: [] }])}
      form={form}
      disabled={isSendMessageLoading}
    >
      <Form.Item style={{ marginBottom: 0 }} name="response" className="response-form-item">
        <ReplyMessage />

        <Flex gap={10} align="center">
          <Flex align="center" justify="center" style={{ flexShrink: 0 }}>
            <SelectSendingMode />
          </Flex>

          <Form.Item
            style={{ marginBottom: 0, flex: '1 1 auto', minWidth: 0 }}
            name="message"
            normalize={(value) => {
              form.setFields([{ name: 'response', warnings: [] }]);
              return value;
            }}
          >
            <ContentEditableTextArea
              ref={messageEditorRef}
              className="chat-form__message-textarea"
              value={inputValue}
              placeholder={t('MESSAGE_PLACEHOLDER')}
              disabled={isSendMessageLoading}
              enableMarkdownLinks={isLinkFeatureEnabled}
              monospaceFormatStyle={monospaceFormatStyle}
              onChange={onInputChange}
              onContextMenu={onTextAreaContextMenu}
              onKeyDown={onEditorKeyDown}
            />
          </Form.Item>

          <Form.Item
            style={{
              marginBottom: 0,
              flexShrink: 0,
              visibility: inputValue || isMiniVersion ? 'initial' : 'hidden',
            }}
          >
            <Button
              type="link"
              htmlType="button"
              size="large"
              className="login-form-button"
              loading={isSendMessageLoading}
              onClick={() => form.submit()}
            >
              <SendOutlined />
            </Button>
          </Form.Item>
        </Flex>
      </Form.Item>

      <ChatFormatMenu
        isLinkFeatureEnabled={isLinkFeatureEnabled}
        formatMenu={formatMenu}
        onOpenFormattingSubmenu={onOpenFormattingSubmenu}
        onOpenLinkModal={onOpenLinkModal}
        onBackToFormatMenuRoot={onBackToFormatMenuRoot}
        onSelectMessageFormat={onSelectMessageFormat}
      />

      <ChatLinkModal
        isOpen={isLinkFeatureEnabled && isLinkModalOpen}
        form={linkForm}
        onCancel={onCancelLinkModal}
        onOk={onInsertLink}
      />
    </Form>
  );
};

export default ChatForm;
