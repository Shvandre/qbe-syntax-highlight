;; QBE highlight queries

(comment) @comment

[
  "data"
  "function"
  "export"
  "call"
  "phi"
  "jmp"
  "jnz"
  "ret"
] @keyword

["{" "}" "(" ")" ","] @punctuation.delimiter
["=" "+"] @operator

(baseType) @type
(extType) @type
(abiType) @type

(globSymbol) @constant
(localSymbol) @variable
(label) @label

(ident) @function.builtin

(decimalNumber) @number
(decimalPositiveNumber) @number
(floatLiteral) @float
(doubleLiteral) @float

((dataItem) @string (#match? @string "^\""))
