/**
 * Pine Script v6 Strategy Builder - Code Generator
 * Translate strategy configuration into valid Pine Script v6 code
 */

const PineGenerator = (function() {
    'use strict';

    const INDENT = '    ';

    function prepareConfig(cfg) {
        const ind = IndicatorLibrary.getIndicatorById(cfg.indicatorId);
        if (!ind) return null;
        Object.assign(cfg, cfg.parameters);
        if (cfg.panel === undefined) {
            cfg.panel = 'main';
        }
        return cfg;
    }

    function generate(strategy) {
        const errors = validate(strategy);
        if (errors.length > 0) {
            return {
                success: false,
                code: `// Error: ${errors.join('\n// ')}
// Silakan perbaiki konfigurasi strategi.`,
                errors
            };
        }

        const sections = [
            { name: 'entry', label: 'Entry Long', data: strategy.rules.entry, action: 'strategy.entry("Long", strategy.long)' },
            { name: 'exit', label: 'Exit Long', data: strategy.rules.exit, action: 'strategy.close("Long", comment="Exit Long")' },
            { name: 'shortEntry', label: 'Entry Short', data: strategy.rules.shortEntry, action: 'strategy.entry("Short", strategy.short)' },
            { name: 'shortExit', label: 'Exit Short', data: strategy.rules.shortExit, action: 'strategy.close("Short", comment="Exit Short")' }
        ];

        // Collect all configs
        const allConfigs = [];
        sections.forEach(sec => collectConfigs(sec.data, allConfigs));

        // Generate main strategy script (all indicators used for logic, plots only for main panel)
        const mainState = buildIndicatorState(allConfigs, 'main');
        const logicLines = buildLogicSections(sections);
        const mainCode = buildMainScript(strategy, mainState, logicLines);

        // Generate support indicator script (only support-panel indicators)
        const supportConfigs = allConfigs
            .filter(cfg => cfg.panel === 'support')
            .map(cfg => Object.assign({}, cfg));
        let supportCode = null;
        if (supportConfigs.length > 0) {
            const supportState = buildIndicatorState(supportConfigs, 'support');
            supportCode = buildSupportScript(strategy, supportState);
        }

        return {
            success: true,
            code: mainCode,
            support: supportCode ? { code: supportCode, label: 'Support Panel' } : null,
            errors: []
        };

        function buildIndicatorState(configs, mode) {
            const state = {
                declarations: [],
                plots: [],
                inputs: [],
                shapes: []
            };

            const usedVarNames = new Set();
            function uniqueVarName(base) {
                let candidate = base;
                let counter = 1;
                while (usedVarNames.has(candidate)) {
                    candidate = base + '_' + counter;
                    counter++;
                }
                usedVarNames.add(candidate);
                return candidate;
            }

            const declarationGroups = new Map();
            configs.forEach(cfg => {
                prepareConfig(cfg);
                const ind = IndicatorLibrary.getIndicatorById(cfg.indicatorId);
                if (!ind) return;

                const tmpState = { declarations: [], plots: [], inputs: [] };
                const result = ind.generate(cfg, tmpState);

                if (mode === 'main') {
                    cfg._condition = result.condition;
                }

                const declKey = tmpState.declarations.map(d => {
                    const rhs = d.split(' = ').slice(1).join(' = ').trim();
                    return cfg.varName ? rhs.replaceAll(cfg.varName, '__BASE__') : rhs;
                }).sort().join('\n');
                if (declarationGroups.has(declKey)) {
                    const existing = declarationGroups.get(declKey);
                    cfg.varName = existing.varName;
                    cfg._skipDecl = true;
                    if (mode === 'main') {
                        const tmpState2 = { declarations: [], plots: [], inputs: [] };
                        const result2 = ind.generate(cfg, tmpState2);
                        cfg._condition = result2.condition;
                    }
                    return;
                }

                cfg.varName = uniqueVarName(cfg.varName || ind.id);
                declarationGroups.set(declKey, cfg);
                state.declarations.push(...tmpState.declarations);
                state.inputs.push(...tmpState.inputs);
                if (result.plot && !cfg._noPlot) {
                    const plots = Array.isArray(result.plot) ? result.plot : [{ varName: result.plot, label: ind.name }];
                    const includePlot = mode === 'support' || cfg.panel !== 'support';
                    if (includePlot) {
                        plots.forEach((p, i) => {
                            state.plots.push({ varName: p.varName || p, label: p.label || ind.name, color: null });
                        });
                    }
                }
                if (mode === 'main' && result.shape && !cfg._noShape) {
                    state.shapes.push({ ...result.shape, condition: result.condition });
                }
            });

            return state;
        }

        function buildLogicSections(sections) {
            const logicLines = [];
            sections.forEach(sec => {
                if (sec.data && sec.data.length > 0) {
                    const condition = buildGroupCondition(sec.data, 'and');
                    logicLines.push(`// ${sec.label}`);
                    logicLines.push(`if ${condition}`);
                    logicLines.push(INDENT + sec.action);
                    logicLines.push('');
                }
            });
            return logicLines;
        }

        function buildMainScript(strategy, state, logicLines) {
            const lines = [];
            lines.push('// @version=6');
            lines.push(`strategy("${escapeString(strategy.name)}", overlay=${strategy.overlay}, default_qty_type=${strategy.qtyType}, default_qty_value=${strategy.qtyValue}, initial_capital=10000)`);
            lines.push('');
            lines.push('// === Input & Parameter Declarations ===');
            if (state.inputs.length > 0) {
                lines.push(...state.inputs);
            } else {
                lines.push('// (no custom inputs used)');
            }
            lines.push('');
            lines.push('// === Indicator Declarations ===');
            if (state.declarations.length > 0) {
                state.declarations.forEach(d => lines.push(d));
            } else {
                lines.push('// (no indicators used)');
            }
            lines.push('');
            lines.push('// === Plots ===');
            const plotColors = ['color.blue', 'color.orange', 'color.green', 'color.red', 'color.purple', 'color.yellow', 'color.aqua', 'color.lime', 'color.fuchsia', 'color.teal'];
            if (state.plots.length > 0) {
                state.plots.forEach((p, idx) => {
                    const color = plotColors[idx % plotColors.length];
                    lines.push(`plot(${p.varName}, title="${escapeString(p.label)}", color=${color})`);
                });
            }
            if (state.shapes.length > 0) {
                state.shapes.forEach(s => {
                    lines.push(`plotshape(${s.condition}, title="${escapeString(s.title)}", text="${escapeString(s.text)}", location=${s.location}, color=${s.color}, style=${s.style}, size=${s.size})`);
                });
            }
            if (state.plots.length === 0 && state.shapes.length === 0) {
                lines.push('// (no plots)');
            }
            lines.push('');
            lines.push('// === Strategy Logic ===');
            if (logicLines.length > 0) {
                lines.push(...logicLines);
            } else {
                lines.push('// (no rules defined)');
            }
            return lines.join('\n');
        }

        function buildSupportScript(strategy, state) {
            const lines = [];
            lines.push('// @version=6');
            lines.push(`indicator("${escapeString(strategy.name + ' - Support')}", overlay=false)`);
            lines.push('');
            lines.push('// === Input & Parameter Declarations ===');
            if (state.inputs.length > 0) {
                lines.push(...state.inputs);
            } else {
                lines.push('// (no custom inputs used)');
            }
            lines.push('');
            lines.push('// === Indicator Declarations ===');
            if (state.declarations.length > 0) {
                state.declarations.forEach(d => lines.push(d));
            } else {
                lines.push('// (no indicators used)');
            }
            lines.push('');
            lines.push('// === Plots ===');
            const plotColors = ['color.blue', 'color.orange', 'color.green', 'color.red', 'color.purple', 'color.yellow', 'color.aqua', 'color.lime', 'color.fuchsia', 'color.teal'];
            if (state.plots.length > 0) {
                state.plots.forEach((p, idx) => {
                    const color = plotColors[idx % plotColors.length];
                    lines.push(`plot(${p.varName}, title="${escapeString(p.label)}", color=${color})`);
                });
            } else {
                lines.push('// (no plots)');
            }
            return lines.join('\n');
        }
    }

    function collectConfigs(nodes, out) {
        if (!Array.isArray(nodes)) return;
        nodes.forEach(node => {
            if (node.type === 'indicator') {
                out.push(node.config);
            } else if (node.type === 'group' && Array.isArray(node.children)) {
                collectConfigs(node.children, out);
            }
        });
    }

    function buildGroupCondition(nodes, defaultOperator) {
        if (!Array.isArray(nodes) || nodes.length === 0) return 'true';
        
        const conditions = nodes.map(node => {
            if (node.type === 'indicator') {
                return node.config._condition || 'true';
            } else if (node.type === 'group' && Array.isArray(node.children)) {
                return buildGroupCondition(node.children, node.operator || 'and');
            }
            return 'true';
        }).filter(c => c !== 'true');

        if (conditions.length === 0) return 'true';
        if (conditions.length === 1) return conditions[0];
        
        const operator = defaultOperator === 'or' ? ' or ' : ' and ';
        return '(' + conditions.map(c => `(${c})`).join(operator) + ')';
    }

    function validate(strategy) {
        const errors = [];
        if (!strategy || typeof strategy !== 'object') {
            errors.push('Strategi tidak valid');
            return errors;
        }
        if (!strategy.name || strategy.name.trim().length === 0) {
            errors.push('Nama strategi tidak boleh kosong');
        }
        
        const totalRules = countRules(strategy.rules.entry) + countRules(strategy.rules.exit) + 
                          countRules(strategy.rules.shortEntry) + countRules(strategy.rules.shortExit);
        if (totalRules === 0) {
            errors.push('Minimal tambahkan 1 indikator/rule');
        }
        
        return errors;
    }

    function countRules(nodes) {
        if (!Array.isArray(nodes)) return 0;
        let count = 0;
        nodes.forEach(node => {
            if (node.type === 'indicator') count++;
            else if (node.type === 'group' && Array.isArray(node.children)) count += countRules(node.children);
        });
        return count;
    }

    function escapeString(str) {
        return String(str).replace(/"/g, '\\"').replace(/\n/g, ' ');
    }

    return {
        generate,
        validate
    };
})();

if (typeof window !== 'undefined') {
    window.PineGenerator = PineGenerator;
}
