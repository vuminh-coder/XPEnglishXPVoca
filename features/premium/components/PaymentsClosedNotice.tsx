import React from "react";
import { PAYMENTS_CLOSED_NOTICE_TEXT } from "../constants";

export function PaymentsClosedNotice({ id }: { id: string }) {
  return (
    <p
      id={id}
      className="text-xs font-medium text-sub bg-canvas-subtle border border-theme rounded-xl px-4 py-3 leading-relaxed"
    >
      {PAYMENTS_CLOSED_NOTICE_TEXT}
    </p>
  );
}
