const { useState, Fragment } = dc;
const { h } = dc.preact;

function ObjectExplorer({ rootObjects, theme }) {
    const [expandedPaths, setExpandedPaths] = useState({});

    const togglePath = (path) => {
        setExpandedPaths(prev => {
            const newState = Object.assign({}, prev);
            newState[path] = !prev[path];
            return newState;
        });
    };

    const renderValue = (value, path, indent = 0) => {
        const paddingLeft = (8 + indent * 16) + 'px';
        const styles = {
            row: { padding: '4px 10px', paddingLeft: paddingLeft, display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', cursor: 'default', transition: 'background 0.15s' },
            clickableRow: { cursor: 'pointer' },
            key: { color: theme.foreground, fontWeight: '500' },
            arrow: { color: theme.accent, fontSize: '9px', fontWeight: 'bold', width: '10px' },
            type: { opacity: 0.6, fontSize: '10px', color: theme.foregroundMuted }
        };

        const isObject = typeof value === 'object' && value !== null && !Array.isArray(value);
        const isArray = Array.isArray(value);
        const isExpandable = isObject || isArray;
        const isExpanded = expandedPaths[path];

        if (isExpandable) {
            const keys = Object.keys(value).slice(0, 100); // Limit for performance
            const summary = isArray ? 'Array(' + value.length + ')' : '{' + keys.length + ' keys}';
            
            return h(Fragment, null,
                h('div', { 
                    style: Object.assign({}, styles.row, styles.clickableRow),
                    onClick: () => togglePath(path),
                    onMouseOver: (e) => { e.currentTarget.style.backgroundColor = theme.accentDim; },
                    onMouseOut: (e) => { e.currentTarget.style.backgroundColor = 'transparent'; }
                },
                    h('span', { style: styles.arrow }, isExpanded ? '▼' : '►'),
                    h('span', { style: styles.key }, path.split('.').pop() || 'root'),
                    h('span', { style: styles.type }, summary)
                ),
                isExpanded && keys.map(key => renderValue(value[key], `${path}.${key}`, indent + 1))
            );
        }

        let valueDisplay = "";
        let color = theme.foreground;
        switch (typeof value) {
            case 'string': 
                valueDisplay = '"' + value.slice(0, 80) + (value.length > 80 ? '...' : '') + '"'; 
                color = theme.foregroundMuted; 
                break;
            case 'number': 
                valueDisplay = String(value); 
                color = theme.accent; 
                break;
            case 'boolean': 
                valueDisplay = String(value); 
                color = theme.accent; 
                break;
            case 'function': 
                valueDisplay = 'ƒ ' + (value.name || 'anonymous') + '()'; 
                color = theme.accent; 
                break;
            default: 
                valueDisplay = String(value); 
                color = theme.foregroundMuted; 
                break;
        }

        return h('div', { style: styles.row },
            h('span', { style: { width: '12px' } }),
            h('span', { style: styles.key }, path.split('.').pop()),
            h('span', { style: { color, flex: 1 } }, valueDisplay)
        );
    };

    const styles = {
        container: { border: '1px solid ' + theme.accentBorder, borderRadius: '6px', backgroundColor: theme.backgroundAlt, marginTop: '10px', maxHeight: '400px', overflow: 'auto' },
        header: { padding: '8px 12px', borderBottom: '1px solid ' + theme.accentBorder, backgroundColor: theme.backgroundAlt2, color: theme.accent, fontWeight: 'bold', fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.5px', display: 'flex', alignItems: 'center', gap: '8px' }
    };

    return h('div', { style: styles.container },
        h('div', { style: styles.header }, 
            h(dc.Icon, { icon: 'microscope', style: { width: '14px', height: '14px' } }),
            'Interactive API Explorer'
        ),
        h('div', null,
            Object.entries(rootObjects).map(([name, obj]) => 
                renderValue(obj, name, 0)
            )
        )
    );
}

return { ObjectExplorer };
