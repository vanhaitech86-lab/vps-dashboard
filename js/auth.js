/**
 * Enterprise Server-Side Authentication & Role-Based Access Control (RBAC)
 * Backed by Cloudflare Workers + Cloudflare D1 (SQLite) + HttpOnly HMAC-SHA256 Session Cookies.
 * Zero plaintext passwords or password hashes stored in client JS or localStorage.
 */

(function () {
    // Purge legacy client-side credential caches if present
    try {
        localStorage.removeItem('vps_users_db');
        localStorage.removeItem('vps_user');
        localStorage.removeItem('vps_login_guard');
    } catch (e) {}

    window.SecurityUtils = {
        escapeHTML(str) {
            if (str === null || str === undefined) return '';
            return String(str)
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;')
                .replace(/'/g, '&#39;');
        },
        sanitizeUrl(url) {
            const s = String(url || '').trim();
            if (!s) return '#';
            if (/^(https?:|mailto:|\/|#|\.)/i.test(s)) return s;
            return '#';
        }
    };

    const ROLES = {
        CEO:      { level: 1, name: 'Chủ tịch / CEO', canViewAll: true },
        CSO:      { level: 2, name: 'Phó Chủ tịch / CSO', canViewAll: true },
        DIRECTOR: { level: 3, name: 'Giám đốc', canViewAll: false },
        MANAGER:  { level: 4, name: 'Trưởng phòng', canViewAll: false },
        LEADER:   { level: 5, name: 'Tổ trưởng', canViewAll: false },
        STAFF:    { level: 6, name: 'Nhân viên', canViewAll: false }
    };

    async function apiRequest(path, options = {}) {
        const res = await fetch(path, {
            credentials: 'same-origin',
            headers: {
                'Content-Type': 'application/json',
                ...(options.headers || {})
            },
            ...options
        });
        let data = {};
        try {
            data = await res.json();
        } catch (e) {
            data = { ok: false, error: `HTTP ${res.status}` };
        }
        return { status: res.status, ok: res.ok && data.ok !== false, data };
    }

    window.AuthService = {
        currentUser: null,
        lastError: '',

        async login(username, password) {
            this.lastError = '';
            try {
                const { ok, data } = await apiRequest('/api/auth/login', {
                    method: 'POST',
                    body: JSON.stringify({
                        username: String(username || '').trim(),
                        password: String(password || '').trim()
                    })
                });
                if (ok && data.user) {
                    this.currentUser = data.user;
                    return { ok: true, user: data.user };
                }
                this.lastError = data.error || 'Sai tên đăng nhập hoặc mật khẩu.';
                return { ok: false, error: this.lastError, retryAfter: data.retryAfter || 0 };
            } catch (e) {
                this.lastError = 'Không kết nối được máy chủ xác thực Cloudflare.';
                return { ok: false, error: this.lastError };
            }
        },

        async checkSession() {
            try {
                const { ok, data } = await apiRequest('/api/auth/me', { method: 'GET' });
                if (ok && data.authenticated && data.user) {
                    this.currentUser = data.user;
                    return true;
                }
                this.currentUser = null;
                return false;
            } catch (e) {
                this.currentUser = null;
                return false;
            }
        },

        async logout() {
            this.currentUser = null;
            try {
                await apiRequest('/api/auth/logout', { method: 'POST' });
            } catch (e) {}
        },

        async changeOwnPassword(currentPassword, newPassword) {
            const { ok, data } = await apiRequest('/api/auth/change-password', {
                method: 'POST',
                body: JSON.stringify({ currentPassword, newPassword })
            });
            return { ok, error: data.error, message: data.message };
        },

        async fetchUsers() {
            const { ok, data } = await apiRequest('/api/admin/users', { method: 'GET' });
            if (!ok) throw new Error(data.error || 'Không thể tải danh sách tài khoản.');
            return data.users || [];
        },

        async saveUser(userData) {
            const { ok, data } = await apiRequest('/api/admin/users', {
                method: 'POST',
                body: JSON.stringify(userData)
            });
            if (!ok) throw new Error(data.error || 'Lưu tài khoản thất bại.');
            return data;
        },

        async bulkImportUsers(rows) {
            const { ok, data } = await apiRequest('/api/admin/users/bulk', {
                method: 'POST',
                body: JSON.stringify({ rows })
            });
            if (!ok) throw new Error(data.error || 'Nhập danh sách hàng loạt thất bại.');
            return data;
        },

        async deleteUser(id) {
            const { ok, data } = await apiRequest(`/api/admin/users/${encodeURIComponent(id)}`, {
                method: 'DELETE'
            });
            if (!ok) throw new Error(data.error || 'Xóa tài khoản thất bại.');
            return data;
        },

        getCurrentUser() {
            return this.currentUser;
        },

        canViewAll() {
            if (!this.currentUser) return false;
            if (this.currentUser.id && this.currentUser.id.toUpperCase() === 'ADMIN') return true;
            if (this.currentUser.company === 'all') {
                const role = this.currentUser.role;
                if (role && (role.canViewAll === true || role.level === 1 || role.level === 2)) {
                    return true;
                }
            }
            return false;
        },

        getAllowedCompany() {
            if (this.canViewAll()) return 'all';
            return (this.currentUser && this.currentUser.company) ? this.currentUser.company : 'all';
        },

        canViewCompany(companyName) {
            if (!this.currentUser) return false;
            if (this.canViewAll()) return true;
            if (companyName === 'all') return false;
            return this.currentUser.company === companyName;
        },

        getRolesMap() {
            return ROLES;
        }
    };
})();
