import { useEffect } from "react";
import { CONFIG } from "../config";

const useDocumentTitle = (
  title: string,
  keepOnUnmount: boolean = false,
  suffix: string = CONFIG.APP_NAME
): void => {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = `${title} - ${suffix}`;

    return () => {
      if (!keepOnUnmount) {
        document.title = previousTitle;
      }
    };
  }, [title, keepOnUnmount, suffix]);
};

export default useDocumentTitle;
