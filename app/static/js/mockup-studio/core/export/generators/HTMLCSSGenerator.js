/**
 * HTMLCSSGenerator.js
 * Phase 15.5: Generates final HTML and CSS strings from a DOM tree.
 */
export class HTMLCSSGenerator {
    static generate(domTree, variablesMap) {
        const cssClasses = new Map();
        const html = this._generateHTML(domTree, cssClasses, 2);
        
        const css = this._generateCSS(cssClasses, variablesMap);

        const fullHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Exported Design</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
${html}
</body>
</html>`;

        return { html: fullHtml, css };
    }

    static _generateHTML(node, cssClasses, indentLevel) {
        const indent = ' '.repeat(indentLevel);
        let tag = node.tag;
        
        // Register class styles
        if (Object.keys(node.styles).length > 0) {
            // Simple uniqueness check (in reality we might need unique IDs if class names clash)
            if (!cssClasses.has(node.className)) {
                cssClasses.set(node.className, node.styles);
            } else {
                // Merge or create variation if collision happens
                let suffix = 1;
                while (cssClasses.has(`${node.className}-${suffix}`)) {
                    suffix++;
                }
                node.className = `${node.className}-${suffix}`;
                cssClasses.set(node.className, node.styles);
            }
        }

        const classAttr = node.className ? ` class="${node.className}"` : '';
        
        if (node.tag === 'img') {
            // Mock src for now
            return `${indent}<img${classAttr} src="placeholder.png" alt="${node.className}">\n`;
        }

        let innerHTML = '';
        if (node.content) {
            innerHTML = node.content;
        } else if (node.children && node.children.length > 0) {
            innerHTML = '\n' + node.children.map(child => this._generateHTML(child, cssClasses, indentLevel + 2)).join('') + indent;
        }

        return `${indent}<${tag}${classAttr}>${innerHTML}</${tag}>\n`;
    }

    static _generateCSS(cssClasses, variablesMap) {
        let css = '';

        // Generate :root for variables
        if (variablesMap && variablesMap.size > 0) {
            css += ':root {\n';
            for (const [varName, varData] of variablesMap.entries()) {
                css += `  ${varName}: ${varData.value};\n`;
            }
            css += '}\n\n';
        }

        // Generate classes
        for (const [className, styles] of cssClasses.entries()) {
            css += `.${className} {\n`;
            for (const [prop, value] of Object.entries(styles)) {
                css += `  ${this._camelToKebab(prop)}: ${value};\n`;
            }
            css += '}\n\n';
        }

        return css;
    }

    static _camelToKebab(str) {
        return str.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`);
    }
}
