// src/context/ToastProvider.jsx
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import ToastViewport from "../components/ui/Toast";

const ToastCtx = createContext(null);

export function ToastProvider({ children }) {
  const idref = useRef(0);
  const [toasts, setToasts] = useState([]);

  const push = useCallback((toast) => {
    const id = ++idref.current;
    const t = {
      id,
      title: toast.title || "",
      description: toast.description || "",
      variant: toast.variant || "default", // 'default' | 'success' | 'error' | 'warning'
      duration: typeof toast.duration === "number" ? toast.duration : 3000,
    };
    setToasts((prev) => [...prev, t]);
    if (t.duration > 0) {
      setTimeout(() => {
        setToasts((prev) => prev.filter((x) => x.id !== id));
      }, t.duration);
    }
    return id;
  }, []);

  const remove = useCallback((id) => {
    setToasts((prev) => prev.filter((x) => x.id !== id));
  }, []);

  const api = useMemo(() => ({ push, remove }), [push, remove]);

  return (
    <ToastCtx.Provider value={api}>
      {children}
      <ToastViewport toasts={toasts} onClose={remove} />
    </ToastCtx.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastCtx);
  if (!ctx) throw new Error("useToast must be used within <ToastProvider>");
  return ctx;
}
