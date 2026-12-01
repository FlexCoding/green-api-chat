import { createSlice, PayloadAction } from '@reduxjs/toolkit';

import { RootState } from 'store';
import { GetWaSettingsResponseInterface, InstancesState, TariffsEnum, TypeInstance } from 'types';
import { getIncomingSoundEnabled, getTypeInstanceFromQuery } from 'utils';

const getInitialStateFromStorage = (): Partial<InstancesState> | null => {
  try {
    const params = new URLSearchParams(window.location.search);

    const idInstance = params.get('idInstance');
    // Our embed passes instanceUrl + sessionId + orgId; the Green API token never
    // reaches the client (the middleware resolves it per org/group).
    const instanceUrl = params.get('instanceUrl');
    const sessionId = params.get('sessionId');
    const orgId = params.get('orgId');
    const typeInstanceFromQuery = params.get('typeInstance') ?? params.get('instanceType');

    const initialStateFromStorage = localStorage.getItem('selectedInstance');
    const parsed = initialStateFromStorage
      ? (JSON.parse(initialStateFromStorage) as Partial<InstancesState>)
      : {};

    const isQueryCredentialsProvided = !!(idInstance && instanceUrl && sessionId && orgId);
    const selectedInstance = isQueryCredentialsProvided
      ? {
          idInstance: Number(idInstance),
          instanceUrl,
          sessionId,
          orgId,
        }
      : parsed.selectedInstance ?? undefined;

    return {
      selectedInstance,
      tariff: parsed.tariff,
      enableCalls: parsed.enableCalls ?? false,
      isChatWorking: parsed.isChatWorking ?? null,
      typeInstance: isQueryCredentialsProvided
        ? getTypeInstanceFromQuery(typeInstanceFromQuery)
        : (parsed.typeInstance as TypeInstance) ?? 'whatsapp',
      instanceList: parsed.instanceList ?? null,
    };
  } catch {
    return null;
  }
};

const initialState: InstancesState & { waSettings: GetWaSettingsResponseInterface | null } = {
  selectedInstance: {
    idInstance: 0,
    apiTokenInstance: '',
    apiUrl: '',
    mediaUrl: '',
    instanceUrl: '',
    sessionId: '',
    orgId: '',
  },
  tariff: TariffsEnum.Developer,
  enableCalls: false,
  isChatWorking: null,
  typeInstance: 'whatsapp',
  instanceList: null,
  isAuthorizingInstance: false,
  waSettings: null,
  isSendingStatus: null,
  isLastMessagesSyncingAfterAuthorization: false,
  canViewAllChats: false,
  hostPlaysSound: false,
  incomingSoundEnabled: getIncomingSoundEnabled(),
  ...getInitialStateFromStorage(),
};

export const instancesSlice = createSlice({
  name: 'instancesSlice',
  initialState,
  reducers: {
    setSelectedInstance: (
      state,
      action: PayloadAction<
        InstancesState['selectedInstance'] & {
          tariff: TariffsEnum;
          enableCalls?: boolean;
          typeInstance: TypeInstance;
          isChatWorking?: boolean | null;
          // oppId?: string | undefined;
        }
      >
    ) => {
      const { tariff, enableCalls, isChatWorking, typeInstance, ...selectedInstance } =
        action.payload;

      state.selectedInstance = selectedInstance;
      state.tariff = tariff;

      if (enableCalls !== undefined) {
        state.enableCalls = enableCalls;
      }

      if (isChatWorking !== undefined) {
        state.isChatWorking = isChatWorking;
      }

      if (typeInstance) {
        state.typeInstance = typeInstance;
      }

      state.isLastMessagesSyncingAfterAuthorization = false;
    },
    setIsChatWorking: (state, action: PayloadAction<InstancesState['isChatWorking']>) => {
      state.isChatWorking = action.payload;
    },
    setInstanceList: (state, action: PayloadAction<InstancesState['instanceList']>) => {
      state.instanceList = action.payload
        ? action.payload.filter((instance) => !instance.deleted)
        : null;
    },
    setIsAuthorizingInstance: (
      state,
      action: PayloadAction<InstancesState['isAuthorizingInstance']>
    ) => {
      state.isAuthorizingInstance = action.payload;
    },
    setWaSettings: (state, action: PayloadAction<GetWaSettingsResponseInterface | null>) => {
      state.waSettings = action.payload;
    },
    setIsSendingStatus: (state, action: PayloadAction<InstancesState['isSendingStatus']>) => {
      state.isSendingStatus = action.payload;
    },
    setIsLastMessagesSyncingAfterAuthorization: (
      state,
      action: PayloadAction<InstancesState['isLastMessagesSyncingAfterAuthorization']>
    ) => {
      state.isLastMessagesSyncingAfterAuthorization = action.payload;
    },
    setCanViewAllChats: (state, action: PayloadAction<boolean>) => {
      state.canViewAllChats = action.payload;
    },
    setHostPlaysSound: (state, action: PayloadAction<boolean>) => {
      state.hostPlaysSound = action.payload;
    },
    // Persisting to localStorage is the caller's job (setIncomingSoundEnabled util).
    setIncomingSound: (state, action: PayloadAction<boolean>) => {
      state.incomingSoundEnabled = action.payload;
    },
  },
});

export const instancesActions = instancesSlice.actions;
export default instancesSlice.reducer;

export const selectInstance = (state: RootState) => state.instancesReducer.selectedInstance;
export const selectInstanceList = (state: RootState) => state.instancesReducer.instanceList;
export const selectTypeInstance = (state: RootState) => state.instancesReducer.typeInstance;
export const selectInstanceTariff = (state: RootState) => state.instancesReducer.tariff;
export const selectEnableCalls = (state: RootState) => state.instancesReducer.enableCalls;
export const selectIsChatWorking = (state: RootState) => state.instancesReducer.isChatWorking;
export const selectIsAuthorizingInstance = (state: RootState) =>
  state.instancesReducer.isAuthorizingInstance;
export const selectWaSettings = (state: RootState) => state.instancesReducer.waSettings;
export const selectIsSendingStatus = (state: RootState) => state.instancesReducer.isSendingStatus;
export const selectIsLastMessagesSyncingAfterAuthorization = (state: RootState) =>
  state.instancesReducer.isLastMessagesSyncingAfterAuthorization;
export const selectCanViewAllChats = (state: RootState) =>
  !!state.instancesReducer.canViewAllChats;
export const selectHostPlaysSound = (state: RootState) => !!state.instancesReducer.hostPlaysSound;
export const selectIncomingSoundEnabled = (state: RootState) =>
  !!state.instancesReducer.incomingSoundEnabled;
