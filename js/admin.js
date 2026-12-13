/**
 * Admin Settings Module
 * Handles User Management (XSS-safe DOM rendering, centered modal popup & hashed password updates)
 */

window.AdminModule = {
    _eventsBound: false,

    init() {
        this.bindEvents();
        this.renderUsersTable();
    },

    openModal() {
        const container = document.getElementById('admin-user-form-container');
        if (container) {
            container.classList.remove('hidden');
            container.style.display = 'flex';
        }
    },

    closeModal() {
        const container = document.getElementById('admin-user-form-container');
        if (container) {
            container.classList.add('hidden');
            container.style.display = 'none';
        }
    },

    bindEvents() {
        if (this._eventsBound) return;
        this._eventsBound = true;

        const container = document.getElementById('admin-user-form-container');
        if (container && container.classList.contains('hidden')) {
            container.style.display = 'none';
        }

        const btnAdd = document.getElementById('btn-add-user');
        if (btnAdd) {
            btnAdd.addEventListener('click', () => {
                this.resetForm();
                document.getElementById('admin-form-title').textContent = 'Thêm Tài Khoản Mới';
                document.getElementById('admin-form-id').readOnly = false;
                const passIn = document.getElementById('admin-form-password');
                passIn.type = 'password';
                passIn.required = true;
                passIn.placeholder = 'Tối thiểu 6 ký tự';
                const toggleBtn = document.getElementById('btn-toggle-admin-pass');
                if (toggleBtn) toggleBtn.textContent = 'Hiện';
                this.openModal();
                document.getElementById('admin-form-id').focus();
            });
        }

        const btnCancel = document.getElementById('btn-cancel-user');
        if (btnCancel) btnCancel.addEventListener('click', () => this.closeModal());

        const btnClose = document.getElementById('btn-close-admin-modal');
        if (btnClose) btnClose.addEventListener('click', () => this.closeModal());

        if (container) {
            container.addEventListener('click', (e) => {
                if (e.target === container) this.closeModal();
            });
        }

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

        const tbody = document.getElementById('admin-users-table-body');
        if (tbody) {
            tbody.addEventListener('click', (e) => {
                const editBtn = e.target.closest('.btn-admin-edit');
                if (editBtn) {
                    this.editUser(editBtn.dataset.userId);
                    return;
                }
                const delBtn = e.target.closest('.btn-admin-delete');
                if (delBtn) {
                    this.deleteUser(delBtn.dataset.userId);
                }
            });
        }
    },

    renderUsersTable() {
        const tbody = document.getElementById('admin-users-table-body');
        if (!tbody) return;
        tbody.innerHTML = '';

        const esc = (window.SecurityUtils && window.SecurityUtils.escapeHTML)
            ? window.SecurityUtils.escapeHTML
            : (s) => String(s || '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));

        const users = window.AuthService.getUsers();

        for (const [id, user] of Object.entries(users)) {
            const tr = document.createElement('tr');
            const safeId = esc(id);
            const safeName = esc(user.name);
            const safeRole = esc(user.role ? user.role.name : 'Unknown');
            const safeCompany = esc(user.company);

            let actionsHtml = `<button type="button" class="btn btn-sm btn-admin-edit" data-user-id="${safeId}" style="background:#e67e22;color:white;margin-right:5px;border:none;padding:4px 8px;border-radius:4px;cursor:pointer;">Sửa</button>`;
            if (id.toUpperCase() !== 'ADMIN') {
                actionsHtml += `<button type="button" class="btn btn-sm btn-admin-delete" data-user-id="${safeId}" style="background:#e74c3c;color:white;border:none;padding:4px 8px;border-radius:4px;cursor:pointer;">Xóa</button>`;
            } else {
                actionsHtml += `<span style="font-size:0.75rem;color:var(--clr-text-muted);">Không thể xóa</span>`;
            }

            tr.innerHTML = `
                <td><strong>${safeId}</strong></td>
                <td>${safeName}</td>
                <td><span class="badge" style="background:var(--clr-secondary);color:white;padding:2px 6px;border-radius:10px;font-size:0.7rem;">${safeRole}</span></td>
                <td>${safeCompany}</td>
                <td>${actionsHtml}</td>
            `;
            tbody.appendChild(tr);
        }
    },

    editUser(id) {
        const users = window.AuthService.getUsers();
        const user = users[id];
        if (!user) return;

        document.getElementById('admin-form-title').textContent = `Sửa Tài Khoản & Đổi Mật Khẩu (${id})`;
        document.getElementById('admin-form-id').value = id;
        document.getElementById('admin-form-id').readOnly = true;

        const passInput = document.getElementById('admin-form-password');
        passInput.value = '';
        passInput.type = 'password';
        passInput.required = false;
        passInput.placeholder = 'Nhập mật khẩu mới (để trống nếu giữ cũ)';

        const toggleBtn = document.getElementById('btn-toggle-admin-pass');
        if (toggleBtn) toggleBtn.textContent = 'Hiện';

        document.getElementById('admin-form-name').value = user.name;

        let roleVal = 'DIRECTOR';
        if (user.role && user.role.level === 1) roleVal = 'CEO';
        document.getElementById('admin-form-role').value = roleVal;

        document.getElementById('admin-form-company').value = user.company;
        this.openModal();
        passInput.focus();
    },

    saveUser() {
        const idInput = document.getElementById('admin-form-id');
        const id = idInput.value.trim();
        const isEditing = idInput.readOnly;
        const password = document.getElementById('admin-form-password').value.trim();
        const name = document.getElementById('admin-form-name').value.trim();
        const roleKey = document.getElementById('admin-form-role').value;
        const company = document.getElementById('admin-form-company').value;

        if (!id || !name || (!isEditing && !password)) {
            alert('Vui lòng nhập đầy đủ thông tin!');
            return;
        }
        if (password && password.length < 6) {
            alert('Mật khẩu phải có ít nhất 6 ký tự để đảm bảo bảo mật!');
            return;
        }

        const rolesMap = window.AuthService.getRolesMap();
        const roleObj = rolesMap[roleKey];

        const userData = {
            name: name,
            role: roleObj,
            company: company
        };
        if (password) {
            userData.password = password;
        }

        window.AuthService.saveUser(id, userData);
        alert(password
            ? `Đã lưu tài khoản ${id} và cập nhật mật khẩu mới thành công!`
            : `Đã lưu thông tin tài khoản ${id} thành công!`);

        this.closeModal();
        this.renderUsersTable();
    },

    deleteUser(id) {
        if (String(id).toUpperCase() === 'ADMIN') {
            alert('Không thể xóa tài khoản Quản trị tối cao!');
            return;
        }

        if (confirm(`Bạn có chắc chắn muốn xóa tài khoản ${id}?`)) {
            window.AuthService.deleteUser(id);
            this.renderUsersTable();
        }
    },

    resetForm() {
        document.getElementById('admin-form-id').value = '';
        document.getElementById('admin-form-password').value = '';
        document.getElementById('admin-form-name').value = '';
        document.getElementById('admin-form-role').value = 'DIRECTOR';
        document.getElementById('admin-form-company').value = 'Tân Hồng Hà';
    }
};
