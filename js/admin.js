/**
 * Admin Settings Module
 * Handles User Management (XSS-safe DOM rendering & hashed password updates)
 */

window.AdminModule = {
    init() {
        this.bindEvents();
        this.renderUsersTable();
    },

    bindEvents() {
        document.getElementById('btn-add-user').addEventListener('click', () => {
            this.resetForm();
            document.getElementById('admin-form-title').textContent = 'Thêm Tài Khoản';
            document.getElementById('admin-form-id').readOnly = false;
            document.getElementById('admin-form-password').required = true;
            document.getElementById('admin-form-password').placeholder = 'Tối thiểu 6 ký tự';
            document.getElementById('admin-user-form-container').classList.remove('hidden');
        });

        document.getElementById('btn-cancel-user').addEventListener('click', () => {
            document.getElementById('admin-user-form-container').classList.add('hidden');
        });

        document.getElementById('admin-user-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveUser();
        });

        const tbody = document.getElementById('admin-users-table-body');
        if (tbody && !tbody.dataset.boundDelegation) {
            tbody.dataset.boundDelegation = '1';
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

        document.getElementById('admin-form-title').textContent = 'Sửa Tài Khoản';
        document.getElementById('admin-form-id').value = id;
        document.getElementById('admin-form-id').readOnly = true;
        // Never pre-fill password in DOM
        const passInput = document.getElementById('admin-form-password');
        passInput.value = '';
        passInput.required = false;
        passInput.placeholder = 'Để trống nếu giữ nguyên mật khẩu cũ';
        document.getElementById('admin-form-name').value = user.name;

        let roleVal = 'DIRECTOR';
        if (user.role && user.role.level === 1) roleVal = 'CEO';
        document.getElementById('admin-form-role').value = roleVal;

        document.getElementById('admin-form-company').value = user.company;
        document.getElementById('admin-user-form-container').classList.remove('hidden');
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
        alert('Đã lưu tài khoản thành công!');

        document.getElementById('admin-user-form-container').classList.add('hidden');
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
