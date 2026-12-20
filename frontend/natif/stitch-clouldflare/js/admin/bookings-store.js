/**
 * Shared Bookings & Revenue Storage Service (js/admin/bookings-store.js)
 *
 * Persists completed check-out invoices in a dedicated Firebase Realtime DB branch:
 *   {firebaseDatabaseUrl}/bookings/{YYYY-MM}/{bookingId}.json
 * so `/site.json` stays lightweight (~87 KB) for public visitors, with an automatic
 * localStorage mirror (`natif_bookings_local_cache`) for offline/local-preview safety.
 */
(function () {
  'use strict';

  const LOCAL_MIRROR_KEY = 'natif_bookings_local_cache';

  class BookingsStore {
    static parseVndNumber(val) {
      if (typeof val === 'number' && Number.isFinite(val)) return Math.round(val);
      const digits = String(val || '').replace(/[^\d-]/g, '');
      const num = Number(digits);
      return Number.isFinite(num) ? Math.round(num) : 0;
    }

    static formatVnd(num) {
      const n = this.parseVndNumber(num);
      return n.toLocaleString('vi-VN') + 'đ';
    }

    static getMonthKey(dateStr) {
      const m = String(dateStr || '').match(/^(\d{4}-\d{2})/);
      if (m) return m[1];
      return new Date().toISOString().slice(0, 7);
    }

    static calcDuration(checkIn, checkOut, rentType) {
      if (!checkIn || !checkOut) return 1;
      const d1 = new Date(checkIn + 'T00:00:00');
      const d2 = new Date(checkOut + 'T00:00:00');
      if (Number.isNaN(d1.getTime()) || Number.isNaN(d2.getTime())) return 1;
      const diffDays = Math.max(1, Math.round((d2 - d1) / (1000 * 60 * 60 * 24)));
      if (rentType === 'month') {
        return Math.max(1, Math.round((diffDays / 30) * 10) / 10);
      }
      return diffDays;
    }

    static getFirebaseBase() {
      const cfg = window.SiteStorage?.getCloudConfig?.();
      return (cfg?.firebaseDatabaseUrl || '').replace(/\/+$/, '');
    }

    static readLocalMirror() {
      try {
        const raw = localStorage.getItem(LOCAL_MIRROR_KEY);
        if (!raw) return {};
        const parsed = JSON.parse(raw);
        return parsed && typeof parsed === 'object' ? parsed : {};
      } catch (_) {
        return {};
      }
    }

    static writeLocalMirror(tree) {
      try {
        localStorage.setItem(LOCAL_MIRROR_KEY, JSON.stringify(tree || {}));
      } catch (_) {}
    }

    static flattenTree(tree) {
      const rows = [];
      if (!tree || typeof tree !== 'object') return rows;
      Object.entries(tree).forEach(([monthKey, monthBucket]) => {
        if (!monthBucket || typeof monthBucket !== 'object') return;
        Object.entries(monthBucket).forEach(([id, item]) => {
          if (item && typeof item === 'object') {
            rows.push({ ...item, id: item.id || id, monthKey: item.monthKey || monthKey });
          }
        });
      });
      rows.sort((a, b) => String(b.checkedOutAt || b.checkOut || '').localeCompare(String(a.checkedOutAt || a.checkOut || '')));
      return rows;
    }

    static async saveBooking(record) {
      const monthKey = this.getMonthKey(record.checkOut || record.checkedOutAt);
      const id = record.id || 'HD-' + Date.now();
      const payload = {
        ...record,
        id,
        monthKey,
        checkedOutAt: record.checkedOutAt || new Date().toISOString()
      };

      // Update local mirror first
      const mirror = this.readLocalMirror();
      mirror[monthKey] = mirror[monthKey] || {};
      mirror[monthKey][id] = payload;
      this.writeLocalMirror(mirror);

      // Sync to Firebase RTDB `/bookings/{YYYY-MM}/{id}.json`
      const base = this.getFirebaseBase();
      if (base) {
        try {
          const res = await fetch(`${base}/bookings/${encodeURIComponent(monthKey)}/${encodeURIComponent(id)}.json`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          });
          if (!res.ok) throw new Error(`Firebase HTTP ${res.status}`);
        } catch (err) {
          console.warn('[BookingsStore] Remote save failed, kept in local mirror:', err);
        }
      }
      return payload;
    }

    static async deleteBooking(monthKey, id) {
      const mirror = this.readLocalMirror();
      if (mirror[monthKey] && mirror[monthKey][id]) {
        delete mirror[monthKey][id];
        this.writeLocalMirror(mirror);
      }

      const base = this.getFirebaseBase();
      if (base && monthKey && id) {
        try {
          await fetch(`${base}/bookings/${encodeURIComponent(monthKey)}/${encodeURIComponent(id)}.json`, {
            method: 'DELETE'
          });
        } catch (err) {
          console.warn('[BookingsStore] Remote delete failed:', err);
        }
      }
    }

    static async loadBookings(monthKey = 'all') {
      const base = this.getFirebaseBase();
      const mirror = this.readLocalMirror();

      if (base) {
        try {
          const url =
            monthKey && monthKey !== 'all'
              ? `${base}/bookings/${encodeURIComponent(monthKey)}.json`
              : `${base}/bookings.json`;
          const res = await fetch(url, { cache: 'no-store' });
          if (res.ok) {
            const remoteData = await res.json();
            if (monthKey && monthKey !== 'all') {
              const merged = { ...(mirror[monthKey] || {}), ...(remoteData || {}) };
              mirror[monthKey] = merged;
              this.writeLocalMirror(mirror);
              return this.flattenTree({ [monthKey]: merged });
            }
            const mergedTree = { ...mirror };
            if (remoteData && typeof remoteData === 'object') {
              Object.entries(remoteData).forEach(([mk, bucket]) => {
                mergedTree[mk] = { ...(mergedTree[mk] || {}), ...(bucket || {}) };
              });
            }
            this.writeLocalMirror(mergedTree);
            return this.flattenTree(mergedTree);
          }
        } catch (err) {
          console.warn('[BookingsStore] Remote fetch failed, using local mirror:', err);
        }
      }

      if (monthKey && monthKey !== 'all') {
        return this.flattenTree({ [monthKey]: mirror[monthKey] || {} });
      }
      return this.flattenTree(mirror);
    }
  }

  window.NatifBookingsStore = BookingsStore;
})();
