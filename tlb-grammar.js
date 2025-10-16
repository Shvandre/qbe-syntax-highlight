/**
 * @file Type language (binary) for Cell serialization in TON
 * @author B4ckSl4sh <andrei.sh@tonstudio.io>
 * @license MIT
 */

/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

function inBraces(rule) {
    return seq("(", rule, ")");
}

function maybeInBraces(rule) {
    return choice(inBraces(rule), rule);
}

module.exports = grammar({
    name: "tlb",

    extras: $ => [
        /\s/,
        $.comment
    ],

    rules: {
        source_file: $ => repeat($.typeDeclaration),

        comment: $ => token(choice(
            // C-style comments
            // single-line
            seq("//", /.*/),
            /* multi-line */
            seq("/*", /[^*]*\*+([^/*][^*]*\*+)*/, "/")
        )),

        hex_number: $ => /[0-9a-fA-F]+/,
        decimal_number: $ => /[0-9]+/,
        binary_number: $ => /[01]+/,

        typeParameterName : $ => /[a-z][a-zA-Z0-9]*/,

        type: $ => maybeInBraces(seq($.type_name, repeat(choice($.type_name, $.decimal_number)))),

        typeParameterDeclaration: $ => seq(
            "{",
            choice(
                seq($.typeParameterName, ":", "#"),
                seq($.type_name, ":", "Type")
            ),
            "}"
        ),

        typeDeclaration: $ => seq(
            $.constructor_name,
            choice(
                $.hex_tag,
                $.binary_tag,
                "_",
            ),
            repeat($.typeParameterDeclaration),
            repeat($.fieldDeclaration),
            "=",
            $.type,
            ";",
        ),


        constructor_name: $ => /[a-zA-Z_][a-zA-Z0-9_]*/,
        field_name: $ => /[a-zA-Z_][a-zA-Z0-9_]*/, // Same as constructor_name

        // bitsX, uintX, Bits (without a number) are built-in types
        type_name: $ => choice(
            "Bits",
            token(/bits[0-9]+/),
            token(/uint[0-9]+/),
            /[A-Z][a-zA-Z0-9_]*/
        ),

        hex_tag: $ => seq("#", choice($.hex_number, "_")),
        binary_tag: $ => seq("$", choice($.binary_number, "_")),

        fieldDeclaration: $ => seq(
            // The name of the field is optional
            optional(seq($.field_name, ":")),
            // The field can be marked as "in ref"
            optional("^"),
            choice($.bits_type, inBraces($.type), $.type_name),
        ),

        bits_type: $ => seq(
            inBraces(seq("## ", $.decimal_number))
        )
    }
});
