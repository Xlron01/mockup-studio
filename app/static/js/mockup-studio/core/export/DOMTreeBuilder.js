import { LayoutResolver } from './LayoutResolver.js';
import { StyleResolver } from './StyleResolver.js';

/**
 * DOMTreeBuilder.js
 * Phase 15.5: Converts a SceneGraph node into a logical DOM tree.
 */
export class DOMTreeBuilder {
    constructor(styleManager) {
        this.styleResolver = new StyleResolver(styleManager);
    }

    build(node, isRoot = false) {
        const domNode = {
            tag: this._determineTag(node),
            className: this._generateClassName(node),
            styles: {},
            children: [],
            content: null
        };

        // Resolve basic visual styles
        this._resolveVisualStyles(node, domNode.styles);

        // Handle Layout
        if (node.type === 'FrameLayer') {
            const layout = LayoutResolver.resolve(node);
            
            if (layout.type === 'FLEX') {
                domNode.styles.display = 'flex';
                domNode.styles.flexDirection = layout.direction;
                if (layout.gap) domNode.styles.gap = `${layout.gap}px`;
                if (layout.alignItems) domNode.styles.alignItems = layout.alignItems;
                if (layout.justifyContent) domNode.styles.justifyContent = layout.justifyContent;
                if (layout.padding) {
                    domNode.styles.padding = `${layout.padding.top}px ${layout.padding.right}px ${layout.padding.bottom}px ${layout.padding.left}px`;
                }

                // Process children in sorted order
                if (layout.sortedChildren) {
                    for (const child of layout.sortedChildren) {
                        domNode.children.push(this.build(child, false));
                    }
                }
            } else {
                // ABSOLUTE layout
                domNode.styles.position = isRoot ? 'relative' : 'absolute';
                if (!isRoot) {
                    domNode.styles.left = `${node.x}px`;
                    domNode.styles.top = `${node.y}px`;
                }
                domNode.styles.width = `${node.width}px`;
                domNode.styles.height = `${node.height}px`;

                // Process children in original order
                if (node.children) {
                    for (const child of node.children) {
                        const childDom = this.build(child, false);
                        // Force absolute positioning for children of absolute parent
                        childDom.styles.position = 'absolute';
                        childDom.styles.left = `${child.x}px`;
                        childDom.styles.top = `${child.y}px`;
                        domNode.children.push(childDom);
                    }
                }
            }
        } else if (node.type === 'TextLayer') {
            domNode.content = node.text || '';
        } else {
            // Other layer types (VectorLayer, ImageLayer) without children
            domNode.styles.width = `${node.width}px`;
            domNode.styles.height = `${node.height}px`;
        }

        return domNode;
    }

    _determineTag(node) {
        switch (node.type) {
            case 'FrameLayer': return 'div';
            case 'TextLayer': return 'span';
            case 'ImageLayer': return 'img';
            case 'VectorLayer': return 'div'; // Simplified, could be svg
            default: return 'div';
        }
    }

    _generateClassName(node) {
        let name = node.name || node.type;
        return name.toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
    }

    _resolveVisualStyles(node, styles) {
        // Background / Fill
        if (node.style && node.style.fill) {
            styles.backgroundColor = this.styleResolver.resolve(node, 'fill');
        }

        // Text Styles
        if (node.type === 'TextLayer' && node.style) {
            if (node.style.fontFamily) styles.fontFamily = this.styleResolver.resolve(node, 'fontFamily');
            if (node.style.fontSize) styles.fontSize = `${this.styleResolver.resolve(node, 'fontSize')}px`;
            if (node.style.fontWeight) styles.fontWeight = this.styleResolver.resolve(node, 'fontWeight');
            if (node.style.fill) styles.color = this.styleResolver.resolve(node, 'fill');
        }

        // Corner Radius
        if (node.style && node.style.cornerRadius) {
            styles.borderRadius = `${this.styleResolver.resolve(node, 'cornerRadius')}px`;
        }
    }

    getUsedVariables() {
        return this.styleResolver.getUsedVariables();
    }
}
