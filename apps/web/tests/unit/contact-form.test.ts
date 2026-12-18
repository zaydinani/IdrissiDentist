import { describe, expect, it } from "vitest";
import { contactErrors, contactFromFormData, validateContact } from "@/lib/forms/contact";

function form(values: Record<string, string>) {
  const fd = new FormData();
  for (const [k, v] of Object.entries(values)) fd.set(k, v);
  return fd;
}

const valid = {
  fullName: "Nadia El Amrani",
  phone: "06 12 34 56 78",
  message: "Do you see children on Saturdays?",
  consent: "on",
  startedAt: "1700000000000",
  topic: "children",
};

describe("contact form validation", () => {
  it("accepts a complete form and leaves email optional", () => {
    const result = validateContact(form(valid));
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.phone).toBe("0612345678");
      expect(result.data.email).toBeUndefined();
      expect(result.data.topic).toBe("children");
    }
  });

  it("maps each problem to one message key per field", () => {
    const result = validateContact(
      form({ ...valid, fullName: "", phone: "123", email: "nope", consent: "" }),
    );
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(contactErrors(result.error)).toEqual({
        fullName: "required",
        phone: "invalidPhone",
        email: "invalidEmail",
        consent: "required",
      });
    }
  });

  it("flags a message over 1000 characters as too long", () => {
    const result = validateContact(form({ ...valid, message: "a".repeat(1001) }));
    expect(result.success).toBe(false);
    if (!result.success) expect(contactErrors(result.error).message).toBe("tooLong");
  });

  it("rejects a filled honeypot", () => {
    expect(validateContact(form({ ...valid, website: "http://spam" })).success).toBe(false);
  });

  it("reads the consent checkbox as a boolean", () => {
    expect(contactFromFormData(form(valid)).consent).toBe(true);
    expect(contactFromFormData(form({ ...valid, consent: "" })).consent).toBe(false);
  });
});
