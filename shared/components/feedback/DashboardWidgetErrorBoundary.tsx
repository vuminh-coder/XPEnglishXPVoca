"use client";

import React from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";

interface DashboardWidgetErrorBoundaryProps {
  children: React.ReactNode;
  widgetName?: string;
}

interface DashboardWidgetErrorBoundaryState {
  hasError: boolean;
}

export class DashboardWidgetErrorBoundary extends React.Component<
  DashboardWidgetErrorBoundaryProps,
  DashboardWidgetErrorBoundaryState
> {
  constructor(props: DashboardWidgetErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): DashboardWidgetErrorBoundaryState {
    return { hasError: true };
  }

  override componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error(
      `[DashboardWidgetErrorBoundary] Crash in ${this.props.widgetName || "Widget"}:`,
      error,
      info
    );
  }

  private handleReset = () => {
    this.setState({ hasError: false });
  };

  override render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-rose-200/80 dark:border-rose-900/50 shadow-sm flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-4 h-4 stroke-[2.2]" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                Không thể hiển thị {this.props.widgetName || "tiện ích"}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                Đã xảy ra sự cố hiển thị cục bộ.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={this.handleReset}
            className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0059bb]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Thử lại</span>
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
