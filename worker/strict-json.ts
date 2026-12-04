// A strict JSON reader for request bodies. Unlike JSON.parse it refuses an object that repeats a key, and it
// refuses nesting deeper than a few levels, so a crafted body cannot hide a second value or slow the Worker.
// Objects are made without a prototype, so a key such as "__proto__" is only ever data.

export type JsonValue = null | boolean | number | string | readonly JsonValue[] | { readonly [key: string]: JsonValue };
export type StrictJsonResult = { readonly ok: true; readonly value: JsonValue } | { readonly ok: false };

const MAX_DEPTH = 6;
const NUMBER_PATTERN = /^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/;
const WHITESPACE = new Set([' ', '\t', '\n', '\r']);

class Refusal extends Error {}

class Reader {
  private position = 0;
  private readonly text: string;
  constructor(text: string) {
    this.text = text;
  }

  readDocument(): JsonValue {
    const value = this.readValue(0);
    this.skipWhitespace();
    if (this.position !== this.text.length) throw new Refusal();
    return value;
  }

  private skipWhitespace(): void {
    while (this.position < this.text.length && WHITESPACE.has(this.text.charAt(this.position))) this.position++;
  }

  private readValue(depth: number): JsonValue {
    if (depth > MAX_DEPTH) throw new Refusal();
    this.skipWhitespace();
    const next = this.text.charAt(this.position);
    if (next === '{') return this.readObject(depth);
    if (next === '[') return this.readArray(depth);
    if (next === '"') return this.readString();
    if (this.text.startsWith('true', this.position)) { this.position += 4; return true; }
    if (this.text.startsWith('false', this.position)) { this.position += 5; return false; }
    if (this.text.startsWith('null', this.position)) { this.position += 4; return null; }
    const numberText = NUMBER_PATTERN.exec(this.text.slice(this.position))?.[0];
    if (numberText === undefined) throw new Refusal();
    this.position += numberText.length;
    return Number(numberText);
  }

  private readObject(depth: number): JsonValue {
    this.position++; // {
    const members = Object.create(null) as Record<string, JsonValue>;
    this.skipWhitespace();
    if (this.text.charAt(this.position) === '}') { this.position++; return members; }
    for (;;) {
      this.skipWhitespace();
      if (this.text.charAt(this.position) !== '"') throw new Refusal();
      const key = this.readString();
      if (Object.hasOwn(members, key)) throw new Refusal(); // a repeated key
      this.skipWhitespace();
      if (this.text.charAt(this.position) !== ':') throw new Refusal();
      this.position++;
      members[key] = this.readValue(depth + 1);
      this.skipWhitespace();
      const separator = this.text.charAt(this.position++);
      if (separator === '}') return members;
      if (separator !== ',') throw new Refusal();
    }
  }

  private readArray(depth: number): JsonValue {
    this.position++; // [
    const items: JsonValue[] = [];
    this.skipWhitespace();
    if (this.text.charAt(this.position) === ']') { this.position++; return items; }
    for (;;) {
      items.push(this.readValue(depth + 1));
      this.skipWhitespace();
      const separator = this.text.charAt(this.position++);
      if (separator === ']') return items;
      if (separator !== ',') throw new Refusal();
    }
  }

  private readString(): string {
    const start = this.position;
    this.position++; // opening quote
    for (;;) {
      if (this.position >= this.text.length) throw new Refusal();
      const character = this.text.charAt(this.position);
      if (character === '"') break;
      if (character < ' ') throw new Refusal(); // raw control characters are not allowed inside a string
      this.position += character === '\\' ? 2 : 1;
    }
    this.position++; // closing quote
    // The slice is a complete JSON string literal, so JSON.parse checks the escapes for us.
    try {
      const parsed: unknown = JSON.parse(this.text.slice(start, this.position));
      if (typeof parsed !== 'string') throw new Refusal();
      return parsed;
    } catch {
      throw new Refusal();
    }
  }
}

export function parseStrictJson(text: string): StrictJsonResult {
  try {
    return { ok: true, value: new Reader(text).readDocument() };
  } catch {
    return { ok: false };
  }
}
