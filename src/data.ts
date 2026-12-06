export type CategoryId = "random" | "generator" | "developer" | "text" | "security";

export type ToolDefinition = {
  id: string;
  name: string;
  category: CategoryId;
  description: string;
  shortDescription: string;
  icon: string;
  keywords: string[];
  popular?: boolean;
};

export const categories: { id: CategoryId; name: string; slug: string; description: string; icon: string }[] = [
  { id: "random", name: "Random Tools", slug: "random-tools", description: "Make fair, casual random selections, teams, numbers and game results.", icon: "Dices" },
  { id: "generator", name: "Generator Tools", slug: "generator-tools", description: "Generate useful content, dates, colors, QR codes and quick utilities.", icon: "WandSparkles" },
  { id: "developer", name: "Developer Tools", slug: "developer-tools", description: "Format, validate, encode and convert data right in your browser.", icon: "Code2" },
  { id: "text", name: "Text Tools", slug: "text-tools", description: "Count, clean, compare, sort and transform text in seconds.", icon: "Type" },
  { id: "security", name: "Security Tools", slug: "security-tools", description: "Create stronger passwords and inspect password characteristics privately.", icon: "ShieldCheck" }
];

export const tools: ToolDefinition[] = [
  { id: "random-team-generator", name: "Random Team Generator", category: "random", description: "Split a list of people into balanced teams in seconds. Shuffle assignments, regenerate, copy or export the result.", shortDescription: "Create balanced teams instantly.", icon: "UsersRound", keywords: ["teams", "groups", "classroom", "sports"], popular: true },
  { id: "random-name-picker", name: "Random Name Picker", category: "random", description: "Pick one or several winners from a list. Paste names, draw without repeats, and optionally remove winners.", shortDescription: "Pick names and winners fairly.", icon: "UserRound", keywords: ["winner", "raffle", "draw", "names"], popular: true },
  { id: "random-number-generator", name: "Random Number Generator", category: "random", description: "Generate random integers inside a range, with optional unique values and one-click copying.", shortDescription: "Generate numbers in a custom range.", icon: "Hash", keywords: ["integer", "range", "lottery"], popular: true },
  { id: "coin-flip", name: "Coin Flip", category: "random", description: "Flip a virtual coin for a quick heads-or-tails decision. Review the results from your current session.", shortDescription: "Flip heads or tails.", icon: "Coins", keywords: ["heads", "tails", "decision"] },
  { id: "dice-roller", name: "Dice Roller", category: "random", description: "Roll one or more standard or custom-sided dice and see each result plus the total.", shortDescription: "Roll dice with custom options.", icon: "Dices", keywords: ["dice", "d6", "d20", "game"] },
  { id: "random-wheel", name: "Random Wheel", category: "random", description: "Add your own options and spin a wheel to select one at random. Remove entries or reset the wheel.", shortDescription: "Spin a wheel to choose an option.", icon: "CircleDot", keywords: ["wheel", "picker", "decision"] },

  { id: "lorem-ipsum-generator", name: "Lorem Ipsum Generator", category: "generator", description: "Create placeholder paragraphs for mockups, layouts and prototypes, with adjustable length.", shortDescription: "Generate clean placeholder text.", icon: "FileText", keywords: ["lorem", "placeholder", "dummy text"] },
  { id: "random-date-generator", name: "Random Date Generator", category: "generator", description: "Generate random dates between two dates, with a configurable number of results.", shortDescription: "Generate dates between two limits.", icon: "CalendarDays", keywords: ["date", "calendar"] },
  { id: "random-color-generator", name: "Random Color Generator", category: "generator", description: "Generate random colors and view their HEX, RGB and HSL values for design mockups, palettes and quick color experiments.", shortDescription: "Generate colors and copy HEX, RGB or HSL values.", icon: "Palette", keywords: ["color", "hex", "rgb", "hsl"] },
  { id: "qr-code-generator", name: "QR Code Generator", category: "generator", description: "Turn text or a URL into a downloadable QR code. Generation happens locally in your browser.", shortDescription: "Create QR codes for text or URLs.", icon: "QrCode", keywords: ["qr", "barcode", "url"], popular: true },
  { id: "hash-generator", name: "Hash Generator", category: "generator", description: "Generate SHA-1, SHA-256, SHA-384 or SHA-512 digests using the browser Web Crypto API.", shortDescription: "Create SHA hash digests locally.", icon: "Fingerprint", keywords: ["sha", "digest", "checksum"] },
  { id: "timestamp-converter", name: "Timestamp Converter", category: "generator", description: "Convert Unix timestamps and readable dates. See seconds, milliseconds, UTC and local time.", shortDescription: "Convert timestamps and dates.", icon: "Clock3", keywords: ["unix", "epoch", "time"] },
  { id: "stopwatch", name: "Stopwatch", category: "generator", description: "Measure elapsed time with start, pause, resume, lap and reset controls.", shortDescription: "Track elapsed time and laps.", icon: "Timer", keywords: ["stopwatch", "lap", "time"] },
  { id: "countdown-timer", name: "Countdown Timer", category: "generator", description: "Set a duration and count down to zero with pause, resume and reset controls.", shortDescription: "Count down from a custom duration.", icon: "Hourglass", keywords: ["countdown", "timer"] },

  { id: "uuid-generator", name: "UUID Generator", category: "developer", description: "Generate UUID version 4 or time-ordered version 7 identifiers using browser cryptography.", shortDescription: "Generate UUIDs in your browser.", icon: "Fingerprint", keywords: ["guid", "uuid", "identifier"], popular: true },
  { id: "uuid-validator", name: "UUID Validator", category: "developer", description: "Check whether a value is a valid UUID and identify its version and variant.", shortDescription: "Validate UUID format and version.", icon: "BadgeCheck", keywords: ["guid", "uuid", "validate"] },
  { id: "json-formatter", name: "JSON Formatter", category: "developer", description: "Format, beautify or minify JSON with configurable indentation and copy or download the result.", shortDescription: "Format and minify JSON data.", icon: "Braces", keywords: ["json", "beautify", "minify"], popular: true },
  { id: "json-validator", name: "JSON Validator", category: "developer", description: "Validate JSON syntax and inspect clear parsing errors without sending your data anywhere.", shortDescription: "Check JSON syntax and errors.", icon: "FileCheck2", keywords: ["json", "syntax", "validate"] },
  { id: "json-to-csv", name: "JSON to CSV", category: "developer", description: "Convert an array of JSON objects into a CSV file, including safe quoting and downloadable output.", shortDescription: "Convert JSON arrays into CSV.", icon: "Table", keywords: ["json", "csv", "convert"] },
  { id: "text-encoder-decoder", name: "Text Encoder & Decoder", category: "developer", description: "Encode or decode Base64 and URL-safe text. Encoding is not encryption.", shortDescription: "Encode and decode Base64 or URLs.", icon: "Binary", keywords: ["base64", "url", "encode", "decode"] },

  { id: "word-counter", name: "Word Counter", category: "text", description: "Count words, characters, characters without spaces, lines and reading time as you type.", shortDescription: "Count words and characters.", icon: "AlignLeft", keywords: ["words", "writing", "count"], popular: true },
  { id: "character-counter", name: "Character Counter", category: "text", description: "Count characters with and without spaces, and inspect line and word totals.", shortDescription: "Measure text length precisely.", icon: "TextCursorInput", keywords: ["characters", "limit", "count"] },
  { id: "sentence-counter", name: "Sentence Counter", category: "text", description: "Count sentences, words and average sentence length in a block of text.", shortDescription: "Count sentences and average length.", icon: "Quote", keywords: ["sentences", "writing"] },
  { id: "case-converter", name: "Case Converter", category: "text", description: "Transform text into sentence, title, camel, Pascal, snake, kebab, upper or lower case.", shortDescription: "Convert text into useful cases.", icon: "CaseUpper", keywords: ["case", "camel", "snake", "title"] },
  { id: "uppercase-converter", name: "Uppercase Converter", category: "text", description: "Convert every letter in your text to uppercase while preserving punctuation and spacing.", shortDescription: "Convert text to uppercase.", icon: "ALargeSmall", keywords: ["uppercase", "capital letters"] },
  { id: "lowercase-converter", name: "Lowercase Converter", category: "text", description: "Convert every letter in your text to lowercase while preserving punctuation and spacing.", shortDescription: "Convert text to lowercase.", icon: "ALargeSmall", keywords: ["lowercase"] },
  { id: "title-case-converter", name: "Title Case Converter", category: "text", description: "Capitalize the main words in a title and keep common short words lowercase where appropriate.", shortDescription: "Capitalize titles consistently.", icon: "Heading", keywords: ["title case", "capitalize"] },
  { id: "remove-duplicate-lines", name: "Remove Duplicate Lines", category: "text", description: "Remove repeated lines from text while keeping the first occurrence and original order.", shortDescription: "Clean repeated lines from text.", icon: "ListMinus", keywords: ["deduplicate", "lines"] },
  { id: "remove-extra-spaces", name: "Remove Extra Spaces", category: "text", description: "Trim lines and collapse repeated spaces or tabs to make text easier to read.", shortDescription: "Clean repeated spaces and tabs.", icon: "AlignJustify", keywords: ["whitespace", "trim", "clean"] },
  { id: "text-reverser", name: "Text Reverser", category: "text", description: "Reverse characters in your text while keeping Unicode characters intact.", shortDescription: "Reverse text character by character.", icon: "Repeat", keywords: ["reverse", "flip"] },
  { id: "line-sorter", name: "Line Sorter", category: "text", description: "Sort lines alphabetically in ascending or descending order, with optional case sensitivity.", shortDescription: "Sort lines alphabetically.", icon: "ArrowDownAZ", keywords: ["sort", "alphabetical"] },
  { id: "text-comparison", name: "Text Comparison", category: "text", description: "Compare two text blocks and see matching or changed lines side by side.", shortDescription: "Compare two blocks of text.", icon: "Columns2", keywords: ["diff", "compare"] },

  { id: "password-generator", name: "Password Generator", category: "security", description: "Create random passwords with adjustable length, character sets and ambiguous-character exclusions.", shortDescription: "Create strong random passwords.", icon: "LockKeyhole", keywords: ["password", "secure", "random"], popular: true },
  { id: "password-strength-checker", name: "Password Strength Checker", category: "security", description: "Inspect password length and character variety locally, without sending or storing the password.", shortDescription: "Check password characteristics privately.", icon: "ShieldCheck", keywords: ["password", "strength", "privacy"] }
];

export const toolById = (id: string) => tools.find((tool) => tool.id === id);
export const categoryById = (id: string) => categories.find((category) => category.id === id);
export const categoryBySlug = (slug: string) => categories.find((category) => category.slug === slug);
export const toolsInCategory = (id: CategoryId) => tools.filter((tool) => tool.category === id);
