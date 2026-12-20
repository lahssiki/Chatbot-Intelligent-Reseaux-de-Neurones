export type Token = { t: string; c: string };

const KEYWORDS = new Set([
  "import", "from", "as", "def", "class", "return", "if", "elif", "else", "for",
  "while", "in", "with", "and", "or", "not", "is", "pass", "break", "continue",
  "True", "False", "None", "self", "super", "lambda", "raise", "try", "except",
]);

const BUILTINS = new Set([
  "print", "len", "range", "open", "list", "dict", "set", "sorted", "enumerate",
  "copy", "torch", "nn", "optim", "F", "random", "int", "float", "str", "round",
  "min", "max", "sum", "abs", "value", "map", "get", "append", "read", "strip",
  "split", "splitlines", "deepcopy", "manual_seed", "zeros", "ones", "arange",
]);

const C = {
  kw: "#7C3AED",
  str: "#0E7490",
  com: "#94A3B8",
  num: "#B45309",
  bi: "#2563EB",
  id: "#0F172A",
  op: "#64748B",
};

export function highlightPython(code: string): Token[][] {
  return code.split("\n").map((line) => {
    const tokens: Token[] = [];
    let i = 0;

    while (i < line.length) {
      const ch = line[i];

      if (ch === "#") {
        tokens.push({ t: line.slice(i), c: C.com });
        break;
      }

      if (ch === '"' || ch === "'") {
        let j = i + 1;
        while (j < line.length && line[j] !== ch) {
          if (line[j] === "\\") j++;
          j++;
        }
        tokens.push({ t: line.slice(i, Math.min(j + 1, line.length)), c: C.str });
        i = j + 1;
        continue;
      }

      if (/[0-9]/.test(ch)) {
        let j = i;
        while (j < line.length && /[0-9._]/.test(line[j])) j++;
        tokens.push({ t: line.slice(i, j), c: C.num });
        i = j;
        continue;
      }

      if (/[A-Za-z_]/.test(ch)) {
        let j = i;
        while (j < line.length && /[A-Za-z0-9_]/.test(line[j])) j++;
        const word = line.slice(i, j);
        const color = KEYWORDS.has(word)
          ? C.kw
          : BUILTINS.has(word)
            ? C.bi
            : C.id;
        tokens.push({ t: word, c: color });
        i = j;
        continue;
      }

      if (/[+\-*/%=<>!&|^~]/.test(ch)) {
        tokens.push({ t: ch, c: C.op });
        i++;
        continue;
      }

      tokens.push({ t: ch, c: C.op });
      i++;
    }

    return tokens;
  });
}
