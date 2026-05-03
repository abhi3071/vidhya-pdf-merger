import { formatTodayDisplay, parseDateParts } from "@/lib/utils";
import type { DateFormat } from "@/lib/utils";
import { CalendarDays } from "lucide-react";
import { useRef, useState } from "react";

type Mode = "range" | "age";

function formatDateResult(days: number): string {
  if (days === 1) return "1 day";
  return `${days} days`;
}

function formatAge(birthDate: Date, endDate: Date): string {
  let years = endDate.getFullYear() - birthDate.getFullYear();
  let months = endDate.getMonth() - birthDate.getMonth();
  let days = endDate.getDate() - birthDate.getDate();

  if (days < 0) {
    months -= 1;
    const prevMonth = new Date(endDate.getFullYear(), endDate.getMonth(), 0);
    days += prevMonth.getDate();
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }

  const parts: string[] = [];
  if (years > 0) parts.push(`${years} ${years === 1 ? "year" : "years"}`);
  if (months > 0) parts.push(`${months} ${months === 1 ? "month" : "months"}`);
  if (days > 0) parts.push(`${days} ${days === 1 ? "day" : "days"}`);
  if (parts.length === 0) return "Today is your birthday! 🎉";
  return parts.join(", ");
}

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

export function DaysCalculator() {
  const [mode, setMode] = useState<Mode>("range");
  const [dateFormat, setDateFormat] = useState<DateFormat>("MDY");

  // Range state
  const [startP1, setStartP1] = useState("");
  const [startP2, setStartP2] = useState("");
  const [startYYYY, setStartYYYY] = useState("");
  const [endP1, setEndP1] = useState("");
  const [endP2, setEndP2] = useState("");
  const [endYYYY, setEndYYYY] = useState("");

  // Age state
  const [birthP1, setBirthP1] = useState("");
  const [birthP2, setBirthP2] = useState("");
  const [birthYYYY, setBirthYYYY] = useState("");
  const [useSpecificEnd, setUseSpecificEnd] = useState(false);
  const [ageEndP1, setAgeEndP1] = useState("");
  const [ageEndP2, setAgeEndP2] = useState("");
  const [ageEndYYYY, setAgeEndYYYY] = useState("");

  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const calculateRange = () => {
    setError(null);
    setResult(null);

    const start = parseDateParts(startP1, startP2, startYYYY, dateFormat);
    const end = parseDateParts(endP1, endP2, endYYYY, dateFormat);

    if (!start) {
      setError("Invalid start date. Please fill in all date fields correctly.");
      return;
    }
    if (!end) {
      setError("Invalid end date. Please fill in all date fields correctly.");
      return;
    }

    const diffMs = end.getTime() - start.getTime();
    const diffDays = Math.round(Math.abs(diffMs) / (1000 * 60 * 60 * 24));
    setResult(formatDateResult(diffDays));
  };

  const calculateAge = () => {
    setError(null);
    setResult(null);

    const birth = parseDateParts(birthP1, birthP2, birthYYYY, dateFormat);
    if (!birth) {
      setError("Invalid birth date. Please fill in all date fields correctly.");
      return;
    }

    let endDate: Date;
    if (useSpecificEnd) {
      const customEnd = parseDateParts(
        ageEndP1,
        ageEndP2,
        ageEndYYYY,
        dateFormat,
      );
      if (!customEnd) {
        setError("Invalid end date. Please fill in all date fields correctly.");
        return;
      }
      endDate = customEnd;
    } else {
      endDate = new Date();
      endDate.setHours(0, 0, 0, 0);
    }

    if (birth > endDate) {
      setError("Birth date cannot be after the end date.");
      return;
    }

    setResult(formatAge(birth, endDate));
  };

  const reset = () => {
    setStartP1("");
    setStartP2("");
    setStartYYYY("");
    setEndP1("");
    setEndP2("");
    setEndYYYY("");
    setBirthP1("");
    setBirthP2("");
    setBirthYYYY("");
    setAgeEndP1("");
    setAgeEndP2("");
    setAgeEndYYYY("");
    setUseSpecificEnd(false);
    setResult(null);
    setError(null);
  };

  const formatLabel = dateFormat === "MDY" ? "MM/DD/YYYY" : "DD/MM/YYYY";

  return (
    <div className="space-y-4" data-ocid="days.page">
      <div className="card-section space-y-4">
        {/* Header */}
        <div>
          <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <CalendarDays className="w-5 h-5 text-primary" aria-hidden="true" />
            Days Calculator
          </h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            Calculate days between two dates, or calculate your age.
          </p>
        </div>

        {/* Date format selector */}
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Date Format
          </p>
          <div className="flex gap-4" data-ocid="days.format_selector">
            {(
              [
                ["MDY", "MM/DD/YYYY"],
                ["DMY", "DD/MM/YYYY"],
              ] as [DateFormat, string][]
            ).map(([val, label]) => (
              <label
                key={val}
                className="flex items-center gap-2 cursor-pointer text-sm"
                data-ocid={`days.format_${val.toLowerCase()}_radio`}
              >
                <input
                  type="radio"
                  name="days-date-format"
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

        {/* Mode toggle */}
        <div
          className="flex gap-2 p-1 bg-muted rounded-lg"
          data-ocid="days.mode_toggle"
        >
          <button
            type="button"
            onClick={() => {
              setMode("range");
              setResult(null);
              setError(null);
            }}
            data-ocid="days.range_tab"
            className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-smooth ${
              mode === "range"
                ? "bg-card text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Date Range
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("age");
              setResult(null);
              setError(null);
            }}
            data-ocid="days.age_tab"
            className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-smooth ${
              mode === "age"
                ? "bg-card text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Age Calculator
          </button>
        </div>

        {/* Range fields */}
        {mode === "range" && (
          <div className="grid grid-cols-2 gap-3">
            <DateInput
              label="Start Date"
              p1Id="days-start-p1"
              p2Id="days-start-p2"
              yyyyId="days-start-yyyy"
              p1={startP1}
              p2={startP2}
              yyyy={startYYYY}
              format={dateFormat}
              onP1={setStartP1}
              onP2={setStartP2}
              onYYYY={setStartYYYY}
              ocidPrefix="days.start"
            />
            <DateInput
              label="End Date"
              p1Id="days-end-p1"
              p2Id="days-end-p2"
              yyyyId="days-end-yyyy"
              p1={endP1}
              p2={endP2}
              yyyy={endYYYY}
              format={dateFormat}
              onP1={setEndP1}
              onP2={setEndP2}
              onYYYY={setEndYYYY}
              ocidPrefix="days.end"
            />
          </div>
        )}

        {/* Age fields */}
        {mode === "age" && (
          <div className="space-y-3">
            <DateInput
              label="Date of Birth"
              p1Id="days-birth-p1"
              p2Id="days-birth-p2"
              yyyyId="days-birth-yyyy"
              p1={birthP1}
              p2={birthP2}
              yyyy={birthYYYY}
              format={dateFormat}
              onP1={setBirthP1}
              onP2={setBirthP2}
              onYYYY={setBirthYYYY}
              ocidPrefix="days.birth"
            />

            {/* Today indicator */}
            {!useSpecificEnd && (
              <div className="flex items-center gap-2 px-3 py-2 rounded-md bg-muted/60 border border-border">
                <span className="text-xs text-muted-foreground">
                  Age as of today:
                </span>
                <span className="text-xs font-semibold text-foreground">
                  {formatTodayDisplay()}
                </span>
              </div>
            )}

            {/* Checkbox */}
            <label
              className="flex items-center gap-2.5 cursor-pointer"
              data-ocid="days.specific_range_checkbox"
            >
              <input
                type="checkbox"
                checked={useSpecificEnd}
                onChange={(e) => {
                  setUseSpecificEnd(e.target.checked);
                  setResult(null);
                  setError(null);
                }}
                className="accent-primary w-4 h-4 rounded"
              />
              <span className="text-sm text-foreground">
                Track age in specific range
              </span>
            </label>

            {/* Custom end date */}
            {useSpecificEnd && (
              <DateInput
                label="End Date"
                p1Id="days-age-end-p1"
                p2Id="days-age-end-p2"
                yyyyId="days-age-end-yyyy"
                p1={ageEndP1}
                p2={ageEndP2}
                yyyy={ageEndYYYY}
                format={dateFormat}
                onP1={setAgeEndP1}
                onP2={setAgeEndP2}
                onYYYY={setAgeEndYYYY}
                ocidPrefix="days.age_end"
              />
            )}
          </div>
        )}

        <p className="text-xs text-muted-foreground -mt-1">
          Format: <span className="font-mono">{formatLabel}</span>
        </p>

        {/* Error */}
        {error && (
          <p
            className="text-sm text-destructive bg-destructive/8 border border-destructive/20 rounded-md px-3 py-2"
            data-ocid="days.error_state"
          >
            {error}
          </p>
        )}

        {/* Action */}
        <div className="flex gap-2">
          <button
            type="button"
            className="btn-primary flex-1 py-3 text-base font-semibold rounded-lg"
            onClick={mode === "range" ? calculateRange : calculateAge}
            data-ocid="days.submit_button"
          >
            {mode === "range" ? "Calculate Days" : "Calculate Age"}
          </button>
          {(startP1 || endP1 || birthP1 || result) && (
            <button
              type="button"
              className="btn-secondary px-4 py-3 rounded-lg"
              onClick={reset}
              data-ocid="days.reset_button"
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
            data-ocid="days.success_state"
          >
            <p className="text-sm text-muted-foreground">
              {mode === "range" ? "Difference" : "Age"}
            </p>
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
            01/01/2023 → 12/31/2023 ={" "}
            <span className="text-foreground font-medium">364 days</span>
          </li>
          <li>
            Born 03/10/2001 → Age:{" "}
            <span className="text-foreground font-medium">
              25 years, 1 month, 17 days
            </span>
          </li>
        </ul>
      </div>
    </div>
  );
}
