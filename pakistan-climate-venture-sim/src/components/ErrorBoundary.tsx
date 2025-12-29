import React from "react";

export class ErrorBoundary extends React.Component<React.PropsWithChildren, { hasError: boolean; message?: string }> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError(err: any) {
    return { hasError: true, message: err?.message ?? String(err) };
  }
  componentDidCatch(err: any) {
    console.error("UI error boundary:", err);
  }
  render() {
    if (!this.state.hasError) return this.props.children as any;
    return (
      <div style={{ padding: 24 }}>
        <h1 style={{ margin: 0, fontSize: 20 }}>Something broke</h1>
        <p style={{ color: "rgba(255,255,255,0.7)" }}>{this.state.message}</p>
        <p style={{ color: "rgba(255,255,255,0.7)" }}>Try refreshing. If it persists, check the console.</p>
      </div>
    );
  }
}
