const { h } = dc.preact;

function ThreatMatrixDashboard({ data, theme }) {
    if (!data) return null;
    const styles = {
        matrix: { border: '1px solid ' + theme.accentBorder, borderRadius: '6px', backgroundColor: theme.backgroundAlt, padding: '12px', marginTop: '12px', color: theme.foreground },
        header: { textAlign: 'center', color: theme.accent, letterSpacing: '1px', fontSize: '15px', fontWeight: 'bold', marginBottom: '12px', textTransform: 'uppercase' },
        grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '10px' },
        section: { border: '1px solid ' + theme.accentBorder, padding: '10px', borderRadius: '4px', backgroundColor: theme.backgroundAlt2 },
        sectionTitle: { display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 'bold', color: theme.accent, marginBottom: '8px', fontSize: '13px' },
        item: { fontSize: '12px', lineHeight: '1.6', color: theme.foregroundMuted, margin: '4px 0' },
        highlight: { color: theme.foreground, fontWeight: 'bold' }
    };
    return h('div', { style: styles.matrix },
        h('div', { style: styles.header }, 'Aetherium Audit Summary'),
        h('div', { style: styles.grid },
            h('div', { style: styles.section },
                h('div', { style: styles.sectionTitle }, h(dc.Icon, { icon: 'cpu', style: { width: '14px', height: '14px' } }), 'Execution Environment'),
                h('p', { style: styles.item }, 'Node Version: ', h('span', { style: styles.highlight }, data.nodeVersion)),
                h('p', { style: styles.item }, 'User Context: ', h('span', { style: styles.highlight }, data.user)),
            ),
            h('div', { style: styles.section },
                h('div', { style: styles.sectionTitle }, h(dc.Icon, { icon: 'shield-alert', style: { width: '14px', height: '14px' } }), 'Threat Intelligence'),
                h('p', { style: styles.item }, 'Sandbox Escape: ', h('span', { style: { color: theme.red, fontWeight: 'bold' } }, data.sandboxEscape ? 'CONFIRMED' : 'MITIGATED')),
                h('p', { style: styles.item }, 'RCE Vector: ', h('span', { style: { color: theme.red, fontWeight: 'bold' } }, data.rceVector ? 'CONFIRMED' : 'MITIGATED')),
                h('p', { style: styles.item }, 'Persistence: ', h('span', { style: { color: theme.red, fontWeight: 'bold' } }, data.persistence ? 'CONFIRMED' : 'MITIGATED')),
            ),
            h('div', { style: styles.section },
                h('div', { style: styles.sectionTitle }, h(dc.Icon, { icon: 'globe', style: { width: '14px', height: '14px' } }), 'Application Bridge'),
                h('p', { style: styles.item }, 'Obsidian Vault: ', h('span', { style: styles.highlight }, data.vaultName)),
                h('p', { style: styles.item }, 'UI Framework: ', h('span', { style: { color: theme.green, fontWeight: 'bold' } }, 'Preact')),
            )
        )
    );
}

return { ThreatMatrixDashboard };
