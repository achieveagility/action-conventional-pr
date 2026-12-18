import { describe, expect, it } from "vitest";
import { createPullRequestTitleValidator } from "./validator";

describe("createPullRequestTitleValidator", () => {
  it("accepts a valid title with default settings", () => {
    const validate = createPullRequestTitleValidator();

    expect(() => validate({ title: "feat: add logging" })).not.toThrow();
  });

  it.each([
    "move",
    "increase",
    "decrease",
    "export",
    "resolve",
    "force",
    "block",
    "exclude",
    "include",
    "use",
    "attribute",
    "expose",
    "support",
    "pass",
    "make",
    "retain",
    "raise",
    "lower",
    "split",
    "join",
    "snapshot",
    "restrict",
    "show",
    "hide",
    "count",
    "run",
    "allow",
    "deny",
    "finish",
    "group",
    "load",
    "start",
    "stop",
    "ungroup",
    "unload",
    "tag",
    "accept",
    "clarify",
    "configure",
    "convert",
    "explain",
    "generate",
    "prevent",
    "reject",
    "restore",
    "validate",
  ])("accepts '%s' as a default verb", (verb) => {
    const validate = createPullRequestTitleValidator();

    expect(() => validate({ title: `feat: ${verb} logging` })).not.toThrow();
  });

  it("throws when title is empty", () => {
    const validate = createPullRequestTitleValidator();

    expect(() => validate({ title: "" })).toThrow("Unable to validate PR title. title is empty.");
  });

  it("throws when title has leading whitespace", () => {
    const validate = createPullRequestTitleValidator();

    expect(() => validate({ title: " feat: add logging" })).toThrow(
      "PR title cannot have leading or trailing whitespace.",
    );
  });

  it("throws when title has trailing whitespace", () => {
    const validate = createPullRequestTitleValidator();

    expect(() => validate({ title: "feat: add logging " })).toThrow(
      "PR title cannot have leading or trailing whitespace.",
    );
  });

  it("throws when title does not have a subject separator", () => {
    const validate = createPullRequestTitleValidator();

    expect(() => validate({ title: "feat add logging" })).toThrow(
      "PR title must include a subject after ': '.",
    );
  });

  it("throws when subject is empty", () => {
    const validate = createPullRequestTitleValidator();

    expect(() => validate({ title: "feat: " })).toThrow("PR subject cannot be empty.");
  });

  it("throws when title contains uppercase by default", () => {
    const validate = createPullRequestTitleValidator();

    expect(() => validate({ title: "feat: Add logging" })).toThrow(
      "PR title must be all lowercase.",
    );
  });

  it("throws when type contains uppercase by default", () => {
    const validate = createPullRequestTitleValidator();

    expect(() => validate({ title: "CHORE: add logging" })).toThrow(
      "PR title must be all lowercase.",
    );
  });

  it("throws when scope contains uppercase by default", () => {
    const validate = createPullRequestTitleValidator();

    expect(() => validate({ title: "chore(API): add logging" })).toThrow(
      "PR title must be all lowercase.",
    );
  });

  it("allows uppercase when enforceLowercase is false", () => {
    const validate = createPullRequestTitleValidator({
      enforceLowercase: false,
    });

    expect(() => validate({ title: "feat: Add logging" })).not.toThrow();
  });

  it("throws when first word is not an allowed imperative verb", () => {
    const validate = createPullRequestTitleValidator();

    expect(() => validate({ title: "feat: ship logging" })).toThrow(
      "PR subject must start with an allowed imperative verb, for example: 'accept', 'add', 'adjust', 'allow', 'attribute', 'block', 'bump', 'change', 'clarify', 'clean', 'configure', 'convert', 'count', 'create', 'decrease', 'deny', 'disable', 'document', 'drop', 'enable', 'exclude', 'explain', 'export', 'expose', 'finish', 'fix', 'force', 'generate', 'group', 'hide', 'implement', 'improve', 'include', 'increase', 'introduce', 'join', 'load', 'lower', 'make', 'migrate', 'move', 'pass', 'prevent', 'raise', 'refactor', 'reject', 'remove', 'rename', 'replace', 'resolve', 'restore', 'restrict', 'retain', 'revert', 'run', 'show', 'simplify', 'snapshot', 'split', 'start', 'stop', 'support', 'tag', 'ungroup', 'unload', 'update', 'upgrade', 'use', 'validate'.",
    );
  });

  it("accepts custom verbs override", () => {
    const validate = createPullRequestTitleValidator({
      verbs: ["ship"],
    });

    expect(() => validate({ title: "feat: ship logging" })).not.toThrow();
  });

  it("accepts add-verbs additions", () => {
    const validate = createPullRequestTitleValidator({
      addVerbs: ["ship"],
    });

    expect(() => validate({ title: "feat: ship logging" })).not.toThrow();
  });

  it("deduplicates add-verbs against defaults", () => {
    const validate = createPullRequestTitleValidator({
      addVerbs: ["add", "ship", "ship"],
    });

    expect(() => validate({ title: "feat: add logging" })).not.toThrow();
    expect(() => validate({ title: "feat: ship logging" })).not.toThrow();
  });

  it("throws when verbs and add-verbs are both set", () => {
    expect(() =>
      createPullRequestTitleValidator({
        verbs: ["ship"],
        addVerbs: ["polish"],
      }),
    ).toThrow(
      "verbs and add-verbs cannot both be set. Use verbs to override or add-verbs to extend defaults.",
    );
  });

  it("accepts valid issue suffix when configured", () => {
    const validate = createPullRequestTitleValidator({
      issuePrefix: "abc-",
    });

    expect(() => validate({ title: "feat: add logging abc-123" })).not.toThrow();
  });

  it("accepts valid issue suffix for any configured prefix", () => {
    const validate = createPullRequestTitleValidator({
      issuePrefix: ["abc-", "foo-"],
    });

    expect(() => validate({ title: "feat: add logging abc-123" })).not.toThrow();
    expect(() => validate({ title: "feat: add logging foo-123" })).not.toThrow();
  });

  it("throws when subject has uppercase even with a valid issue suffix", () => {
    const validate = createPullRequestTitleValidator({
      issuePrefix: "abc-",
    });

    expect(() => validate({ title: "feat: Add logging abc-123" })).toThrow(
      "PR title must be all lowercase.",
    );
  });

  it("throws for zero-valued issue suffix when configured", () => {
    const validate = createPullRequestTitleValidator({
      issuePrefix: "abc-",
    });

    expect(() => validate({ title: "feat: add logging abc-0" })).toThrow(
      "Issue suffix is invalid. Expected 'abc-<positive-integer>' (for example abc-123).",
    );
  });

  it("throws for malformed issue suffix when configured", () => {
    const validate = createPullRequestTitleValidator({
      issuePrefix: "abc-",
    });

    expect(() => validate({ title: "feat: add logging abc-001" })).toThrow(
      "Issue suffix is invalid. Expected 'abc-<positive-integer>' (for example abc-123).",
    );
  });

  it("allows missing issue suffix when issue-prefix is configured and mode is optional", () => {
    const validate = createPullRequestTitleValidator({
      issuePrefix: "abc-",
    });

    expect(() => validate({ title: "feat: add logging" })).not.toThrow();
  });

  it("throws when issue-like suffix is used without issue-prefix by default", () => {
    const validate = createPullRequestTitleValidator();

    expect(() => validate({ title: "feat: add logging abc-123" })).toThrow(
      "Issue suffix is not allowed unless issue-unknown is true or issue-prefix is configured.",
    );
  });

  it("allows issue-like suffix without issue-prefix when issueUnknown is true", () => {
    const validate = createPullRequestTitleValidator({
      issueUnknown: true,
    });

    expect(() => validate({ title: "feat: add logging abc-123" })).not.toThrow();
    expect(() => validate({ title: "feat: add logging #123" })).not.toThrow();
  });

  it("throws when suffix uses a different issue format while issue-prefix is configured", () => {
    const validate = createPullRequestTitleValidator({
      issuePrefix: "abc-",
    });

    expect(() => validate({ title: "feat: add logging xyz-123" })).toThrow(
      "Issue suffix is invalid. Expected 'abc-<positive-integer>' (for example abc-123).",
    );
  });

  it("throws with combined expected formats when multiple issue prefixes are configured", () => {
    const validate = createPullRequestTitleValidator({
      issuePrefix: ["abc-", "foo-"],
    });

    expect(() => validate({ title: "feat: add logging xyz-123" })).toThrow(
      "Issue suffix is invalid. Expected one of: 'abc-<positive-integer>', 'foo-<positive-integer>'.",
    );
  });

  it("allows different issue format with configured issue-prefix when issueUnknown is true", () => {
    const validate = createPullRequestTitleValidator({
      issuePrefix: "abc-",
      issueUnknown: true,
    });

    expect(() => validate({ title: "feat: add logging xyz-123" })).not.toThrow();
  });

  it("requires issue suffix when issueMode is required with issue-prefix", () => {
    const validate = createPullRequestTitleValidator({
      issuePrefix: "abc-",
      issueMode: "required",
    });

    expect(() => validate({ title: "feat: add logging" })).toThrow(
      "Issue suffix is required by issue-mode 'required'.",
    );
  });

  it("accepts valid prefixed issue suffix when issueMode is required with issue-prefix", () => {
    const validate = createPullRequestTitleValidator({
      issuePrefix: "abc-",
      issueMode: "required",
    });

    expect(() => validate({ title: "feat: add logging abc-123" })).not.toThrow();
  });

  it("requires issue-like suffix when issueMode is required and issueUnknown is true", () => {
    const validate = createPullRequestTitleValidator({
      issueMode: "required",
      issueUnknown: true,
    });

    expect(() => validate({ title: "feat: add logging" })).toThrow(
      "Issue suffix is required by issue-mode 'required'.",
    );
    expect(() => validate({ title: "feat: add logging #123" })).not.toThrow();
  });

  it("throws on impossible issue configuration", () => {
    expect(() =>
      createPullRequestTitleValidator({
        issueMode: "required",
        issueUnknown: false,
      }),
    ).toThrow(
      "Invalid issue configuration. issue-mode 'required' needs issue-prefix or issue-unknown=true.",
    );
  });

  it("throws when subject ends with trailing punctuation by default", () => {
    const validate = createPullRequestTitleValidator();

    expect(() => validate({ title: "feat: add logging." })).toThrow(
      "PR subject cannot end with trailing punctuation.",
    );
  });

  it("allows trailing punctuation when trailingPunctuation is true", () => {
    const validate = createPullRequestTitleValidator({
      trailingPunctuation: true,
    });

    expect(() => validate({ title: "feat: add logging." })).not.toThrow();
  });

  it("throws on issue-prefix near-miss suffix by default", () => {
    const validate = createPullRequestTitleValidator({
      issuePrefix: "foo-",
    });

    expect(() => validate({ title: "chore: add logging foo123" })).toThrow(
      "Issue suffix is invalid. Expected 'foo-<positive-integer>' (for example foo-123).",
    );
  });

  it("allows issue-prefix near-miss suffix when issueNearMiss is true", () => {
    const validate = createPullRequestTitleValidator({
      issuePrefix: "foo-",
      issueNearMiss: true,
    });

    expect(() => validate({ title: "chore: add logging foo123" })).not.toThrow();
  });

  it("accepts multiple issue prefixes from a plain string array", () => {
    const validate = createPullRequestTitleValidator({
      issuePrefix: ["foo-", "bar-"],
      issueMode: "required",
    });

    expect(() => validate({ title: "chore: add logging bar-123" })).not.toThrow();
  });

  it("throws when title contains repeated spaces", () => {
    const validate = createPullRequestTitleValidator();

    expect(() => validate({ title: "chore:    add logging" })).toThrow(
      "PR title cannot contain repeated spaces.",
    );
    expect(() => validate({ title: "chore: add   logging" })).toThrow(
      "PR title cannot contain repeated spaces.",
    );
  });
});
