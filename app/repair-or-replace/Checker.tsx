"use client";
import Link from "next/link";
import { useState } from "react";
import { AGES, DEVICES, PROBLEMS, advise, type Age, type Device, type Problem } from "./advice";

export default function Checker() {
  const [device, setDevice] = useState<Device | null>(null);
  const [problem, setProblem] = useState<Problem | null>(null);
  const [age, setAge] = useState<Age | null>(null);
  const problems = PROBLEMS.filter(([, , d]) => !device || d.includes(device));
  const result = device && problem && age ? advise(device, problem, age) : null;
  const pick = <T,>(set: (v: T) => void, v: T, reset?: () => void) => () => { set(v); reset?.(); };
  return (
    <div className="rr">
      <fieldset><legend>1. What is it?</legend>
        <div className="rr-opts">{DEVICES.map(([v, l]) => <button type="button" key={v} aria-pressed={device === v} onClick={pick(setDevice, v, () => setProblem(null))}>{l}</button>)}</div>
      </fieldset>
      {device && <fieldset><legend>2. What&apos;s wrong?</legend>
        <div className="rr-opts">{problems.map(([v, l]) => <button type="button" key={v} aria-pressed={problem === v} onClick={pick(setProblem, v)}>{l}</button>)}</div>
      </fieldset>}
      {device && problem && <fieldset><legend>3. How old is it?</legend>
        <div className="rr-opts">{AGES.map(([v, l]) => <button type="button" key={v} aria-pressed={age === v} onClick={pick(setAge, v)}>{l}</button>)}</div>
      </fieldset>}
      {result && (
        <div className={`rr-out ${result.verdict}`} aria-live="polite">
          <small>Our honest answer</small>
          <h2>{result.title}</h2>
          <p>{result.why}</p>
          <p><b>Next step:</b> {result.next}</p>
          <div className="rr-acts">
            <Link className="mbtn c" href={`/repairs/${result.repairSlug}#quote`}>Send a picture, get a price →</Link>
            {result.shop && <Link className="mbtn o" href="/find">See tested laptops that fit →</Link>}
          </div>
          <small>You get a price before any work starts. No pressure either way.</small>
        </div>
      )}
    </div>
  );
}
