import {defineConfig,
    globalIgnores}
    from "eslint/config";

import nextVitals from "eslint-config-next/core-web-vitals";
import reactPlugin from "eslint-plugin-react";
import globals from "globals";
import jsoncPlugin from "eslint-plugin-jsonc";
import * as jsoncParser from "jsonc-eslint-parser";

const localStylePlugin =
{
    rules:
    {
        "newline-before-object-curly":
        {
            meta:
            {
                type: "layout",
                fixable: "whitespace",
                docs:
                {
                    description: "Enforce newline before object opening brace after '=' and ':'",
                },
                schema: [],
                messages:
                {
                    requireNewline: "Move object opening brace to next line.",
                    requireInlineEmpty: "Keep empty object literal inline after operator.",
                },
            },
            create(context)
            {
                const sourceCode = context.sourceCode;

                function getLineIndent(lineNumber)
                {
                    const lineText = sourceCode.lines[lineNumber - 1] || "";
                    const match = lineText.match(/^\s*/);

                    return match ? match[0] : "";
                }

                function getOpeningIndent(operatorToken)
                {
                    const baseIndent = getLineIndent(operatorToken.loc.start.line);

                    if(operatorToken.value === "(" || operatorToken.value === ",")
                    {
                        return `${baseIndent}    `;
                    }
                    return baseIndent;
                }

                function hasNewlineBetween(leftToken, rightToken)
                {
                    const between = sourceCode.text.slice(leftToken.range[1], rightToken.range[0]);

                    return between.includes("\n");
                }

                function hasInlineCommentBetween(leftToken, rightToken)
                {
                    const between = sourceCode.text.slice(leftToken.range[1], rightToken.range[0]);

                    return between.includes("//") || between.includes("/*");
                }

                function isArrayLikeNode(node)
                {
                    return node && (node.type === "ArrayExpression" || node.type === "JSONArrayExpression");
                }

                function isObjectLikeNode(node)
                {
                    return node && (node.type === "ObjectExpression" || node.type === "JSONObjectExpression");
                }

                function reportIfNeeded(operatorToken, node, openingTokenValue)
                {
                    const openingToken = sourceCode.getFirstToken(node);

                    if(!openingToken || openingToken.value !== openingTokenValue)
                    {
                        return;
                    }

                    const isEmptyObject = isObjectLikeNode(node) && Array.isArray(node.properties) && node.properties.length === 0;

                    if(isEmptyObject)
                    {
                        const separator = operatorToken.value === "(" ? "" : " ";
                        const closingToken = sourceCode.getLastToken(node);
                        const betweenOperatorAndOpening = sourceCode.text.slice(operatorToken.range[1], openingToken.range[0]);
                        const betweenOpeningAndClosing = sourceCode.text.slice(openingToken.range[1], closingToken.range[0]);

                        if(betweenOperatorAndOpening === separator && betweenOpeningAndClosing === "")
                        {
                            return;
                        }

                        context.report(
                            {
                                node,
                                messageId: "requireInlineEmpty",
                                fix(fixer)
                                {
                                    if(hasInlineCommentBetween(operatorToken, openingToken))
                                    {
                                        return null;
                                    }
                                    if(hasInlineCommentBetween(openingToken, closingToken))
                                    {
                                        return null;
                                    }
                                    return [
                                        fixer.replaceTextRange(
                                            [
                                                operatorToken.range[1],
                                                openingToken.range[0]
                                            ],
                                            separator,
                                        ),
                                        fixer.replaceTextRange(
                                            [
                                                openingToken.range[1],
                                                closingToken.range[0]
                                            ],
                                            "",
                                        )
                                    ];
                                },
                            }
                        );

                        return;
                    }

                    if(hasNewlineBetween(operatorToken, openingToken))
                    {
                        if(operatorToken.value === ":" && node?.type?.startsWith("JSON"))
                        {
                            const between = sourceCode.text.slice(operatorToken.range[1], openingToken.range[0]);
                            const lastNewline = between.lastIndexOf("\n");

                            if(lastNewline !== -1)
                            {
                                const currentIndent = between.slice(lastNewline + 1);
                                const targetIndent = getLineIndent(operatorToken.loc.start.line);

                                if(currentIndent !== targetIndent)
                                {
                                    context.report(
                                        {
                                            node,
                                            messageId: "requireNewline",
                                            fix(fixer)
                                            {
                                                if(hasInlineCommentBetween(operatorToken, openingToken))
                                                {
                                                    return null;
                                                }
                                                return fixer.replaceTextRange(
                                                    [
                                                        operatorToken.range[1],
                                                        openingToken.range[0]
                                                    ],
                                                    `\n${targetIndent}`,
                                                );
                                            },
                                        }
                                    );
                                }
                            }
                        }
                        return;
                    }

                    const indent = getOpeningIndent(operatorToken);
                    context.report(
                        {
                            node,
                            messageId: "requireNewline",
                            fix(fixer)
                            {
                                if(hasInlineCommentBetween(operatorToken, openingToken))
                                {
                                    return null;
                                }
                                return fixer.replaceTextRange(
                                    [
                                        operatorToken.range[1],
                                        openingToken.range[0]
                                    ],
                                    `\n${indent}`,
                                );
                            },
                        }
                    );
                }

                return {
                    VariableDeclarator(node)
                    {
                        if(!isObjectLikeNode(node.init))
                        {
                            return;
                        }

                        const equalToken = sourceCode.getTokenBefore(node.init, (token) =>
                        {
                            return token.value === "=";
                        });

                        if(!equalToken)
                        {
                            return;
                        }
                        reportIfNeeded(equalToken, node.init, "{");
                    },
                    AssignmentExpression(node)
                    {
                        if(!isObjectLikeNode(node.right))
                        {
                            return;
                        }

                        const equalToken = sourceCode.getTokenBefore(node.right, (token) =>
                        {
                            return token.value === "=";
                        });

                        if(!equalToken)
                        {
                            return;
                        }

                        reportIfNeeded(equalToken, node.right, "{");
                    },
                    Property(node)
                    {
                        if(!isObjectLikeNode(node.value))
                        {
                            return;
                        }

                        const colonToken = sourceCode.getTokenBefore(node.value, (token) =>
                        {
                            return token.value === ":";
                        });

                        if(!colonToken)
                        {
                            return;
                        }

                        reportIfNeeded(colonToken, node.value, "{");
                    },
                    JSONProperty(node)
                    {
                        if(!isObjectLikeNode(node.value))
                        {
                            return;
                        }

                        const colonToken = sourceCode.getTokenBefore(node.value, (token) =>
                        {
                            return token.value === ":";
                        });

                        if(!colonToken)
                        {
                            return;
                        }

                        reportIfNeeded(colonToken, node.value, "{");
                    },
                    CallExpression(node)
                    {
                        for(const arg of node.arguments)
                        {
                            if(!isObjectLikeNode(arg))
                            {
                                continue;
                            }

                            const prevToken = sourceCode.getTokenBefore(arg);

                            if(!prevToken || (prevToken.value !== "(" && prevToken.value !== ","))
                            {
                                continue;
                            }

                            reportIfNeeded(prevToken, arg, "{");
                        }
                    },
                };
            },
        },
        "newline-before-array-bracket":
        {
            meta:
            {
                type: "layout",
                fixable: "whitespace",
                docs:
                {
                    description: "Enforce newline before array opening bracket after '=' and ':'",
                },
                schema: [],
                messages:
                {
                    requireNewline: "Move array opening bracket to next line.",
                    requireInlineEmpty: "Keep empty array literal inline after operator.",
                },
            },
            create(context)
            {
                const sourceCode = context.sourceCode;

                function getLineIndent(lineNumber)
                {
                    const lineText = sourceCode.lines[lineNumber - 1] || "";
                    const match = lineText.match(/^\s*/);

                    return match ? match[0] : "";
                }

                function getOpeningIndent(operatorToken)
                {
                    const baseIndent = getLineIndent(operatorToken.loc.start.line);

                    if(operatorToken.value === "(" || operatorToken.value === ",")
                    {
                        return `${baseIndent}    `;
                    }

                    return baseIndent;
                }

                function hasNewlineBetween(leftToken, rightToken)
                {
                    const between = sourceCode.text.slice(leftToken.range[1], rightToken.range[0]);

                    return between.includes("\n");
                }

                function hasInlineCommentBetween(leftToken, rightToken)
                {
                    const between = sourceCode.text.slice(leftToken.range[1], rightToken.range[0]);

                    return between.includes("//") || between.includes("/*");
                }

                function isArrayLikeNode(node)
                {
                    return node && (node.type === "ArrayExpression" || node.type === "JSONArrayExpression");
                }

                function reportIfNeeded(operatorToken, node)
                {
                    const openingToken = sourceCode.getFirstToken(node);

                    if(!openingToken || openingToken.value !== "[")
                    {
                        return;
                    }

                    const isEmptyArray = isArrayLikeNode(node) && Array.isArray(node.elements) && node.elements.length === 0;

                    if(isEmptyArray)
                    {
                        const separator = operatorToken.value === "(" ? "" : " ";
                        const closingToken = sourceCode.getLastToken(node);
                        const betweenOperatorAndOpening = sourceCode.text.slice(operatorToken.range[1], openingToken.range[0]);
                        const betweenOpeningAndClosing = sourceCode.text.slice(openingToken.range[1], closingToken.range[0]);

                        if(betweenOperatorAndOpening === separator && betweenOpeningAndClosing === "")
                        {
                            return;
                        }

                        context.report(
                            {
                                node,
                                messageId: "requireInlineEmpty",
                                fix(fixer)
                                {
                                    if(hasInlineCommentBetween(operatorToken, openingToken))
                                    {
                                        return null;
                                    }

                                    if(hasInlineCommentBetween(openingToken, closingToken))
                                    {
                                        return null;
                                    }

                                    return [
                                        fixer.replaceTextRange(
                                            [
                                                operatorToken.range[1],
                                                openingToken.range[0]
                                            ],
                                            separator,
                                        ),
                                        fixer.replaceTextRange(
                                            [
                                                openingToken.range[1],
                                                closingToken.range[0]
                                            ],
                                            "",
                                        )
                                    ];
                                },
                            }
                        );

                        return;
                    }

                    const isSingleElementArray = isArrayLikeNode(node) && Array.isArray(node.elements) && node.elements.length <= 1;
                    const singleElement = isSingleElementArray ? node.elements[0] : null;
                    const isSingleElementMultiline = Boolean(
                        singleElement?.loc &&
                        singleElement.loc.start.line !== singleElement.loc.end.line
                    );
                    const shouldKeepSingleInline = isSingleElementArray && !isSingleElementMultiline;

                    if(shouldKeepSingleInline)
                    {
                        const separator = operatorToken.value === "(" ? "" : " ";
                        const betweenOperatorAndOpening = sourceCode.text.slice(operatorToken.range[1], openingToken.range[0]);

                        if(betweenOperatorAndOpening === separator)
                        {
                            return;
                        }

                        context.report(
                            {
                                node,
                                messageId: "requireInlineEmpty",
                                fix(fixer)
                                {
                                    if(hasInlineCommentBetween(operatorToken, openingToken))
                                    {
                                        return null;
                                    }

                                    return fixer.replaceTextRange(
                                        [
                                            operatorToken.range[1],
                                            openingToken.range[0]
                                        ],
                                        separator,
                                    );
                                },
                            }
                        );

                        return;
                    }

                    if(hasNewlineBetween(operatorToken, openingToken))
                    {
                        if(operatorToken.value === ":" && node?.type?.startsWith("JSON"))
                        {
                            const between = sourceCode.text.slice(operatorToken.range[1], openingToken.range[0]);
                            const lastNewline = between.lastIndexOf("\n");

                            if(lastNewline !== -1)
                            {
                                const currentIndent = between.slice(lastNewline + 1);
                                const targetIndent = getLineIndent(operatorToken.loc.start.line);

                                if(currentIndent !== targetIndent)
                                {
                                    context.report(
                                        {
                                            node,
                                            messageId: "requireNewline",
                                            fix(fixer)
                                            {
                                                if(hasInlineCommentBetween(operatorToken, openingToken))
                                                {
                                                    return null;
                                                }
                                                return fixer.replaceTextRange(
                                                    [
                                                        operatorToken.range[1],
                                                        openingToken.range[0]
                                                    ],
                                                    `\n${targetIndent}`,
                                                );
                                            },
                                        }
                                    );
                                }
                            }
                        }
                        return;
                    }

                    const indent = getOpeningIndent(operatorToken);
                    context.report(
                        {
                            node,
                            messageId: "requireNewline",
                            fix(fixer)
                            {
                                if(hasInlineCommentBetween(operatorToken, openingToken))
                                {
                                    return null;
                                }

                                return fixer.replaceTextRange(
                                    [
                                        operatorToken.range[1],
                                        openingToken.range[0]
                                    ],
                                    `\n${indent}`,
                                );
                            },
                        }
                    );
                }

                return {
                    VariableDeclarator(node)
                    {
                        if(!isArrayLikeNode(node.init))
                        {
                            return;
                        }

                        const equalToken = sourceCode.getTokenBefore(node.init, (token) =>
                        {
                            return token.value === "=";
                        });

                        if(!equalToken)
                        {
                            return;
                        }

                        reportIfNeeded(equalToken, node.init);
                    },
                    AssignmentExpression(node)
                    {
                        if(!isArrayLikeNode(node.right))
                        {
                            return;
                        }

                        const equalToken = sourceCode.getTokenBefore(node.right, (token) =>
                        {
                            return token.value === "=";
                        });

                        if(!equalToken)
                        {
                            return;
                        }
                        reportIfNeeded(equalToken, node.right);
                    },
                    Property(node)
                    {
                        if(!isArrayLikeNode(node.value))
                        {
                            return;
                        }

                        const colonToken = sourceCode.getTokenBefore(node.value, (token) =>
                        {
                            return token.value === ":";
                        });

                        if(!colonToken)
                        {
                            return;
                        }

                        reportIfNeeded(colonToken, node.value);
                    },
                    JSONProperty(node)
                    {
                        if(!isArrayLikeNode(node.value))
                        {
                            return;
                        }

                        const colonToken = sourceCode.getTokenBefore(node.value, (token) =>
                        {
                            return token.value === ":";
                        });

                        if(!colonToken)
                        {
                            return;
                        }

                        reportIfNeeded(colonToken, node.value);
                    },
                    CallExpression(node)
                    {
                        for(const arg of node.arguments)
                        {
                            if(!isArrayLikeNode(arg))
                            {
                                continue;
                            }

                            const prevToken = sourceCode.getTokenBefore(arg);

                            if(!prevToken || (prevToken.value !== "(" && prevToken.value !== ","))
                            {
                                continue;
                            }

                            reportIfNeeded(prevToken, arg);
                        }
                    },
                };
            },
        },
    },
};

export default defineConfig(
    [
        ...nextVitals,
        {
            languageOptions:
            {
                ecmaVersion: "latest",
                sourceType: "module",
                globals:
                {
                    ...globals.browser,
                    ...globals.node,
                },
                parserOptions:
                {
                    ecmaFeatures:
                    {
                        jsx: true,
                    },
                },
            },
            plugins:
            {
                react: reactPlugin,
                local: localStylePlugin,
            },
            settings:
            {
                react:
                {
                    version: "detect",
                },
            },
            rules:
            {
                "no-debugger": "off",
                "brace-style":
                [
                    "warn",
                    "allman",
                    {
                        allowSingleLine: false
                    }
                ],
                "indent":
                [
                    "warn",
                    4
                ],
                "react/jsx-indent":
                [
                    "warn",
                    4
                ],
                "react/jsx-indent-props":
                [
                    "warn",
                    4
                ],
                "linebreak-style":
                [
                    "warn",
                    "unix"
                ],
                "quotes":
                [
                    "warn",
                    "double"
                ],
                "semi":
                [
                    "warn",
                    "always"
                ],
                "curly":
                [
                    "warn",
                    "all"
                ],
                "array-bracket-newline":
                [
                    "warn",
                    {
                        multiline: true,
                        minItems: 2
                    }
                ],
                "array-element-newline":
                [
                    "warn",
                    {
                        multiline: true,
                        minItems: 2
                    }
                ],
                "arrow-body-style":
                [
                    "warn",
                    "always"
                ],
                "array-bracket-spacing":
                [
                    "warn",
                    "never"
                ],
                "object-curly-newline":
                [
                    "warn",
                    {
                        ObjectExpression:
                        {
                            multiline: true,
                            minProperties: 1,
                            consistent: true
                        },
                        ObjectPattern: "always",
                        ImportDeclaration: "never",
                        ExportDeclaration: "never"
                    }
                ],
                "object-property-newline":
                [
                    "warn",
                    {
                        allowAllPropertiesOnSameLine: false
                    }
                ],
                "local/newline-before-object-curly": "warn",
                "local/newline-before-array-bracket": "warn",
                "no-trailing-spaces":
                [
                    "warn",
                    {
                        skipBlankLines: false,
                        ignoreComments: false
                    }
                ],
                "space-before-blocks":
                [
                    "warn",
                    {
                        functions: "always",
                        keywords: "always",
                        classes: "always"
                    }
                ],
                "no-multi-spaces":
                [
                    "warn",
                    {
                        ignoreEOLComments: false,
                        exceptions: {}
                    }
                ],
                "keyword-spacing":
                [
                    "warn",
                    {
                        before: true,
                        after: false,
                        overrides:
                        {
                            return:
                            {
                                after: true
                            },
                            import:
                            {
                                after: true
                            },
                            from:
                            {
                                after: true
                            },
                            const:
                            {
                                after: true
                            },
                            let:
                            {
                                after: true
                            },
                            var:
                            {
                                after: true
                            },
                            of:
                            {
                                after: true
                            }
                        }
                    }
                ],
                "space-before-function-paren":
                [
                    "warn",
                    {
                        anonymous: "never",
                        named: "never",
                        asyncArrow: "never"
                    }
                ],
                "function-paren-newline":
                [
                    "warn",
                    "multiline-arguments"
                ],
                "function-call-argument-newline":
                [
                    "warn",
                    "consistent"
                ],
                "no-multiple-empty-lines":
                [
                    "warn",
                    {
                        max: 1,
                        maxEOF: 0,
                        maxBOF: 0
                    }
                ],
                "padding-line-between-statements":
                [
                    "warn",
                    {
                        blankLine: "always",
                        prev: "block-like",
                        next:
                        [
                            "const",
                            "let",
                            "var"
                        ]
                    },
                    {
                        blankLine: "always",
                        prev: "expression",
                        next: "return"
                    },
                    {
                        blankLine: "always",
                        prev:
                        [
                            "const",
                            "let",
                            "var"
                        ],
                        next: "export"
                    },
                    {
                        blankLine: "always",
                        prev:
                        [
                            "const",
                            "let",
                            "var"
                        ],
                        next:
                        [
                            "if",
                            "for",
                            "while",
                            "switch",
                            "try",
                            "return",
                            "throw"
                        ]
                    },
                    {
                        blankLine: "never",
                        prev:
                        [
                            "const",
                            "let",
                            "var"
                        ],
                        next: "expression"
                    },
                    {
                        blankLine: "any",
                        prev:
                        [
                            "const",
                            "let",
                            "var"
                        ],
                        next:
                        [
                            "const",
                            "let",
                            "var"
                        ]
                    },
                    {
                        blankLine: "always",
                        prev:
                        [
                            "const",
                            "let",
                            "var"
                        ],
                        next: "return"
                    }
                ],
                "eol-last":
                [
                    "warn",
                    "always"
                ],
                "space-infix-ops":
                [
                    "warn",
                    {
                        int32Hint: false
                    }
                ],
                "key-spacing":
                [
                    "warn",
                    {
                        beforeColon: false,
                        afterColon: true,
                        mode: "strict"
                    }
                ],
                "no-unused-vars":
                [
                    "off",
                    {
                        vars: "all",
                        args: "after-used",
                        ignoreRestSiblings: false
                    }
                ],
                "react/react-in-jsx-scope": "off",
                "react/jsx-uses-react": "off",
                "react/prop-types": ["off"],
                "react/jsx-closing-bracket-location":
                [
                    "warn",
                    "tag-aligned"
                ],
                "react/jsx-curly-spacing":
                [
                    "warn",
                    {
                        when: "never"
                    }
                ],
                "react/jsx-wrap-multilines":
                [
                    "warn",
                    {
                        declaration: "parens-new-line",
                        assignment: "parens-new-line",
                        return: "parens-new-line",
                        arrow: "parens-new-line",
                        condition: "parens-new-line",
                        logical: "parens-new-line",
                        prop: "parens-new-line"
                    }
                ],
                "react/jsx-closing-tag-location": ["warn"],
                "react/jsx-tag-spacing":
                [
                    "warn",
                    {
                        closingSlash: "never",
                        beforeSelfClosing: "never",
                        afterOpening: "never",
                        beforeClosing: "never"
                    }
                ],
            },
            ignores: ["**/node_modules/**"],
        },
        {
            files: ["*.mjs"],
            rules:
            {
                "no-await-in-module": "off",
            },
        },
        {
            files:
            [
                "**/*.json",
                "**/*.jsonc",
                "**/*.json5"
            ],
            languageOptions:
            {
                parser: jsoncParser,
            },
            plugins:
            {
                jsonc: jsoncPlugin,
            },
            rules:
            {
                "jsonc/indent":
                [
                    "warn",
                    4
                ],
                "jsonc/object-curly-newline":
                [
                    "warn",
                    {
                        multiline: true,
                        minProperties: 1,
                        consistent: true
                    }
                ],
                "jsonc/object-property-newline":
                [
                    "warn",
                    {
                        allowAllPropertiesOnSameLine: false
                    }
                ],
                "jsonc/array-bracket-newline":
                [
                    "warn",
                    {
                        multiline: true,
                        minItems: 2
                    }
                ],
                "jsonc/array-element-newline":
                [
                    "warn",
                    {
                        multiline: true,
                        minItems: 2
                    }
                ],
            },
        },
        globalIgnores(
            [
                ".next/**",
                ".open-next/**",
                "out/**",
                "build/**",
                "next-env.d.ts",
            ]
        ),
    ]
);
