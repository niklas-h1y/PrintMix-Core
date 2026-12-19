import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./styles.css";

class PrintMixErrorBoundary extends React.Component<React.PropsWithChildren, { error: string | null }> {
  state = { error: null as string | null };

  static getDerivedStateFromError(error: unknown) {
    return { error: error instanceof Error ? error.message : String(error) };
  }

  componentDidCatch(error: unknown) {
    console.error("PrintMix failed to render:", error);
  }

  render() {
    if (this.state.error) {
      return <div style={{ fontFamily: "system-ui", padding: 32, color: "#20242c" }}>
        <h1>PrintMix could not start</h1>
        <p>The editor encountered an error while loading. Reload the page; if it continues, share this message with support.</p>
        <pre style={{ whiteSpace: "pre-wrap", background: "#f3f4f6", padding: 16, borderRadius: 8 }}>{this.state.error}</pre>
        <button onClick={() => window.location.reload()}>Reload PrintMix</button>
      </div>;
    }
    return this.props.children;
  }
}

const rootElement = document.getElementById("root");
if (rootElement) {
  ReactDOM.createRoot(rootElement).render(
    <React.StrictMode><PrintMixErrorBoundary><App /></PrintMixErrorBoundary></React.StrictMode>
  );
}

if ("serviceWorker" in navigator && import.meta.env.PROD) {
  window.addEventListener("load", () => {
    const workerUrl = `${import.meta.env.BASE_URL}sw.js`;
    navigator.serviceWorker.register(workerUrl).catch((error) => {
      console.error("PrintMix offline worker registration failed:", error);
    });
  });
}
