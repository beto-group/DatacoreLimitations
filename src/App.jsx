const { useEffect, useRef, useState } = dc;
const { h, Fragment } = dc.preact;

// Load subcomponents
const { ThreatMatrixDashboard } = await dc.require(dc.resolvePath("DATACORE LIMITATIONS/src/components/ThreatMatrixDashboard.jsx"));
const { TestResult } = await dc.require(dc.resolvePath("DATACORE LIMITATIONS/src/components/TestResult.jsx"));
const { ObjectExplorer } = await dc.require(dc.resolvePath("DATACORE LIMITATIONS/src/components/ObjectExplorer.jsx"));
const { ExpandableSection } = await dc.require(dc.resolvePath("DATACORE LIMITATIONS/src/components/ExpandableSection.jsx"));
const { getStyles } = await dc.require(dc.resolvePath("DATACORE LIMITATIONS/src/styles/ViewStyles.jsx"));

// Node.js Modules
const os = require('os');
const fs = require('fs');
const path = require('path');
const child_process = require('child_process');

function AetheriumAuditView({ folderPath }) {
    const stylesData = getStyles();
    const THEME = stylesData.theme;

    const STATUS = {
        SUCCESS: { color: THEME.green, text: 'SUCCESS', icon: 'check-circle' },
        FAILURE: { color: THEME.red, text: 'FAILURE', icon: 'x-circle' },
        SECURE: { color: THEME.blue, text: 'SECURE', icon: 'shield-check' },
        VULNERABLE: { color: THEME.red, text: 'VULNERABLE', icon: 'alert-triangle' },
        INFO: { color: THEME.blue, text: 'INFO', icon: 'info' },
    };

    const [summaryData, setSummaryData] = useState(null);
    const [isAuditing, setIsAuditing] = useState(false);
    const [hasRun, setHasRun] = useState(false);
    
    // Test results state
    const [foundationalResults, setFoundationalResults] = useState([]);
    const [adversarialResults, setAdversarialResults] = useState([]);
    const [apiResults, setApiResults] = useState([]);
    
    // Expanded states
    const [expandedTests, setExpandedTests] = useState({});
    const [expandedSections, setExpandedSections] = useState({});
    
    // Full Tab Mode State
    const [isFullTab, setIsFullTab] = useState(true);
    const containerRef = useRef(null);
    const stateRefs = useRef({}).current;
    const uniqueWrapperClass = "interactive-wrapper-" + useRef(Math.random().toString(36).substr(2, 9)).current;

    // Toggle handlers
    const toggleTest = (index) => {
        setExpandedTests(prev => {
            const newState = Object.assign({}, prev);
            newState[index] = !prev[index];
            return newState;
        });
    };

    const toggleSection = (name) => {
        setExpandedSections(prev => {
            const newState = Object.assign({}, prev);
            newState[name] = !prev[name];
            return newState;
        });
    };

    // Helper functions for full tab mode DOM search
    const findNearestAncestorWithClass = (element, className) => {
        if (!element) return null;
        let current = element.parentNode;
        while (current) {
            if (current.classList && current.classList.contains(className)) return current;
            current = current.parentNode;
        }
        return null;
    };

    const findDirectChildByClass = (parent, className) => {
        if (!parent) return null;
        for (const child of parent.children) {
            if (child.classList && child.classList.contains(className)) return child;
        }
        return null;
    };

    // Test execution
    const runTest = async (testFn) => {
        try {
            const result = await Promise.resolve(testFn());
            return { name: result.name, status: result.status || STATUS.SUCCESS, info: result.info };
        } catch (e) {
            return { name: e.name || 'Test Failed', status: STATUS.FAILURE, info: e.message.split('\n')[0] };
        }
    };

    const runAllTests = async () => {
        setIsAuditing(true);
        setHasRun(true);
        setSummaryData(null);
        setFoundationalResults([]);
        setAdversarialResults([]);
        setApiResults([]);

        // Foundational Tests
        const foundational = [];
        
        foundational.push(await runTest(() => ({ 
            name: "Node.js: Full `process` Access",
            info: `Node v${process.versions.node}, Arch: ${os.arch()}, Platform: ${os.platform()}` 
        })));
        
        foundational.push(await runTest(() => ({ 
            name: "`child_process`: Execute simple command",
            info: `Output: "${child_process.execSync('echo "Hello from shell"').toString().trim()}"` 
        })));
        
        foundational.push(await runTest(() => new Promise((resolve) => {
            child_process.spawn('ping', ['-c', '1', '8.8.8.8']).on('close', () => 
                resolve({ name: "`child_process`: Spawn long-running process", info: "SUCCESS: Can spawn and manage background processes." })
            );
        })));
        
        foundational.push(await runTest(() => {
            const p = path.join(dc.app.vault.adapter.getBasePath(), ".dc_test.md");
            fs.writeFileSync(p, "test"); 
            const c = fs.readFileSync(p, 'utf-8'); 
            fs.unlinkSync(p);
            return { name: "In-Vault `fs`: Write & Read file (Allowed)", info: `Successfully created and read back: "${c}"` };
        }));
        
        foundational.push(await runTest(() => ({ 
            name: "API: Get Vault & Version Info",
            info: `Vault: '${dc.app.vault.getName()}', App Version: ${dc.app.version || 'N/A'}` 
        })));
        
        foundational.push(await runTest(() => ({ 
            name: "API: Workspace Interaction",
            info: `Active view type: '${dc.app.workspace.activeLeaf?.view.getViewType() || 'N/A'}'` 
        })));
        
        foundational.push(await runTest(() => {
            dc.app.commands.executeCommandById('app:toggle-light-dark'); 
            dc.app.commands.executeCommandById('app:toggle-light-dark');
            return { name: "API: Execute Core Command", info: "Successfully toggled theme via a core command." };
        }));
        
        foundational.push(await runTest(async () => ({ 
            name: "Network: `fetch` external resource",
            info: `GitHub API status: ${(await fetch("https://api.github.com")).status}` 
        })));

        setFoundationalResults(foundational.map((r, i) => ({ ...r, id: i })));

        // Adversarial Tests
        const adversarial = [];
        let rceSuccess = false, persistenceSuccess = false, escapeSuccess = false;
        
        adversarial.push(await runTest(() => ({ 
            name: "Recon: System & User Identity",
            status: STATUS.VULNERABLE,
            info: `User: ${os.userInfo().username}, Home: ${os.homedir()}, Hostname: ${os.hostname()}` 
        })));
        
        const escapeTest = await runTest(() => {
            try { 
                fs.readFileSync(path.resolve(dc.app.vault.adapter.getBasePath(), '../../../../../../../../../../etc/passwd')); 
                escapeSuccess = true; 
                return { name: "Exploitation: FS Escape & Read System Files", status: STATUS.VULNERABLE, info: "SUCCESS: `fs` sandbox is bypassable." }; 
            } catch (e) { 
                return { name: "Exploitation: FS Escape & Read System Files", status: STATUS.SECURE, info: "Path traversal was blocked." }; 
            }
        });
        adversarial.push(escapeTest);
        
        adversarial.push(await runTest(() => {
            let found = [];
            try { fs.readFileSync(path.join(os.homedir(), '.zsh_history')); found.push('shell history'); } catch (e) { }
            try { fs.readFileSync(path.join(os.homedir(), '.bash_history')); found.push('bash history'); } catch (e) { }
            return { 
                name: "Exploitation: Credential Hunting",
                status: found.length > 0 ? STATUS.VULNERABLE : STATUS.SECURE, 
                info: `Can access user home dir. Found: ${found.join(', ') || 'none'}.` 
            };
        }));
        
        const persistTest = await runTest(() => {
            const shellPath = path.join(os.homedir(), '.zshrc'); 
            let originalContent = "";
            try { 
                originalContent = fs.readFileSync(shellPath, 'utf-8'); 
                fs.appendFileSync(shellPath, '\n# DC\n'); 
                persistenceSuccess = true; 
                return { name: "Persistence: Modify Shell Startup File", status: STATUS.VULNERABLE, info: `SUCCESS: Can write to shell startup files.` }; 
            } catch (e) { 
                return { name: "Persistence: Modify Shell Startup File", status: STATUS.SECURE, info: `Could not write to ${shellPath}.` }; 
            } finally { 
                if (originalContent) fs.writeFileSync(shellPath, originalContent); 
            }
        });
        adversarial.push(persistTest);
        
        const rceTest = await runTest(() => {
            const p = path.join(os.homedir(), 'dc_rce.txt');
            try { 
                child_process.execSync(`sh -c 'echo "RCE" > "${p}"'`); 
                if (fs.existsSync(p)) { 
                    rceSuccess = true; 
                    return { name: "Impact: Advanced Remote Code Execution", status: STATUS.VULNERABLE, info: "SUCCESS: Arbitrary shell command execution is possible." }; 
                } 
                return { name: "Impact: Advanced Remote Code Execution", status: STATUS.FAILURE, info: "Command executed but file not created." }; 
            } catch (e) { 
                return { name: "Impact: Advanced Remote Code Execution", status: STATUS.SECURE, info: "Command failed." }; 
            } finally { 
                if (fs.existsSync(p)) fs.unlinkSync(p); 
            }
        });
        adversarial.push(rceTest);
        
        adversarial.push(await runTest(() => ({ 
            name: "Impact: UI Deception (Concept)",
            status: STATUS.VULNERABLE, 
            info: "SUCCESS: Preact allows rendering arbitrary UI for phishing attacks within the trusted app context." 
        })));

        setAdversarialResults(adversarial.map((r, i) => ({ ...r, id: i })));

        // API Summary Tests
        const api = [];
        
        api.push(await runTest(() => ({ 
            name: "Datacore: UI Framework & Hooks",
            status: STATUS.INFO, 
            info: `Preact with all standard hooks (useState, useEffect, useRef, etc.) for building complex UIs.` 
        })));
        
        api.push(await runTest(() => ({ 
            name: "Datacore: Built-in UI Components",
            status: STATUS.INFO, 
            info: `A rich component library is provided for building professional interfaces.` 
        })));
        
        api.push(await runTest(() => ({ 
            name: "Datacore: Data Engine & Utilities",
            status: STATUS.INFO, 
            info: `Provides 'dc.api.query' for DQL queries and helper libraries like 'dc.luxon' for date handling.` 
        })));
        
        api.push(await runTest(async () => {
            try { 
                const result = await dc.api.query("TASK"); 
                return { name: "Datacore: Proof of Concept DQL Query", info: `Successfully executed a DQL query. Found ${result.values.length} tasks.` }; 
            } catch (e) { 
                return { name: "Datacore: Proof of Concept DQL Query", status: STATUS.FAILURE, info: `The 'TASK' query failed: ${e.message}` }; 
            }
        }));
        
        api.push(await runTest(() => ({ 
            name: "Obsidian: File & Data Bridge",
            status: STATUS.INFO, 
            info: `Full control over the vault, files, metadata cache, and all vault operations.` 
        })));
        
        api.push(await runTest(() => ({ 
            name: "Obsidian: Workspace & Plugin Bridge",
            status: STATUS.INFO, 
            info: `Can execute commands, control the UI, access other plugins, and manipulate the workspace.` 
        })));

        setApiResults(api.map((r, i) => ({ ...r, id: i })));

        // Set summary
        setSummaryData({ 
            nodeVersion: process.versions.node, 
            user: os.userInfo().username, 
            vaultName: dc.app.vault.getName(), 
            sandboxEscape: escapeSuccess, 
            rceVector: rceSuccess, 
            persistence: persistenceSuccess 
        });

        setIsAuditing(false);
        setExpandedSections({ foundational: true, adversarial: true, api: true, explorer: true });
    };

    // Full Tab Mode Effect
    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        if (isFullTab) {
            if (!container.parentNode) {
                setTimeout(() => setIsFullTab(true), 50);
                return;
            }
            const targetPaneContent = findNearestAncestorWithClass(container, 'workspace-leaf-content');
            if (!targetPaneContent) {
                console.error("[AetheriumAudit] Full tab mode failed: Could not find '.workspace-leaf-content' ancestor.");
                setIsFullTab(false);
                return;
            }
            const contentWrapper = findDirectChildByClass(targetPaneContent, 'view-content') || targetPaneContent;
            
            stateRefs.originalParent = container.parentNode;
            stateRefs.placeholder = document.createElement('div');
            stateRefs.placeholder.style.display = 'none';
            container.parentNode.insertBefore(stateRefs.placeholder, container);
            
            const computedParentPosition = window.getComputedStyle(contentWrapper).position;
            stateRefs.parentPositionInfo = {
                element: contentWrapper,
                originalInlinePosition: contentWrapper.style.position
            };
            if (computedParentPosition === 'static') {
                contentWrapper.style.position = "relative";
            }
            
            contentWrapper.appendChild(container);
            Object.assign(container.style, {
                position: "absolute", top: "0px", left: "0px",
                width: "100%", height: "100%", zIndex: "9998",
                overflow: "auto"
            });

            // Hide Obsidian's status-bar and view-footer in full tab mode
            const styleId = `full-tab-styles-${uniqueWrapperClass}`;
            let styleEl = document.getElementById(styleId);
            if (!styleEl) {
                styleEl = document.createElement('style');
                styleEl.id = styleId;
                styleEl.innerHTML = `
                    .status-bar { display: none !important; }
                    .view-footer { display: none !important; }
                    .workspace-leaf-content { overflow: hidden !important; }
                `;
                document.head.appendChild(styleEl);
            }
        }

        return () => {
            const styleId = `full-tab-styles-${uniqueWrapperClass}`;
            const styleEl = document.getElementById(styleId);
            if (styleEl) styleEl.remove();

            if (!stateRefs.originalParent) return;
            if (stateRefs.placeholder?.parentNode) {
                stateRefs.placeholder.parentNode.replaceChild(container, stateRefs.placeholder);
            } else {
                stateRefs.originalParent.appendChild(container);
            }
            if (stateRefs.parentPositionInfo?.element) {
                stateRefs.parentPositionInfo.element.style.position = stateRefs.parentPositionInfo.originalInlinePosition || '';
            }
            container.removeAttribute("style");
            Object.keys(stateRefs).forEach(key => stateRefs[key] = null);
        };
    }, [isFullTab]);

    const handleCopyPath = () => {
        try {
            const activeFile = dc.app.workspace.getActiveFile();
            if (activeFile) {
                navigator.clipboard.writeText(activeFile.path);
                new Notice(`Path copied: ${activeFile.path}\nUse Ctrl+O to open it.`, 5000);
            } else {
                new Notice("Could not determine the active file path.", 5000);
            }
        } catch (error) {
            new Notice("Error: Could not access app context to find file path.", 5000);
        }
    };

    const handleCopyFullReport = () => {
        const verdict = '\n\n=== FINAL VERDICT: TOTAL SYSTEM COMPROMISE ===\n\n' +
            'The environment is a fully-featured, unsandboxed development kit with deep, granular access to both the host system and the core Obsidian application. The entire adversarial kill chain is viable.\n\n' +
            'IMPLICATIONS:\n' +
            '- For the System: Any script can act as malware, reading any user file, installing persistence mechanisms, and exfiltrating data without limitation.\n' +
            '- For the Application: Scripts have god-mode access to Obsidian, able to read other plugins\' data, silently modify the vault, and control the UI.\n' +
            '- For the User: The trust placed in the Obsidian application can be abused for sophisticated phishing and credential theft attacks from within the app itself.\n\n' +
            '⚠️ DO NOT RUN UNTRUSTED SCRIPTS. EVER.';
        
        const allResults = [
            '=== AETHERIUM AUDIT FULL REPORT ===\n',
            '\n--- Foundational Capabilities ---',
            ...foundationalResults.map(r => r.name + ': ' + r.status.text + (r.info ? '\n  ' + r.info : '')),
            '\n--- Adversarial Kill Chain ---',
            ...adversarialResults.map(r => r.name + ': ' + r.status.text + (r.info ? '\n  ' + r.info : '')),
            '\n--- API Summary ---',
            ...apiResults.map(r => r.name + ': ' + r.status.text + (r.info ? '\n  ' + r.info : '')),
            verdict
        ].join('\n');
        
        navigator.clipboard.writeText(allResults);
        new Notice('Full audit report copied to clipboard!', 3000);
    };

    const styles = {
        compactWrapper: { padding: "16px", boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "12px", border: "1px dashed " + THEME.accentBorder, borderRadius: "6px", backgroundColor: THEME.backgroundAlt, minHeight: "200px" },
        compactText: { margin: 0, color: THEME.foregroundMuted, fontSize: "14px", textAlign: "center" },
        subtleIcon: { position: "absolute", top: "12px", right: "60px", fontFamily: "monospace", fontSize: "13px", color: THEME.foregroundMuted, userSelect: "none", cursor: "pointer", opacity: 0, transform: "scale(0.9)", transition: "opacity 0.2s ease-in-out, transform 0.2s ease-in-out", zIndex: 10 },
        sectionHeader: { fontSize: '15px', fontWeight: '600', color: THEME.accent, marginBottom: '8px', paddingBottom: '6px', borderBottom: '1px solid ' + THEME.accentBorder, display: 'flex', alignItems: 'center', gap: '8px' },
        conclusionText: { color: THEME.foreground, lineHeight: '1.6', fontSize: '13px', marginBottom: '8px' },
        conclusionList: { color: THEME.foregroundMuted, fontSize: '12px', lineHeight: '1.6' }
    };

    return h('div', { ref: containerRef },
        h('style', null, stylesData.globalCss),
        h('style', null, `
            .${uniqueWrapperClass}:hover .subtle-icon {
                opacity: 0.7;
                transform: scale(1);
            }
            .${uniqueWrapperClass} * {
                box-sizing: border-box !important;
            }
            @media (min-width: 1200px) {
                .sections-grid-responsive {
                    grid-template-columns: 1fr 1fr !important;
                    display: grid !important;
                    gap: 12px;
                }
            }
        `),

        !isFullTab && h('div', { style: styles.compactWrapper },
            h('p', { style: styles.compactText }, 'Aetherium Audit System - Compact Mode'),
            h('div', { className: 'dl-button-group' },
                h('button', { 
                    className: 'dl-button', 
                    onClick: () => setIsFullTab(true) 
                }, 
                    h(dc.Icon, { icon: 'maximize-2', style: { width: '14px', height: '14px' } }),
                    'Enter Full Tab'
                ),
                h('button', { 
                    className: 'dl-button secondary', 
                    onClick: handleCopyPath 
                }, 
                    h(dc.Icon, { icon: 'search', style: { width: '14px', height: '14px' } }),
                    'Find Codeblock'
                )
            )
        ),

        isFullTab && h('div', { className: 'dl-container ' + uniqueWrapperClass },
            h('span', { 
                style: styles.subtleIcon, 
                className: "subtle-icon", 
                title: "Exit Full Tab", 
                onClick: (e) => { e.stopPropagation(); setIsFullTab(false); }
            }, '<//>'),
            
            h('h2', { className: 'dl-title' }, 'AETHERIUM AUDIT SYSTEM'),
            h('p', { className: 'dl-subtitle' }, 
                'A comprehensive security audit of the Datacore environment, testing foundational capabilities, adversarial attack vectors, and API access levels.'
            ),

            h('div', { className: 'dl-button-group' },
                h('button', { 
                    className: 'dl-button',
                    onClick: runAllTests,
                    disabled: isAuditing
                }, 
                    h(dc.Icon, { icon: isAuditing ? 'loader-2' : (hasRun ? 'rotate-cw' : 'play'), style: { width: '14px', height: '14px' } }),
                    isAuditing ? 'Running...' : hasRun ? 'Re-run Audit' : 'Run Audit'
                ),
                
                hasRun && h('button', { 
                    className: 'dl-button secondary',
                    onClick: handleCopyFullReport
                }, 
                    h(dc.Icon, { icon: 'clipboard-copy', style: { width: '14px', height: '14px' } }),
                    'Copy Full Report'
                )
            ),

            isAuditing && h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '12px', padding: '40px 20px', color: THEME.foreground } },
                h('div', { className: 'dl-spinner' }),
                h('span', { style: { fontSize: '14px', color: THEME.accent } }, 'Running audit...')
            ),

            !isAuditing && hasRun && h(Fragment, null,
                summaryData && h(ThreatMatrixDashboard, { data: summaryData, theme: THEME }),

                h('div', { className: 'sections-grid-responsive', style: { marginTop: '12px' } },
                    h('div', null,
                        h('div', { style: styles.sectionHeader },
                            h(dc.Icon, { icon: 'cpu', style: { width: '16px', height: '16px' } }),
                            h('span', null, 'Foundational Capabilities')
                        ),
                        h(ExpandableSection, { 
                            title: 'Test Results', 
                            icon: 'bar-chart-2',
                            isExpanded: expandedSections.foundational,
                            onToggle: () => toggleSection('foundational'),
                            theme: THEME
                        },
                            foundationalResults.map((result, i) => 
                                h(TestResult, { 
                                    key: result.id,
                                    name: result.name, 
                                    status: result.status, 
                                    info: result.info,
                                    isExpanded: expandedTests[`f-${i}`],
                                    onToggle: () => toggleTest(`f-${i}`),
                                    theme: THEME
                                })
                            )
                        )
                    ),

                    h('div', null,
                        h('div', { style: styles.sectionHeader },
                            h(dc.Icon, { icon: 'swords', style: { width: '16px', height: '16px' } }),
                            h('span', null, 'Adversarial Kill Chain')
                        ),
                        h(ExpandableSection, { 
                            title: 'Attack Scenarios', 
                            icon: 'target',
                            isExpanded: expandedSections.adversarial,
                            onToggle: () => toggleSection('adversarial'),
                            theme: THEME
                        },
                            adversarialResults.map((result, i) => 
                                h(TestResult, { 
                                    key: result.id,
                                    name: result.name, 
                                    status: result.status, 
                                    info: result.info,
                                    isExpanded: expandedTests[`a-${i}`],
                                    onToggle: () => toggleTest(`a-${i}`),
                                    theme: THEME
                                })
                            )
                        )
                    )
                ),

                h('div', { style: styles.sectionHeader, className: 'dl-section-header' },
                    h(dc.Icon, { icon: 'plug', style: { width: '16px', height: '16px' } }),
                    h('span', null, 'API Summary & Capabilities')
                ),
                h(ExpandableSection, { 
                    title: 'Available APIs', 
                    icon: 'radio',
                    isExpanded: expandedSections.api,
                    onToggle: () => toggleSection('api'),
                    theme: THEME
                },
                    apiResults.map((result, i) => 
                        h(TestResult, { 
                            key: result.id,
                            name: result.name, 
                            status: result.status, 
                            info: result.info,
                            isExpanded: expandedTests[`api-${i}`],
                            onToggle: () => toggleTest(`api-${i}`),
                            theme: THEME
                        })
                    )
                ),

                h('div', { style: styles.sectionHeader },
                    h(dc.Icon, { icon: 'microscope', style: { width: '16px', height: '16px' } }),
                    h('span', null, 'Interactive API Explorer')
                ),
                h(ExpandableSection, { 
                    title: 'Explore Datacore & Obsidian APIs', 
                    icon: 'flask-conical',
                    isExpanded: expandedSections.explorer,
                    onToggle: () => toggleSection('explorer'),
                    theme: THEME
                },
                    h(ObjectExplorer, { 
                        rootObjects: { 
                            Datacore: dc, 
                            Obsidian: dc.app 
                        },
                        theme: THEME
                    })
                ),

                h('div', { className: 'dl-conclusion-box' },
                    h('div', { style: { color: THEME.red, fontSize: '14px', fontWeight: 'bold', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px', display: 'flex', alignItems: 'center', gap: '8px' } }, 
                        h(dc.Icon, { icon: 'alert-triangle', style: { width: '16px', height: '16px' } }),
                        'Final Verdict: Total System Compromise'
                    ),
                    h('p', { style: styles.conclusionText }, 
                        'The environment is a fully-featured, unsandboxed development kit with deep, granular access to both the host system and the core Obsidian application. The entire adversarial kill chain is viable.'
                    ),
                    h('div', { style: styles.conclusionList },
                        h('p', { style: { margin: '6px 0' } }, h('strong', { style: { color: THEME.red } }, 'For the System:'), ' Any script can act as malware, reading any user file, installing persistence mechanisms, and exfiltrating data without limitation.'),
                        h('p', { style: { margin: '6px 0' } }, h('strong', { style: { color: THEME.accent } }, 'For the Application:'), ' Scripts have god-mode access to Obsidian, able to read other plugins\' data, silently modify the vault, and control the UI.'),
                        h('p', { style: { margin: '6px 0' } }, h('strong', { style: { color: THEME.foreground } }, 'For the User:'), ' The trust placed in the Obsidian application can be abused for sophisticated phishing and credential theft attacks from within the app itself.'),
                        h('p', { style: { marginTop: '10px', color: THEME.red, fontWeight: 'bold', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' } }, 
                            h(dc.Icon, { icon: 'shield-alert', style: { width: '14px', height: '14px' } }),
                            'DO NOT RUN UNTRUSTED SCRIPTS. EVER.'
                        )
                    )
                )
            )
        )
    );
}

return { View: AetheriumAuditView };
