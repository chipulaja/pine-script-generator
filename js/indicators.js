/**
 * Pine Script v6 Strategy Builder - Indicator Library
 * Define available indicators, their parameters, and Pine Script generators
 */

const IndicatorLibrary = (function() {
    'use strict';

    // Helper to create unique variable names
    function makeId(prefix) {
        return (prefix || 'ind') + '_' + Math.random().toString(36).substr(2, 9);
    }

    // Common input sources
    const sources = ['close', 'open', 'high', 'low', 'hl2', 'hlc3', 'ohlc4', 'volume'];

    // Indicator definitions
    const indicators = [
        // === TREND ===
        {
            id: 'sma',
            name: 'Simple Moving Average (SMA)',
            category: 'trend',
            description: 'Moving average sederhana',
            parameters: [
                { id: 'length', name: 'Length', type: 'number', default: 20, min: 1, max: 500, step: 1 },
                { id: 'source', name: 'Source', type: 'select', default: 'close', options: sources },
                { id: 'direction', name: 'Direction', type: 'select', default: 'above', options: ['above', 'below', 'crosses_up', 'crosses_down'], description: 'Kondisi yang dicari' }
            ],
            generate: (cfg, state) => {
                const varName = cfg.varName || makeId('sma');
                const line = `${varName} = ta.sma(${cfg.source}, ${cfg.length})`;
                state.declarations.push(line);
                let condition;
                switch (cfg.direction) {
                    case 'above': condition = `${cfg.source} > ${varName}`; break;
                    case 'below': condition = `${cfg.source} < ${varName}`; break;
                    case 'crosses_up': condition = `ta.crossover(${cfg.source}, ${varName})`; break;
                    case 'crosses_down': condition = `ta.crossunder(${cfg.source}, ${varName})`; break;
                    default: condition = `${cfg.source} > ${varName}`;
                }
                return { condition, plot: varName };
            }
        },
        {
            id: 'ema',
            name: 'Exponential Moving Average (EMA)',
            category: 'trend',
            description: 'Moving average eksponensial',
            parameters: [
                { id: 'length', name: 'Length', type: 'number', default: 20, min: 1, max: 500, step: 1 },
                { id: 'source', name: 'Source', type: 'select', default: 'close', options: sources },
                { id: 'direction', name: 'Direction', type: 'select', default: 'above', options: ['above', 'below', 'crosses_up', 'crosses_down'] }
            ],
            generate: (cfg, state) => {
                const varName = cfg.varName || makeId('ema');
                state.declarations.push(`${varName} = ta.ema(${cfg.source}, ${cfg.length})`);
                let condition;
                switch (cfg.direction) {
                    case 'above': condition = `${cfg.source} > ${varName}`; break;
                    case 'below': condition = `${cfg.source} < ${varName}`; break;
                    case 'crosses_up': condition = `ta.crossover(${cfg.source}, ${varName})`; break;
                    case 'crosses_down': condition = `ta.crossunder(${cfg.source}, ${varName})`; break;
                    default: condition = `${cfg.source} > ${varName}`;
                }
                return { condition, plot: varName };
            }
        },
        {
            id: 'cross_ma',
            name: 'Cross MA',
            category: 'trend',
            description: 'Crossover atau crossunder antar dua moving average',
            parameters: [
                { id: 'fastLength', name: 'Fast Length', type: 'number', default: 9, min: 1, max: 500, step: 1 },
                { id: 'slowLength', name: 'Slow Length', type: 'number', default: 21, min: 1, max: 500, step: 1 },
                { id: 'type', name: 'MA Type', type: 'select', default: 'ema', options: ['sma', 'ema', 'wma', 'hma'] },
                { id: 'source', name: 'Source', type: 'select', default: 'close', options: sources },
                { id: 'direction', name: 'Direction', type: 'select', default: 'bullish', options: ['bullish', 'bearish'] }
            ],
            generate: (cfg, state) => {
                const fast = cfg.varName ? cfg.varName + '_fast' : makeId('fast');
                const slow = cfg.varName ? cfg.varName + '_slow' : makeId('slow');
                const maFunc = cfg.type === 'hma' ? 'ta.hma' : (cfg.type === 'wma' ? 'ta.wma' : (cfg.type === 'ema' ? 'ta.ema' : 'ta.sma'));
                state.declarations.push(`${fast} = ${maFunc}(${cfg.source}, ${cfg.fastLength})`);
                state.declarations.push(`${slow} = ${maFunc}(${cfg.source}, ${cfg.slowLength})`);
                const condition = cfg.direction === 'bullish'
                    ? `ta.crossover(${fast}, ${slow})`
                    : `ta.crossunder(${fast}, ${slow})`;
                return { condition, plot: [{ varName: fast, label: 'Cross MA Fast' }, { varName: slow, label: 'Cross MA Slow' }] };
            }
        },
        {
            id: 'supertrend',
            name: 'SuperTrend',
            category: 'trend',
            description: 'Indikator trend berbasis ATR',
            parameters: [
                { id: 'atrLength', name: 'ATR Length', type: 'number', default: 10, min: 1, max: 100, step: 1 },
                { id: 'factor', name: 'Factor', type: 'number', default: 3.0, min: 0.1, max: 10, step: 0.1 },
                { id: 'direction', name: 'Direction', type: 'select', default: 'bullish', options: ['bullish', 'bearish'] }
            ],
            generate: (cfg, state) => {
                const st = cfg.varName || makeId('st');
                const dir = st + '_dir';
                state.declarations.push(`[${st}, ${dir}] = ta.supertrend(${cfg.factor}, ${cfg.atrLength})`);
                const condition = cfg.direction === 'bullish'
                    ? `${dir} < 0`
                    : `${dir} > 0`;
                return { condition, plot: st };
            }
        },
        {
            id: 'adx',
            name: 'ADX (Average Directional Index)',
            category: 'trend',
            description: 'Ukur kekuatan trend',
            suggestSupportPanel: true,
            parameters: [
                { id: 'length', name: 'DI Length', type: 'number', default: 14, min: 1, max: 100, step: 1 },
                { id: 'smoothing', name: 'ADX Smoothing', type: 'number', default: 14, min: 1, max: 100, step: 1 },
                { id: 'threshold', name: 'Threshold', type: 'number', default: 25, min: 0, max: 100, step: 1 },
                { id: 'condition', name: 'Condition', type: 'select', default: 'above', options: ['above', 'below'] }
            ],
            generate: (cfg, state) => {
                const adx = cfg.varName || makeId('adx');
                const diPlus = adx + '_diPlus';
                const diMinus = adx + '_diMinus';
                state.declarations.push(`[${diPlus}, ${diMinus}, ${adx}] = ta.dmi(${cfg.length}, ${cfg.smoothing})`);
                const condition = cfg.condition === 'above'
                    ? `${adx} > ${cfg.threshold}`
                    : `${adx} < ${cfg.threshold}`;
                return { condition, plot: adx };
            }
        },
        {
            id: 'parabolic_sar',
            name: 'Parabolic SAR',
            category: 'trend',
            description: 'Sinyal reversal trend',
            parameters: [
                { id: 'start', name: 'Start', type: 'number', default: 0.02, min: 0.001, max: 1, step: 0.001 },
                { id: 'increment', name: 'Increment', type: 'number', default: 0.02, min: 0.001, max: 1, step: 0.001 },
                { id: 'max', name: 'Maximum', type: 'number', default: 0.2, min: 0.01, max: 1, step: 0.01 },
                { id: 'direction', name: 'Direction', type: 'select', default: 'bullish', options: ['bullish', 'bearish'] }
            ],
            generate: (cfg, state) => {
                const psar = cfg.varName || makeId('psar');
                state.declarations.push(`${psar} = ta.sar(${cfg.start}, ${cfg.increment}, ${cfg.max})`);
                const condition = cfg.direction === 'bullish'
                    ? `close > ${psar}`
                    : `close < ${psar}`;
                return { condition, plot: psar };
            }
        },

        // === MOMENTUM ===
        {
            id: 'rsi',
            name: 'RSI',
            category: 'momentum',
            description: 'Relative Strength Index',
            suggestSupportPanel: true,
            parameters: [
                { id: 'length', name: 'Length', type: 'number', default: 14, min: 1, max: 100, step: 1 },
                { id: 'source', name: 'Source', type: 'select', default: 'close', options: sources },
                { id: 'overbought', name: 'Overbought', type: 'number', default: 70, min: 0, max: 100, step: 1 },
                { id: 'oversold', name: 'Oversold', type: 'number', default: 30, min: 0, max: 100, step: 1 },
                { id: 'condition', name: 'Condition', type: 'select', default: 'oversold', options: ['oversold', 'overbought', 'crosses_up', 'crosses_down', 'above', 'below'] }
            ],
            generate: (cfg, state) => {
                const rsi = cfg.varName || makeId('rsi');
                state.declarations.push(`${rsi} = ta.rsi(${cfg.source}, ${cfg.length})`);
                let condition;
                switch (cfg.condition) {
                    case 'oversold': condition = `${rsi} < ${cfg.oversold}`; break;
                    case 'overbought': condition = `${rsi} > ${cfg.overbought}`; break;
                    case 'crosses_up': condition = `ta.crossover(${rsi}, ${cfg.oversold})`; break;
                    case 'crosses_down': condition = `ta.crossunder(${rsi}, ${cfg.overbought})`; break;
                    case 'above': condition = `${rsi} > ${cfg.overbought}`; break;
                    case 'below': condition = `${rsi} < ${cfg.oversold}`; break;
                    default: condition = `${rsi} < ${cfg.oversold}`;
                }
                return { condition, plot: rsi };
            }
        },
        {
            id: 'macd',
            name: 'MACD',
            category: 'momentum',
            description: 'Moving Average Convergence Divergence',
            suggestSupportPanel: true,
            parameters: [
                { id: 'fastLength', name: 'Fast Length', type: 'number', default: 12, min: 1, max: 100, step: 1 },
                { id: 'slowLength', name: 'Slow Length', type: 'number', default: 26, min: 1, max: 100, step: 1 },
                { id: 'signalLength', name: 'Signal Length', type: 'number', default: 9, min: 1, max: 100, step: 1 },
                { id: 'source', name: 'Source', type: 'select', default: 'close', options: sources },
                { id: 'condition', name: 'Condition', type: 'select', default: 'bullish_cross', options: ['bullish_cross', 'bearish_cross', 'above_zero', 'below_zero', 'histogram_up', 'histogram_down'] }
            ],
            generate: (cfg, state) => {
                const macd = cfg.varName || makeId('macd');
                const signal = macd + '_sig';
                const hist = macd + '_hist';
                state.declarations.push(`[${macd}, ${signal}, ${hist}] = ta.macd(${cfg.source}, ${cfg.fastLength}, ${cfg.slowLength}, ${cfg.signalLength})`);
                let condition;
                switch (cfg.condition) {
                    case 'bullish_cross': condition = `ta.crossover(${macd}, ${signal})`; break;
                    case 'bearish_cross': condition = `ta.crossunder(${macd}, ${signal})`; break;
                    case 'above_zero': condition = `${macd} > 0`; break;
                    case 'below_zero': condition = `${macd} < 0`; break;
                    case 'histogram_up': condition = `${hist} > 0 and ${hist} > ${hist}[1]`; break;
                    case 'histogram_down': condition = `${hist} < 0 and ${hist} < ${hist}[1]`; break;
                    default: condition = `ta.crossover(${macd}, ${signal})`;
                }
                return { condition, plot: macd };
            }
        },
        {
            id: 'stochastic',
            name: 'Stochastic %K %D',
            category: 'momentum',
            description: 'Stochastic oscillator',
            suggestSupportPanel: true,
            parameters: [
                { id: 'kLength', name: '%K Length', type: 'number', default: 14, min: 1, max: 100, step: 1 },
                { id: 'kSmoothing', name: '%K Smoothing', type: 'number', default: 1, min: 1, max: 100, step: 1 },
                { id: 'dSmoothing', name: '%D Smoothing', type: 'number', default: 3, min: 1, max: 100, step: 1 },
                { id: 'overbought', name: 'Overbought', type: 'number', default: 80, min: 0, max: 100, step: 1 },
                { id: 'oversold', name: 'Oversold', type: 'number', default: 20, min: 0, max: 100, step: 1 },
                { id: 'condition', name: 'Condition', type: 'select', default: 'oversold_cross', options: ['oversold_cross', 'overbought_cross', 'k_above_d', 'k_below_d', 'oversold', 'overbought'] }
            ],
            generate: (cfg, state) => {
                const k = cfg.varName || makeId('stoch_k');
                const d = k + '_d';
                const kRaw = k + '_raw';
                state.declarations.push(`${kRaw} = ta.stoch(high, low, close, ${cfg.kLength})`);
                state.declarations.push(`${k} = ta.sma(${kRaw}, ${cfg.kSmoothing})`);
                state.declarations.push(`${d} = ta.sma(${k}, ${cfg.dSmoothing})`);
                let condition;
                switch (cfg.condition) {
                    case 'oversold_cross': condition = `ta.crossover(${k}, ${d}) and ${k} < ${cfg.oversold}`; break;
                    case 'overbought_cross': condition = `ta.crossunder(${k}, ${d}) and ${k} > ${cfg.overbought}`; break;
                    case 'k_above_d': condition = `${k} > ${d}`; break;
                    case 'k_below_d': condition = `${k} < ${d}`; break;
                    case 'oversold': condition = `${k} < ${cfg.oversold}`; break;
                    case 'overbought': condition = `${k} > ${cfg.overbought}`; break;
                    default: condition = `ta.crossover(${k}, ${d}) and ${k} < ${cfg.oversold}`;
                }
                return { condition, plot: k };
            }
        },
        {
            id: 'cci',
            name: 'CCI',
            category: 'momentum',
            description: 'Commodity Channel Index',
            suggestSupportPanel: true,
            parameters: [
                { id: 'length', name: 'Length', type: 'number', default: 20, min: 1, max: 100, step: 1 },
                { id: 'overbought', name: 'Overbought', type: 'number', default: 100, min: 0, max: 500, step: 10 },
                { id: 'oversold', name: 'Oversold', type: 'number', default: -100, min: -500, max: 0, step: 10 },
                { id: 'condition', name: 'Condition', type: 'select', default: 'oversold', options: ['oversold', 'overbought', 'crosses_up', 'crosses_down'] }
            ],
            generate: (cfg, state) => {
                const cci = cfg.varName || makeId('cci');
                state.declarations.push(`${cci} = ta.cci(hlc3, ${cfg.length})`);
                let condition;
                switch (cfg.condition) {
                    case 'oversold': condition = `${cci} < ${cfg.oversold}`; break;
                    case 'overbought': condition = `${cci} > ${cfg.overbought}`; break;
                    case 'crosses_up': condition = `ta.crossover(${cci}, ${cfg.oversold})`; break;
                    case 'crosses_down': condition = `ta.crossunder(${cci}, ${cfg.overbought})`; break;
                    default: condition = `${cci} < ${cfg.oversold}`;
                }
                return { condition, plot: cci };
            }
        },
        {
            id: 'williams_r',
            name: 'Williams %R',
            category: 'momentum',
            description: 'Williams Percent Range',
            suggestSupportPanel: true,
            parameters: [
                { id: 'length', name: 'Length', type: 'number', default: 14, min: 1, max: 100, step: 1 },
                { id: 'overbought', name: 'Overbought', type: 'number', default: -20, min: -100, max: 0, step: 1 },
                { id: 'oversold', name: 'Oversold', type: 'number', default: -80, min: -100, max: 0, step: 1 },
                { id: 'condition', name: 'Condition', type: 'select', default: 'oversold', options: ['oversold', 'overbought', 'crosses_up', 'crosses_down'] }
            ],
            generate: (cfg, state) => {
                const wr = cfg.varName || makeId('wr');
                state.declarations.push(`${wr} = ta.wpr(${cfg.length})`);
                let condition;
                switch (cfg.condition) {
                    case 'oversold': condition = `${wr} < ${cfg.oversold}`; break;
                    case 'overbought': condition = `${wr} > ${cfg.overbought}`; break;
                    case 'crosses_up': condition = `ta.crossover(${wr}, ${cfg.oversold})`; break;
                    case 'crosses_down': condition = `ta.crossunder(${wr}, ${cfg.overbought})`; break;
                    default: condition = `${wr} < ${cfg.oversold}`;
                }
                return { condition, plot: wr };
            }
        },
        {
            id: 'momentum',
            name: 'Momentum',
            category: 'momentum',
            description: 'Perubahan harga dalam periode tertentu',
            suggestSupportPanel: true,
            parameters: [
                { id: 'length', name: 'Length', type: 'number', default: 10, min: 1, max: 200, step: 1 },
                { id: 'source', name: 'Source', type: 'select', default: 'close', options: sources },
                { id: 'condition', name: 'Condition', type: 'select', default: 'above_zero', options: ['above_zero', 'below_zero', 'rising', 'falling'] }
            ],
            generate: (cfg, state) => {
                const mom = cfg.varName || makeId('mom');
                state.declarations.push(`${mom} = ${cfg.source} - ${cfg.source}[${cfg.length}]`);
                let condition;
                switch (cfg.condition) {
                    case 'above_zero': condition = `${mom} > 0`; break;
                    case 'below_zero': condition = `${mom} < 0`; break;
                    case 'rising': condition = `${mom} > ${mom}[1]`; break;
                    case 'falling': condition = `${mom} < ${mom}[1]`; break;
                    default: condition = `${mom} > 0`;
                }
                return { condition, plot: mom };
            }
        },

        // === VOLATILITY ===
        {
            id: 'bollinger',
            name: 'Bollinger Bands',
            category: 'volatility',
            description: 'Band volatilitas berbasis SMA dan standar deviasi',
            parameters: [
                { id: 'length', name: 'Length', type: 'number', default: 20, min: 1, max: 200, step: 1 },
                { id: 'mult', name: 'Multiplier', type: 'number', default: 2.0, min: 0.1, max: 5, step: 0.1 },
                { id: 'source', name: 'Source', type: 'select', default: 'close', options: sources },
                { id: 'condition', name: 'Condition', type: 'select', default: 'lower_cross', options: ['lower_cross', 'upper_cross', 'above_upper', 'below_lower', 'middle_cross', 'squeeze', 'expansion'] }
            ],
            generate: (cfg, state) => {
                const basis = cfg.varName || makeId('bb_basis');
                const upper = basis + '_upper';
                const lower = basis + '_lower';
                const dev = basis + '_dev';
                state.declarations.push(`${basis} = ta.sma(${cfg.source}, ${cfg.length})`);
                state.declarations.push(`${dev} = ${cfg.mult} * ta.stdev(${cfg.source}, ${cfg.length})`);
                state.declarations.push(`${upper} = ${basis} + ${dev}`);
                state.declarations.push(`${lower} = ${basis} - ${dev}`);
                let condition;
                switch (cfg.condition) {
                    case 'lower_cross': condition = `ta.crossover(${cfg.source}, ${lower})`; break;
                    case 'upper_cross': condition = `ta.crossunder(${cfg.source}, ${upper})`; break;
                    case 'above_upper': condition = `${cfg.source} > ${upper}`; break;
                    case 'below_lower': condition = `${cfg.source} < ${lower}`; break;
                    case 'middle_cross': condition = `ta.crossover(${cfg.source}, ${basis})`; break;
                    case 'squeeze': condition = `(${upper} - ${lower}) < (${upper}[1] - ${lower}[1])`; break;
                    case 'expansion': condition = `(${upper} - ${lower}) > (${upper}[1] - ${lower}[1])`; break;
                    default: condition = `ta.crossover(${cfg.source}, ${lower})`;
                }
                return { condition, plot: [{ varName: basis, label: 'BB Basis' }, { varName: upper, label: 'BB Upper' }, { varName: lower, label: 'BB Lower' }] };
            }
        },
        {
            id: 'atr',
            name: 'ATR',
            category: 'volatility',
            description: 'Average True Range - ukur volatilitas',
            suggestSupportPanel: true,
            parameters: [
                { id: 'length', name: 'Length', type: 'number', default: 14, min: 1, max: 100, step: 1 },
                { id: 'threshold', name: 'Threshold', type: 'number', default: 0.5, min: 0, max: 1000, step: 0.01 },
                { id: 'condition', name: 'Condition', type: 'select', default: 'above', options: ['above', 'below'] }
            ],
            generate: (cfg, state) => {
                const atr = cfg.varName || makeId('atr');
                state.declarations.push(`${atr} = ta.atr(${cfg.length})`);
                const condition = cfg.condition === 'above'
                    ? `${atr} > ${cfg.threshold}`
                    : `${atr} < ${cfg.threshold}`;
                return { condition, plot: atr };
            }
        },
        {
            id: 'keltner',
            name: 'Keltner Channel',
            category: 'volatility',
            description: 'Channel berbasis EMA dan ATR',
            parameters: [
                { id: 'length', name: 'Length', type: 'number', default: 20, min: 1, max: 200, step: 1 },
                { id: 'mult', name: 'ATR Multiplier', type: 'number', default: 2.0, min: 0.1, max: 10, step: 0.1 },
                { id: 'atrLength', name: 'ATR Length', type: 'number', default: 10, min: 1, max: 100, step: 1 },
                { id: 'condition', name: 'Condition', type: 'select', default: 'lower_cross', options: ['lower_cross', 'upper_cross', 'above_upper', 'below_lower'] }
            ],
            generate: (cfg, state) => {
                const basis = cfg.varName || makeId('kc_basis');
                const upper = basis + '_upper';
                const lower = basis + '_lower';
                const atr = basis + '_atr';
                state.declarations.push(`${basis} = ta.ema(close, ${cfg.length})`);
                state.declarations.push(`${atr} = ta.atr(${cfg.atrLength})`);
                state.declarations.push(`${upper} = ${basis} + ${cfg.mult} * ${atr}`);
                state.declarations.push(`${lower} = ${basis} - ${cfg.mult} * ${atr}`);
                let condition;
                switch (cfg.condition) {
                    case 'lower_cross': condition = `ta.crossover(close, ${lower})`; break;
                    case 'upper_cross': condition = `ta.crossunder(close, ${upper})`; break;
                    case 'above_upper': condition = `close > ${upper}`; break;
                    case 'below_lower': condition = `close < ${lower}`; break;
                    default: condition = `ta.crossover(close, ${lower})`;
                }
                return { condition, plot: basis };
            }
        },
        {
            id: 'donchian',
            name: 'Donchian Channel',
            category: 'volatility',
            description: 'Channel berbasis high/low periode tertentu',
            parameters: [
                { id: 'length', name: 'Length', type: 'number', default: 20, min: 1, max: 200, step: 1 },
                { id: 'condition', name: 'Condition', type: 'select', default: 'upper_break', options: ['upper_break', 'lower_break', 'inside'] }
            ],
            generate: (cfg, state) => {
                const upper = cfg.varName || makeId('dc_upper');
                const lower = upper + '_lower';
                const basis = upper + '_basis';
                state.declarations.push(`${upper} = ta.highest(${cfg.length})`);
                state.declarations.push(`${lower} = ta.lowest(${cfg.length})`);
                state.declarations.push(`${basis} = (${upper} + ${lower}) / 2`);
                let condition;
                switch (cfg.condition) {
                    case 'upper_break': condition = `ta.crossover(close, ${upper})`; break;
                    case 'lower_break': condition = `ta.crossunder(close, ${lower})`; break;
                    case 'inside': condition = `close > ${lower} and close < ${upper}`; break;
                    default: condition = `ta.crossover(close, ${upper})`;
                }
                return { condition, plot: basis };
            }
        },

        // === VOLUME ===
        {
            id: 'volume',
            name: 'Volume',
            category: 'volume',
            description: 'Volume dan volume moving average',
            suggestSupportPanel: true,
            parameters: [
                { id: 'maLength', name: 'MA Length', type: 'number', default: 20, min: 1, max: 200, step: 1 },
                { id: 'condition', name: 'Condition', type: 'select', default: 'above_ma', options: ['above_ma', 'below_ma', 'rising', 'falling'] }
            ],
            generate: (cfg, state) => {
                const vma = cfg.varName || makeId('vma');
                state.declarations.push(`${vma} = ta.sma(volume, ${cfg.maLength})`);
                let condition;
                switch (cfg.condition) {
                    case 'above_ma': condition = `volume > ${vma}`; break;
                    case 'below_ma': condition = `volume < ${vma}`; break;
                    case 'rising': condition = `volume > volume[1]`; break;
                    case 'falling': condition = `volume < volume[1]`; break;
                    default: condition = `volume > ${vma}`;
                }
                return { condition, plot: vma };
            }
        },
        {
            id: 'vwap',
            name: 'VWAP',
            category: 'volume',
            description: 'Volume Weighted Average Price',
            parameters: [
                { id: 'anchor', name: 'Anchor', type: 'select', default: 'session', options: ['session', 'weekly', 'monthly'] },
                { id: 'direction', name: 'Direction', type: 'select', default: 'above', options: ['above', 'below', 'crosses_up', 'crosses_down'] }
            ],
            generate: (cfg, state) => {
                const vwap = cfg.varName || makeId('vwap');
                const anchorExpr = cfg.anchor === 'weekly' ? 'timeframe.change("W")' : (cfg.anchor === 'monthly' ? 'timeframe.change("M")' : 'timeframe.change("D")');
                state.declarations.push(`${vwap} = ta.vwap(hlc3, ${anchorExpr})`);
                let condition;
                switch (cfg.direction) {
                    case 'above': condition = `close > ${vwap}`; break;
                    case 'below': condition = `close < ${vwap}`; break;
                    case 'crosses_up': condition = `ta.crossover(close, ${vwap})`; break;
                    case 'crosses_down': condition = `ta.crossunder(close, ${vwap})`; break;
                    default: condition = `close > ${vwap}`;
                }
                return { condition, plot: vwap };
            }
        },
        {
            id: 'obv',
            name: 'OBV',
            category: 'volume',
            description: 'On Balance Volume',
            suggestSupportPanel: true,
            parameters: [
                { id: 'maLength', name: 'MA Length', type: 'number', default: 20, min: 1, max: 200, step: 1 },
                { id: 'condition', name: 'Condition', type: 'select', default: 'above_ma', options: ['above_ma', 'below_ma', 'rising', 'falling'] }
            ],
            generate: (cfg, state) => {
                const obv = cfg.varName || makeId('obv');
                const obvMa = obv + '_ma';
                state.declarations.push(`${obv} = ta.obv`);
                state.declarations.push(`${obvMa} = ta.sma(${obv}, ${cfg.maLength})`);
                let condition;
                switch (cfg.condition) {
                    case 'above_ma': condition = `${obv} > ${obvMa}`; break;
                    case 'below_ma': condition = `${obv} < ${obvMa}`; break;
                    case 'rising': condition = `${obv} > ${obv}[1]`; break;
                    case 'falling': condition = `${obv} < ${obv}[1]`; break;
                    default: condition = `${obv} > ${obvMa}`;
                }
                return { condition, plot: obv };
            }
        },

        // === PRICE ACTION ===
        {
            id: 'engulfing',
            name: 'Engulfing Candle',
            category: 'price_action',
            description: 'Bullish atau bearish engulfing pattern',
            parameters: [
                { id: 'direction', name: 'Direction', type: 'select', default: 'bullish', options: ['bullish', 'bearish'] }
            ],
            generate: (cfg, state) => {
                const body = cfg.varName || makeId('body');
                state.declarations.push(`${body} = close - open`);
                const prevBody = body + '[1]';
                let condition;
                if (cfg.direction === 'bullish') {
                    condition = `(${body} > 0) and (${prevBody} < 0) and (close > open[1]) and (open < close[1])`;
                } else {
                    condition = `(${body} < 0) and (${prevBody} > 0) and (close < open[1]) and (open > close[1])`;
                }
                return {
                    condition,
                    plot: null,
                    shape: cfg.direction === 'bullish'
                        ? { title: 'Bullish Engulfing', text: 'Eng', location: 'location.belowbar', color: 'color.green', style: 'shape.triangleup', size: 'size.small' }
                        : { title: 'Bearish Engulfing', text: 'Eng', location: 'location.abovebar', color: 'color.red', style: 'shape.triangledown', size: 'size.small' }
                };
            }
        },
        {
            id: 'hammer',
            name: 'Hammer / Shooting Star',
            category: 'price_action',
            description: 'Candle reversal dengan lower/upper shadow panjang',
            parameters: [
                { id: 'type', name: 'Type', type: 'select', default: 'hammer', options: ['hammer', 'shooting_star'] },
                { id: 'shadowFactor', name: 'Shadow Factor', type: 'number', default: 2.0, min: 1, max: 10, step: 0.1 }
            ],
            generate: (cfg, state) => {
                const body = cfg.varName || makeId('candle_body');
                const range = body + '_range';
                state.declarations.push(`${body} = math.abs(close - open)`);
                state.declarations.push(`${range} = high - low`);
                let condition;
                if (cfg.type === 'hammer') {
                    condition = `(close > open) and (low < math.min(open, close)) and ((open - low) > ${cfg.shadowFactor} * ${body}) and (${body} > 0.001 * close)`;
                } else {
                    condition = `(close < open) and (high > math.max(open, close)) and ((high - open) > ${cfg.shadowFactor} * ${body}) and (${body} > 0.001 * close)`;
                }
                return {
                    condition,
                    plot: null,
                    shape: cfg.type === 'hammer'
                        ? { title: 'Hammer', text: 'Ham', location: 'location.belowbar', color: 'color.green', style: 'shape.triangleup', size: 'size.small' }
                        : { title: 'Shooting Star', text: 'SS', location: 'location.abovebar', color: 'color.red', style: 'shape.triangledown', size: 'size.small' }
                };
            }
        },
        {
            id: 'doji',
            name: 'Doji',
            category: 'price_action',
            description: 'Candle dengan body sangat kecil',
            parameters: [
                { id: 'maxBodyPct', name: 'Max Body %', type: 'number', default: 5, min: 1, max: 50, step: 1 }
            ],
            generate: (cfg, state) => {
                const range = cfg.varName || makeId('doji_range');
                const body = range + '_body';
                state.declarations.push(`${range} = high - low`);
                state.declarations.push(`${body} = math.abs(close - open)`);
                const condition = `(${range} > 0) and (${body} / ${range} * 100 < ${cfg.maxBodyPct})`;
                return {
                    condition,
                    plot: null,
                    shape: { title: 'Doji', text: 'Doji', location: 'location.abovebar', color: 'color.gray', style: 'shape.xcross', size: 'size.small' }
                };
            }
        },
        {
            id: 'inside_bar',
            name: 'Inside Bar',
            category: 'price_action',
            description: 'Candle high-low di dalam candle sebelumnya',
            parameters: [],
            generate: (cfg, state) => {
                const condition = `(high < high[1]) and (low > low[1])`;
                return {
                    condition,
                    plot: null,
                    shape: { title: 'Inside Bar', text: 'IB', location: 'location.abovebar', color: 'color.orange', style: 'shape.square', size: 'size.small' }
                };
            }
        },
        {
            id: 'pin_bar',
            name: 'Pin Bar',
            category: 'price_action',
            description: 'Candle dengan wick panjang dan body kecil',
            parameters: [
                { id: 'direction', name: 'Direction', type: 'select', default: 'bullish', options: ['bullish', 'bearish'] },
                { id: 'bodyMaxPct', name: 'Max Body % of Range', type: 'number', default: 25, min: 1, max: 90, step: 1 },
                { id: 'wickMinPct', name: 'Min Wick % of Range', type: 'number', default: 60, min: 1, max: 90, step: 1 }
            ],
            generate: (cfg, state) => {
                const range = cfg.varName || makeId('pb_range');
                const body = range + '_body';
                const lowerWick = range + '_lw';
                const upperWick = range + '_uw';
                state.declarations.push(`${range} = high - low`);
                state.declarations.push(`${body} = math.abs(close - open)`);
                state.declarations.push(`${lowerWick} = math.min(open, close) - low`);
                state.declarations.push(`${upperWick} = high - math.max(open, close)`);
                let condition;
                if (cfg.direction === 'bullish') {
                    condition = `(${range} > 0) and (${body} / ${range} * 100 < ${cfg.bodyMaxPct}) and (${lowerWick} / ${range} * 100 > ${cfg.wickMinPct})`;
                } else {
                    condition = `(${range} > 0) and (${body} / ${range} * 100 < ${cfg.bodyMaxPct}) and (${upperWick} / ${range} * 100 > ${cfg.wickMinPct})`;
                }
                return {
                    condition,
                    plot: null,
                    shape: cfg.direction === 'bullish'
                        ? { title: 'Bullish Pin Bar', text: 'Pin', location: 'location.belowbar', color: 'color.green', style: 'shape.triangleup', size: 'size.small' }
                        : { title: 'Bearish Pin Bar', text: 'Pin', location: 'location.abovebar', color: 'color.red', style: 'shape.triangledown', size: 'size.small' }
                };
            }
        },
        {
            id: 'higher_high_lower_low',
            name: 'Higher High / Lower Low',
            category: 'price_action',
            description: 'Deteksi higher high atau lower low',
            parameters: [
                { id: 'length', name: 'Lookback', type: 'number', default: 5, min: 1, max: 50, step: 1 },
                { id: 'condition', name: 'Condition', type: 'select', default: 'higher_high', options: ['higher_high', 'lower_low', 'higher_low', 'lower_high'] }
            ],
            generate: (cfg, state) => {
                const hh = cfg.varName || makeId('hh');
                const ll = cfg.varName ? cfg.varName + '_ll' : makeId('ll');
                state.declarations.push(`${hh} = ta.highest(high, ${cfg.length})`);
                state.declarations.push(`${ll} = ta.lowest(low, ${cfg.length})`);
                let condition;
                switch (cfg.condition) {
                    case 'higher_high': condition = `high == ${hh} and ${hh} > ${hh}[1]`; break;
                    case 'lower_low': condition = `low == ${ll} and ${ll} < ${ll}[1]`; break;
                    case 'higher_low': condition = `low == ${ll} and ${ll} > ${ll}[1]`; break;
                    case 'lower_high': condition = `high == ${hh} and ${hh} < ${hh}[1]`; break;
                    default: condition = `high == ${hh} and ${hh} > ${hh}[1]`;
                }
                return { condition, plot: null };
            }
        },

        // === SUPPORT/RESISTANCE ===
        {
            id: 'pivot_points',
            name: 'Pivot Points',
            category: 'support_resistance',
            description: 'Classic pivot points (PP, R1–R3, S1–S3).',
            parameters: [
                { id: 'anchor', name: 'Anchor', type: 'select', default: 'D', options: ['D', 'W', 'M'] },
                { id: 'condition', name: 'Condition', type: 'select', default: 'support_bounce', options: ['support_bounce', 'support2_bounce', 'support3_bounce', 'support_zone_bounce', 'resistance_bounce', 'resistance2_bounce', 'resistance_zone_bounce', 'above_pp', 'below_pp', 'target_r1_r2', 'stop_s3'] }
            ],
            generate: (cfg, state) => {
                const pp = cfg.varName || makeId('pp');
                const r1 = pp + '_r1';
                const s1 = pp + '_s1';
                const r2 = pp + '_r2';
                const s2 = pp + '_s2';
                const r3 = pp + '_r3';
                const s3 = pp + '_s3';
                const prevHigh = pp + '_prevHigh';
                const prevLow = pp + '_prevLow';
                const prevClose = pp + '_prevClose';
                const range = pp + '_range';
                state.declarations.push(`${prevHigh} = request.security(syminfo.tickerid, "${cfg.anchor}", high[1], gaps=barmerge.gaps_off)`);
                state.declarations.push(`${prevLow} = request.security(syminfo.tickerid, "${cfg.anchor}", low[1], gaps=barmerge.gaps_off)`);
                state.declarations.push(`${prevClose} = request.security(syminfo.tickerid, "${cfg.anchor}", close[1], gaps=barmerge.gaps_off)`);
                state.declarations.push(`${pp} = (${prevHigh} + ${prevLow} + ${prevClose}) / 3`);
                state.declarations.push(`${range} = ${prevHigh} - ${prevLow}`);
                state.declarations.push(`${r1} = 2 * ${pp} - ${prevLow}`);
                state.declarations.push(`${s1} = 2 * ${pp} - ${prevHigh}`);
                state.declarations.push(`${r2} = ${pp} + ${range}`);
                state.declarations.push(`${s2} = ${pp} - ${range}`);
                state.declarations.push(`${r3} = ${r1} + ${range}`);
                state.declarations.push(`${s3} = ${s1} - ${range}`);
                let condition;
                switch (cfg.condition) {
                    case 'support_bounce': condition = `ta.crossover(close, ${s1})`; break;
                    case 'support2_bounce': condition = `ta.crossover(close, ${s2})`; break;
                    case 'support3_bounce': condition = `ta.crossover(close, ${s3})`; break;
                    case 'support_zone_bounce': condition = `ta.crossover(close, ${s1}) or ta.crossover(close, ${s2})`; break;
                    case 'resistance_bounce': condition = `ta.crossunder(close, ${r1})`; break;
                    case 'resistance2_bounce': condition = `ta.crossunder(close, ${r2})`; break;
                    case 'resistance_zone_bounce': condition = `ta.crossunder(close, ${r1}) or ta.crossunder(close, ${r2})`; break;
                    case 'above_pp': condition = `close > ${pp}`; break;
                    case 'below_pp': condition = `close < ${pp}`; break;
                    case 'target_r1_r2': condition = `close > ${r1} or close > ${r2}`; break;
                    case 'stop_s3': condition = `close < ${s3}`; break;
                    default: condition = `ta.crossover(close, ${s1})`;
                }
                return { condition, plot: pp };
            }
        },
        {
            id: 'swing_levels',
            name: 'Swing High / Low',
            category: 'support_resistance',
            description: 'Deteksi swing high/low berbasis fractal',
            parameters: [
                { id: 'length', name: 'Length', type: 'number', default: 5, min: 1, max: 50, step: 1 },
                { id: 'condition', name: 'Condition', type: 'select', default: 'swing_high', options: ['swing_high', 'swing_low'] }
            ],
            generate: (cfg, state) => {
                const sh = cfg.varName || makeId('swing_high');
                const sl = cfg.varName ? cfg.varName + '_swing_low' : makeId('swing_low');
                state.declarations.push(`${sh} = ta.pivothigh(high, ${cfg.length}, ${cfg.length})`);
                state.declarations.push(`${sl} = ta.pivotlow(low, ${cfg.length}, ${cfg.length})`);
                const condition = cfg.condition === 'swing_high'
                    ? `not na(${sh})`
                    : `not na(${sl})`;
                return { condition, plot: cfg.condition === 'swing_high' ? sh : sl };
            }
        },

        // === CUSTOM ===
        {
            id: 'custom',
            name: 'Custom Pine Expression',
            category: 'custom',
            description: 'Masukkan ekspresi Pine Script custom',
            parameters: [
                { id: 'expression', name: 'Pine Expression', type: 'textarea', default: 'close > open', description: 'Contoh: close > ta.sma(close, 20)' }
            ],
            generate: (cfg, state) => {
                return { condition: cfg.expression, plot: null };
            }
        }
    ];

    function getIndicatorById(id) {
        return indicators.find(i => i.id === id);
    }

    function getCategories() {
        const cats = {};
        indicators.forEach(ind => {
            if (!cats[ind.category]) cats[ind.category] = [];
            cats[ind.category].push(ind);
        });
        return cats;
    }

    function createConfig(id) {
        const ind = getIndicatorById(id);
        if (!ind) return null;
        const config = {
            uid: makeId('cfg'),
            indicatorId: id,
            varName: makeId(ind.id),
            panel: 'main',
            parameters: {}
        };
        ind.parameters.forEach(p => {
            config.parameters[p.id] = p.default;
        });
        return config;
    }

    return {
        indicators,
        getIndicatorById,
        getCategories,
        createConfig,
        makeId
    };
})();

// Expose globally for other modules
if (typeof window !== 'undefined') {
    window.IndicatorLibrary = IndicatorLibrary;
}
