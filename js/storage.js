/**
 * Pine Script v6 Strategy Builder - Storage Manager
 * Handle localStorage save/load and JSON export/import
 */

const StrategyStorage = (function() {
    'use strict';

    const STORAGE_KEY = 'pine_strategy_builder_strategies';
    const DRAFT_KEY = 'pine_strategy_builder_draft';

    function getSavedStrategies() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return {};
            return JSON.parse(raw) || {};
        } catch (e) {
            console.error('Error reading strategies:', e);
            return {};
        }
    }

    function saveStrategy(name, strategy) {
        try {
            const strategies = getSavedStrategies();
            strategies[name] = {
                ...strategy,
                savedAt: new Date().toISOString()
            };
            localStorage.setItem(STORAGE_KEY, JSON.stringify(strategies));
            return true;
        } catch (e) {
            console.error('Error saving strategy:', e);
            return false;
        }
    }

    function loadStrategy(name) {
        const strategies = getSavedStrategies();
        return strategies[name] || null;
    }

    function deleteStrategy(name) {
        try {
            const strategies = getSavedStrategies();
            delete strategies[name];
            localStorage.setItem(STORAGE_KEY, JSON.stringify(strategies));
            return true;
        } catch (e) {
            console.error('Error deleting strategy:', e);
            return false;
        }
    }

    function listStrategyNames() {
        return Object.keys(getSavedStrategies());
    }

    function saveDraft(strategy) {
        try {
            localStorage.setItem(DRAFT_KEY, JSON.stringify(strategy));
            return true;
        } catch (e) {
            console.error('Error saving draft:', e);
            return false;
        }
    }

    function loadDraft() {
        try {
            const raw = localStorage.getItem(DRAFT_KEY);
            if (!raw) return null;
            return JSON.parse(raw);
        } catch (e) {
            console.error('Error loading draft:', e);
            return null;
        }
    }

    function clearDraft() {
        localStorage.removeItem(DRAFT_KEY);
    }

    function exportStrategy(strategy) {
        return JSON.stringify(strategy, null, 2);
    }

    function importStrategy(jsonString) {
        try {
            const parsed = JSON.parse(jsonString);
            if (!parsed || typeof parsed !== 'object') {
                return { success: false, error: 'Format JSON tidak valid' };
            }
            if (!parsed.name || !parsed.rules) {
                return { success: false, error: 'Struktur strategi tidak lengkap' };
            }
            return { success: true, strategy: parsed };
        } catch (e) {
            return { success: false, error: 'Gagal parsing JSON: ' + e.message };
        }
    }

    function downloadFile(filename, content, mimeType) {
        const blob = new Blob([content], { type: mimeType || 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    return {
        getSavedStrategies,
        saveStrategy,
        loadStrategy,
        deleteStrategy,
        listStrategyNames,
        saveDraft,
        loadDraft,
        clearDraft,
        exportStrategy,
        importStrategy,
        downloadFile
    };
})();

if (typeof window !== 'undefined') {
    window.StrategyStorage = StrategyStorage;
}
