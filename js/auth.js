/**
 * Security Utilities & Authentication / Role-Based Access Control (RBAC)
 * Hardened: Salted SHA-256 password hashing, brute-force lockout, session expiry, XSS helpers.
 */

(function () {
    const SALT_PREFIX = 'VPS_SEC_V2_SALT_';
    const SESSION_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours
    const MAX_FAILED_ATTEMPTS = 5;
    const LOCKOUT_MS = 60 * 1000; // 60 seconds

    // Synchronous pure-JS SHA-256 (works identically over HTTPS, HTTP localhost, and file://)
    function sha256(ascii) {
        function rightRotate(value, amount) {
            return (value >>> amount) | (value << (32 - amount));
        }
        const mathPow = Math.pow;
        const maxWord = mathPow(2, 32);
        const lengthProperty = 'length';
        let i, j;
        let result = '';
        const words = [];
        const utf8 = unescape(encodeURIComponent(ascii));
        const asciiBitLength = utf8[lengthProperty] * 8;

        const hash = sha256.h = sha256.h || [];
        const k = sha256.k = sha256.k || [];
        let primeCounter = k[lengthProperty];
        const isComposite = {};
        for (let candidate = 2; primeCounter < 64; candidate++) {
            if (!isComposite[candidate]) {
                for (i = 0; i < 313; i += candidate) isComposite[i] = candidate;
                hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0;
                k[primeCounter++] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
            }
        }

        let str = utf8 + '\x80';
        while (str[lengthProperty] % 64 - 56) str += '\x00';
        for (i = 0; i < str[lengthProperty]; i++) {
            j = str.charCodeAt(i);
            if (j >> 8) return '';
            words[i >> 2] |= j << ((3 - i) % 4) * 8;
        }
        words[words[lengthProperty]] = ((asciiBitLength / maxWord) | 0);
        words[words[lengthProperty]] = (asciiBitLength);

        const h = hash.slice(0);
        for (j = 0; j < words[lengthProperty];) {
            const w = words.slice(j, j += 16);
            const oldHash = h.slice(0);
            for (i = 0; i < 64; i++) {
                const w15 = w[i - 15], w2 = w[i - 2];
                const a = h[0], e = h[4];
                const temp1 = h[7]
                    + (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25))
                    + ((e & h[5]) ^ ((~e) & h[6]))
                    + k[i]
                    + (w[i] = (i < 16) ? w[i] : (
                        w[i - 16]
                        + (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3))
                        + w[i - 7]
                        + (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))
                    ) | 0);
                const temp2 = (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22))
                    + ((a & h[1]) ^ (a & h[2]) ^ (h[1] & h[2]));
                h.unshift((temp1 + temp2) | 0);
                h[4] = (h[4] + temp1) | 0;
                h.pop();
            }
            for (i = 0; i < 8; i++) h[i] = (h[i] + oldHash[i]) | 0;
        }

        for (i = 0; i < 8; i++) {
            for (j = 3; j + 1; j--) {
                const b = (h[i] >> (j * 8)) & 255;
                result += ((b < 16) ? '0' : '') + b.toString(16);
            }
        }
        return result;
    }

    function hashPassword(userId, plainPassword) {
        return sha256(SALT_PREFIX + String(userId).toUpperCase() + ':' + String(plainPassword));
    }

    function computeSessionSig(sessionObj) {
        return sha256(
            SALT_PREFIX + 'SESSION:' +
            (sessionObj.id || '') + '|' +
            (sessionObj.company || '') + '|' +
            (sessionObj.loginAt || 0) + '|' +
            (sessionObj.expiresAt || 0)
        );
    }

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
        },
        hashPassword,
        sha256
    };

    const ROLES = {
        CEO: { level: 1, name: 'Chủ tịch / CEO', canViewAll: true },
        CSO: { level: 2, name: 'Phó Chủ tịch / CSO', canViewAll: true },
        DIRECTOR: { level: 3, name: 'Giám đốc', canViewAll: false },
        MANAGER: { level: 4, name: 'Trưởng phòng', canViewAll: false },
        LEADER: { level: 5, name: 'Tổ trưởng', canViewAll: false },
        STAFF: { level: 6, name: 'Nhân viên', canViewAll: false }
    };

    // Salted SHA-256 hashes (no plaintext passwords stored in source code or localStorage)
    const DEFAULT_USERS = {
        'ADMIN':  { passwordHash: '4a771c20898ccdf9e939c018abc5fcf7a7af769cb2b6abd2a50d235504497336', role: ROLES.CEO, name: 'ADMIN', company: 'all' },
        'CEO':    { passwordHash: 'cb0782e32587433c1184f522c94c8701d3efbdc4c3eb87446f26d7a9d2995fb8', role: ROLES.CEO, name: 'CEO/TỔNG GIÁM ĐỐC VPS', company: 'all' },
        'THH':    { passwordHash: 'ab09f5954fc9fe0e05fce31a9f265797284afa9ee4ae43a976e255c7f2135cf7', role: ROLES.DIRECTOR, name: 'GIÁM ĐỐC TÂN HỒNG HÀ', company: 'Tân Hồng Hà' },
        'VIET':   { passwordHash: '75f7cb4ff80716209c7b84a66f166cbdb767d2523c078141afe316f635d3b138', role: ROLES.DIRECTOR, name: 'GIÁM ĐỐC VIỆT', company: 'Việt' },
        'VCOPY':  { passwordHash: '789b3085ae0aeb41cd9ec3fe8edb3a206069a1745cf56f874211f7937d8de7db', role: ROLES.DIRECTOR, name: 'GIÁM ĐỐC VIỆT', company: 'Việt' },
        'XESCO':  { passwordHash: '8617e05248407412a18561752a74be99741aa04baf50aa5652165fae845d781f', role: ROLES.DIRECTOR, name: 'GIÁM ĐỐC XEM SƠN', company: 'Xem Sơn' },
        'XEMSON': { passwordHash: '4b2f936fdd948ee32f1244ed187a0939db3369a78f4d533e39c4ea9e87c8da25', role: ROLES.DIRECTOR, name: 'GIÁM ĐỐC XEM SƠN', company: 'Xem Sơn' },
        'VPSM':   { passwordHash: '75cf467a2a9ebfa420ef6ae039f8c1f43f1414def3aac70bca2f565daa3a228b', role: ROLES.DIRECTOR, name: 'GIÁM ĐỐC VPS M', company: 'VPS M' },
        'ITSS':   { passwordHash: 'ce27a647151958997dd02f6c54c7028c9474806dcc44b5aee349916ce3419de2', role: ROLES.DIRECTOR, name: 'GIÁM ĐỐC ITSS', company: 'ITSS' },
        'VPVPS':  { passwordHash: '60562f41d06eb8131d78fe622110ece3596c7962d5463036b56368b7656cc07b', role: ROLES.DIRECTOR, name: 'GIÁM ĐỐC VP VPS', company: 'Văn phòng VPS' }
    };

    let usersDB = null;

    function getLoginGuard() {
        try {
            return JSON.parse(localStorage.getItem('vps_login_guard') || '{"fails":0,"lockedUntil":0}');
        } catch (e) {
            return { fails: 0, lockedUntil: 0 };
        }
    }

    function setLoginGuard(guard) {
        try {
            localStorage.setItem('vps_login_guard', JSON.stringify(guard));
        } catch (e) {}
    }

    function sanitizeUserRecord(id, record) {
        if (!record || typeof record !== 'object') return null;
        const clean = {
            role: record.role || ROLES.STAFF,
            name: record.name || id,
            company: record.company || 'all',
            passwordHash: record.passwordHash || ''
        };
        // Migrate legacy plaintext password in localStorage if present
        if (!clean.passwordHash && record.password) {
            clean.passwordHash = hashPassword(id, record.password);
        }
        return clean;
    }

    window.AuthService = {
        currentUser: null,

        loadUsers() {
            try {
                if (!usersDB) {
                    const stored = localStorage.getItem('vps_users_db');
                    if (stored) {
                        try {
                            const parsed = JSON.parse(stored);
                            if (parsed && typeof parsed === 'object') {
                                usersDB = {};
                                for (const [k, v] of Object.entries(parsed)) {
                                    const s = sanitizeUserRecord(k, v);
                                    if (s) usersDB[k] = s;
                                }
                            }
                        } catch (e) {}
                    }
                }
                if (!usersDB || typeof usersDB !== 'object') {
                    usersDB = JSON.parse(JSON.stringify(DEFAULT_USERS));
                }
                // Ensure core RBAC accounts exist with hashed credentials (never overwrite user-customized hashes)
                for (const [k, defUser] of Object.entries(DEFAULT_USERS)) {
                    if (!usersDB[k] || !usersDB[k].passwordHash) {
                        usersDB[k] = JSON.parse(JSON.stringify(defUser));
                    }
                    // Guarantee ADMIN & CEO keep RBAC structure
                    if (k === 'ADMIN' || k === 'CEO') {
                        usersDB[k].role = ROLES.CEO;
                        usersDB[k].company = 'all';
                    }
                }
                localStorage.setItem('vps_users_db', JSON.stringify(usersDB));
            } catch (err) {
                console.error('Fatal loadUsers error', err);
                usersDB = JSON.parse(JSON.stringify(DEFAULT_USERS));
            }
        },

        getUsers() {
            this.loadUsers();
            // Return safe view without passwordHash exposed unless needed internally
            const safe = {};
            for (const [k, u] of Object.entries(usersDB)) {
                safe[k] = { role: u.role, name: u.name, company: u.company };
            }
            return safe;
        },

        saveUser(id, userData) {
            this.loadUsers();
            const existing = usersDB[id] || {};
            const passwordHash = userData.password
                ? hashPassword(id, userData.password)
                : (userData.passwordHash || existing.passwordHash || '');
            usersDB[id] = {
                passwordHash,
                name: userData.name || existing.name || id,
                role: userData.role || existing.role || ROLES.DIRECTOR,
                company: userData.company || existing.company || 'all'
            };
            localStorage.setItem('vps_users_db', JSON.stringify(usersDB));
        },

        deleteUser(id) {
            this.loadUsers();
            if (usersDB[id] && id.toUpperCase() !== 'ADMIN') {
                delete usersDB[id];
                localStorage.setItem('vps_users_db', JSON.stringify(usersDB));
            }
        },

        getLockoutRemaining() {
            const guard = getLoginGuard();
            const rem = (guard.lockedUntil || 0) - Date.now();
            return rem > 0 ? Math.ceil(rem / 1000) : 0;
        },

        login(username, password) {
            try {
                const remSec = this.getLockoutRemaining();
                if (remSec > 0) {
                    return false;
                }
                this.loadUsers();
                if (!username || !password) return false;

                const u = String(username).trim().toLowerCase();
                const p = String(password).trim();
                const userKey = Object.keys(usersDB).find(k => k.toLowerCase() === u);
                const user = userKey ? usersDB[userKey] : null;

                const inputHash = userKey ? hashPassword(userKey, p) : '';
                if (user && user.passwordHash && inputHash === user.passwordHash) {
                    setLoginGuard({ fails: 0, lockedUntil: 0 });
                    const now = Date.now();
                    const sessionObj = {
                        id: userKey,
                        name: user.name,
                        role: user.role,
                        company: user.company,
                        loginAt: now,
                        expiresAt: now + SESSION_TTL_MS
                    };
                    sessionObj.sig = computeSessionSig(sessionObj);
                    this.currentUser = sessionObj;
                    localStorage.setItem('vps_user', JSON.stringify(sessionObj));
                    return true;
                }

                const guard = getLoginGuard();
                guard.fails = (guard.fails || 0) + 1;
                if (guard.fails >= MAX_FAILED_ATTEMPTS) {
                    guard.lockedUntil = Date.now() + LOCKOUT_MS;
                    guard.fails = 0;
                }
                setLoginGuard(guard);
                return false;
            } catch (e) {
                console.error('Login error:', e);
                return false;
            }
        },

        logout() {
            this.currentUser = null;
            localStorage.removeItem('vps_user');
        },

        checkSession() {
            try {
                this.loadUsers();
                const stored = localStorage.getItem('vps_user');
                if (!stored) return false;

                const parsed = JSON.parse(stored);
                if (!parsed || !parsed.id || !parsed.expiresAt || Date.now() > parsed.expiresAt) {
                    localStorage.removeItem('vps_user');
                    return false;
                }
                if (parsed.sig !== computeSessionSig(parsed)) {
                    localStorage.removeItem('vps_user');
                    return false;
                }
                const userKey = Object.keys(usersDB).find(k => k.toLowerCase() === String(parsed.id).toLowerCase());
                if (!userKey || !usersDB[userKey]) {
                    localStorage.removeItem('vps_user');
                    return false;
                }
                const dbUser = usersDB[userKey];
                this.currentUser = {
                    id: userKey,
                    name: dbUser.name,
                    role: dbUser.role,
                    company: dbUser.company,
                    loginAt: parsed.loginAt,
                    expiresAt: parsed.expiresAt,
                    sig: parsed.sig
                };
                return true;
            } catch (e) {
                console.error('Session check failed', e);
                localStorage.removeItem('vps_user');
                return false;
            }
        },

        getCurrentUser() {
            return this.currentUser;
        },

        // RBAC: ONLY ADMIN and CEO with company === 'all' can view all companies
        canViewAll() {
            if (!this.currentUser) return false;
            if (this.currentUser.id && this.currentUser.id.toUpperCase() === 'ADMIN') return true;
            if (this.currentUser.company === 'all') {
                const role = this.currentUser.role;
                if (role && (role.canViewAll === true || role.level === 1 || (typeof role === 'string' && (role.toLowerCase() === 'ceo' || role.toLowerCase() === 'admin')))) {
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
