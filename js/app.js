/**
 * Pine Script v6 Strategy Builder - Main Application
 * UI rendering, drag-drop builder, and event handling
 */

(function() {
    'use strict';

    // === State ===
    let strategy = createEmptyStrategy();
    let currentConfigNode = null; // node being edited in modal
    let currentConfigCanvas = null; // which canvas the node belongs to

    // === DOM Elements ===
    const els = {
        strategyName: document.getElementById('strategyName'),
        strategyOverlay: document.getElementById('strategyOverlay'),
        strategyQty: document.getElementById('strategyQty'),
        strategyQtyType: document.getElementById('strategyQtyType'),
        indicatorPalette: document.getElementById('indicatorPalette'),
        entryCanvas: document.getElementById('entryCanvas'),
        exitCanvas: document.getElementById('exitCanvas'),
        shortEntryCanvas: document.getElementById('shortEntryCanvas'),
        shortExitCanvas: document.getElementById('shortExitCanvas'),
        outputCodeMain: document.getElementById('outputCodeMain'),
        outputCodeSupport: document.getElementById('outputCodeSupport'),
        mainOutputContainer: document.getElementById('mainOutputContainer'),
        supportOutputContainer: document.getElementById('supportOutputContainer'),
        tabMain: document.getElementById('tabMain'),
        tabSupport: document.getElementById('tabSupport'),
        outputPanelBody: document.getElementById('outputPanelBody'),
        btnToggleOutput: document.getElementById('btnToggleOutput'),
        codeStatus: document.getElementById('codeStatus'),
        btnNew: document.getElementById('btnNew'),
        btnSave: document.getElementById('btnSave'),
        btnLoad: document.getElementById('btnLoad'),
        btnExport: document.getElementById('btnExport'),
        btnImport: document.getElementById('btnImport'),
        btnGenerate: document.getElementById('btnGenerate'),
        btnCopyMain: document.getElementById('btnCopyMain'),
        btnDownloadMain: document.getElementById('btnDownloadMain'),
        btnCopySupport: document.getElementById('btnCopySupport'),
        btnDownloadSupport: document.getElementById('btnDownloadSupport'),
        btnAddEntryGroup: document.getElementById('btnAddEntryGroup'),
        btnAddExitGroup: document.getElementById('btnAddExitGroup'),
        btnAddShortEntryGroup: document.getElementById('btnAddShortEntryGroup'),
        btnAddShortExitGroup: document.getElementById('btnAddShortExitGroup'),
        configModal: document.getElementById('configModal'),
        configModalTitle: document.getElementById('configModalTitle'),
        configModalBody: document.getElementById('configModalBody'),
        btnCloseConfigModal: document.getElementById('btnCloseConfigModal'),
        btnCancelConfig: document.getElementById('btnCancelConfig'),
        btnSaveConfig: document.getElementById('btnSaveConfig'),
        loadModal: document.getElementById('loadModal'),
        loadModalBody: document.getElementById('loadModalBody'),
        btnCloseLoadModal: document.getElementById('btnCloseLoadModal'),
        btnProRecommendations: document.getElementById('btnProRecommendations'),
        proDisclaimerModal: document.getElementById('proDisclaimerModal'),
        proRecommendationsModal: document.getElementById('proRecommendationsModal'),
        proRecommendationsBody: document.getElementById('proRecommendationsBody'),
        btnCloseProDisclaimerModal: document.getElementById('btnCloseProDisclaimerModal'),
        btnCancelProDisclaimer: document.getElementById('btnCancelProDisclaimer'),
        btnAgreeProDisclaimer: document.getElementById('btnAgreeProDisclaimer'),
        btnCloseProRecommendationsModal: document.getElementById('btnCloseProRecommendationsModal'),
        btnDictionary: document.getElementById('btnDictionary'),
        dictionaryModal: document.getElementById('dictionaryModal'),
        btnCloseDictionaryModal: document.getElementById('btnCloseDictionaryModal'),
        dictionarySearch: document.getElementById('dictionarySearch'),
        dictionaryCategoryList: document.getElementById('dictionaryCategoryList'),
        dictionaryContent: document.getElementById('dictionaryContent'),
        notificationModal: document.getElementById('notificationModal'),
        notificationTitle: document.getElementById('notificationTitle'),
        notificationMessage: document.getElementById('notificationMessage'),
        btnCloseNotificationModal: document.getElementById('btnCloseNotificationModal'),
        btnOkNotification: document.getElementById('btnOkNotification'),
        promptModal: document.getElementById('promptModal'),
        promptTitle: document.getElementById('promptTitle'),
        promptMessage: document.getElementById('promptMessage'),
        promptInput: document.getElementById('promptInput'),
        btnClosePromptModal: document.getElementById('btnClosePromptModal'),
        btnCancelPrompt: document.getElementById('btnCancelPrompt'),
        btnOkPrompt: document.getElementById('btnOkPrompt'),
        confirmModal: document.getElementById('confirmModal'),
        confirmTitle: document.getElementById('confirmTitle'),
        confirmMessage: document.getElementById('confirmMessage'),
        btnCloseConfirmModal: document.getElementById('btnCloseConfirmModal'),
        btnCancelConfirm: document.getElementById('btnCancelConfirm'),
        btnOkConfirm: document.getElementById('btnOkConfirm'),
        importFileInput: document.getElementById('importFileInput'),
        btnMenu: document.getElementById('btnMenu'),
        sidebarOverlay: document.getElementById('sidebarOverlay'),
        btnMobileMenu: document.getElementById('btnMobileMenu'),
        mobileMenu: document.getElementById('mobileMenu')
    };

    const canvasMap = {
        entry: els.entryCanvas,
        exit: els.exitCanvas,
        shortEntry: els.shortEntryCanvas,
        shortExit: els.shortExitCanvas
    };

    const canvasNames = {
        entry: 'Entry Long',
        exit: 'Exit Long',
        shortEntry: 'Entry Short',
        shortExit: 'Exit Short'
    };

    const proRecommendations = [
        {
            id: 'trend_following',
            name: 'Trend Following: EMA Cross + ADX Filter',
            description: 'Entry saat fast EMA crossing up slow EMA dengan ADX di atas 25 untuk konfirmasi trend kuat. Exit saat crossing down.',
            tags: ['trend', 'beginner-friendly'],
            setup: () => {
                const s = createEmptyStrategy();
                s.name = 'Trend Following EMA Cross + ADX';
                const cross = createIndicatorNode('cross_ma');
                cross.config.parameters.type = 'ema';
                cross.config.parameters.fastLength = 9;
                cross.config.parameters.slowLength = 21;
                cross.config.parameters.direction = 'bullish';
                const adx = createIndicatorNode('adx');
                adx.config.parameters.length = 14;
                adx.config.parameters.threshold = 25;
                adx.config.parameters.condition = 'above';
                s.rules.entry.push(cross, adx);
                const crossExit = createIndicatorNode('cross_ma');
                crossExit.config.parameters.type = 'ema';
                crossExit.config.parameters.fastLength = 9;
                crossExit.config.parameters.slowLength = 21;
                crossExit.config.parameters.direction = 'bearish';
                s.rules.exit.push(crossExit);
                return s;
            }
        },
        {
            id: 'mean_reversion',
            name: 'Mean Reversion: RSI + Bollinger Bands',
            description: 'Entry buy saat harga cross up dari lower Bollinger Band dan RSI di bawah 30. Exit saat harga balik ke garis tengah (middle band) atau RSI overbought 70.',
            tags: ['swing', 'momentum'],
            setup: () => {
                const s = createEmptyStrategy();
                s.name = 'Mean Reversion RSI + Bollinger';
                const bb = createIndicatorNode('bollinger');
                bb.config.parameters.condition = 'lower_cross';
                const rsi = createIndicatorNode('rsi');
                rsi.config.parameters.condition = 'oversold';
                rsi.config.parameters.oversold = 30;
                s.rules.entry.push(bb, rsi);
                const exitGroup = createGroupNode('or');
                const bbExit = createIndicatorNode('bollinger');
                bbExit.config.parameters.condition = 'middle_cross';
                const rsiExit = createIndicatorNode('rsi');
                rsiExit.config.parameters.condition = 'overbought';
                rsiExit.config.parameters.overbought = 70;
                exitGroup.children.push(bbExit, rsiExit);
                s.rules.exit.push(exitGroup);
                return s;
            }
        },
        {
            id: 'momentum_breakout',
            name: 'Momentum Breakout: MACD + Volume Confirmation',
            description: 'Breakout momentum: entry saat MACD bullish crossover dikonfirmasi volume di atas rata-rata (validasi partisipasi pasar). Exit saat MACD bearish crossover.',
            tags: ['momentum', 'volume'],
            setup: () => {
                const s = createEmptyStrategy();
                s.name = 'Momentum Breakout MACD + Volume';
                const macd = createIndicatorNode('macd');
                macd.config.parameters.condition = 'bullish_cross';
                const vol = createIndicatorNode('volume');
                vol.config.parameters.condition = 'above_ma';
                s.rules.entry.push(macd, vol);
                const macdExit = createIndicatorNode('macd');
                macdExit.config.parameters.condition = 'bearish_cross';
                s.rules.exit.push(macdExit);
                return s;
            }
        },
        {
            id: 'swing_price_action',
            name: 'Swing: EMA Trend + Bullish Engulfing',
            description: 'Entry saat harga di atas EMA 50 dan muncul bullish engulfing candle. Exit saat harga di bawah EMA 50.',
            tags: ['price action', 'trend'],
            setup: () => {
                const s = createEmptyStrategy();
                s.name = 'Swing EMA + Engulfing';
                const ema = createIndicatorNode('ema');
                ema.config.parameters.length = 50;
                ema.config.parameters.direction = 'above';
                const engulf = createIndicatorNode('engulfing');
                engulf.config.parameters.direction = 'bullish';
                s.rules.entry.push(ema, engulf);
                const emaExit = createIndicatorNode('ema');
                emaExit.config.parameters.length = 50;
                emaExit.config.parameters.direction = 'below';
                s.rules.exit.push(emaExit);
                return s;
            }
        },
        {
            id: 'volatility_squeeze',
            name: 'Volatility Squeeze: Bollinger Bands + Volume Spike',
            description: 'Entry saat Bollinger Band squeeze (band menyempit) dan volume di atas rata-rata, indikasi persiapan breakout. Exit saat band mulai melebar (volatilitas meningkat).',
            tags: ['volatility', 'advanced'],
            setup: () => {
                const s = createEmptyStrategy();
                s.name = 'Volatility Squeeze BB + Volume';
                const bb = createIndicatorNode('bollinger');
                bb.config.parameters.condition = 'squeeze';
                const vol = createIndicatorNode('volume');
                vol.config.parameters.condition = 'above_ma';
                s.rules.entry.push(bb, vol);
                const bbExit = createIndicatorNode('bollinger');
                bbExit.config.parameters.condition = 'expansion';
                s.rules.exit.push(bbExit);
                return s;
            }
        },
        {
            id: 'swing_momentum_classic',
            name: 'Swing Momentum Klasik: MACD + RSI',
            description: 'Swing dengan filter oscillator RSI: entry saat MACD bullish crossover dan RSI keluar dari oversold (cross above 30). Exit ganda saat MACD bearish crossover atau RSI overbought 70.',
            tags: ['swing', 'momentum'],
            setup: () => {
                const s = createEmptyStrategy();
                s.name = 'Swing Momentum Klasik';
                const macd = createIndicatorNode('macd');
                macd.config.parameters.condition = 'bullish_cross';
                const rsi = createIndicatorNode('rsi');
                rsi.config.parameters.condition = 'crosses_up';
                rsi.config.parameters.oversold = 30;
                s.rules.entry.push(macd, rsi);
                const exitGroup = createGroupNode('or');
                const macdExit = createIndicatorNode('macd');
                macdExit.config.parameters.condition = 'bearish_cross';
                const rsiExit = createIndicatorNode('rsi');
                rsiExit.config.parameters.condition = 'overbought';
                rsiExit.config.parameters.overbought = 70;
                exitGroup.children.push(macdExit, rsiExit);
                s.rules.exit.push(exitGroup);
                return s;
            }
        },
        {
            id: 'volume_accumulation',
            name: 'Deteksi Akumulasi: OBV + Volume + Candlestick',
            description: 'Entry saat OBV mengarah naik, volume di atas rata-rata, dan muncul bullish engulfing atau pin bar. Exit saat EMA 20 crossunder atau volume tinggi dengan bearish engulfing.',
            tags: ['volume', 'price action'],
            setup: () => {
                const s = createEmptyStrategy();
                s.name = 'Deteksi Akumulasi OBV + Volume';
                const obv = createIndicatorNode('obv');
                obv.config.parameters.condition = 'rising';
                const vol = createIndicatorNode('volume');
                vol.config.parameters.condition = 'above_ma';
                const candleGroup = createGroupNode('or');
                const engulf = createIndicatorNode('engulfing');
                engulf.config.parameters.direction = 'bullish';
                const pin = createIndicatorNode('pin_bar');
                pin.config.parameters.direction = 'bullish';
                candleGroup.children.push(engulf, pin);
                s.rules.entry.push(obv, vol, candleGroup);
                const exitGroup = createGroupNode('or');
                const emaExit = createIndicatorNode('ema');
                emaExit.config.parameters.length = 20;
                emaExit.config.parameters.direction = 'crosses_down';
                const distGroup = createGroupNode('and');
                const volExit = createIndicatorNode('volume');
                volExit.config.parameters.condition = 'above_ma';
                const bearEngulf = createIndicatorNode('engulfing');
                bearEngulf.config.parameters.direction = 'bearish';
                distGroup.children.push(volExit, bearEngulf);
                exitGroup.children.push(emaExit, distGroup);
                s.rules.exit.push(exitGroup);
                return s;
            }
        },
        {
            id: 'pivot_point_bounce_stochastic',
            name: 'Pivot Point Bounce: S1/S2 + Stochastic',
            description: 'Entry saat harga bounce dari zona support S1/S2 pivot point dan Stochastic %K cross over %D di area oversold. Target profit R1/R2 atau stop loss S3.',
            tags: ['support/resistance', 'swing', 'momentum'],
            setup: () => {
                const s = createEmptyStrategy();
                s.name = 'Pivot Point Bounce S1/S2 + Stochastic';
                const pivot = createIndicatorNode('pivot_points');
                pivot.config.parameters.condition = 'support_zone_bounce';
                const stoch = createIndicatorNode('stochastic');
                stoch.config.parameters.condition = 'oversold_cross';
                stoch.config.parameters.oversold = 20;
                s.rules.entry.push(pivot, stoch);
                const exitGroup = createGroupNode('or');
                const target = createIndicatorNode('pivot_points');
                target.config.parameters.condition = 'target_r1_r2';
                const stop = createIndicatorNode('pivot_points');
                stop.config.parameters.condition = 'stop_s3';
                exitGroup.children.push(target, stop);
                s.rules.exit.push(exitGroup);
                return s;
            }
        }
    ];

    // === Initialization ===
    function init() {
        renderPalette();
        bindEvents();
        restoreOutputPanelState();
        loadDraftOrDefault();
        updateUIFromStrategy();
        renderAllCanvases();
    }

    function restoreOutputPanelState() {
        try {
            const hidden = localStorage.getItem('psb_output_hidden') === '1';
            if (hidden) {
                els.outputPanelBody.classList.add('hidden');
                els.outputPanelBody.classList.remove('h-40', 'md:h-64');
                els.btnToggleOutput.textContent = '▶';
            }
        } catch (e) {
            console.warn('Failed to restore output state', e);
        }
    }

    function openSidebar() {
        const sidebar = document.querySelector('aside');
        if (sidebar) sidebar.classList.add('open');
        if (els.sidebarOverlay) els.sidebarOverlay.classList.remove('hidden');
    }

    function closeSidebar() {
        const sidebar = document.querySelector('aside');
        if (sidebar) sidebar.classList.remove('open');
        if (els.sidebarOverlay) els.sidebarOverlay.classList.add('hidden');
    }

    function createEmptyStrategy() {
        return {
            name: 'Strategi Saya',
            overlay: 'true',
            qtyValue: 1,
            qtyType: 'strategy.fixed',
            rules: {
                entry: [],
                exit: [],
                shortEntry: [],
                shortExit: []
            }
        };
    }

    function loadDraftOrDefault() {
        const draft = StrategyStorage.loadDraft();
        if (draft) {
            strategy = draft;
        } else {
            // Add a demo Cross MA entry for first-time users
            strategy = createEmptyStrategy();
            strategy.rules.entry.push(createIndicatorNode('cross_ma'));
        }
    }

    // === Palette Rendering ===
    function renderPalette() {
        const categories = IndicatorLibrary.getCategories();
        const categoryLabels = {
            trend: 'Trend',
            momentum: 'Momentum',
            volatility: 'Volatilitas',
            volume: 'Volume',
            price_action: 'Price Action',
            support_resistance: 'Support/Resistance',
            custom: 'Custom'
        };

        els.indicatorPalette.innerHTML = '';
        Object.keys(categories).forEach(cat => {
            const catEl = document.createElement('div');
            catEl.className = 'mb-2';
            catEl.innerHTML = `
                <div class="category-header flex items-center justify-between px-2 py-2 bg-gray-700/50 rounded hover:bg-gray-700 cursor-pointer" data-category="${cat}">
                    <span class="text-xs font-semibold text-gray-300">${categoryLabels[cat] || cat}</span>
                    <div class="flex items-center gap-2">
                        <span class="text-xs text-gray-500">${categories[cat].length}</span>
                        <span class="cat-toggle text-xs text-gray-400 transition-transform">▼</span>
                    </div>
                </div>
                <div class="category-content mt-1 space-y-1" id="cat-${cat}"></div>
            `;
            els.indicatorPalette.appendChild(catEl);

            const header = catEl.querySelector('.category-header');
            const toggle = catEl.querySelector('.cat-toggle');
            const content = catEl.querySelector(`#cat-${cat}`);
            const categoryState = getCategoryState();
            if (!categoryState[cat]) {
                content.classList.add('hidden');
                toggle.textContent = '▶';
                header.classList.remove('bg-gray-700/50');
                header.classList.add('bg-gray-700');
            }
            header.addEventListener('click', () => {
                const isHidden = content.classList.toggle('hidden');
                toggle.textContent = isHidden ? '▶' : '▼';
                header.classList.toggle('bg-gray-700/50', !isHidden);
                header.classList.toggle('bg-gray-700', isHidden);
                saveCategoryState(cat, !isHidden);
            });
            categories[cat].forEach(ind => {
                const item = document.createElement('div');
                item.className = 'indicator-item px-3 py-2 bg-gray-700 rounded hover:bg-gray-600 text-sm flex flex-col';
                item.draggable = true;
                item.dataset.indicatorId = ind.id;
                item.innerHTML = `
                    <span class="font-medium text-gray-200">${ind.name}</span>
                    <span class="text-xs text-gray-500 mt-1">${ind.description}</span>
                `;
                item.addEventListener('dragstart', handlePaletteDragStart);
                item.addEventListener('click', () => addIndicatorToActiveCanvas(ind.id));
                content.appendChild(item);
            });
        });
    }

    // === Strategy Nodes ===
    function createIndicatorNode(indicatorId) {
        return {
            type: 'indicator',
            uid: IndicatorLibrary.makeId('node'),
            config: IndicatorLibrary.createConfig(indicatorId)
        };
    }

    function createGroupNode(operator) {
        return {
            type: 'group',
            uid: IndicatorLibrary.makeId('group'),
            operator: operator || 'and',
            children: []
        };
    }

    function findNodeParent(nodes, targetUid, parent) {
        if (!Array.isArray(nodes)) return null;
        for (let i = 0; i < nodes.length; i++) {
            if (nodes[i].uid === targetUid) return parent || nodes;
            if (nodes[i].type === 'group' && nodes[i].children) {
                const found = findNodeParent(nodes[i].children, targetUid, nodes[i].children);
                if (found) return found;
            }
        }
        return null;
    }

    function findNodeAndParent(nodes, targetUid, parent) {
        if (!Array.isArray(nodes)) return null;
        for (let i = 0; i < nodes.length; i++) {
            if (nodes[i].uid === targetUid) return { node: nodes[i], parent: parent || nodes, index: i };
            if (nodes[i].type === 'group' && nodes[i].children) {
                const found = findNodeAndParent(nodes[i].children, targetUid, nodes[i].children);
                if (found) return found;
            }
        }
        return null;
    }

    function removeNodeByUid(nodes, uid) {
        if (!Array.isArray(nodes)) return false;
        for (let i = 0; i < nodes.length; i++) {
            if (nodes[i].uid === uid) {
                nodes.splice(i, 1);
                return true;
            }
            if (nodes[i].type === 'group' && nodes[i].children) {
                if (removeNodeByUid(nodes[i].children, uid)) return true;
            }
        }
        return false;
    }

    function moveNode(nodes, uid, direction) {
        const found = findNodeAndParent(nodes, uid);
        if (!found) return false;
        const { parent, index } = found;
        const newIndex = index + direction;
        if (newIndex < 0 || newIndex >= parent.length) return false;
        const temp = parent[index];
        parent[index] = parent[newIndex];
        parent[newIndex] = temp;
        return true;
    }

    // === Canvas Rendering ===
    function renderAllCanvases() {
        Object.keys(canvasMap).forEach(key => {
            renderCanvas(key, canvasMap[key], strategy.rules[key]);
        });
        autoSave();
    }

    function renderCanvas(ruleKey, container, nodes) {
        container.innerHTML = '';
        if (!nodes || nodes.length === 0) {
            container.innerHTML = `<p class="text-sm text-gray-500 text-center py-8 canvas-empty">Tambahkan indikator untuk ${canvasNames[ruleKey].toLowerCase()}</p>`;
            return;
        }
        nodes.forEach(node => {
            container.appendChild(renderNode(node, ruleKey));
        });
    }

    function renderNode(node, ruleKey) {
        if (node.type === 'indicator') {
            return renderIndicatorNode(node, ruleKey);
        } else if (node.type === 'group') {
            return renderGroupNode(node, ruleKey);
        }
        return document.createElement('div');
    }

    function renderIndicatorNode(node, ruleKey) {
        const ind = IndicatorLibrary.getIndicatorById(node.config.indicatorId);
        if (!ind) return document.createElement('div');

        const el = document.createElement('div');
        el.className = 'rule-block new-block p-2 md:p-3 mb-2 relative';
        el.dataset.uid = node.uid;
        el.draggable = true;

        const paramText = Object.keys(node.config.parameters).map(key => {
            const paramDef = ind.parameters.find(p => p.id === key);
            return `${paramDef ? paramDef.name : key}: ${node.config.parameters[key]}`;
        }).join(' | ');

        if (!node.config.panel) node.config.panel = 'main';
        const panelBadge = node.config.panel === 'support'
            ? '<span class="ml-2 px-1.5 py-0.5 bg-purple-900 text-purple-200 text-xs rounded">Support</span>' : '';
        const suggestBadge = (ind.suggestSupportPanel && node.config.panel !== 'support')
            ? '<span class="ml-2 px-1.5 py-0.5 bg-yellow-900/50 text-yellow-200 text-xs rounded" title="Disarankan ke Support Panel">?</span>' : '';

        el.innerHTML = `
            <div class="flex items-start justify-between">
                <div class="flex-1">
                    <div class="font-semibold text-sm text-blue-300">${ind.name}${panelBadge}${suggestBadge}</div>
                    <div class="text-xs text-gray-400 mt-1">${paramText}</div>
                </div>
                <div class="rule-actions flex items-center gap-1 ml-2">
                    <button class="btn-edit px-2 py-1 bg-gray-700 hover:bg-blue-600 rounded text-xs" title="Edit">Edit</button>
                    <button class="btn-move-up px-2 py-1 bg-gray-700 hover:bg-gray-600 rounded text-xs" title="Move Up">↑</button>
                    <button class="btn-move-down px-2 py-1 bg-gray-700 hover:bg-gray-600 rounded text-xs" title="Move Down">↓</button>
                    <button class="btn-remove px-2 py-1 bg-red-900 hover:bg-red-700 rounded text-xs" title="Remove">×</button>
                </div>
            </div>
        `;

        el.querySelector('.btn-edit').addEventListener('click', (e) => {
            e.stopPropagation();
            openConfigModal(node, ruleKey);
        });
        el.querySelector('.btn-remove').addEventListener('click', (e) => {
            e.stopPropagation();
            removeNodeByUid(strategy.rules[ruleKey], node.uid);
            renderAllCanvases();
        });
        el.querySelector('.btn-move-up').addEventListener('click', (e) => {
            e.stopPropagation();
            moveNode(strategy.rules[ruleKey], node.uid, -1);
            renderAllCanvases();
        });
        el.querySelector('.btn-move-down').addEventListener('click', (e) => {
            e.stopPropagation();
            moveNode(strategy.rules[ruleKey], node.uid, 1);
            renderAllCanvases();
        });

        el.addEventListener('dragstart', (e) => {
            e.dataTransfer.setData('text/plain', JSON.stringify({ type: 'move', uid: node.uid, source: ruleKey }));
            el.classList.add('dragging');
        });
        el.addEventListener('dragend', () => {
            el.classList.remove('dragging');
        });

        return el;
    }

    function renderGroupNode(node, ruleKey) {
        const el = document.createElement('div');
        el.className = 'group-block p-2 md:p-3 mb-2';
        el.dataset.uid = node.uid;
        el.draggable = true;

        const header = document.createElement('div');
        header.className = 'flex items-center justify-between mb-2';
        header.innerHTML = `
            <div class="flex items-center gap-2">
                <span class="operator-badge ${node.operator === 'or' ? 'operator-or' : 'operator-and'}">${node.operator.toUpperCase()}</span>
                <span class="text-xs text-gray-400">Grup kondisi</span>
            </div>
            <div class="rule-actions flex items-center gap-1">
                <button class="btn-toggle-op px-2 py-1 bg-gray-700 hover:bg-gray-600 rounded text-xs" title="Toggle AND/OR">⇄</button>
                <button class="btn-add-child px-2 py-1 bg-blue-900 hover:bg-blue-700 rounded text-xs" title="Add Indicator">+ Ind</button>
                <button class="btn-remove px-2 py-1 bg-red-900 hover:bg-red-700 rounded text-xs" title="Remove Group">×</button>
            </div>
        `;
        el.appendChild(header);

        const childrenContainer = document.createElement('div');
        childrenContainer.className = 'pl-4 border-l-2 border-gray-700 space-y-1';
        if (!node.children || node.children.length === 0) {
            childrenContainer.innerHTML = '<p class="text-xs text-gray-500 py-2">Drag indikator ke sini</p>';
        } else {
            node.children.forEach(child => {
                childrenContainer.appendChild(renderNode(child, ruleKey));
            });
        }
        el.appendChild(childrenContainer);

        header.querySelector('.btn-toggle-op').addEventListener('click', (e) => {
            e.stopPropagation();
            node.operator = node.operator === 'and' ? 'or' : 'and';
            renderAllCanvases();
        });
        header.querySelector('.btn-add-child').addEventListener('click', (e) => {
            e.stopPropagation();
            // Add a default indicator to this group
            const child = createIndicatorNode('rsi');
            node.children.push(child);
            openConfigModal(child, ruleKey, node.children);
        });
        header.querySelector('.btn-remove').addEventListener('click', (e) => {
            e.stopPropagation();
            removeNodeByUid(strategy.rules[ruleKey], node.uid);
            renderAllCanvases();
        });

        el.addEventListener('dragstart', (e) => {
            e.dataTransfer.setData('text/plain', JSON.stringify({ type: 'move', uid: node.uid, source: ruleKey }));
            el.classList.add('dragging');
        });
        el.addEventListener('dragend', () => {
            el.classList.remove('dragging');
        });

        return el;
    }

    // === Drag & Drop ===
    let activeCanvas = null;

    function handlePaletteDragStart(e) {
        const indicatorId = e.target.dataset.indicatorId;
        e.dataTransfer.setData('text/plain', JSON.stringify({ type: 'new', indicatorId }));
    }

    function addIndicatorToActiveCanvas(indicatorId) {
        // On mobile, show explicit target selector because mouseenter-based activeCanvas doesn't work on touch
        if (window.matchMedia('(max-width: 768px)').matches) {
            showTargetSelector(indicatorId);
            return;
        }
        // Default to entry canvas if no active canvas
        const target = activeCanvas || 'entry';
        const nodes = strategy.rules[target];
        const newNode = createIndicatorNode(indicatorId);
        nodes.push(newNode);
        renderAllCanvases();
        closeSidebar();
        openConfigModal(newNode, target, nodes);
    }

    function showTargetSelector(indicatorId) {
        const targets = [
            { key: 'entry', label: 'Entry Buy (Long)' },
            { key: 'exit', label: 'Exit Sell (Close)' },
            { key: 'shortEntry', label: 'Short Entry (Sell Short)' },
            { key: 'shortExit', label: 'Short Exit (Buy to Cover)' }
        ];

        const modal = document.createElement('div');
        modal.className = 'fixed inset-0 bg-black/70 flex items-center justify-center z-50';
        modal.innerHTML = `
            <div class="bg-gray-800 rounded-lg shadow-xl max-w-sm w-full mx-4 border border-gray-700">
                <div class="px-4 py-3 border-b border-gray-700 flex items-center justify-between">
                    <div>
                        <h3 class="text-md font-semibold text-white">Pilih Area</h3>
                        <p class="text-xs text-gray-400">Tambahkan indikator ke area mana?</p>
                    </div>
                    <button class="btn-close-target text-gray-400 hover:text-white text-xl leading-none">&times;</button>
                </div>
                <div class="p-4 space-y-2">
                    ${targets.map(t => `
                        <button data-target="${t.key}" class="w-full text-left px-4 py-3 bg-gray-700 hover:bg-gray-600 rounded text-sm text-gray-200 transition">
                            ${t.label}
                        </button>
                    `).join('')}
                </div>
            </div>
        `;

        modal.querySelectorAll('button[data-target]').forEach(btn => {
            btn.addEventListener('click', () => {
                const target = btn.dataset.target;
                const nodes = strategy.rules[target];
                const newNode = createIndicatorNode(indicatorId);
                nodes.push(newNode);
                renderAllCanvases();
                closeSidebar();
                modal.remove();
                openConfigModal(newNode, target, nodes);
            });
        });

        modal.querySelector('.btn-close-target').addEventListener('click', () => modal.remove());
        modal.addEventListener('click', (e) => {
            if (e.target === modal) modal.remove();
        });

        document.body.appendChild(modal);
        closeSidebar();
    }

    function setupCanvasDrop(canvasEl, ruleKey) {
        canvasEl.addEventListener('dragover', (e) => {
            e.preventDefault();
            canvasEl.classList.add('bg-gray-700/50');
        });
        canvasEl.addEventListener('dragleave', () => {
            canvasEl.classList.remove('bg-gray-700/50');
        });
        canvasEl.addEventListener('drop', (e) => {
            e.preventDefault();
            canvasEl.classList.remove('bg-gray-700/50');
            try {
                const data = JSON.parse(e.dataTransfer.getData('text/plain'));
                if (data.type === 'new') {
                    const node = createIndicatorNode(data.indicatorId);
                    strategy.rules[ruleKey].push(node);
                    renderAllCanvases();
                    openConfigModal(node, ruleKey, strategy.rules[ruleKey]);
                } else if (data.type === 'move') {
                    if (data.source === ruleKey) return; // same canvas, ignore for simplicity
                    const sourceNodes = strategy.rules[data.source];
                    const found = findNodeAndParent(sourceNodes, data.uid);
                    if (found) {
                        found.parent.splice(found.index, 1);
                        strategy.rules[ruleKey].push(found.node);
                        renderAllCanvases();
                    }
                }
            } catch (err) {
                console.error('Drop error:', err);
            }
        });
        canvasEl.addEventListener('mouseenter', () => {
            activeCanvas = ruleKey;
        });
    }

    // === Config Modal ===
    function openConfigModal(node, ruleKey, parentNodes) {
        if (node.type !== 'indicator') return;
        const ind = IndicatorLibrary.getIndicatorById(node.config.indicatorId);
        if (!ind) return;

        currentConfigNode = node;
        currentConfigCanvas = ruleKey;

        els.configModalTitle.textContent = `Konfigurasi: ${ind.name}`;
        els.configModalBody.innerHTML = '';

        ind.parameters.forEach(param => {
            const wrapper = document.createElement('div');
            wrapper.className = 'mb-4';

            const label = document.createElement('label');
            label.className = 'block text-xs text-gray-400 mb-1';
            label.textContent = param.name;
            if (param.description) {
                label.title = param.description;
            }
            wrapper.appendChild(label);

            let input;
            if (param.type === 'select') {
                input = document.createElement('select');
                input.className = 'w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-sm focus:outline-none focus:border-blue-500';
                param.options.forEach(opt => {
                    const option = document.createElement('option');
                    option.value = opt;
                    option.textContent = opt;
                    if (node.config.parameters[param.id] === opt) option.selected = true;
                    input.appendChild(option);
                });
            } else if (param.type === 'textarea') {
                input = document.createElement('textarea');
                input.className = 'w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-sm focus:outline-none focus:border-blue-500 font-mono';
                input.rows = 3;
                input.value = node.config.parameters[param.id] || param.default;
            } else {
                input = document.createElement('input');
                input.type = param.type;
                input.className = 'w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-sm focus:outline-none focus:border-blue-500';
                input.value = node.config.parameters[param.id] !== undefined ? node.config.parameters[param.id] : param.default;
                if (param.min !== undefined) input.min = param.min;
                if (param.max !== undefined) input.max = param.max;
                if (param.step !== undefined) input.step = param.step;
            }
            input.dataset.paramId = param.id;
            wrapper.appendChild(input);
            els.configModalBody.appendChild(wrapper);
        });

        // Panel selector
        const panelWrapper = document.createElement('div');
        panelWrapper.className = 'mb-4 pt-4 border-t border-gray-700';
        const panelLabel = document.createElement('label');
        panelLabel.className = 'block text-xs text-gray-400 mb-1';
        panelLabel.textContent = 'Panel';
        panelWrapper.appendChild(panelLabel);
        const panelSelect = document.createElement('select');
        panelSelect.className = 'w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-sm focus:outline-none focus:border-blue-500';
        panelSelect.dataset.panel = 'true';
        const panelOptions = [
            { value: 'main', label: 'Main Panel (chart utama)' },
            { value: 'support', label: 'Support Panel (panel bawah)' }
        ];
        panelOptions.forEach(opt => {
            const option = document.createElement('option');
            option.value = opt.value;
            option.textContent = opt.label;
            if ((node.config.panel || 'main') === opt.value) option.selected = true;
            panelSelect.appendChild(option);
        });
        panelWrapper.appendChild(panelSelect);
        if (ind.suggestSupportPanel) {
            const hint = document.createElement('div');
            hint.className = 'mt-2 text-xs text-yellow-400';
            hint.textContent = 'Saran: indikator ini lebih baik di Support Panel agar chart utama tidak terlalu padat.';
            panelWrapper.appendChild(hint);
        }
        els.configModalBody.appendChild(panelWrapper);

        els.configModal.classList.remove('hidden');
        els.configModal.classList.add('flex');
    }

    function closeConfigModal() {
        els.configModal.classList.add('hidden');
        els.configModal.classList.remove('flex');
        currentConfigNode = null;
        currentConfigCanvas = null;
    }

    function saveConfigModal() {
        if (!currentConfigNode) return;
        const ind = IndicatorLibrary.getIndicatorById(currentConfigNode.config.indicatorId);
        if (!ind) return;

        const inputs = els.configModalBody.querySelectorAll('[data-param-id]');
        inputs.forEach(input => {
            const paramId = input.dataset.paramId;
            const paramDef = ind.parameters.find(p => p.id === paramId);
            let value = input.value;
            if (paramDef.type === 'number') {
                value = parseFloat(value);
                if (isNaN(value)) value = paramDef.default;
            }
            currentConfigNode.config.parameters[paramId] = value;
        });

        const panelSelect = els.configModalBody.querySelector('[data-panel="true"]');
        if (panelSelect) {
            currentConfigNode.config.panel = panelSelect.value;
        }

        renderAllCanvases();
        closeConfigModal();
    }

    // === Load Modal ===
    function openLoadModal() {
        const names = StrategyStorage.listStrategyNames();
        els.loadModalBody.innerHTML = '';
        if (names.length === 0) {
            els.loadModalBody.innerHTML = '<p class="text-sm text-gray-500 text-center py-4">Belum ada strategi tersimpan</p>';
        } else {
            names.forEach(name => {
                const row = document.createElement('div');
                row.className = 'flex items-center justify-between p-2 bg-gray-700 rounded mb-2';
                row.innerHTML = `
                    <span class="text-sm text-gray-200">${name}</span>
                    <div class="flex items-center gap-1">
                        <button class="btn-load-strategy px-3 py-1 bg-blue-600 hover:bg-blue-500 rounded text-xs">Load</button>
                        <button class="btn-delete-strategy px-3 py-1 bg-red-900 hover:bg-red-700 rounded text-xs">Hapus</button>
                    </div>
                `;
                row.querySelector('.btn-load-strategy').addEventListener('click', () => {
                    const loaded = StrategyStorage.loadStrategy(name);
                    if (loaded) {
                        strategy = loaded;
                        updateUIFromStrategy();
                        renderAllCanvases();
                        closeLoadModal();
                    }
                });
                row.querySelector('.btn-delete-strategy').addEventListener('click', async () => {
                    const ok = await showConfirm(`Hapus strategi "${name}"?`, 'Hapus Strategi');
                    if (ok) {
                        StrategyStorage.deleteStrategy(name);
                        openLoadModal();
                    }
                });
                els.loadModalBody.appendChild(row);
            });
        }
        els.loadModal.classList.remove('hidden');
        els.loadModal.classList.add('flex');
    }

    function closeLoadModal() {
        els.loadModal.classList.add('hidden');
        els.loadModal.classList.remove('flex');
    }

    // === Pro Recommendations ===
    function openProDisclaimerModal() {
        els.proDisclaimerModal.classList.remove('hidden');
        els.proDisclaimerModal.classList.add('flex');
    }

    function closeProDisclaimerModal() {
        els.proDisclaimerModal.classList.add('hidden');
        els.proDisclaimerModal.classList.remove('flex');
    }

    function openProRecommendationsModal() {
        renderProRecommendations();
        els.proRecommendationsModal.classList.remove('hidden');
        els.proRecommendationsModal.classList.add('flex');
    }

    function closeProRecommendationsModal() {
        els.proRecommendationsModal.classList.add('hidden');
        els.proRecommendationsModal.classList.remove('flex');
    }

    function renderProRecommendations() {
        els.proRecommendationsBody.innerHTML = '';
        const intro = document.createElement('div');
        intro.className = 'mb-4 p-3 bg-yellow-900/30 border border-yellow-700 rounded text-sm text-yellow-100';
        intro.innerHTML = '<strong>Disclaimer:</strong> Rekomendasi di bawah ini adalah ide edukasi yang sering dibahas trader pro. Harus di-backtest dulu sebelum digunakan. Trading mengandung risiko kehilangan modal.';
        els.proRecommendationsBody.appendChild(intro);

        proRecommendations.forEach(rec => {
            const card = document.createElement('div');
            card.className = 'mb-3 p-4 bg-gray-700 rounded border border-gray-600 hover:border-purple-500 transition';
            const tags = rec.tags.map(t => `<span class="px-2 py-0.5 bg-gray-600 rounded text-xs text-gray-300">${t}</span>`).join('');
            card.innerHTML = `
                <div class="flex items-start justify-between mb-2">
                    <h4 class="font-semibold text-white text-sm">${rec.name}</h4>
                    <div class="flex gap-1">${tags}</div>
                </div>
                <p class="text-sm text-gray-300 mb-3">${rec.description}</p>
                <button class="btn-apply-rec px-3 py-1.5 bg-purple-600 hover:bg-purple-500 rounded text-xs text-white transition">Gunakan Strategi Ini</button>
            `;
            card.querySelector('.btn-apply-rec').addEventListener('click', () => {
                applyRecommendation(rec);
                closeProRecommendationsModal();
            });
            els.proRecommendationsBody.appendChild(card);
        });
    }

    async function applyRecommendation(rec) {
        const ok = await showConfirm(`Terapkan strategi "${rec.name}"? Strategi saat ini akan diganti (simpan dulu jika perlu).`, 'Terapkan Rekomendasi');
        if (ok) {
            strategy = rec.setup();
            updateUIFromStrategy();
            renderAllCanvases();
            generateCode();
        }
    }

    // === Dictionary Modal ===
    const categoryLabels = {
        trend: 'Trend',
        momentum: 'Momentum',
        volatility: 'Volatilitas',
        volume: 'Volume',
        price_action: 'Price Action',
        support_resistance: 'Support/Resistance',
        custom: 'Custom'
    };

    function getDictionaryIllustration(type) {
        const common = 'xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 120" class="w-full h-auto"';
        switch (type) {
            case 'sma':
            case 'ema':
                return `<svg ${common}><rect fill="#1f2937" width="320" height="120"/><path d="M20 90 L60 70 L100 80 L140 50 L180 60 L220 30 L260 40 L300 20" fill="none" stroke="#ef4444" stroke-width="2"/><path d="M20 92 L60 75 L100 82 L140 58 L180 66 L220 42 L260 50 L300 35" fill="none" stroke="#3b82f6" stroke-width="2" stroke-dasharray="4"/></svg>`;
            case 'cross':
                return `<svg ${common}><rect fill="#1f2937" width="320" height="120"/><path d="M20 90 L140 50 L300 30" fill="none" stroke="#22c55e" stroke-width="2"/><path d="M20 95 L140 80 L300 70" fill="none" stroke="#f59e0b" stroke-width="2"/><circle cx="135" cy="52" r="3" fill="#fff"/><text x="150" y="45" fill="#fff" font-size="10">crossover</text></svg>`;
            case 'supertrend':
                return `<svg ${common}><rect fill="#1f2937" width="320" height="120"/><path d="M20 90 L120 80 L200 40 L300 30" fill="none" stroke="#ef4444" stroke-width="2"/><path d="M20 95 L110 85 L190 35 L300 25" fill="none" stroke="#22c55e" stroke-width="2" stroke-dasharray="4"/></svg>`;
            case 'adx':
                return `<svg ${common}><rect fill="#1f2937" width="320" height="120"/><path d="M20 100 L60 100 L100 40 L140 35 L180 75 L220 70 L260 50 L300 55" fill="none" stroke="#a855f7" stroke-width="2"/><line x1="20" y1="75" x2="300" y2="75" stroke="#fff" stroke-dasharray="3" opacity="0.5"/><text x="250" y="70" fill="#fff" font-size="10">ADX>25</text></svg>`;
            case 'sar':
                return `<svg ${common}><rect fill="#1f2937" width="320" height="120"/><path d="M20 90 L100 70 L160 80 L220 50 L300 30" fill="none" stroke="#ef4444" stroke-width="2"/><circle cx="30" cy="95" r="3" fill="#22c55e"/><circle cx="90" cy="65" r="3" fill="#22c55e"/><circle cx="150" cy="85" r="3" fill="#22c55e"/><circle cx="210" cy="40" r="3" fill="#ef4444"/><circle cx="270" cy="25" r="3" fill="#ef4444"/></svg>`;
            case 'rsi':
            case 'stochastic':
                return `<svg ${common}><rect fill="#1f2937" width="320" height="120"/><path d="M20 60 L60 40 L100 80 L140 30 L180 70 L220 35 L260 65 L300 45" fill="none" stroke="#3b82f6" stroke-width="2"/><line x1="20" y1="30" x2="300" y2="30" stroke="#ef4444" stroke-dasharray="3" opacity="0.5"/><line x1="20" y1="90" x2="300" y2="90" stroke="#22c55e" stroke-dasharray="3" opacity="0.5"/><text x="215" y="25" fill="#fff" font-size="10">overbought</text><text x="225" y="104" fill="#fff" font-size="10">oversold</text></svg>`;
            case 'williams':
                return `<svg ${common}><rect fill="#1f2937" width="320" height="120"/><path d="M20 35 L60 25 L100 70 L140 20 L180 80 L220 30 L260 90 L300 40" fill="none" stroke="#3b82f6" stroke-width="2"/><line x1="20" y1="35" x2="300" y2="35" stroke="#ef4444" stroke-dasharray="3" opacity="0.5"/><line x1="20" y1="95" x2="300" y2="95" stroke="#22c55e" stroke-dasharray="3" opacity="0.5"/><text x="22" y="20" fill="#9ca3af" font-size="9">0</text><text x="22" y="112" fill="#9ca3af" font-size="9">-100</text><text x="200" y="32" fill="#fff" font-size="10">-20 overbought</text><text x="205" y="109" fill="#fff" font-size="10">-80 oversold</text></svg>`;
            case 'cci':
                return `<svg ${common}><rect fill="#1f2937" width="320" height="120"/><line x1="20" y1="60" x2="300" y2="60" stroke="#9ca3af" stroke-width="1" opacity="0.5"/><path d="M20 60 L60 35 L100 75 L140 25 L180 80 L220 40 L260 70 L300 55" fill="none" stroke="#3b82f6" stroke-width="2"/><line x1="20" y1="35" x2="300" y2="35" stroke="#ef4444" stroke-dasharray="3" opacity="0.5"/><line x1="20" y1="85" x2="300" y2="85" stroke="#22c55e" stroke-dasharray="3" opacity="0.5"/><text x="255" y="32" fill="#fff" font-size="10">+100</text><text x="22" y="57" fill="#9ca3af" font-size="9">0</text><text x="258" y="98" fill="#fff" font-size="10">-100</text></svg>`;
            case 'macd':
                return `<svg ${common}><rect fill="#1f2937" width="320" height="120"/><path d="M20 80 L60 50 L100 60 L140 40 L180 55 L220 30 L260 45 L300 35" fill="none" stroke="#3b82f6" stroke-width="2"/><path d="M20 85 L60 60 L100 65 L140 50 L180 60 L220 40 L260 50 L300 45" fill="none" stroke="#f59e0b" stroke-width="2"/><circle cx="140" cy="45" r="3" fill="#fff"/></svg>`;
            case 'momentum':
                return `<svg ${common}><rect fill="#1f2937" width="320" height="120"/><line x1="20" y1="60" x2="300" y2="60" stroke="#9ca3af" stroke-width="1"/><path d="M20 80 L60 80 L100 50 L140 20 L180 55 L220 50 L260 35 L300 40" fill="none" stroke="#3b82f6" stroke-width="2"/><text x="260" y="55" fill="#fff" font-size="10">0</text></svg>`;
            case 'bollinger':
            case 'keltner':
                return `<svg ${common}><rect fill="#1f2937" width="320" height="120"/><path d="M20 35 Q80 20 160 30 T300 25" fill="none" stroke="#f59e0b" stroke-width="2"/><path d="M20 85 Q80 100 160 90 T300 95" fill="none" stroke="#f59e0b" stroke-width="2"/><path d="M20 60 Q80 60 160 60 T300 60" fill="none" stroke="#3b82f6" stroke-width="2"/><path d="M20 90 L60 80 L100 95 L140 40 L180 50 L220 35 L260 55 L300 45" fill="none" stroke="#ef4444" stroke-width="2"/></svg>`;
            case 'donchian':
                return `<svg ${common}><rect fill="#1f2937" width="320" height="120"/><path d="M20 30 L300 30" fill="none" stroke="#f59e0b" stroke-width="2"/><path d="M20 90 L300 90" fill="none" stroke="#22c55e" stroke-width="2"/><path d="M20 80 L60 75 L100 88 L140 35 L180 45 L220 32 L260 50 L300 40" fill="none" stroke="#ef4444" stroke-width="2"/><circle cx="140" cy="35" r="3" fill="#fff"/></svg>`;
            case 'atr':
                return `<svg ${common}><rect fill="#1f2937" width="320" height="120"/><path d="M20 90 L60 40 L60 90" fill="none" stroke="#ef4444" stroke-width="2"/><path d="M80 80 L120 30 L120 80" fill="none" stroke="#ef4444" stroke-width="2"/><path d="M140 70 L180 20 L180 70" fill="none" stroke="#ef4444" stroke-width="2"/><path d="M200 60 L240 25 L240 60" fill="none" stroke="#ef4444" stroke-width="2"/><text x="250" y="30" fill="#fff" font-size="10">range besar</text></svg>`;
            case 'volume':
                return `<svg ${common}><rect fill="#1f2937" width="320" height="120"/><rect x="30" y="70" width="20" height="40" fill="#ef4444"/><rect x="70" y="50" width="20" height="60" fill="#22c55e"/><rect x="110" y="60" width="20" height="50" fill="#22c55e"/><rect x="150" y="40" width="20" height="70" fill="#22c55e"/><rect x="190" y="80" width="20" height="30" fill="#ef4444"/><rect x="230" y="55" width="20" height="55" fill="#22c55e"/><rect x="270" y="75" width="20" height="35" fill="#ef4444"/></svg>`;
            case 'obv':
                return `<svg ${common}><rect fill="#1f2937" width="320" height="120"/><path d="M20 95 L60 88 L100 90 L140 70 L180 72 L220 50 L260 40 L300 25" fill="none" stroke="#3b82f6" stroke-width="2"/><circle cx="300" cy="25" r="3" fill="#3b82f6"/><text x="120" y="20" fill="#9ca3af" font-size="10">OBV (garis kumulatif)</text></svg>`;
            case 'vwap':
                return `<svg ${common}><rect fill="#1f2937" width="320" height="120"/><path d="M20 60 L300 60" fill="none" stroke="#f59e0b" stroke-width="2" stroke-dasharray="4"/><path d="M20 70 L60 65 L100 55 L140 60 L180 50 L220 45 L260 55 L300 50" fill="none" stroke="#3b82f6" stroke-width="2"/></svg>`;
            case 'engulfing':
                return `<svg ${common} viewBox="0 0 200 120"><rect fill="#1f2937" width="200" height="120"/><rect x="40" y="40" width="20" height="50" fill="#ef4444"/><rect x="70" y="25" width="25" height="75" fill="#22c55e"/><text x="110" y="65" fill="#fff" font-size="10">bullish engulfing</text></svg>`;
            case 'hammer':
                return `<svg ${common} viewBox="0 0 200 120"><rect fill="#1f2937" width="200" height="120"/><rect x="80" y="40" width="20" height="30" fill="#22c55e"/><line x1="90" y1="90" x2="90" y2="110" stroke="#22c55e" stroke-width="3"/><text x="120" y="65" fill="#fff" font-size="10">hammer</text></svg>`;
            case 'doji':
                return `<svg ${common} viewBox="0 0 200 120"><rect fill="#1f2937" width="200" height="120"/><line x1="90" y1="30" x2="90" y2="90" stroke="#9ca3af" stroke-width="2"/><line x1="70" y1="60" x2="110" y2="60" stroke="#9ca3af" stroke-width="2"/><text x="120" y="65" fill="#fff" font-size="10">doji</text></svg>`;
            case 'inside':
                return `<svg ${common} viewBox="0 0 200 120"><rect fill="#1f2937" width="200" height="120"/><rect x="40" y="25" width="30" height="70" fill="#ef4444"/><rect x="85" y="40" width="20" height="40" fill="#3b82f6"/><text x="120" y="65" fill="#fff" font-size="10">inside bar</text></svg>`;
            case 'pin':
                return `<svg ${common} viewBox="0 0 200 120"><rect fill="#1f2937" width="200" height="120"/><rect x="80" y="35" width="20" height="30" fill="#22c55e"/><line x1="90" y1="85" x2="90" y2="110" stroke="#22c55e" stroke-width="3"/><text x="120" y="65" fill="#fff" font-size="10">pin bar</text></svg>`;
            case 'swing':
                return `<svg ${common}><rect fill="#1f2937" width="320" height="120"/><path d="M20 90 L60 60 L100 80 L140 40 L180 65 L220 35 L260 55 L300 30" fill="none" stroke="#ef4444" stroke-width="2"/><circle cx="60" cy="60" r="4" stroke="#22c55e" stroke-width="2" fill="none"/><circle cx="140" cy="40" r="4" stroke="#22c55e" stroke-width="2" fill="none"/><circle cx="220" cy="35" r="4" stroke="#ef4444" stroke-width="2" fill="none"/></svg>`;
            case 'pivot':
                return `<svg ${common} viewBox="0 0 200 120"><rect fill="#1f2937" width="200" height="120"/><line x1="20" y1="30" x2="180" y2="30" stroke="#f59e0b" stroke-width="2" stroke-dasharray="3"/><line x1="20" y1="60" x2="180" y2="60" stroke="#9ca3af" stroke-width="2" stroke-dasharray="3"/><line x1="20" y1="90" x2="180" y2="90" stroke="#22c55e" stroke-width="2" stroke-dasharray="3"/><text x="140" y="25" fill="#fff" font-size="10">R1</text><text x="140" y="58" fill="#fff" font-size="10">PP</text><text x="140" y="105" fill="#fff" font-size="10">S1</text></svg>`;
            case 'custom':
                return `<svg ${common} viewBox="0 0 200 120"><rect fill="#1f2937" width="200" height="120"/><text x="30" y="45" fill="#fff" font-size="12" font-family="monospace">// custom pine</text><text x="30" y="65" fill="#fff" font-size="12" font-family="monospace">close > open</text><text x="30" y="85" fill="#fff" font-size="12" font-family="monospace">and rsi > 50</text></svg>`;
            default:
                return `<svg ${common} viewBox="0 0 200 120"><rect fill="#1f2937" width="200" height="120"/><text x="20" y="65" fill="#9ca3af" font-size="12">Ilustrasi tidak tersedia</text></svg>`;
        }
    }

    function renderDictionaryCategories(filter = '') {
        const term = filter.toLowerCase();
        const list = IndicatorDictionary.getAll().filter(e =>
            e.title.toLowerCase().includes(term) ||
            e.what.toLowerCase().includes(term)
        );
        const grouped = {};
        list.forEach(e => {
            if (!grouped[e.category]) grouped[e.category] = [];
            grouped[e.category].push(e);
        });

        els.dictionaryCategoryList.innerHTML = '';
        Object.keys(grouped).sort().forEach(cat => {
            const catHeader = document.createElement('div');
            catHeader.className = 'text-xs font-semibold text-gray-500 uppercase tracking-wider mt-3 mb-1';
            catHeader.textContent = categoryLabels[cat] || cat;
            els.dictionaryCategoryList.appendChild(catHeader);

            grouped[cat].forEach(entry => {
                const item = document.createElement('button');
                item.className = 'w-full text-left px-2 py-1.5 rounded text-sm text-gray-300 hover:bg-gray-700 transition';
                item.textContent = entry.title;
                item.addEventListener('click', () => renderDictionaryEntry(entry));
                els.dictionaryCategoryList.appendChild(item);
            });
        });
    }

    function renderDictionaryEntry(entry) {
        els.dictionaryContent.innerHTML = `
            <div class="mb-4">
                ${getDictionaryIllustration(entry.illustration)}
            </div>
            <h2 class="text-xl font-bold text-white mb-2">${entry.title}</h2>
            <div class="mb-4">
                <span class="px-2 py-1 bg-gray-700 rounded text-xs text-gray-300">${categoryLabels[entry.category] || entry.category}</span>
            </div>
            <div class="space-y-4 text-sm text-gray-300">
                <div>
                    <h4 class="font-semibold text-white mb-1">Apa itu ${entry.title.split(' ')[0]}?</h4>
                    <p>${entry.what}</p>
                </div>
                <div>
                    <h4 class="font-semibold text-white mb-1">Rumus Sederhana</h4>
                    <div class="p-3 bg-gray-900 rounded border border-gray-700 font-mono text-xs text-gray-400">${entry.formula}</div>
                </div>
                <div>
                    <h4 class="font-semibold text-white mb-1">Kapan Harus Dipakai?</h4>
                    <p>${entry.whenToUse}</p>
                </div>
                <div>
                    <h4 class="font-semibold text-white mb-1">Cara Menggunakan</h4>
                    <p>${entry.howToUse}</p>
                </div>
                <div class="p-3 bg-yellow-900/20 border border-yellow-800 rounded">
                    <h4 class="font-semibold text-yellow-400 mb-1">⚠️ Catatan / Pitfalls</h4>
                    <p class="text-yellow-100/80">${entry.pitfalls}</p>
                </div>
            </div>
        `;
    }

    function openDictionaryModal() {
        els.dictionaryModal.classList.remove('hidden');
        els.dictionaryModal.classList.add('flex');
        els.dictionarySearch.value = '';
        renderDictionaryCategories();
        els.dictionaryContent.innerHTML = '<p class="text-sm text-gray-400">Pilih indikator dari daftar di kiri untuk melihat penjelasan detail.</p>';
    }

    function closeDictionaryModal() {
        els.dictionaryModal.classList.add('hidden');
        els.dictionaryModal.classList.remove('flex');
    }

    function showNotification(message, title = 'Notifikasi') {
        els.notificationTitle.textContent = title;
        els.notificationMessage.textContent = message;
        els.notificationModal.classList.remove('hidden');
        els.notificationModal.classList.add('flex');
    }

    function closeNotificationModal() {
        els.notificationModal.classList.add('hidden');
        els.notificationModal.classList.remove('flex');
    }

    let confirmResolve = null;

    function showConfirm(message, title = 'Konfirmasi') {
        return new Promise((resolve) => {
            confirmResolve = resolve;
            els.confirmTitle.textContent = title;
            els.confirmMessage.textContent = message;
            els.confirmModal.classList.remove('hidden');
            els.confirmModal.classList.add('flex');
        });
    }

    function closeConfirmModal(result = false) {
        els.confirmModal.classList.add('hidden');
        els.confirmModal.classList.remove('flex');
        if (confirmResolve) {
            confirmResolve(result);
            confirmResolve = null;
        }
    }

    let promptResolve = null;

    function showPrompt(message, defaultValue = '', title = 'Input') {
        return new Promise((resolve) => {
            promptResolve = resolve;
            els.promptTitle.textContent = title;
            els.promptMessage.textContent = message;
            els.promptInput.value = defaultValue;
            els.promptModal.classList.remove('hidden');
            els.promptModal.classList.add('flex');
            setTimeout(() => els.promptInput.focus(), 50);
        });
    }

    function closePromptModal(value = null) {
        els.promptModal.classList.add('hidden');
        els.promptModal.classList.remove('flex');
        if (promptResolve) {
            promptResolve(value);
            promptResolve = null;
        }
    }

    function getCategoryState() {
        try {
            return JSON.parse(localStorage.getItem('psb_category_state') || '{}');
        } catch (e) {
            return {};
        }
    }

    function saveCategoryState(cat, isOpen) {
        try {
            const state = getCategoryState();
            state[cat] = isOpen;
            localStorage.setItem('psb_category_state', JSON.stringify(state));
        } catch (e) {
            console.warn('Failed to save category state', e);
        }
    }

    // === UI Sync ===
    function updateUIFromStrategy() {
        els.strategyName.value = strategy.name;
        els.strategyOverlay.value = strategy.overlay;
        els.strategyQty.value = strategy.qtyValue;
        els.strategyQtyType.value = strategy.qtyType;
    }

    function syncStrategyFromUI() {
        strategy.name = els.strategyName.value.trim() || 'Strategi Saya';
        strategy.overlay = els.strategyOverlay.value;
        strategy.qtyValue = parseFloat(els.strategyQty.value) || 1;
        strategy.qtyType = els.strategyQtyType.value;
    }

    function autoSave() {
        syncStrategyFromUI();
        StrategyStorage.saveDraft(strategy);
    }

    let currentOutputTab = 'main';

    function switchOutputTab(tab) {
        currentOutputTab = tab;
        if (tab === 'main') {
            els.mainOutputContainer.classList.remove('hidden');
            els.supportOutputContainer.classList.add('hidden');
            els.tabMain.classList.add('bg-gray-700', 'text-gray-200', 'border-b-2', 'border-blue-500');
            els.tabMain.classList.remove('text-gray-400');
            els.tabSupport.classList.remove('bg-gray-700', 'text-gray-200', 'border-b-2', 'border-blue-500');
            els.tabSupport.classList.add('text-gray-400');
        } else {
            els.mainOutputContainer.classList.add('hidden');
            els.supportOutputContainer.classList.remove('hidden');
            els.tabSupport.classList.add('bg-gray-700', 'text-gray-200', 'border-b-2', 'border-blue-500');
            els.tabSupport.classList.remove('text-gray-400');
            els.tabMain.classList.remove('bg-gray-700', 'text-gray-200', 'border-b-2', 'border-blue-500');
            els.tabMain.classList.add('text-gray-400');
        }
    }

    async function copyToClipboard(text, successMessage) {
        try {
            if (navigator.clipboard && window.isSecureContext) {
                await navigator.clipboard.writeText(text);
            } else {
                const activeEl = document.activeElement;
                const textarea = document.createElement('textarea');
                textarea.value = text;
                document.body.appendChild(textarea);
                textarea.select();
                document.execCommand('copy');
                document.body.removeChild(textarea);
                if (activeEl) activeEl.focus();
            }
            els.codeStatus.textContent = successMessage;
            els.codeStatus.className = 'text-xs status-success';
            setTimeout(() => {
                els.codeStatus.textContent = 'Generate berhasil';
                els.codeStatus.className = 'text-xs status-success';
            }, 2000);
        } catch (err) {
            console.error('Copy failed:', err);
            els.codeStatus.textContent = 'Gagal menyalin kode';
            els.codeStatus.className = 'text-xs status-error';
        }
    }

    // === Generate Code ===
    function generateCode() {
        syncStrategyFromUI();
        const result = PineGenerator.generate(strategy);
        els.outputCodeMain.value = result.code;
        if (result.support && result.support.code) {
            els.outputCodeSupport.value = result.support.code;
        } else {
            els.outputCodeSupport.value = '// Panel support tidak digunakan dalam strategi ini.';
        }
        if (result.success) {
            els.codeStatus.textContent = 'Generate berhasil';
            els.codeStatus.className = 'text-xs status-success';
        } else {
            els.codeStatus.textContent = 'Generate gagal: ' + result.errors.join(', ');
            els.codeStatus.className = 'text-xs status-error';
        }
    }

    // === Events ===
    function bindEvents() {
        // Header buttons
        els.btnNew.addEventListener('click', async () => {
            const ok = await showConfirm('Buat strategi baru? Perubahan yang belum disimpan akan hilang.', 'Strategi Baru');
            if (ok) {
                strategy = createEmptyStrategy();
                updateUIFromStrategy();
                renderAllCanvases();
                els.outputCodeMain.value = '';
                els.outputCodeSupport.value = '';
                els.codeStatus.textContent = 'Belum generate';
                els.codeStatus.className = 'text-xs text-gray-400';
            }
        });
        els.btnSave.addEventListener('click', async () => {
            syncStrategyFromUI();
            const name = await showPrompt('Simpan strategi dengan nama:', strategy.name, 'Simpan Strategi');
            if (name && name.trim()) {
                strategy.name = name.trim();
                StrategyStorage.saveStrategy(name.trim(), strategy);
                updateUIFromStrategy();
                showNotification('Strategi berhasil disimpan ke browser.', 'Tersimpan');
            }
        });
        els.btnLoad.addEventListener('click', openLoadModal);
        els.btnExport.addEventListener('click', () => {
            syncStrategyFromUI();
            const json = StrategyStorage.exportStrategy(strategy);
            StrategyStorage.downloadFile(strategy.name.replace(/\s+/g, '_') + '.json', json, 'application/json');
        });
        els.btnImport.addEventListener('click', () => {
            els.importFileInput.click();
        });
        els.importFileInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = (ev) => {
                const result = StrategyStorage.importStrategy(ev.target.result);
                if (result.success) {
                    strategy = result.strategy;
                    updateUIFromStrategy();
                    renderAllCanvases();
                    showNotification('Strategi berhasil diimport.', 'Import Berhasil');
                } else {
                    showNotification('Gagal import: ' + result.error, 'Import Gagal');
                }
            };
            reader.readAsText(file);
            e.target.value = '';
        });
        els.btnGenerate.addEventListener('click', generateCode);
        els.tabMain.addEventListener('click', () => switchOutputTab('main'));
        els.tabSupport.addEventListener('click', () => switchOutputTab('support'));
        els.btnProRecommendations.addEventListener('click', openProDisclaimerModal);
        els.btnDictionary.addEventListener('click', openDictionaryModal);
        els.btnCloseDictionaryModal.addEventListener('click', closeDictionaryModal);
        els.dictionarySearch.addEventListener('input', (e) => renderDictionaryCategories(e.target.value));
        els.btnCloseProDisclaimerModal.addEventListener('click', closeProDisclaimerModal);
        els.btnCancelProDisclaimer.addEventListener('click', closeProDisclaimerModal);
        els.btnAgreeProDisclaimer.addEventListener('click', () => {
            closeProDisclaimerModal();
            openProRecommendationsModal();
        });
        els.btnCloseProRecommendationsModal.addEventListener('click', closeProRecommendationsModal);
        els.btnCloseNotificationModal.addEventListener('click', closeNotificationModal);
        els.btnOkNotification.addEventListener('click', closeNotificationModal);
        els.btnClosePromptModal.addEventListener('click', () => closePromptModal(null));
        els.btnCancelPrompt.addEventListener('click', () => closePromptModal(null));
        els.btnOkPrompt.addEventListener('click', () => closePromptModal(els.promptInput.value.trim()));
        els.btnCloseConfirmModal.addEventListener('click', () => closeConfirmModal(false));
        els.btnCancelConfirm.addEventListener('click', () => closeConfirmModal(false));
        els.btnOkConfirm.addEventListener('click', () => closeConfirmModal(true));
        els.promptInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') closePromptModal(els.promptInput.value.trim());
            if (e.key === 'Escape') closePromptModal(null);
        });
        els.btnToggleOutput.addEventListener('click', () => {
            const isHidden = els.outputPanelBody.classList.toggle('hidden');
            els.btnToggleOutput.textContent = isHidden ? '▶' : '▼';
            els.outputPanelBody.classList.toggle('h-40', !isHidden);
            els.outputPanelBody.classList.toggle('md:h-64', !isHidden);
            try {
                localStorage.setItem('psb_output_hidden', isHidden ? '1' : '0');
            } catch (e) {
                console.warn('Failed to save output state', e);
            }
        });
        els.btnCopyMain.addEventListener('click', () => copyToClipboard(els.outputCodeMain.value, 'Kode main disalin ke clipboard'));
        els.btnCopySupport.addEventListener('click', () => copyToClipboard(els.outputCodeSupport.value, 'Kode support disalin ke clipboard'));
        els.btnDownloadMain.addEventListener('click', () => {
            const code = els.outputCodeMain.value || '// Belum ada kode';
            StrategyStorage.downloadFile(strategy.name.replace(/\s+/g, '_') + '_main.pine', code, 'text/plain');
        });
        els.btnDownloadSupport.addEventListener('click', () => {
            const code = els.outputCodeSupport.value || '// Belum ada kode';
            StrategyStorage.downloadFile(strategy.name.replace(/\s+/g, '_') + '_support.pine', code, 'text/plain');
        });

        // Add group buttons
        els.btnAddEntryGroup.addEventListener('click', () => addGroup('entry'));
        els.btnAddExitGroup.addEventListener('click', () => addGroup('exit'));
        els.btnAddShortEntryGroup.addEventListener('click', () => addGroup('shortEntry'));
        els.btnAddShortExitGroup.addEventListener('click', () => addGroup('shortExit'));

        // Strategy inputs
        [els.strategyName, els.strategyOverlay, els.strategyQty, els.strategyQtyType].forEach(input => {
            input.addEventListener('change', autoSave);
        });

        // Modal buttons
        els.btnCloseConfigModal.addEventListener('click', closeConfigModal);
        els.btnCancelConfig.addEventListener('click', closeConfigModal);
        els.btnSaveConfig.addEventListener('click', saveConfigModal);
        els.btnCloseLoadModal.addEventListener('click', closeLoadModal);

        // Sidebar drawer controls
        if (els.btnMenu) {
            els.btnMenu.addEventListener('click', (e) => {
                e.stopPropagation();
                const sidebar = document.querySelector('aside');
                if (sidebar && sidebar.classList.contains('open')) {
                    closeSidebar();
                } else {
                    openSidebar();
                }
            });
        }
        if (els.sidebarOverlay) {
            els.sidebarOverlay.addEventListener('click', closeSidebar);
        }

        // Mobile header more-actions dropdown
        if (els.btnMobileMenu) {
            els.btnMobileMenu.addEventListener('click', (e) => {
                e.stopPropagation();
                els.mobileMenu.classList.toggle('hidden');
            });
        }
        if (els.mobileMenu) {
            els.mobileMenu.querySelectorAll('button[data-action]').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    els.mobileMenu.classList.add('hidden');
                    const action = btn.dataset.action;
                    if (action === 'new' && els.btnNew) els.btnNew.click();
                    else if (action === 'export' && els.btnExport) els.btnExport.click();
                    else if (action === 'import' && els.btnImport) els.btnImport.click();
                });
            });
        }
        document.addEventListener('click', () => {
            if (els.mobileMenu) els.mobileMenu.classList.add('hidden');
        });

        // Canvas drops
        Object.keys(canvasMap).forEach(key => {
            setupCanvasDrop(canvasMap[key], key);
        });
    }

    function addGroup(ruleKey) {
        strategy.rules[ruleKey].push(createGroupNode('and'));
        renderAllCanvases();
    }

    // === Start ===
    init();
})();
