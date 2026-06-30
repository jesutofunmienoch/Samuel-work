"use client";

import { createContext, useContext, useState, useCallback, useRef } from "react";

const ToastContext = createContext({ showToast: () => {} });

export function ToastProvider({ children }) {
  const [toast, setToast] = useState({ msg: "", type: "success", show: false });
  const timer = useRef(null);

  const showToast = useCallback((msg, type = "success") => {
    setToast({ msg, type, show: true });
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(
      () => setToast((t) => ({ ...t, show: false })),
      2600
    );
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className={`toast ${toast.type} ${toast.show ? "show" : ""}`}>
        {toast.msg}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
