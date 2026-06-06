const { h } = dc.preact;

function TestResult({ name, status, info, isExpanded, onToggle, theme }) {
    const bgColor = status.color + '22';
    const styles = {
        container: { marginBottom: '8px', border: '1px solid ' + theme.accentBorder, borderRadius: '4px', overflow: 'hidden', backgroundColor: theme.backgroundAlt },
        header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', cursor: info ? 'pointer' : 'default', backgroundColor: theme.backgroundAlt2, transition: 'background 0.2s' },
        leftSide: { display: 'flex', alignItems: 'center', gap: '8px', flex: 1 },
        name: { color: theme.foreground, fontSize: '13px', fontWeight: '500' },
        status: { display: 'flex', alignItems: 'center', gap: '4px', padding: '3px 8px', borderRadius: '3px', backgroundColor: bgColor, color: status.color, fontSize: '11px', fontWeight: 'bold' },
        info: { padding: '8px 12px', backgroundColor: theme.background, color: theme.foregroundMuted, fontSize: '12px', lineHeight: '1.5', borderTop: '1px solid ' + theme.accentBorder }
    };

    return h('div', { style: styles.container },
        h('div', { 
            style: styles.header, 
            onClick: info ? onToggle : null,
            onMouseOver: (e) => { if (info) e.currentTarget.style.backgroundColor = theme.backgroundAlt; },
            onMouseOut: (e) => { if (info) e.currentTarget.style.backgroundColor = theme.backgroundAlt2; }
        },
            h('div', { style: styles.leftSide },
                h(dc.Icon, { icon: status.icon, style: { width: '16px', height: '16px', color: status.color } }),
                h('span', { style: styles.name }, name)
            ),
            h('div', { style: styles.status },
                h('span', null, status.text)
            )
        ),
        info && isExpanded && h('div', { style: styles.info }, info)
    );
}

return { TestResult };
