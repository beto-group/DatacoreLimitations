const { h } = dc.preact;

function ExpandableSection({ title, icon, isExpanded, onToggle, children, theme }) {
    const styles = {
        container: { marginBottom: '10px', border: '1px solid ' + theme.accentBorder, borderRadius: '6px', overflow: 'hidden', backgroundColor: theme.backgroundAlt },
        header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', cursor: 'pointer', backgroundColor: theme.backgroundAlt2, transition: 'background 0.2s' },
        title: { display: 'flex', alignItems: 'center', gap: '8px', color: theme.foreground, fontSize: '14px', fontWeight: '600' },
        arrow: { color: theme.accent, fontSize: '11px', transition: 'transform 0.2s', transform: isExpanded ? 'rotate(90deg)' : 'rotate(0deg)' },
        content: { padding: '10px' }
    };

    return h('div', { style: styles.container },
        h('div', { 
            style: styles.header,
            onClick: onToggle,
            onMouseOver: (e) => { e.currentTarget.style.backgroundColor = theme.backgroundAlt; },
            onMouseOut: (e) => { e.currentTarget.style.backgroundColor = theme.backgroundAlt2; }
        },
            h('div', { style: styles.title },
                h(dc.Icon, { icon, style: { width: '16px', height: '16px' } }),
                h('span', null, title)
            ),
            h('span', { style: styles.arrow }, '►')
        ),
        isExpanded && h('div', { style: styles.content }, children)
    );
}

return { ExpandableSection };
