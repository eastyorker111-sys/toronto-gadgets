"use client";
import { useEffect } from "react";
import { captureRef } from "../lib/ref";
/** Notes a partner or group link (?ref=code) on the page a shopper lands on. Shows nothing. */
export default function RefCapture() {
  useEffect(() => { captureRef(); }, []);
  return null;
}
