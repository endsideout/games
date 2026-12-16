/* © 2026 EndsideOut, Inc. All rights reserved. */
// Accessibility: labels tied to fields, required fields marked in text, autocomplete tokens (WCAG 1.3.5),
// and errors shown as text next to each field and announced, with a hint on how to fix them
// (WCAG 3.3.1, 3.3.2, 3.3.3). Field borders and focus rings meet 3:1 (WCAG 1.4.11).
import React, { useRef, useState } from "react";

export interface PlayerProfileValues {
  name: string;
  grade: string;
  teacherName: string;
  schoolName: string;
}

interface PlayerProfileFormProps {
  initialValues?: Partial<PlayerProfileValues>;
  onSubmit: (values: PlayerProfileValues) => void;
  submitLabel?: string;
}

type FieldKey = keyof PlayerProfileValues;
type Errors = Partial<Record<FieldKey, string>>;

const FIELD_IDS: Record<FieldKey, string> = {
  name: "player-name",
  grade: "player-grade",
  teacherName: "player-teacher",
  schoolName: "player-school",
};

const FIELD_ORDER: FieldKey[] = ["name", "grade", "teacherName", "schoolName"];

export function validatePlayerProfile(values: PlayerProfileValues): Errors {
  const errors: Errors = {};
  if (!values.name.trim()) errors.name = "Enter your name, for example Maya Lee.";
  if (!values.grade) errors.grade = "Choose your grade from the list.";
  if (!values.teacherName.trim()) errors.teacherName = "Enter your teacher's name, for example Ms. Brown.";
  if (!values.schoolName) errors.schoolName = "Choose your school from the list.";
  return errors;
}

const fieldClass = (hasError: boolean): string =>
  `w-full rounded-xl border-2 px-4 py-3 bg-white focus:outline-none focus:ring-4 focus:ring-blue-700/60 focus:border-blue-700 ${
    hasError ? "border-red-700" : "border-gray-500"
  }`;

export function PlayerProfileForm({
  initialValues,
  onSubmit,
  submitLabel = "Continue to Game",
}: PlayerProfileFormProps): React.JSX.Element {
  const gradeOptions = ["1", "2", "3", "4", "5", "6", "7", "8"] as const;
  const schoolOptions = [
    "Graceland Park",
    "Windsor Hill",
    "Katherine Johnson Global Academy",
    "Arundel",
  ] as const;
  const [name, setName] = useState(initialValues?.name ?? "");
  const [grade, setGrade] = useState(initialValues?.grade ?? "");
  const [teacherName, setTeacherName] = useState(initialValues?.teacherName ?? "");
  const [schoolName, setSchoolName] = useState(initialValues?.schoolName ?? "");
  const [errors, setErrors] = useState<Errors>({});
  const [submitted, setSubmitted] = useState(false);
  const summaryRef = useRef<HTMLDivElement>(null);

  const values: PlayerProfileValues = { name, grade, teacherName, schoolName };

  // Once the player has tried to submit, keep the messages up to date as they fix each field
  const update = (key: FieldKey, value: string, set: (v: string) => void): void => {
    set(value);
    if (submitted) setErrors(validatePlayerProfile({ ...values, [key]: value }));
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const found = validatePlayerProfile(values);
    setSubmitted(true);
    setErrors(found);
    const first = FIELD_ORDER.find((key) => found[key]);
    if (first) {
      // Move focus to the first field that needs fixing; the summary above is announced as an alert
      document.getElementById(FIELD_IDS[first])?.focus();
      return;
    }
    onSubmit({ ...values, name: name.trim(), teacherName: teacherName.trim() });
  };

  const errorCount = FIELD_ORDER.filter((key) => errors[key]).length;

  const describedBy = (key: FieldKey, hintId?: string): string | undefined =>
    [hintId, errors[key] ? `${FIELD_IDS[key]}-error` : undefined].filter(Boolean).join(" ") || undefined;

  const errorText = (field: FieldKey): React.JSX.Element | null =>
    errors[field] ? (
      <p id={`${FIELD_IDS[field]}-error`} className="mt-1 text-sm font-semibold text-red-700">
        <span aria-hidden="true">⚠ </span>
        {errors[field]}
      </p>
    ) : null;

  const label = (field: FieldKey, children: string): React.JSX.Element => (
    <label htmlFor={FIELD_IDS[field]} className="block text-sm font-semibold text-gray-700 mb-1">
      {children} <span className="font-normal text-gray-600">(required)</span>
    </label>
  );

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="w-full max-w-xl bg-white/95 rounded-3xl shadow-2xl border-4 border-blue-300 p-8"
      data-testid="player-profile-form"
      aria-describedby="player-profile-intro"
    >
      <h1 className="text-3xl font-bold text-blue-700 mb-2">
        Before you start
      </h1>
      <p id="player-profile-intro" className="text-gray-700 mb-6">
        Please fill in these details to continue to the game. All fields are required.
      </p>

      <div ref={summaryRef} role="alert" data-testid="player-profile-errors">
        {errorCount > 0 && (
          <div className="mb-5 rounded-xl border-2 border-red-700 bg-red-50 px-4 py-3 text-red-800">
            <p className="font-bold">
              {errorCount === 1 ? "1 field needs fixing:" : `${errorCount} fields need fixing:`}
            </p>
            <ul className="list-disc pl-5 text-sm">
              {FIELD_ORDER.filter((key) => errors[key]).map((key) => (
                <li key={key}>
                  <a href={`#${FIELD_IDS[key]}`} className="underline" onClick={(e) => {
                    e.preventDefault();
                    document.getElementById(FIELD_IDS[key])?.focus();
                  }}>
                    {errors[key]}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="space-y-4">
        <div>
          {label("name", "Student Name")}
          <input
            id={FIELD_IDS.name}
            name="name"
            type="text"
            autoComplete="name"
            value={name}
            onChange={(e) => update("name", e.target.value, setName)}
            required
            aria-required="true"
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={describedBy("name")}
            data-testid="player-name-input"
            className={fieldClass(!!errors.name)}
          />
          {errorText("name")}
        </div>

        <div>
          {label("grade", "Grade")}
          <select
            id={FIELD_IDS.grade}
            name="grade"
            autoComplete="off"
            value={grade}
            onChange={(e) => update("grade", e.target.value, setGrade)}
            required
            aria-required="true"
            aria-invalid={errors.grade ? true : undefined}
            aria-describedby={describedBy("grade")}
            data-testid="player-grade-input"
            className={fieldClass(!!errors.grade)}
          >
            <option value="" disabled>
              Select grade
            </option>
            {gradeOptions.map((option) => (
              <option key={option} value={option}>
                Grade {option}
              </option>
            ))}
          </select>
          {errorText("grade")}
        </div>

        <div>
          {label("teacherName", "Teacher Name")}
          <input
            id={FIELD_IDS.teacherName}
            name="teacher"
            type="text"
            autoComplete="off"
            value={teacherName}
            onChange={(e) => update("teacherName", e.target.value, setTeacherName)}
            required
            aria-required="true"
            aria-invalid={errors.teacherName ? true : undefined}
            aria-describedby={describedBy("teacherName")}
            data-testid="player-teacher-input"
            className={fieldClass(!!errors.teacherName)}
          />
          {errorText("teacherName")}
        </div>

        <div>
          {label("schoolName", "School Name")}
          <select
            id={FIELD_IDS.schoolName}
            name="organization"
            autoComplete="organization"
            value={schoolName}
            onChange={(e) => update("schoolName", e.target.value, setSchoolName)}
            required
            aria-required="true"
            aria-invalid={errors.schoolName ? true : undefined}
            aria-describedby={describedBy("schoolName")}
            data-testid="player-school-input"
            className={fieldClass(!!errors.schoolName)}
          >
            <option value="" disabled>
              Select school
            </option>
            {schoolOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          {errorText("schoolName")}
        </div>
      </div>

      <button
        type="submit"
        data-testid="player-profile-submit"
        className="w-full mt-7 py-3 rounded-xl text-white font-bold bg-gradient-to-r from-blue-600 to-purple-600 hover:opacity-90 transition-opacity"
      >
        {submitLabel}
      </button>
    </form>
  );
}
