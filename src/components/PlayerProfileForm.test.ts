/* © 2026 EndsideOut, Inc. All rights reserved. */
import { describe, expect, it } from "vitest";
import { validatePlayerProfile } from "./PlayerProfileForm";

const valid = { name: "Maya Lee", grade: "3", teacherName: "Ms. Brown", schoolName: "Arundel" };

describe("validatePlayerProfile", () => {
  it("accepts a complete profile", () => {
    expect(validatePlayerProfile(valid)).toEqual({});
  });

  it("says how to fix each missing field", () => {
    expect(validatePlayerProfile({ name: "", grade: "", teacherName: "", schoolName: "" })).toEqual({
      name: "Enter your name, for example Maya Lee.",
      grade: "Choose your grade from the list.",
      teacherName: "Enter your teacher's name, for example Ms. Brown.",
      schoolName: "Choose your school from the list.",
    });
  });

  it("treats names made only of spaces as missing", () => {
    const errors = validatePlayerProfile({ ...valid, name: "   ", teacherName: "\t" });
    expect(Object.keys(errors).sort()).toEqual(["name", "teacherName"]);
  });
});
