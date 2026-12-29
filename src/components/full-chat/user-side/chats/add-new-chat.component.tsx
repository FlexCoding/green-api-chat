import { FC, useCallback, useEffect, useRef } from 'react';

import { CloseOutlined } from '@ant-design/icons';
import { Row } from 'antd';
import { useTranslation } from 'react-i18next';

import NewChatForm from 'components/forms/new-chat-form.component';
import { GlobalModalPropertiesInterface } from 'types';

const AddNewChat: FC<GlobalModalPropertiesInterface> = ({ isVisible, setIsVisible }) => {
  const { t, i18n } = useTranslation();
  const dir = i18n.dir(i18n.resolvedLanguage);

  const onSubmitCb = useCallback(() => setIsVisible(false), []);
  const menuRef = useRef<HTMLDivElement>(null);

  // REQ-0114 A: the panel stays mounted (it slides in), so autoFocus would fire only
  // once. Put the caret in the phone / chat id field, the first field, on every open.
  useEffect(() => {
    if (!isVisible) return;

    menuRef.current
      ?.querySelector<HTMLInputElement>('input[type="tel"], input[type="text"]')
      ?.focus({ preventScroll: true });
  }, [isVisible]);

  return (
    <div
      ref={menuRef}
      className={`add-new-chat-menu ${dir === 'rtl' ? 'rtl' : ''} ${isVisible ? 'active' : ''}`}
    >
      <Row justify="space-between" className="p-10">
        <h3>{t('ADD_NEW_CHAT_HEADER')}</h3>
        <a>
          <CloseOutlined onClick={() => setIsVisible(false)} />
        </a>
      </Row>
      <NewChatForm onSubmitCallback={onSubmitCb} />
    </div>
  );
};

export default AddNewChat;
