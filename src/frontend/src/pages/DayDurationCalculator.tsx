import { formatDuration, parseDateParts, parseTimeParts } from "@/lib/utils";
import type { DateFormat } from "@/lib/utils";
import { Timer } from "lucide-react";
import { useRef, useState } from "react";

type TimeMode = "24" | "AMPM";

interface DateInputProps {
  label: string;
  p1Id: string;
  p2Id: string;
  yyyyId: string;
  p1: string;
  p2: string;
  yyyy: string;
  format: DateFormat;
  onP1: (v: string) => void;
  onP2: (v: string) => void;
  onYYYY: (v: string) => void;
  ocidPrefix: string;
}

function DateInput({
  label,
  p1Id,
  p2Id,
  yyyyId,
  p1,
  p2,
  yyyy,
  format,
  onP1,
  onP2,
  onYYYY,
  ocidPrefix,
}: DateInputProps) {
  const p2Ref = useRef<HTMLInputElement>(null);
  const yyyyRef = useRef<HTMLInputElement>(null);
  const ph1 = format === "MDY" ? "MM" : "DD";
  const ph2 = format === "MDY" ? "DD" : "MM";

  return (
    <div className="field-group">
      <label htmlFor={p1Id} className="field-label">
        {label}
      </label>
      <div className="flex items-center gap-1">
        <input
          id={p1Id}
          type="text"
          inputMode="numeric"
          maxLength={2}
          placeholder={ph1}
          value={p1}
          onChange={(e) => {
            const digits = e.target.value.replace(/\D/g, "").slice(0, 2);
            onP1(digits);
            if (digits.length === 2) p2Ref.current?.focus();
          }}
          data-ocid={`${ocidPrefix}.p1_input`}
          className="input-field text-center w-12 px-1"
        />
        <span className="text-base font-semibold text-muted-foreground select-none">
          /
        </span>
        <input
          id={p2Id}
          ref={p2Ref}
          type="text"
          inputMode="numeric"
          maxLength={2}
          placeholder={ph2}
          value={p2}
          onChange={(e) => {
            const digits = e.target.value.replace(/\D/g, "").slice(0, 2);
            onP2(digits);
            if (digits.length === 2) yyyyRef.current?.focus();
          }}
          data-ocid={`${ocidPrefix}.p2_input`}
          className="input-field text-center w-12 px-1"
        />
        <span className="text-base font-semibold text-muted-foreground select-none">
          /
        </span>
        <input
          id={yyyyId}
          ref={yyyyRef}
          type="text"
          inputMode="numeric"
          maxLength={4}
          placeholder="YYYY"
          value={yyyy}
          onChange={(e) => {
            const digits = e.target.value.replace(/\D/g, "").slice(0, 4);
            onYYYY(digits);
          }}
          data-ocid={`${ocidPrefix}.yyyy_input`}
          className="input-field text-center w-16 px-1"
        />
      </div>
    </div>
  );
}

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
              className={`px-1.5 py-0.5 text-xs font-medium rounded transition-colors border ${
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
          onChange={(e) => {
            const digits = e.target.value.replace(/\D/g, "").slice(0, 2);
            onHH(digits);
            if (digits.length === 2) mmRef.current?.focus();
          }}
          data-ocid={`${ocidPrefix}.hh_input`}
          className="input-field text-center w-12 px-1"
        />
        <span className="text-base font-semibold text-muted-foreground select-none">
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
          onChange={(e) => {
            const digits = e.target.value.replace(/\D/g, "").slice(0, 2);
            onMM(digits);
          }}
          data-ocid={`${ocidPrefix}.mm_input`}
          className="input-field text-center w-12 px-1"
        />
        {mode === "AMPM" && (
          <div className="flex gap-1 ml-1">
            {(["AM", "PM"] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => onPeriod(p)}
                data-ocid={`${ocidPrefix}.${p.toLowerCase()}_button`}
                className={`px-1.5 py-1 text-xs font-semibold rounded border transition-colors ${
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

export function DayDurationCalculator() {
  const [dateFormat, setDateFormat] = useState<DateFormat>("MDY");

  const [startP1, setStartP1] = useState("");
  const [startP2, setStartP2] = useState("");
  const [startYYYY, setStartYYYY] = useState("");
  const [startHH, setStartHH] = useState("");
  const [startMM, setStartMM] = useState("");
  const [startPeriod, setStartPeriod] = useState<"AM" | "PM">("AM");
  const [startTimeMode, setStartTimeMode] = useState<TimeMode>("AMPM");

  const [endP1, setEndP1] = useState("");
  const [endP2, setEndP2] = useState("");
  const [endYYYY, setEndYYYY] = useState("");
  const [endHH, setEndHH] = useState("");
  const [endMM, setEndMM] = useState("");
  const [endPeriod, setEndPeriod] = useState<"AM" | "PM">("PM");
  const [endTimeMode, setEndTimeMode] = useState<TimeMode>("AMPM");

  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const calculate = () => {
    setError(null);
    setResult(null);

    const sd = parseDateParts(startP1, startP2, startYYYY, dateFormat);
    const ed = parseDateParts(endP1, endP2, endYYYY, dateFormat);

    if (!sd) {
      setError("Invalid start date. Please fill in all date fields correctly.");
      return;
    }
    if (!ed) {
      setError("Invalid end date. Please fill in all date fields correctly.");
      return;
    }

    // Parse start time (default to 00:00 if empty)
    let startMinutes = 0;
    if (startHH) {
      const sm = parseTimeParts(
        startHH,
        startMM,
        startTimeMode === "AMPM" ? startPeriod : "24",
      );
      if (sm === null) {
        setError("Invalid start time. Check hours and minutes.");
        return;
      }
      startMinutes = sm;
    }

    // Parse end time (default to 00:00 if empty)
    let endMinutes = 0;
    if (endHH) {
      const em = parseTimeParts(
        endHH,
        endMM,
        endTimeMode === "AMPM" ? endPeriod : "24",
      );
      if (em === null) {
        setError("Invalid end time. Check hours and minutes.");
        return;
      }
      endMinutes = em;
    }

    // Build full timestamps (ms from epoch)
    const startTotal = sd.getTime() + startMinutes * 60 * 1000;
    const endTotal = ed.getTime() + endMinutes * 60 * 1000;

    const diffMins = Math.round((endTotal - startTotal) / (60 * 1000));

    if (diffMins < 0) {
      setError("End date/time must be after start date/time.");
      return;
    }

    const days = Math.floor(diffMins / (60 * 24));
    const hours = Math.floor((diffMins % (60 * 24)) / 60);
    const minutes = diffMins % 60;

    setResult(formatDuration(days, hours, minutes));
  };

  const reset = () => {
    setStartP1("");
    setStartP2("");
    setStartYYYY("");
    setStartHH("");
    setStartMM("");
    setStartPeriod("AM");
    setEndP1("");
    setEndP2("");
    setEndYYYY("");
    setEndHH("");
    setEndMM("");
    setEndPeriod("PM");
    setResult(null);
    setError(null);
  };

  const hasInput = startP1 || startHH || endP1 || endHH || result;
  const formatLabel = dateFormat === "MDY" ? "MM/DD/YYYY" : "DD/MM/YYYY";

  return (
    <div className="space-y-4" data-ocid="combined.page">
      <div className="card-section space-y-5">
        {/* Header */}
        <div>
          <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <Timer className="w-5 h-5 text-primary" aria-hidden="true" />
            Day and Duration Calculator
          </h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            Calculate the exact difference including days, hours, and minutes
            between two date+time points.
          </p>
        </div>

        {/* Date format selector */}
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Date Format
          </p>
          <div className="flex gap-4" data-ocid="combined.format_selector">
            {(
              [
                ["MDY", "MM/DD/YYYY"],
                ["DMY", "DD/MM/YYYY"],
              ] as [DateFormat, string][]
            ).map(([val, label]) => (
              <label
                key={val}
                className="flex items-center gap-2 cursor-pointer text-sm"
                data-ocid={`combined.format_${val.toLowerCase()}_radio`}
              >
                <input
                  type="radio"
                  name="combined-date-format"
                  value={val}
                  checked={dateFormat === val}
                  onChange={() => setDateFormat(val)}
                  className="accent-primary w-4 h-4"
                />
                <span className="font-mono text-foreground">{label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Start row */}
        <div className="space-y-2">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Start
          </p>
          <div className="grid grid-cols-2 gap-3 items-end">
            <DateInput
              label="Start Date"
              p1Id="comb-start-p1"
              p2Id="comb-start-p2"
              yyyyId="comb-start-yyyy"
              p1={startP1}
              p2={startP2}
              yyyy={startYYYY}
              format={dateFormat}
              onP1={setStartP1}
              onP2={setStartP2}
              onYYYY={setStartYYYY}
              ocidPrefix="combined.start_date"
            />
            <TimeInput
              label="Start Time (optional)"
              hhId="comb-start-hh"
              mmId="comb-start-mm"
              hh={startHH}
              mm={startMM}
              period={startPeriod}
              mode={startTimeMode}
              onHH={setStartHH}
              onMM={setStartMM}
              onPeriod={setStartPeriod}
              onModeChange={setStartTimeMode}
              ocidPrefix="combined.start_time"
            />
          </div>
        </div>

        {/* Separator */}
        <div className="flex items-center gap-3">
          <div className="flex-1 border-t border-border" />
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-1">
            TO
          </span>
          <div className="flex-1 border-t border-border" />
        </div>

        {/* End row */}
        <div className="space-y-2">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            End
          </p>
          <div className="grid grid-cols-2 gap-3 items-end">
            <DateInput
              label="End Date"
              p1Id="comb-end-p1"
              p2Id="comb-end-p2"
              yyyyId="comb-end-yyyy"
              p1={endP1}
              p2={endP2}
              yyyy={endYYYY}
              format={dateFormat}
              onP1={setEndP1}
              onP2={setEndP2}
              onYYYY={setEndYYYY}
              ocidPrefix="combined.end_date"
            />
            <TimeInput
              label="End Time (optional)"
              hhId="comb-end-hh"
              mmId="comb-end-mm"
              hh={endHH}
              mm={endMM}
              period={endPeriod}
              mode={endTimeMode}
              onHH={setEndHH}
              onMM={setEndMM}
              onPeriod={setEndPeriod}
              onModeChange={setEndTimeMode}
              ocidPrefix="combined.end_time"
            />
          </div>
        </div>

        <p className="text-xs text-muted-foreground -mt-2">
          Date format: <span className="font-mono">{formatLabel}</span>{" "}
          &nbsp;·&nbsp; Time: <span className="font-mono">HH:MM</span> with
          AM/PM or 24h
        </p>

        {/* Error */}
        {error && (
          <p
            className="text-sm text-destructive bg-destructive/8 border border-destructive/20 rounded-md px-3 py-2"
            data-ocid="combined.error_state"
          >
            {error}
          </p>
        )}

        {/* Action */}
        <div className="flex gap-2">
          <button
            type="button"
            className="btn-primary flex-1 py-3 text-base font-semibold rounded-lg"
            onClick={calculate}
            data-ocid="combined.submit_button"
          >
            Calculate Day &amp; Duration
          </button>
          {hasInput && (
            <button
              type="button"
              className="btn-secondary px-4 py-3 rounded-lg"
              onClick={reset}
              data-ocid="combined.reset_button"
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
            data-ocid="combined.success_state"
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
            04/24/2026 4:00 PM → 04/30/2026 1:00 PM ={" "}
            <span className="text-foreground font-medium">
              5 days, 21 hours
            </span>
          </li>
          <li>
            01/01/2026 → 01/08/2026 ={" "}
            <span className="text-foreground font-medium">7 days</span> (exact,
            no hours shown)
          </li>
          <li>
            01/01/2026 9:00 AM → 01/01/2026 9:30 AM ={" "}
            <span className="text-foreground font-medium">30 minutes</span>
          </li>
        </ul>
      </div>
    </div>
  );
}
