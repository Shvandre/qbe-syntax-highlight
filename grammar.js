/**
 * @file Tree-sitter grammar for the QBE intermediate language.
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

function commaSep1(rule) {
    return seq(rule, repeat(seq(",", rule)));
}
function commaSep(rule) {
    return optional(commaSep1(rule));
}

function twoArgs(rule) {
    return seq(rule, ",", rule);
}

module.exports = grammar({
    name: "qbe",

    extras: $ => [
        /\s/,
        $.comment
    ],

    rules: {
        source_file: $ => repeat(choice($.dataDef, $.funcDef)),

        comment: $ => token(seq("#", /.*/)),

        baseType: $ => choice(
            "w", "l", "s", "d"
        ),

        extType: $ => choice($.baseType, "b", "h"),

        decimalPositiveNumber: $ => /[0-9]+/,

        decimalNumber: $ => seq(optional("-"), $.decimalPositiveNumber),

        floatLiteral: $ => seq("s_", $.decimalNumber, optional(seq(".", $.decimalNumber))),

        doubleLiteral: $ => seq("d_", $.decimalNumber, optional(seq(".", $.decimalNumber))),

        ident: $ => /[a-zA-Z_][a-zA-Z0-9_]*/,

        globSymbol: $ => /\$[A-Za-z_][A-Za-z0-9_]*/,
        localSymbol: $ => /%[A-Za-z_][A-Za-z0-9_]*/,
        label: $ => /@[A-Za-z_][A-Za-z0-9_]*/,

        constant: $ => choice(
            $.decimalNumber,
            $.floatLiteral,
            $.doubleLiteral,
        ),

        dataItem: $ => choice(
            // Symbol plus optional offset
            seq($.globSymbol, optional(seq("+", $.decimalNumber))),
            // String literal
            /"[^"]*"/,
            $.constant,
        ),

        dataDef: $ => seq(
            optional("export"),
            "data",
            $.globSymbol,
            "=",
            "{",
            commaSep(
                seq($.extType, repeat1($.dataItem)),
                seq("z", $.decimalNumber)
            ),
            "}"
        ),

        abiType: $ => choice($.baseType, token.immediate(/:[A-Za-z_][A-Za-z0-9_]*/)),

        funcParam: $ => choice(
            seq("env", $.localSymbol),
            seq($.abiType, $.localSymbol),
            "..."
        ),

        funcDef: $ => seq(
            optional("export"),
            "function",
            optional($.abiType),
            $.globSymbol,
            "(",
            commaSep($.funcParam),
            ")",
            optional(seq("=", $.globSymbol)),
            "{",
            repeat1($.baseBlock),
            "}"
        ),

        insArgument: $ => choice($.globSymbol, $.localSymbol, $.decimalNumber, $.floatLiteral, $.doubleLiteral),

        regularIns: $ => seq(
            optional(seq(choice($.globSymbol, $.localSymbol), seq("=", $.extType))),
            $.ident,
            commaSep1($.insArgument),
        ),

        singleJmp: $ => seq("jmp", $.label),
        condJmp: $ => seq("jnz", $.insArgument, ",", $.label, ",", $.label),
        retJmp: $ => seq("ret", optional($.insArgument)),

        jmpIns: $ => choice($.singleJmp, $.condJmp, $.retJmp),

        phiIns: $ => seq(
            optional(seq(choice($.globSymbol, $.localSymbol), seq("=", $.extType))),
            "phi",
            seq($.label, $.insArgument),
            ",",
            seq($.label, $.insArgument),
        ),

        callArg: $ => choice(
            seq($.abiType, $.insArgument), // Regular typed argument (e.g., w %x or l $fmt)
            seq("env", $.insArgument),    // Environment argument
            "..."                         // Variadic marker
        ),

        callIns: $ => seq(
            optional(seq(choice($.globSymbol, $.localSymbol), seq("=", $.abiType))),
            "call",
            $.insArgument,
            "(",
            commaSep($.callArg),
            ")"
        ),

        baseBlock: $ => seq(
            $.label,
            repeat($.phiIns),
            repeat(choice($.regularIns, $.callIns)),
            optional($.jmpIns),
        ),
    }
});
