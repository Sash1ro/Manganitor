import { create } from "zustand";
import { MessageKind } from "@/types";

/** Bouton proposé en plus de la fermeture. */
type MessageAction = { label: string; onPress: () => void };

type MessageState = {
  visible: boolean;
  kind: MessageKind;
  title: string;
  message: string;
  onConfirm?: () => void;
  action?: MessageAction;

  showError: (msg?: string, title?: string, action?: MessageAction) => void;
  showMessage: (msg?: string, title?: string) => void;
  showConfirmation: (msg: string, title: string, onConfirm: () => void) => void;
  hide: () => void;
};

export const useMessageStore = create<MessageState>((set) => ({
  visible: false,
  kind: "success",
  title: "",
  message: "",
  onConfirm: undefined,
  action: undefined,

  showError: (message = "Error...", title = "Something went wrong", action) =>
    set({
      visible: true,
      kind: "error",
      title,
      message,
      onConfirm: undefined,
      action,
    }),

  showMessage: (message = "", title = "Success") =>
    set({
      visible: true,
      kind: "success",
      title,
      message,
      onConfirm: undefined,
      action: undefined,
    }),

  showConfirmation: (message, title, onConfirm) =>
    set({ visible: true, kind: "confirm", title, message, onConfirm, action: undefined }),

  hide: () =>
    set({ visible: false, onConfirm: undefined, action: undefined }),
}));
