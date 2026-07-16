import { toast } from "react-hot-toast";

export type ToastMessage = string | string[];

const showToastMessages = (
  message: ToastMessage | undefined,
  fallback: string,
  toastFn: (value: string) => void
) => {
  if (Array.isArray(message)) {
    message.forEach((item) => {
      toastFn(item);
    });
    return;
  }

  toastFn(message || fallback);
};

export const successToast = (message?: ToastMessage) => {
  showToastMessages(message, "Operation successful", toast.success);
};

export const errorToast = (message?: ToastMessage, fallbackMessage = "Something went wrong") => {
  showToastMessages(message, fallbackMessage, toast.error);
};
