/**
 * Main Application Controller
 */

document.addEventListener('DOMContentLoaded', () => {
    const App = {
        init() {
            this.bindEvents();
            window.addEventListener('orientationchange', () => {
                setTimeout(() => {
                    window.dispatchEvent(new Event('resize'));
                }, 300);
            });
            
            // Check session
            if (window.AuthService.checkSession()) {
                this.showApp();
            } else {
                this.showLogin();
            }
        },

        bindEvents() {
            window.App = this;
            window.handleManualLogin = (e) => {
                if (e && e.preventDefault) e.preventDefault();
                const userIn = document.getElementById('username');
                const passIn = document.getElementById('password');
                const user = userIn ? userIn.value : '';
                const pass = passIn ? passIn.value : '';
                try {
                    const rem = window.AuthService?.getLockoutRemaining ? window.AuthService.getLockoutRemaining() : 0;
                    if (rem > 0) {
                        alert(`Bạn đã nhập sai quá nhiều lần. Vui lòng thử lại sau ${rem} giây.`);
                        return false;
                    }
                    if (window.AuthService && window.AuthService.login(user, pass)) {
                        if (passIn) passIn.value = '';
                        this.showApp();
                    } else {
                        if (passIn) passIn.value = '';
                        const lockRem = window.AuthService?.getLockoutRemaining ? window.AuthService.getLockoutRemaining() : 0;
                        if (lockRem > 0) {
                            alert(`Tài khoản tạm khóa ${lockRem} giây do nhập sai mật khẩu nhiều lần.`);
                        } else {
                            alert('Đăng nhập thất bại. Kiểm tra lại tên đăng nhập và mật khẩu.');
                        }
                    }
                } catch(error) {
                    alert('Lỗi khởi tạo: ' + error.message);
                }
                return false;
            };

            window.selectAccountUsername = (u) => {
                const userIn = document.getElementById('username');
                const passIn = document.getElementById('password');
                if (userIn) userIn.value = u || '';
                if (passIn) {
                    passIn.value = '';
                    passIn.focus();
                }
            };
            window.quickFillLogin = window.selectAccountUsername;

            // Login Form (Đăng nhập tức thì 0ms, không chờ mạng)
            const loginForm = document.getElementById('login-form');
            if (loginForm) {
                loginForm.addEventListener('submit', (e) => {
                    e.preventDefault();
                    window.handleManualLogin(e);
                });
            }

            // Logout
            document.getElementById('btn-logout').addEventListener('click', () => {
                window.AuthService.logout();
                this.showLogin();
            });

            // Navigation
            document.querySelectorAll('.sidebar-nav .nav-item').forEach(item => {
                item.addEventListener('click', (e) => {
                    e.preventDefault();
                    document.querySelectorAll('.sidebar-nav .nav-item').forEach(nav => nav.classList.remove('active'));
                    item.classList.add('active');
                    this.showView(item.dataset.target);
                    // On mobile, close sidebar
                    const sidebar = document.querySelector('.sidebar');
                    if(sidebar) sidebar.classList.remove('open');
                });
            });

            // Handle clickable cards on overview
            document.querySelectorAll('.clickable-card').forEach(card => {
                card.addEventListener('click', (e) => {
                    const target = card.dataset.target;
                    if(target) {
                        document.querySelectorAll('.sidebar-nav .nav-item').forEach(nav => {
                            if(nav.dataset.target === target) nav.classList.add('active');
                            else nav.classList.remove('active');
                        });
                        this.showView(target);
                        window.scrollTo(0,0);
                        const sidebar = document.querySelector('.sidebar');
                        const backdrop = document.getElementById('sidebar-backdrop');
                        if(sidebar) sidebar.classList.remove('open');
                        if(backdrop) backdrop.classList.remove('open');
                    }
                });
            });

            // Mobile Menu Toggle & Backdrop
            const menuToggleBtn = document.querySelector('.menu-toggle');
            const sidebarBackdrop = document.getElementById('sidebar-backdrop');
            const toggleMobileMenu = (forceClose = false) => {
                const sidebar = document.querySelector('.sidebar');
                if (!sidebar) return;
                const willOpen = forceClose ? false : !sidebar.classList.contains('open');
                sidebar.classList.toggle('open', willOpen);
                if (sidebarBackdrop) sidebarBackdrop.classList.toggle('open', willOpen);
            };
            if (menuToggleBtn) {
                menuToggleBtn.addEventListener('click', () => toggleMobileMenu());
            }
            if (sidebarBackdrop) {
                sidebarBackdrop.addEventListener('click', () => toggleMobileMenu(true));
            }

            // Nút đồng bộ thủ công Google Sheets
            const btnSync = document.getElementById('btn-sync-sheets');
            if (btnSync) {
                btnSync.addEventListener('click', async () => {
                    await this.syncData(true);
                });
            }
        },

        showLogin() {
            document.getElementById('login-screen').classList.remove('hidden');
            document.getElementById('app-screen').classList.add('hidden');
        },

        showApp() {
            // Chuyển màn hình tức thì (0ms) để người dùng không phải chờ đợi
            document.getElementById('login-screen').classList.add('hidden');
            document.getElementById('app-screen').classList.remove('hidden');

            // Nạp dữ liệu tức thì từ Cache cục bộ nếu có
            if (window.GoogleSheetsService && typeof window.GoogleSheetsService.hydrateFromCache === 'function') {
                window.GoogleSheetsService.hydrateFromCache();
            }

            const user = window.AuthService.getCurrentUser();
            if (!user) {
                this.showLogin();
                return;
            }
            
            // Update UI with user info
            document.getElementById('current-user-name').textContent = user.name;
            document.getElementById('current-user-role').textContent = typeof user.role === 'object' ? user.role.name : String(user.role);
            
            // Update Welcome Banner
            const welcomeText = document.getElementById('welcome-text');
            if (welcomeText) {
                if (user.name === 'ADMIN') {
                    welcomeText.textContent = 'ADMIN';
                } else if (window.AuthService.canViewAll()) {
                    welcomeText.textContent = 'CEO';
                } else {
                    welcomeText.textContent = (user.company || user.name).toUpperCase();
                }
            }

            // Init filters based on user role
            window.FilterManager.init();
            window.FilterManager.updateCompanyFilterVisibility(user);
            
            const isCeoOrAdmin = (user.name === 'ADMIN' || (user.id && user.id.toUpperCase() === 'ADMIN')) || (window.AuthService && window.AuthService.canViewAll());

            // Show Admin link only for ADMIN user
            const adminNav = document.getElementById('nav-admin');
            if (adminNav) {
                if (user.name === 'ADMIN' || (user.id && user.id.toUpperCase() === 'ADMIN')) {
                    adminNav.classList.remove('hidden');
                } else {
                    adminNav.classList.add('hidden');
                }
            }

            // RBAC: Chỉ CEO và ADMIN mới được xem "13. Kết Quả KD" và "14. Kế Hoạch Dòng Tiền"
            const kqkdNav = document.getElementById('nav-kqkd') || document.querySelector('.sidebar-nav .nav-item[data-target="kqkd"]');
            if (kqkdNav) {
                if (isCeoOrAdmin) {
                    kqkdNav.classList.remove('hidden');
                } else {
                    kqkdNav.classList.add('hidden');
                }
            }

            const cashflowNav = document.getElementById('nav-cashflow') || document.querySelector('.sidebar-nav .nav-item[data-target="cashflow"]');
            if (cashflowNav) {
                if (isCeoOrAdmin) {
                    cashflowNav.classList.remove('hidden');
                } else {
                    cashflowNav.classList.add('hidden');
                }
            }

            // RBAC: Chỉ CEO và ADMIN mới được xem "15. TÀI SẢN"
            const assetsNav = document.getElementById('nav-assets') || document.querySelector('.sidebar-nav .nav-item[data-target="assets"]');
            if (assetsNav) {
                if (isCeoOrAdmin) {
                    assetsNav.classList.remove('hidden');
                } else {
                    assetsNav.classList.add('hidden');
                }
            }

            // Show Report Monitor link
            const monNav = document.getElementById('nav-report-monitor');
            if (monNav) {
                monNav.classList.remove('hidden');
            }
            
            // Initialize Dashboard Modules
            if(window.ChartManager) window.ChartManager.init();
            if(window.OverviewModule) window.OverviewModule.init();
            if(window.CustomersModule) window.CustomersModule.init();
            if(window.ProjectCustomersModule) window.ProjectCustomersModule.init();
            if(window.ProductsModule) window.ProductsModule.init();
            if(window.FujifilmModule) window.FujifilmModule.init();
            if(window.ProductsOtherModule) window.ProductsOtherModule.init();
            if(window.RevenueModule) window.RevenueModule.init();
            if(window.InventoryModule) window.InventoryModule.init();
            if(window.ExpenseModule) window.ExpenseModule.init();
            if(window.DebtModule) window.DebtModule.init();
            if(window.HrModule) window.HrModule.init();
            if(window.AdminModule) window.AdminModule.init();
            if(window.CultureModule) window.CultureModule.init();
            if(window.IsoModule) window.IsoModule.init();
            if(window.TrainingModule) window.TrainingModule.init();
            if(window.ServiceModule) window.ServiceModule.init();
            if(window.BrandModule) window.BrandModule.init();
            if(window.KqkdModule) window.KqkdModule.init();
            if(window.CashflowModule) window.CashflowModule.init();
            if(window.AssetsValuationModule) window.AssetsValuationModule.init();
            
            // Refresh Notification Status
            if(window.NotificationManager) window.NotificationManager.fetchStatus();
            
            // Trigger CRM API Backend Test
            if(window.CrmConnector) window.CrmConnector.fetchDashboardData(new Date().getMonth() + 1, user.company);

            // QUAN TRỌNG: Hiển thị overview TRƯỚC, rồi mới trigger filter
            this.showView('overview');
            window.FilterManager.triggerFilterChange();
            
            // Đảm bảo data load ngay lập tức
            setTimeout(() => {
                if(window.OverviewModule) {
                    window.OverviewModule.loadData(
                        window.FilterManager.currentPeriod || 'month',
                        window.FilterManager.currentCompany || 'all'
                    );
                }
            }, 50);

            // KÍCH HOẠT ĐỒNG BỘ TỰ ĐỘNG LIÊN TỤC TỪ GOOGLE SHEETS (REALTIME LIVE PIPELINE)
            this.triggerBackgroundRealtimeSync();

            // Thiết lập chu kỳ tự động quét trang tính mỗi 30 giây trong nền (Realtime liên tục)
            if (!this._syncInterval) {
                this._syncInterval = setInterval(() => {
                    this.syncData(false);
                }, 30000);
            }

            // Tự động quét lại ngay lập tức khi người dùng quay lại tab Dashboard từ tab Google Sheets
            if (!this._hasVisibilityListener) {
                this._hasVisibilityListener = true;
                const triggerOnFocus = () => {
                    const now = Date.now();
                    const lastSync = window.GoogleSheetsService ? (window.GoogleSheetsService._lastSyncTime || 0) : 0;
                    // Nếu đã quá 10 giây kể từ lần quét cuối, quét ngay khi người dùng nhìn vào Dashboard
                    if (now - lastSync > 10000) {
                        this.syncData(false);
                    }
                };
                document.addEventListener('visibilitychange', () => {
                    if (document.visibilityState === 'visible') triggerOnFocus();
                });
                window.addEventListener('focus', triggerOnFocus);
            }
        },

        // Đồng bộ ngầm không gián đoạn giao diện (Tự động chạy ngay khi mở trang)
        triggerBackgroundRealtimeSync() {
            this.updateRealtimeBadge('syncing');
            // Kích hoạt quét ngầm ngay sau 1.2 giây khi giao diện khởi tạo xong
            setTimeout(() => {
                this.syncData(false);
            }, 1200);
        },

        // Cập nhật huy hiệu trạng thái Realtime trên thanh tiêu đề
        updateRealtimeBadge(status, customTime) {
            const badge = document.getElementById('realtime-badge');
            const dot = document.getElementById('realtime-dot');
            const text = document.getElementById('realtime-text');
            if (!badge || !dot || !text) return;

            const now = new Date();
            const timeStr = customTime || `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;

            if (status === 'syncing') {
                dot.style.background = '#38bdf8';
                dot.style.boxShadow = '0 0 8px #38bdf8';
                text.textContent = 'Đang quét Google Sheets...';
                text.style.color = '#38bdf8';
            } else if (status === 'synced') {
                dot.style.background = '#10b981';
                dot.style.boxShadow = '0 0 8px #10b981';
                text.textContent = `Auto Sync (30s) • ${timeStr}`;
                text.style.color = '#10b981';
            } else if (status === 'error') {
                dot.style.background = '#f59e0b';
                dot.style.boxShadow = '0 0 8px #f59e0b';
                text.textContent = `Offline • ${timeStr}`;
                text.style.color = '#f59e0b';
            }
        },

        async syncData(isManual = false) {
            const btnSync = document.getElementById('btn-sync-sheets');
            const syncIcon = document.getElementById('sync-icon');
            const syncText = document.getElementById('sync-text');
            if (syncIcon) syncIcon.style.animation = 'spin 0.8s linear infinite';
            if (syncText) syncText.textContent = isManual ? 'Đang quét...' : 'Đồng bộ';
            this.updateRealtimeBadge('syncing');

            if (window.GoogleSheetsService) {
                try {
                    await window.GoogleSheetsService.loadAllData(isManual);
                    if (window.FilterManager) {
                        window.FilterManager.triggerFilterChange();
                    }
                    const now = new Date();
                    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
                    if (syncText) syncText.textContent = isManual ? 'Đã xong' : 'Đồng bộ';
                    if (btnSync) btnSync.title = `Tự động quét liên tục mỗi 30s. Lần quét gần nhất: ${timeStr} (Nhấn để quét ngay)`;
                    this.updateRealtimeBadge('synced', timeStr);
                } catch(e) {
                    console.warn('Sync failed:', e);
                    if (syncText) syncText.textContent = 'Lỗi tải';
                    this.updateRealtimeBadge('error');
                }
            }

            setTimeout(() => {
                if (syncIcon) syncIcon.style.animation = '';
                if (syncText) syncText.textContent = 'Đồng bộ';
            }, 1200);
        },

        showView(viewId) {
            // RBAC Guard: Báo cáo Kết Quả KD, Kế Hoạch Dòng Tiền & Tài Sản CHỈ dành riêng cho CEO và ADMIN
            if (viewId === 'kqkd' || viewId === 'cashflow' || viewId === 'assets') {
                const user = window.AuthService ? window.AuthService.getCurrentUser() : null;
                const isCeoOrAdmin = user && (
                    (user.name === 'ADMIN' || (user.id && user.id.toUpperCase() === 'ADMIN')) ||
                    (window.AuthService && window.AuthService.canViewAll())
                );
                if (!isCeoOrAdmin) {
                    alert('🔒 BẢO MẬT HỆ THỐNG: Báo cáo Kết quả Kinh doanh, Kế hoạch Dòng tiền và Xác định Giá trị Tài sản chỉ dành riêng cho Chủ tịch/CEO và Quản trị viên (ADMIN). Đơn vị thành viên không được phép truy cập.');
                    viewId = 'overview';
                    document.querySelectorAll('.sidebar-nav .nav-item').forEach(nav => {
                        if (nav.dataset.target === 'overview') nav.classList.add('active');
                        else nav.classList.remove('active');
                    });
                }
            }

            // Update title
            const titles = {
                'overview': 'DASHBOARD',
                'hr': '1. CCTC Nhân Sự',
                'revenue': '2. Doanh Số Lãi Gộp',
                'project-revenue': '2.1. Doanh Số Dự Án',
                'product': '3. Sản Phẩm',
                'inventory': '4. Tồn Kho',
                'expense': '5. Chi Phí',
                'debt': '6. Công Nợ',
                'customers': '7. Khách Hàng',
                'project-customers': '7.1. Báo Cáo Khách Hàng Dự Án',
                'service': '8. Dịch Vụ Tận Tâm',
                'iso': '9. ISO',
                'training': '10. Đào Tạo',
                'culture': '11. Văn Hóa Doanh Nghiệp',
                'brand': '12. Marketing',
                'kqkd': '13. Báo Cáo Kết Quả Kinh Doanh',
                'cashflow': '14. Báo Cáo Kế Hoạch Dòng Tiền',
                'assets': '15. Báo Cáo Xác Định Giá Trị Tài Sản Tập Đoàn',
                'report-monitor': '16. Lịch & Giám Sát Báo Cáo',
                'admin': 'Quản trị Hệ thống'
            };
            document.getElementById('page-title').textContent = titles[viewId] || 'Dashboard';
            
            // Hide all views
            document.querySelectorAll('.view').forEach(view => {
                view.classList.add('hidden');
            });
            
            // Show target
            if (viewId === 'project-customers') {
                const targetCust = document.getElementById('view-customers');
                if (targetCust) targetCust.classList.remove('hidden');
                if (typeof window.switchCustomerTab === 'function') {
                    window.switchCustomerTab('projects');
                }
                if (window.FilterManager) {
                    window.FilterManager.triggerFilterChange();
                }
                return;
            }
            if (viewId === 'customers') {
                if (typeof window.switchCustomerTab === 'function') {
                    window.switchCustomerTab('structure');
                }
            }
            const targetEl = document.getElementById(`view-${viewId}`);
            if (targetEl) targetEl.classList.remove('hidden');
            if (viewId === 'revenue' && window.RevenueModule) {
                if (window.RevenueModule.currentTab === 'department') {
                    window.RevenueModule.renderDepartmentDashboard();
                }
            }
            if (viewId === 'project-revenue' && window.ProjectRevenueModule) {
                window.ProjectRevenueModule.render();
            }
            if (viewId === 'service' && window.ServiceModule) {
                window.ServiceModule.render();
            }
            if (viewId === 'kqkd' && window.KqkdModule) {
                window.KqkdModule.render();
            }
            if (viewId === 'inventory' && window.InventoryModule) {
                const comp = window.FilterManager ? window.FilterManager.currentCompany : 'all';
                window.InventoryModule.renderUI(comp, window.InventoryModule.currentWeek);
            }
            if (viewId === 'cashflow' && window.CashflowModule) {
                window.CashflowModule.render();
            }
            if (viewId === 'assets' && window.AssetsValuationModule) {
                window.AssetsValuationModule.render();
            }
            if (viewId === 'training' && window.TrainingModule) {
                window.TrainingModule.render();
            }
            if (viewId === 'culture' && window.CultureModule) {
                window.CultureModule.render();
            }
            if (viewId === 'iso' && window.IsoModule) {
                window.IsoModule.renderAll();
            }
            if (viewId === 'report-monitor' && window.NotificationManager) {
                window.NotificationManager.renderAll();
                window.NotificationManager.fetchStatus();
            }
            if (window.FilterManager) {
                window.FilterManager.triggerFilterChange();
            }
        }
    };

    App.init();
});
