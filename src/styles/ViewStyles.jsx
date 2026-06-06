function getStyles() {
    return {
        theme: {
            background: 'var(--background-primary)',
            backgroundAlt: 'var(--background-secondary)',
            backgroundAlt2: 'var(--background-secondary-alt, var(--background-primary-alt))',
            foreground: 'var(--text-normal)',
            foregroundMuted: 'var(--text-muted)',
            accent: 'var(--interactive-accent)',
            accentDim: 'var(--background-modifier-hover)',
            accentBorder: 'var(--background-modifier-border)',
            red: 'var(--text-error, #ff4444)',
            green: 'var(--text-success, #44ff88)',
            yellow: 'var(--text-warning, #ffbb44)',
            blue: 'var(--text-accent, #4488ff)',
        },
        globalCss: `
            .dl-container {
                font-family: var(--font-interface, system-ui, -apple-system, sans-serif);
                background-color: var(--background-primary);
                color: var(--text-normal);
                padding: 16px;
                border-radius: 8px;
                border: 1px solid var(--background-modifier-border);
                box-sizing: border-box;
                min-height: 100%;
                display: flex;
                flex-direction: column;
                gap: 16px;
            }
            .dl-title {
                color: var(--text-normal);
                border-bottom: 2px solid var(--interactive-accent);
                padding-bottom: 8px;
                margin: 0;
                letter-spacing: 1px;
                font-weight: 600;
                fontSize: 18px;
                text-transform: uppercase;
            }
            .dl-subtitle {
                font-size: 13px;
                color: var(--text-muted);
                margin: -8px 0 12px 0;
                line-height: 1.4;
            }
            .dl-button-group {
                display: flex;
                gap: 8px;
                margin-bottom: 12px;
                flex-wrap: wrap;
            }
            .dl-button {
                padding: 8px 16px;
                font-size: 13px;
                font-weight: 600;
                color: var(--text-on-accent, var(--background-primary));
                background-color: var(--interactive-accent);
                border: 1px solid transparent;
                border-radius: 4px;
                cursor: pointer;
                transition: all 0.2s ease;
                display: inline-flex;
                align-items: center;
                gap: 6px;
            }
            .dl-button:hover {
                background-color: var(--interactive-accent-hover);
            }
            .dl-button.secondary {
                background-color: var(--background-secondary);
                color: var(--text-normal);
                border: 1px solid var(--background-modifier-border);
            }
            .dl-button.secondary:hover {
                background-color: var(--background-modifier-hover);
            }
            .dl-button:disabled {
                opacity: 0.5;
                cursor: not-allowed;
            }
            .dl-spinner {
                width: 40px;
                height: 40px;
                border-radius: 50%;
                border: 3px solid var(--background-modifier-border);
                border-top-color: var(--interactive-accent);
                animation: dl-spin 1s linear infinite;
            }
            @keyframes dl-spin {
                to { transform: rotate(360deg); }
            }
            .dl-conclusion-box {
                margin-top: 12px;
                padding: 12px;
                border: 2px solid var(--text-error, #ff4444);
                border-radius: 6px;
                background-color: rgba(239, 68, 68, 0.05);
            }
        `
    };
}

return { getStyles };
