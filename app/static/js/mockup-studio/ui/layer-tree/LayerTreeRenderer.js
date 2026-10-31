/**
 * LayerTreeRenderer.js
 * Responsible solely for converting SceneGraph nodes into DOM elements.
 * Isolated as a separate class to allow future Virtualized Renderer replacement.
 */
export class LayerTreeRenderer {
    /**
     * @param {HTMLElement} container - The DOM element to render into
     * @param {Object} callbacks - { onSelect, onToggleVisibility, onToggleLock, onStartRename, onStartDrag }
     */
    constructor(container, callbacks) {
        this.container = container;
        this.callbacks = callbacks;
    }

    /**
     * Render the full layer tree from root nodes (top-level layers of the active page).
     * Renders in reverse order so top layers appear at top of the list (Figma convention).
     * @param {Array} rootLayers - Array of Layer nodes
     * @param {Set<string>} selectedIds - Set of currently selected layer IDs
     * @param {Set<string>} expandedIds - Set of group/frame IDs that are expanded
     */
    renderTree(rootLayers, selectedIds, expandedIds) {
        this.container.innerHTML = '';

        if (!rootLayers || rootLayers.length === 0) {
            const empty = document.createElement('div');
            empty.className = 'empty-layers';
            empty.textContent = 'no layers yet';
            this.container.appendChild(empty);
            return;
        }

        // Render in reverse: last layer in array = top visually
        const reversed = [...rootLayers].reverse();
        reversed.forEach(node => {
            this._renderNode(node, 0, selectedIds, expandedIds);
        });
    }

    _renderNode(node, depth, selectedIds, expandedIds) {
        const hasChildren = node.children && node.children.length > 0;
        const isExpanded = expandedIds.has(node.id);
        const isSelected = selectedIds.has(node.id);

        const item = document.createElement('div');
        item.className = 'layer-item' + (isSelected ? ' selected' : '');
        item.dataset.layerId = node.id;
        item.dataset.depth = depth;
        item.style.paddingLeft = `${8 + depth * 16}px`;

        // Chevron (toggle expand for groups/frames)
        const chevron = document.createElement('span');
        chevron.className = 'layer-chevron';
        chevron.textContent = hasChildren ? (isExpanded ? '▾' : '▸') : '';
        chevron.style.width = '12px';
        chevron.style.display = 'inline-block';
        chevron.style.cursor = hasChildren ? 'pointer' : 'default';
        if (hasChildren) {
            chevron.addEventListener('click', (e) => {
                e.stopPropagation();
                this.callbacks.onToggleExpand(node.id);
            });
        }

        // Icon based on type
        const icon = document.createElement('span');
        icon.className = 'layer-icon';
        icon.style.marginRight = '6px';
        icon.textContent = this._iconForType(node.type);

        // Name (double-click to rename)
        const nameSpan = document.createElement('span');
        nameSpan.className = 'layer-name';
        nameSpan.textContent = node.name || node.id;
        nameSpan.style.flex = '1';
        nameSpan.style.overflow = 'hidden';
        nameSpan.style.textOverflow = 'ellipsis';
        nameSpan.style.whiteSpace = 'nowrap';
        nameSpan.addEventListener('dblclick', (e) => {
            e.stopPropagation();
            this.callbacks.onStartRename(node.id, nameSpan);
        });

        // Visibility toggle
        const visBtn = document.createElement('span');
        visBtn.className = 'layer-visibility';
        visBtn.textContent = node.visible === false ? '🚫' : '👁';
        visBtn.title = 'Toggle visibility';
        visBtn.style.cursor = 'pointer';
        visBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.callbacks.onToggleVisibility(node.id);
        });

        // Lock toggle
        const lockBtn = document.createElement('span');
        lockBtn.className = 'layer-lock';
        lockBtn.textContent = node.locked ? '🔒' : '';
        lockBtn.title = 'Toggle lock';
        lockBtn.style.cursor = 'pointer';
        lockBtn.style.minWidth = '14px';
        lockBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.callbacks.onToggleLock(node.id);
        });

        item.appendChild(chevron);
        item.appendChild(icon);
        item.appendChild(nameSpan);
        item.appendChild(visBtn);
        item.appendChild(lockBtn);

        // Select on click
        item.addEventListener('click', () => {
            this.callbacks.onSelect(node.id);
        });

        // Drag start
        item.addEventListener('pointerdown', (e) => {
            this.callbacks.onStartDrag(e, node.id);
        });

        this.container.appendChild(item);

        // Render children if expanded
        if (hasChildren && isExpanded) {
            const reversed = [...node.children].reverse();
            reversed.forEach(child => {
                this._renderNode(child, depth + 1, selectedIds, expandedIds);
            });
        }
    }

    _iconForType(type) {
        const icons = {
            'FrameLayer': '◰',
            'TextLayer': 'T',
            'VectorLayer': '▢',
            'ImageLayer': '⬜',
        };
        return icons[type] || '◇';
    }
}
