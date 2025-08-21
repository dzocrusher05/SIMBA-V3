// src/components/system/AppErrorBoundary.jsx
import { Component } from "react";

export default class AppErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, info) {
    // Bisa kirim ke logger di sini
    console.error("AppErrorBoundary caught:", error, info);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="max-w-xl mx-auto mt-20 p-5 border rounded-xl bg-white">
          <div className="text-lg font-semibold mb-2">
            Terjadi kesalahan saat memuat aplikasi
          </div>
          <pre className="text-sm text-red-700 whitespace-pre-wrap">
            {String(
              this.state.error?.message || this.state.error || "Unknown error"
            )}
          </pre>
          <button
            className="mt-3 h-10 px-4 rounded-lg border"
            onClick={() => location.reload()}
          >
            Muat Ulang
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
