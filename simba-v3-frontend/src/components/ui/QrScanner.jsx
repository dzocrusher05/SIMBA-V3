// src/components/ui/QrScanner.jsx
import { useEffect, useRef } from "react";
import { Html5Qrcode } from "html5-qrcode";

export default function QrScanner({ onResult, onClose }) {
  const holderRef = useRef(null);
  const idRef = useRef("qr-" + Math.random().toString(36).slice(2));

  useEffect(() => {
    const id = idRef.current;
    const div = holderRef.current;
    div.id = id;

    const scanner = new Html5Qrcode(id);
    const config = { fps: 10, qrbox: { width: 250, height: 250 } };

    scanner
      .start(
        { facingMode: "environment" },
        config,
        (decoded) => {
          try {
            onResult?.(decoded);
          } finally {
            scanner
              .stop()
              .catch(() => {})
              .finally(() => {
                scanner.clear();
                onClose?.();
              });
          }
        },
        () => {}
      )
      .catch(() => {});

    return () => {
      scanner
        .stop()
        .catch(() => {})
        .finally(() => scanner.clear());
    };
  }, []);

  return (
    <div
      className="w-full h-[320px] rounded-xl overflow-hidden bg-black"
      ref={holderRef}
    />
  );
}
