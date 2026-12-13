/**
 * Enterprise Admin Settings Module (Cloudflare D1 Backed)
 * Supports 200+ employees: Live Search, Company Filter, Lock/Unlock, Centered Edit Modal, Bulk CSV Import, Self-Service Password Change.
 */

window.AdminModule = {
    _eventsBound: false,
    _usersCache: [],

    async init() {
        this.bindEvents();
        if (window.AuthService && window.AuthService.canViewAll()) {
            await this.renderUsersTable();
        }
    },

    openModal(modalId) {
        const el = document.getElementById(modalId);
        if (el) {
            el.classList.remove('hidden');
            el.style.display = 'flex';
        }
    },

    closeModal(modalId) {
        const el = document.getElementById(modalId);
        if (el) {
            el.classList.add('hidden');
            el.style.display = 'none';
        }
    },

    bindEvents() {
        if (this._eventsBound) return;
        this._eventsBound = true;

        ['admin-user-form-container', 'admin-bulk-modal', 'self-password-modal'].forEach((id) => {
            const el = document.getElementById(id);
            if (el) {
                el.style.display = 'none';
                el.addEventListener('click', (e) => {
                    if (e.target === el) this.closeModal(id);
                });
            }
        });

        // Add single user
        const btnAdd = document.getElementById('btn-add-user');
        if (btnAdd) {
            btnAdd.addEventListener('click', () => {
                this.resetForm();
                document.getElementById('admin-form-title').textContent = 'Thêm Tài Khoản Mới (Cloudflare D1)';
                document.getElementById('admin-form-id').readOnly = false;
                const passIn = document.getElementById('admin-form-password');
                passIn.type = 'password';
                passIn.required = true;
                passIn.placeholder = 'Tối thiểu 6 ký tự';
                const toggleBtn = document.getElementById('btn-toggle-admin-pass');
                if (toggleBtn) toggleBtn.textContent = 'Hiện';
                this.openModal('admin-user-form-container');
                document.getElementById('admin-form-id').focus();
            });
        }

        // Bulk CSV Import button
        const btnBulk = document.getElementById('btn-bulk-import-users');
        if (btnBulk) {
            btnBulk.addEventListener('click', () => {
                const ta = document.getElementById('admin-bulk-textarea');
                if (ta) ta.value = '';
                const statusEl = document.getElementById('admin-bulk-status');
                if (statusEl) statusEl.textContent = '';
                this.openModal('admin-bulk-modal');
            });
        }

        const btnCloseBulk = document.getElementById('btn-close-bulk-modal');
        if (btnCloseBulk) btnCloseBulk.addEventListener('click', () => this.closeModal('admin-bulk-modal'));
        const btnCancelBulk = document.getElementById('btn-cancel-bulk');
        if (btnCancelBulk) btnCancelBulk.addEventListener('click', () => this.closeModal('admin-bulk-modal'));

        const csvFileInput = document.getElementById('admin-bulk-file');
        if (csvFileInput) {
            csvFileInput.addEventListener('change', (e) => {
                const file = e.target.files && e.target.files[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = (ev) => {
                    const ta = document.getElementById('admin-bulk-textarea');
                    if (ta) ta.value = String(ev.target.result || '');
                };
                reader.readAsText(file, 'utf-8');
            });
        }

        const btnSubmitBulk = document.getElementById('btn-submit-bulk');
        if (btnSubmitBulk) {
            btnSubmitBulk.addEventListener('click', () => this.submitBulkImport());
        }

        // Single user modal close/cancel/toggle/submit
        const btnCancel = document.getElementById('btn-cancel-user');
        if (btnCancel) btnCancel.addEventListener('click', () => this.closeModal('admin-user-form-container'));
        const btnClose = document.getElementById('btn-close-admin-modal');
        if (btnClose) btnClose.addEventListener('click', () => this.closeModal('admin-user-form-container'));

        const btnTogglePass = document.getElementById('btn-toggle-admin-pass');
        if (btnTogglePass) {
            btnTogglePass.addEventListener('click', () => {
                const passIn = document.getElementById('admin-form-password');
                if (!passIn) return;
                const show = passIn.type === 'password';
                passIn.type = show ? 'text' : 'password';
                btnTogglePass.textContent = show ? 'Ẩn' : 'Hiện';
            });
        }

        const form = document.getElementById('admin-user-form');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.saveUser();
            });
        }

        // Search & company filter
        const searchIn = document.getElementById('admin-search-input');
        if (searchIn) searchIn.addEventListener('input', () => this.renderFilteredRows());
        const compFilter = document.getElementById('admin-company-filter');
        if (compFilter) compFilter.addEventListener('change', () => this.renderFilteredRows());

        // Table action delegation
        const tbody = document.getElementById('admin-users-table-body');
        if (tbody) {
            tbody.addEventListener('click', (e) => {
                const editBtn = e.target.closest('.btn-admin-edit');
                if (editBtn) {
                    this.editUser(editBtn.dataset.userId);
                    return;
                }
                const toggleBtn = e.target.closest('.btn-admin-toggle-lock');
                if (toggleBtn) {
                    this.toggleUserLock(toggleBtn.dataset.userId);
                    return;
                }
                const delBtn = e.target.closest('.btn-admin-delete');
                if (delBtn) {
                    this.deleteUser(delBtn.dataset.userId);
                }
            });
        }

        // Self-service password change (for ALL 200 employees)
        const btnSelfPass = document.getElementById('btn-self-change-pass');
        if (btnSelfPass) {
            btnSelfPass.addEventListener('click', () => {
                document.getElementById('self-pass-current').value = '';
                document.getElementById('self-pass-new').value = '';
                document.getElementById('self-pass-confirm').value = '';
                this.openModal('self-password-modal');
                document.getElementById('self-pass-current').focus();
            });
        }
        const btnCloseSelf = document.getElementById('btn-close-self-pass');
        if (btnCloseSelf) btnCloseSelf.addEventListener('click', () => this.closeModal('self-password-modal'));
        const btnCancelSelf = document.getElementById('btn-cancel-self-pass');
        if (btnCancelSelf) btnCancelSelf.addEventListener('click', () => this.closeModal('self-password-modal'));

        const selfForm = document.getElementById('self-password-form');
        if (selfForm) {
            selfForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                const curPw = document.getElementById('self-pass-current').value.trim();
                const newPw = document.getElementById('self-pass-new').value.trim();
                const confirmPw = document.getElementById('self-pass-confirm').value.trim();
                if (newPw.length < 6) {
                    alert('Mật khẩu mới phải có ít nhất 6 ký tự!');
                    return;
                }
                if (newPw !== confirmPw) {
                    alert('Xác nhận mật khẩu mới không khớp!');
                    return;
                }
                const res = await window.AuthService.changeOwnPassword(curPw, newPw);
                if (res.ok) {
                    alert('Đổi mật khẩu thành công! Mật khẩu mới đã đồng bộ ngay trên toàn bộ thiết bị.');
                    this.closeModal('self-password-modal');
                } else {
                    alert(res.error || 'Đổi mật khẩu thất bại.');
                }
            });
        }
    },

    async renderUsersTable() {
        const tbody = document.getElementById('admin-users-table-body');
        if (!tbody) return;
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:18px;color:#64748b;">Đang tải danh sách tài khoản từ Cloudflare D1...</td></tr>';
        try {
            this._usersCache = await window.AuthService.fetchUsers();
            this.renderFilteredRows();
        } catch (err) {
            tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;padding:18px;color:#dc2626;">Lỗi tải dữ liệu: ${window.SecurityUtils.escapeHTML(err.message)}</td></tr>`;
        }
    },

    renderFilteredRows() {
        const tbody = document.getElementById('admin-users-table-body');
        if (!tbody) return;
        const q = (document.getElementById('admin-search-input')?.value || '').trim().toLowerCase();
        const comp = document.getElementById('admin-company-filter')?.value || 'all';

        const filtered = this._usersCache.filter((u) => {
            if (comp !== 'all' && u.company !== comp) return false;
            if (q && !u.id.toLowerCase().includes(q) && !u.name.toLowerCase().includes(q)) return false;
            return true;
        });

        const countEl = document.getElementById('admin-user-count');
        if (countEl) countEl.textContent = `${filtered.length} / ${this._usersCache.length} tài khoản`;

        const esc = window.SecurityUtils.escapeHTML;
        tbody.innerHTML = '';

        if (!filtered.length) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:18px;color:#64748b;">Không tìm thấy tài khoản phù hợp.</td></tr>';
            return;
        }

        for (const user of filtered) {
            const tr = document.createElement('tr');
            const safeId = esc(user.id);
            const safeName = esc(user.name);
            const safeRole = esc(user.role ? user.role.name : user.role_key);
            const safeCompany = esc(user.company);
            const isAdmin = user.id.toUpperCase() === 'ADMIN';
            const statusHtml = user.active
                ? '<span style="background:#dcfce7;color:#166534;padding:2px 8px;border-radius:10px;font-size:0.72rem;font-weight:700;">Hoạt động</span>'
                : '<span style="background:#fee2e2;color:#991b1b;padding:2px 8px;border-radius:10px;font-size:0.72rem;font-weight:700;">Đã khóa</span>';

            let actionsHtml = `<button type="button" class="btn btn-sm btn-admin-edit" data-user-id="${safeId}" style="background:#e67e22;color:white;margin-right:4px;border:none;padding:4px 8px;border-radius:4px;cursor:pointer;">Sửa / Đổi MK</button>`;
            if (!isAdmin) {
                const lockLabel = user.active ? 'Khóa' : 'Mở khóa';
                const lockColor = user.active ? '#64748b' : '#059669';
                actionsHtml += `<button type="button" class="btn btn-sm btn-admin-toggle-lock" data-user-id="${safeId}" style="background:${lockColor};color:white;margin-right:4px;border:none;padding:4px 8px;border-radius:4px;cursor:pointer;">${lockLabel}</button>`;
                actionsHtml += `<button type="button" class="btn btn-sm btn-admin-delete" data-user-id="${safeId}" style="background:#e74c3c;color:white;border:none;padding:4px 8px;border-radius:4px;cursor:pointer;">Xóa</button>`;
            } else {
                actionsHtml += `<span style="font-size:0.72rem;color:var(--clr-text-muted);">Quản trị gốc</span>`;
            }

            tr.innerHTML = `
                <td><strong>${safeId}</strong></td>
                <td>${safeName}</td>
                <td><span class="badge" style="background:var(--clr-secondary);color:white;padding:2px 6px;border-radius:10px;font-size:0.7rem;">${safeRole}</span></td>
                <td>${safeCompany}</td>
                <td>${statusHtml}</td>
                <td style="white-space:nowrap;">${actionsHtml}</td>
            `;
            tbody.appendChild(tr);
        }
    },

    editUser(id) {
        const user = this._usersCache.find((u) => u.id === id);
        if (!user) return;

        document.getElementById('admin-form-title').textContent = `Sửa Tài Khoản & Đổi Mật Khẩu (${id})`;
        document.getElementById('admin-form-id').value = user.id;
        document.getElementById('admin-form-id').readOnly = true;

        const passInput = document.getElementById('admin-form-password');
        passInput.value = '';
        passInput.type = 'password';
        passInput.required = false;
        passInput.placeholder = 'Nhập mật khẩu mới (để trống nếu giữ cũ)';

        const toggleBtn = document.getElementById('btn-toggle-admin-pass');
        if (toggleBtn) toggleBtn.textContent = 'Hiện';

        document.getElementById('admin-form-name').value = user.name;
        document.getElementById('admin-form-role').value = user.role_key || 'STAFF';
        document.getElementById('admin-form-company').value = user.company;
        const activeCb = document.getElementById('admin-form-active');
        if (activeCb) {
            activeCb.checked = user.active !== false;
            activeCb.disabled = user.id.toUpperCase() === 'ADMIN';
        }
        this.openModal('admin-user-form-container');
        passInput.focus();
    },

    async saveUser() {
        const idInput = document.getElementById('admin-form-id');
        const id = idInput.value.trim().toUpperCase();
        const isEditing = idInput.readOnly;
        const password = document.getElementById('admin-form-password').value.trim();
        const name = document.getElementById('admin-form-name').value.trim();
        const role_key = document.getElementById('admin-form-role').value;
        const company = document.getElementById('admin-form-company').value;
        const active = document.getElementById('admin-form-active')?.checked !== false;

        if (!id || !name || (!isEditing && !password)) {
            alert('Vui lòng nhập đầy đủ thông tin!');
            return;
        }
        if (password && password.length < 6) {
            alert('Mật khẩu phải có ít nhất 6 ký tự!');
            return;
        }

        try {
            await window.AuthService.saveUser({ id, name, role_key, company, active, password: password || undefined });
            alert(password
                ? `Đã lưu tài khoản ${id} và cập nhật mật khẩu lên Cloudflare D1 thành công! Có hiệu lực ngay trên mọi thiết bị.`
                : `Đã cập nhật tài khoản ${id} lên Cloudflare D1 thành công!`);
            this.closeModal('admin-user-form-container');
            await this.renderUsersTable();
        } catch (err) {
            alert('Lỗi: ' + err.message);
        }
    },

    async toggleUserLock(id) {
        const user = this._usersCache.find((u) => u.id === id);
        if (!user || id.toUpperCase() === 'ADMIN') return;
        const nextActive = !user.active;
        const actionLabel = nextActive ? 'MỞ KHÓA' : 'KHÓA';
        if (!confirm(`Xác nhận ${actionLabel} tài khoản ${id} (${user.name})?`)) return;
        try {
            await window.AuthService.saveUser({
                id: user.id,
                name: user.name,
                role_key: user.role_key,
                company: user.company,
                active: nextActive
            });
            await this.renderUsersTable();
        } catch (err) {
            alert('Lỗi: ' + err.message);
        }
    },

    async deleteUser(id) {
        if (String(id).toUpperCase() === 'ADMIN') {
            alert('Không thể xóa tài khoản quản trị tối cao!');
            return;
        }
        if (!confirm(`Bạn có chắc chắn muốn XÓA VĨNH VIỄN tài khoản ${id} khỏi Cloudflare D1?`)) return;
        try {
            await window.AuthService.deleteUser(id);
            await this.renderUsersTable();
        } catch (err) {
            alert('Lỗi: ' + err.message);
        }
    },

    async submitBulkImport() {
        const rawText = (document.getElementById('admin-bulk-textarea')?.value || '').trim();
        const statusEl = document.getElementById('admin-bulk-status');
        if (!rawText) {
            alert('Vui lòng dán danh sách hoặc chọn file CSV!');
            return;
        }
        const lines = rawText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
        const rows = [];
        for (let i = 0; i < lines.length; i++) {
            const sep = lines[i].includes('\t') ? '\t' : (lines[i].includes(';') ? ';' : ',');
            const cols = lines[i].split(sep).map((c) => c.trim().replace(/^"|"$/g, ''));
            if (i === 0 && /^(id|ma_nv|username|ten_dang_nhap)/i.test(cols[0])) continue;
            if (cols.length < 2) continue;
            rows.push({
                id: cols[0],
                password: cols[1],
                name: cols[2] || cols[0],
                role_key: cols[3] || 'STAFF',
                company: cols[4] || 'Tân Hồng Hà'
            });
        }
        if (!rows.length) {
            alert('Không đọc được dòng dữ liệu hợp lệ. Định dạng mỗi dòng: MA_NV,MAT_KHAU,HO_TEN,CHUC_VU,CONG_TY');
            return;
        }
        if (statusEl) statusEl.textContent = `Đang mã hóa PBKDF2 và nhập ${rows.length} tài khoản lên Cloudflare D1...`;
        try {
            const res = await window.AuthService.bulkImportUsers(rows);
            const msg = `Đã nhập thành công ${res.imported} tài khoản!` + (res.errors?.length ? `\nBỏ qua ${res.errors.length} dòng lỗi:\n- ${res.errors.slice(0, 5).join('\n- ')}` : '');
            if (statusEl) statusEl.textContent = msg;
            alert(msg);
            if (res.imported > 0) {
                this.closeModal('admin-bulk-modal');
                await this.renderUsersTable();
            }
        } catch (err) {
            if (statusEl) statusEl.textContent = 'Lỗi: ' + err.message;
            alert('Lỗi nhập hàng loạt: ' + err.message);
        }
    },

    resetForm() {
        document.getElementById('admin-form-id').value = '';
        document.getElementById('admin-form-password').value = '';
        document.getElementById('admin-form-name').value = '';
        document.getElementById('admin-form-role').value = 'STAFF';
        document.getElementById('admin-form-company').value = 'Tân Hồng Hà';
        const activeCb = document.getElementById('admin-form-active');
        if (activeCb) {
            activeCb.checked = true;
            activeCb.disabled = false;
        }
    }
};
