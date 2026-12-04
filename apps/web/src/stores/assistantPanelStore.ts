import { create } from 'zustand';

interface AssistantPanelState {
  isOpen: boolean;
  /** Active conversation, shared by the /assistant page and the side panel. */
  sessionId: string | null;
  /** Demo role the session was created under (sessions belong to a principal). */
  sessionRole: string | null;
  /** True while a mounted conversation has at least one message (gates "Start over"). */
  hasConversation: boolean;
  /** Bumped by `startNewChat`; mounted conversations reset when it changes. */
  newChatToken: number;
  /** Compact suggestion chips are collapsed (remembered for the browser session). */
  suggestionsCollapsed: boolean;
  open: () => void;
  close: () => void;
  toggle: () => void;
  setSession: (sessionId: string, role: string | null) => void;
  clearSession: () => void;
  setHasConversation: (value: boolean) => void;
  setSuggestionsCollapsed: (value: boolean) => void;
  /** Forget the active session and tell every mounted conversation to start over. */
  startNewChat: () => void;
}

/**
 * UI state for the assistant: panel visibility (MASTER FR-020) plus the active
 * session id so one conversation continues across the page and the panel.
 */
export const useAssistantPanelStore = create<AssistantPanelState>((set) => ({
  isOpen: false,
  sessionId: null,
  sessionRole: null,
  hasConversation: false,
  newChatToken: 0,
  suggestionsCollapsed: false,
  open: () => set({ isOpen: true }),
  close: () => set({ isOpen: false }),
  toggle: () => set((state) => ({ isOpen: !state.isOpen })),
  setSession: (sessionId, role) => set({ sessionId, sessionRole: role }),
  clearSession: () => set({ sessionId: null, sessionRole: null }),
  setHasConversation: (hasConversation) => set({ hasConversation }),
  setSuggestionsCollapsed: (suggestionsCollapsed) => set({ suggestionsCollapsed }),
  startNewChat: () =>
    set((state) => ({ sessionId: null, sessionRole: null, newChatToken: state.newChatToken + 1 })),
}));
