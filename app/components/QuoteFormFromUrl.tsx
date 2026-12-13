"use client";
// Reads ?category=&item=&mode= in the browser so /contact can be a static page.
import { useSearchParams } from "next/navigation";
import QuoteForm from "./QuoteForm";
export default function QuoteFormFromUrl() {
  const params = useSearchParams();
  const category = params.get("category") || "";
  const item = (params.get("item") || "").slice(0, 250);
  const mode = params.get("mode") || "";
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
