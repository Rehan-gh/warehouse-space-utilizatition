const Storage = {
    KEYS: {
        ZONES: 'warehouse_zones',
        ITEMS: 'warehouse_items',
        BOOKINGS: 'warehouse_bookings',
        SETTINGS: 'warehouse_settings'
    },

    _get(key) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : null;
        } catch (e) {
            console.error(`Error reading ${key} from localStorage:`, e);
            return null;
        }
    },

    _set(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
            return true;
        } catch (e) {
            console.error(`Error saving ${key} to localStorage:`, e);
            return false;
        }
    },

    getZones() {
        const zones = this._get(this.KEYS.ZONES);
        if (!zones || zones.length === 0) {
            return this._initializeDefaultZones();
        }
        return zones;
    },

    saveZones(zones) {
        return this._set(this.KEYS.ZONES, zones);
    },

    addZone(zone) {
        const zones = this.getZones();
        zone.id = Date.now().toString();
        zone.createdAt = new Date().toISOString();
        zones.push(zone);
        return this.saveZones(zones);
    },

    updateZone(id, updates) {
        const zones = this.getZones();
        const index = zones.findIndex(z => z.id === id);
        if (index !== -1) {
            zones[index] = { ...zones[index], ...updates, updatedAt: new Date().toISOString() };
            return this.saveZones(zones);
        }
        return false;
    },

    deleteZone(id) {
        const zones = this.getZones().filter(z => z.id !== id);
        return this.saveZones(zones);
    },

    getItems() {
        const items = this._get(this.KEYS.ITEMS);
        return items || [];
    },

    saveItems(items) {
        return this._set(this.KEYS.ITEMS, items);
    },

    addItem(item) {
        const items = this.getItems();
        item.id = Date.now().toString();
        item.createdAt = new Date().toISOString();
        items.push(item);
        return this.saveItems(items);
    },

    updateItem(id, updates) {
        const items = this.getItems();
        const index = items.findIndex(i => i.id === id);
        if (index !== -1) {
            items[index] = { ...items[index], ...updates, updatedAt: new Date().toISOString() };
            return this.saveItems(items);
        }
        return false;
    },

    deleteItem(id) {
        const items = this.getItems().filter(i => i.id !== id);
        return this.saveItems(items);
    },

    getBookings() {
        const bookings = this._get(this.KEYS.BOOKINGS);
        return bookings || [];
    },

    saveBookings(bookings) {
        return this._set(this.KEYS.BOOKINGS, bookings);
    },

    addBooking(booking) {
        const bookings = this.getBookings();
        booking.id = Date.now().toString();
        booking.createdAt = new Date().toISOString();
        bookings.push(booking);
        return this.saveBookings(bookings);
    },

    updateBooking(id, updates) {
        const bookings = this.getBookings();
        const index = bookings.findIndex(b => b.id === id);
        if (index !== -1) {
            bookings[index] = { ...bookings[index], ...updates, updatedAt: new Date().toISOString() };
            return this.saveBookings(bookings);
        }
        return false;
    },

    deleteBooking(id) {
        const bookings = this.getBookings().filter(b => b.id !== id);
        return this.saveBookings(bookings);
    },

    getSettings() {
        const settings = this._get(this.KEYS.SETTINGS);
        return settings || this._getDefaultSettings();
    },

    saveSettings(settings) {
        return this._set(this.KEYS.SETTINGS, settings);
    },

    _initializeDefaultZones() {
        const defaultZones = [
            { id: '1', name: 'Zone A - Heavy Machinery', type: 'heavy', capacity: 5000, usedCapacity: 3200, status: 'active' },
            { id: '2', name: 'Zone B - Electronics', type: 'electronics', capacity: 3000, usedCapacity: 2100, status: 'active' },
            { id: '3', name: 'Zone C - General Storage', type: 'general', capacity: 8000, usedCapacity: 4500, status: 'active' },
            { id: '4', name: 'Zone D - Cold Storage', type: 'cold', capacity: 2000, usedCapacity: 1800, status: 'active' }
        ];
        this.saveZones(defaultZones);
        return defaultZones;
    },

    _getDefaultSettings() {
        return {
            companyName: 'Warehouse Pro',
            currency: 'USD',
            units: 'metric',
            lowStockThreshold: 20,
            alertEnabled: true
        };
    },

    clearAll() {
        Object.values(this.KEYS).forEach(key => {
            localStorage.removeItem(key);
        });
    },

    exportData() {
        return {
            zones: this.getZones(),
            items: this.getItems(),
            bookings: this.getBookings(),
            settings: this.getSettings(),
            exportedAt: new Date().toISOString()
        };
    },

    importData(data) {
        if (data.zones) this.saveZones(data.zones);
        if (data.items) this.saveItems(data.items);
        if (data.bookings) this.saveBookings(data.bookings);
        if (data.settings) this.saveSettings(data.settings);
        return true;
    }
};

function calculateUtilization(zone) {
    if (!zone.capacity || zone.capacity === 0) return 0;
    return Math.round((zone.usedCapacity / zone.capacity) * 100);
}

function getUtilizationClass(percentage) {
    if (percentage < 50) return 'low';
    if (percentage < 80) return 'medium';
    return 'high';
}

function getUtilizationColor(percentage) {
    if (percentage < 50) return 'var(--accent-green)';
    if (percentage < 80) return 'var(--accent-amber)';
    return 'var(--accent-red)';
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

function formatNumber(num) {
    return new Intl.NumberFormat('en-US').format(num);
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { Storage, calculateUtilization, getUtilizationClass, getUtilizationColor, formatDate, formatNumber, debounce };
}