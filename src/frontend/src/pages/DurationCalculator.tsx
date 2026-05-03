import { formatDuration, parseTimeParts } from "@/lib/utils";
import { Clock } from "lucide-react";
import { useRef, useState } from "react";

type TimeMode = "24" | "AMPM";

interface TimeInputProps {
  label: string;
  hhId: string;
  mmId: string;
  hh: string;
  mm: string;
  period: "AM" | "PM";
  mode: TimeMode;
  onHH: (v: string) => void;
  onMM: (v: string) => void;
  onPeriod: (v: "AM" | "PM") => void;
  onModeChange: (m: TimeMode) => void;
  ocidPrefix: string;
}

function TimeInput({
  label,
  hhId,
  mmId,
  hh,
  mm,
  period,
  mode,
  onHH,
  onMM,
  onPeriod,
  onModeChange,
  ocidPrefix,
}: TimeInputProps) {
  const mmRef = useRef<HTMLInputElement>(null);

  const handleHH = (v: string) => {
    const digits = v.replace(/\D/g, "").slice(0, 2);
    onHH(digits);
    if (digits.length === 2) mmRef.current?.focus();
  };

  const handleMM = (v: string) => {
    const digits = v.replace(/\D/g, "").slice(0, 2);
    onMM(digits);
  };

  return (
    <div className="field-group">
      <div className="flex items-center justify-between mb-1">
        <label htmlFor={hhId} className="field-label mb-0">
          {label}
        </label>
        <div className="flex gap-1" data-ocid={`${ocidPrefix}.mode_toggle`}>
          {(["24", "AMPM"] as TimeMode[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => onModeChange(m)}
              data-ocid={`${ocidPrefix}.${m === "24" ? "24h_tab" : "ampm_tab"}`}
              className={`px-2 py-0.5 text-xs font-medium rounded transition-colors border ${
                mode === m
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-card text-muted-foreground border-border hover:text-foreground"
              }`}
            >
              {m === "24" ? "24h" : "AM/PM"}
            </button>
          ))}
        </div>
      </div>
      <div className="flex items-center gap-1">
        <input
          id={hhId}
          type="text"
          inputMode="numeric"
          maxLength={2}
          placeholder="HH"
          value={hh}
          onChange={(e) => handleHH(e.target.value)}
          data-ocid={`${ocidPrefix}.hh_input`}
          className="input-field text-center w-14 px-1"
        />
        <span className="text-lg font-semibold text-muted-foreground select-none">
          :
        </span>
        <input
          id={mmId}
          ref={mmRef}
          type="text"
          inputMode="numeric"
          maxLength={2}
          placeholder="MM"
          value={mm}
          onChange={(e) => handleMM(e.target.value)}
          data-ocid={`${ocidPrefix}.mm_input`}
          className="input-field text-center w-14 px-1"
        />
        {mode === "AMPM" && (
          <div className="flex gap-1 ml-1">
            {(["AM", "PM"] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => onPeriod(p)}
                data-ocid={`${ocidPrefix}.${p.toLowerCase()}_button`}
                className={`px-2 py-1.5 text-xs font-semibold rounded border transition-colors ${
                  period === p
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-card text-muted-foreground border-border hover:text-foreground"
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function DurationCalculator() {
  const [startHH, setStartHH] = useState("");
  const [startMM, setStartMM] = useState("");
  const [startPeriod, setStartPeriod] = useState<"AM" | "PM">("AM");
  const [startMode, setStartMode] = useState<TimeMode>("AMPM");

  const [endHH, setEndHH] = useState("");
  const [endMM, setEndMM] = useState("");
  const [endPeriod, setEndPeriod] = useState<"AM" | "PM">("PM");
  const [endMode, setEndMode] = useState<TimeMode>("AMPM");

  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const calculate = () => {
    setError(null);
    setResult(null);

    if (!startHH) {
      setError("Please enter a start time.");
      return;
    }
    if (!endHH) {
      setError("Please enter an end time.");
      return;
    }

    const start = parseTimeParts(
      startHH,
      startMM,
      startMode === "AMPM" ? startPeriod : "24",
    );
    const end = parseTimeParts(
      endHH,
      endMM,
      endMode === "AMPM" ? endPeriod : "24",
    );

    if (start === null) {
      setError("Invalid start time. Check the hours and minutes.");
      return;
    }
    if (end === null) {
      setError("Invalid end time. Check the hours and minutes.");
      return;
    }

    let diffMins = end - start;
    if (diffMins < 0) diffMins += 24 * 60; // wraps past midnight

    const hours = Math.floor(diffMins / 60);
    const minutes = diffMins % 60;
    setResult(formatDuration(0, hours, minutes));
  };

  const reset = () => {
    setStartHH("");
    setStartMM("");
    setStartPeriod("AM");
    setEndHH("");
    setEndMM("");
    setEndPeriod("PM");
    setResult(null);
    setError(null);
  };

  const hasInput = startHH || startMM || endHH || endMM || result;

  return (
    <div className="space-y-4" data-ocid="duration.page">
      <div className="card-section space-y-4">
        {/* Header */}
        <div>
          <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <Clock className="w-5 h-5 text-primary" aria-hidden="true" />
            Duration Calculator
          </h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            Calculate the time difference between a start and end time.
          </p>
        </div>

        {/* Time fields */}
        <div className="grid grid-cols-2 gap-3">
          <TimeInput
            label="Start Time"
            hhId="dur-start-hh"
            mmId="dur-start-mm"
            hh={startHH}
            mm={startMM}
            period={startPeriod}
            mode={startMode}
            onHH={setStartHH}
            onMM={setStartMM}
            onPeriod={setStartPeriod}
            onModeChange={setStartMode}
            ocidPrefix="duration.start"
          />
          <TimeInput
            label="End Time"
            hhId="dur-end-hh"
            mmId="dur-end-mm"
            hh={endHH}
            mm={endMM}
            period={endPeriod}
            mode={endMode}
            onHH={setEndHH}
            onMM={setEndMM}
            onPeriod={setEndPeriod}
            onModeChange={setEndMode}
            ocidPrefix="duration.end"
          />
        </div>

        <p className="text-xs text-muted-foreground -mt-1">
          e.g. <span className="font-mono">09</span>{" "}
          <span className="font-mono">:</span>{" "}
          <span className="font-mono">00</span> AM &nbsp;·&nbsp;
          <span className="font-mono">14</span>{" "}
          <span className="font-mono">:</span>{" "}
          <span className="font-mono">30</span> (24h)
        </p>

        {/* Error */}
        {error && (
          <p
            className="text-sm text-destructive bg-destructive/8 border border-destructive/20 rounded-md px-3 py-2"
            data-ocid="duration.error_state"
          >
            {error}
          </p>
        )}

        {/* Actions */}
        <div className="flex gap-2">
          <button
            type="button"
            className="btn-primary flex-1 py-3 text-base font-semibold rounded-lg"
            onClick={calculate}
            data-ocid="duration.submit_button"
          >
            Calculate Duration
          </button>
          {hasInput && (
            <button
              type="button"
              className="btn-secondary px-4 py-3 rounded-lg"
              onClick={reset}
              data-ocid="duration.reset_button"
              aria-label="Reset"
            >
              Reset
            </button>
          )}
        </div>

        {/* Result */}
        {result !== null && (
          <div
            className="border-t border-border pt-4"
            data-ocid="duration.success_state"
          >
            <p className="text-sm text-muted-foreground">Result</p>
            <p className="text-2xl font-semibold text-primary mt-1">{result}</p>
          </div>
        )}
      </div>

      {/* Examples */}
      <div className="rounded-lg bg-muted/50 border border-border px-4 py-3">
        <p className="text-xs font-medium text-muted-foreground mb-1">
          Examples
        </p>
        <ul className="text-xs text-muted-foreground space-y-0.5">
          <li>
            9:00 AM → 5:30 PM ={" "}
            <span className="text-foreground font-medium">
              8 hours, 30 minutes
            </span>
          </li>
          <li>
            22:00 → 06:00 ={" "}
            <span className="text-foreground font-medium">8 hours</span> (wraps
            midnight)
          </li>
          <li>
            0:00 → 23:59 ={" "}
            <span className="text-foreground font-medium">
              23 hours, 59 minutes
            </span>
          </li>
        </ul>
      </div>
    </div>
  );
}
