async function View({ folderPath }) {
    const fs = require('fs');

    const Agent = {
        timer: null,
        start: (fPath, onReload) => {
            if (Agent.timer) clearInterval(Agent.timer);
            const cmdFile = fPath + '/data/mcp_commands.json';
            const logFile = fPath + '/data/mcp_activity.json';

            Agent.timer = setInterval(async () => {
                try {
                    const adapter = dc.app.vault.adapter;
                    if (!(await adapter.exists(cmdFile))) return;

                    const content = await adapter.read(cmdFile);
                    let cmd;
                    try { cmd = JSON.parse(content); } catch (e) { return; }

                    if (cmd && cmd.executed === false) {
                        const SAFE_ACTIONS = ['reload'];

                        if (SAFE_ACTIONS.includes(cmd.action)) {
                            cmd.executed = true;
                            cmd.result = "Executed by Safe Agent";
                            cmd.executedAt = new Date().toISOString();

                            await adapter.write(cmdFile, JSON.stringify(cmd, null, 2));

                            if (cmd.action === 'reload') {
                                const act = [{ timestamp: new Date().toISOString(), action: 'reload', status: 'success', result: 'Reloading via Safe Agent' }];
                                try { await adapter.write(logFile, JSON.stringify(act, null, 2)); } catch (e) {}
                                onReload();
                            }
                        }
                    }
                } catch (e) { console.error("[SafeAgent] Error", e); }
            }, 1000);
            return () => clearInterval(Agent.timer);
        }
    };

    const SafeView = () => {
        const [app, setApp] = dc.useState(null);
        const [error, setError] = dc.useState(null);
        const [key, setKey] = dc.useState(0);

        dc.useEffect(() => {
            const stopAgent = Agent.start(folderPath, () => {
                if (dc.app.workspace.activeLeaf?.rebuildView) {
                    dc.app.workspace.activeLeaf.rebuildView();
                } else {
                    setKey(k => k + 1);
                }
            });
            return stopAgent;
        }, []);

        dc.useEffect(() => {
            const load = async () => {
                try {
                    console.log(`[SafeView] Loading modules... Timestamp: ${Date.now()}`);
                    const { View: MainApp } = await dc.require(folderPath + '/src/App.jsx');
                    setApp({ MainApp });
                    setError(null);
                } catch (e) {
                    console.error("Critical Load Error:", e);
                    setError(e);
                }
            };
            load();
        }, [key]);

        if (error) {
            return (
                <div style={{ padding: '40px', background: '#2d1b1b', color: '#ffaaaa', height: '100%', fontFamily: 'monospace', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
                    <div style={{ fontSize: '48px', marginBottom: '16px' }}>💥</div>
                    <h2 style={{ marginTop: 0, color: '#ff8888' }}>Component Crashed</h2>
                    <div style={{ background: 'rgba(0,0,0,0.3)', padding: '16px', borderRadius: '8px', overflow: 'auto', width: '100%', maxWidth: '600px', textAlign: 'left', border: '1px solid #522' }}>
                        <div style={{ fontWeight: 'bold', marginBottom: '8px', color: '#ffcccc' }}>{error.message}</div>
                        <div style={{ fontSize: '11px', opacity: 0.6 }}>{error.stack}</div>
                    </div>
                </div>
            );
        }

        if (!app) {
            return (
                <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#666' }}>
                    <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                        <span style={{ animation: 'spin 1s linear infinite' }}>⏳</span>
                        Loading Aetherium Audit...
                    </div>
                    <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
                </div>
            );
        }

        const { MainApp } = app;
        return <MainApp key={key} folderPath={folderPath} />;
    };

    return <SafeView />;
}

return { View };
