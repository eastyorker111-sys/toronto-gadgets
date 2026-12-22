"use client";
// Reads ?category=&item=&mode= in the browser so /contact can be a static page.
import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import QuoteForm from "./QuoteForm";
export default function QuoteFormFromUrl() {
  const params = useSearchParams();
  const category = params.get("category") || "";
  const item = (params.get("item") || "").slice(0, 250);
  const mode = params.get("mode") || "";
  // Links without #business (the catalogue start form) still land on the quote form.
  const forQuote = !!(category || item || mode);
  useEffect(() => {
    if (forQuote && !window.location.hash) document.getElementById("business")?.scrollIntoView();
  }, [forQuote]);
  return (
    <QuoteForm
      key={`${category}:${item}:${mode}`}
      initialCategory={category}
      initialItem={item}
      custom={mode === "custom"}
      help={mode === "help"}
    />
  );
}
