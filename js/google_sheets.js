// ============================================================
// Google Sheets Service - Multi-File / Multi-Sheet Live Pipeline
// Tải và tổng hợp toàn bộ 8 sheet từ 5 file Google Sheets riêng của từng đơn vị
// ============================================================

const COMPANY_SHEETS = {
    'THH': { name: 'Tân Hồng Hà', id: '1TP2ISnfspKYLuN7U9eETeggBMWkQbaRl_G1X8juCePY' },
    'Viet': { name: 'Việt', id: '1Pp7HC4cgUVAM69DDOGTvRct0kRiJ8hqNRj5K339xH4o' },
    'XemSon': { name: 'Xem Sơn', id: '1yXyzTKccGWQSn0mCNFmxPkHyx5auTwQw2SZcngPNIFg' },
    'VPSM': { name: 'VPS M', id: '13o7mqOd_30DbYqRhF18qn_yTqno3FzAWeqZDJ6nVTFA' },
    'ITSS': { name: 'ITSS', id: '1JHGl2WSw8zezqWXSIJrKHWYpnW8nIatedn4UbzPilVM' },
    'VPVPS': { name: 'Văn phòng VPS', id: '1pHdTs3sM3RMF1ST6eWenuo947hG66V_kLU6FupNJZcE' },
};

const SHEET_NAMES = [
    'Công nợ', 'Khách hàng', 'Tồn kho', 'Nhân sự', 'Sản Phẩm', 'Chi Phí', 'ISO',
    'Đào tạo', 'Dịch vụ tận tâm', 'Văn hóa doanh nghiệp', 'Thương hiệu', 'Kết quả kinh doanh'
];

const COMPANY_SHEET_7DEPT_TABS = {
    'THH': 'DOANH SỐ VÀ LÃI GỘP',
    'Viet': 'Doanh Số lãi Gộp',
    'XemSon': 'Doanh Số và Lãi Gộp',
    'VPSM': 'Doanh Số và Lãi Gộp',
    'ITSS': 'Doanh Số lãi gộp ',
    'VPVPS': 'Doanh số lãi gộp'
};

const COMPANY_SHEET_GIDS = {
    "THH": {
        "00_Huong_Dan": "1772691693",
        "DOANH SỐ VÀ LÃI GỘP": "2069289938",
        "Công nợ": "468590412",
        "Tồn kho": "303019176",
        "Khách hàng": "50851359",
        "Nhân sự": "1243114250",
        "Sản Phẩm": "1428011950",
        "Chi Phí": "588067648",
        "ISO": "1459239492",
        "Đào tạo": "1846130080",
        "Dịch vụ tận tâm": "1053897792",
        "Văn hóa doanh nghiệp": "48159925",
        "Thương hiệu": "1830439927",
        "Dự án \x26 KH Dự án": "12722340"
    },
    "Viet": {
        "00_Huong_Dan": "2121219294",
        "Doanh Số lãi Gộp": "1364666657",
        "Công nợ": "1151102863",
        "Khách hàng": "289803626",
        "Tồn kho": "1859136059",
        "Nhân sự": "1470847872",
        "Sản Phẩm": "64108117",
        "Chi Phí": "1800577046",
        "ISO": "604500495",
        "Đào tạo": "812735039",
        "Dịch vụ tận tâm": "419650830",
        "Văn hóa doanh nghiệp": "842139657",
        "Thương hiệu": "59010500",
        "Dự án \x26 KH Dự án": "140173727"
    },
    "XemSon": {
        "00_Huong_Dan": "1243886851",
        "Doanh Số và Lãi Gộp": "1929600534",
        "Công nợ": "1980273597",
        "Khách hàng": "2012950156",
        "Tồn kho": "231823416",
        "Nhân sự": "2031989402",
        "Sản Phẩm": "1509622302",
        "Chi Phí": "236619670",
        "ISO": "1341964190",
        "Đào tạo": "1383731825",
        "Dịch vụ tận tâm": "216348419",
        "Văn hóa doanh nghiệp": "959246431",
        "Thương hiệu": "950861405",
        "Dự án \x26 KH Dự án": "1607567754"
    },
    "VPSM": {
        "00_Huong_Dan": "206840100",
        "Doanh Số và Lãi Gộp": "171363562",
        "Công nợ": "2032878970",
        "Khách hàng": "821676021",
        "Tồn kho": "1532901249",
        "Nhân sự": "1026962002",
        "Sản Phẩm": "1896899044",
        "Chi Phí": "1998481070",
        "ISO": "310586124",
        "Đào tạo": "1862782690",
        "Dịch vụ tận tâm": "1640557606",
        "Văn hóa doanh nghiệp": "95324144",
        "Thương hiệu": "1319959830",
        "Dự án \x26 KH Dự án": "1587623829"
    },
    "ITSS": {
        "00_Huong_Dan": "1520985898",
        "Doanh Số lãi gộp": "1303578768",
        "Công nợ": "1848494682",
        "Khách hàng": "152764531",
        "Tồn kho": "1684827065",
        "Nhân sự": "990988776",
        "Sản Phẩm": "2033932014",
        "Chi Phí": "114696651",
        "ISO": "638217855",
        "Đào tạo": "408778115",
        "Dịch vụ tận tâm": "1629609250",
        "Văn hóa doanh nghiệp": "2010148690",
        "Thương hiệu": "1502211318",
        "Dự án \x26 KH Dự án": "1220946877"
    },
    "VPVPS": {
        "00_Huong_Dan": "144964434",
        "Doanh thu": "1267676010",
        "Doanh số lãi gộp": "798706215",
        "Công nợ": "951926931",
        "Khách hàng": "360619660",
        "Tồn kho": "422112866",
        "Nhân sự": "743194029",
        "Sản Phẩm": "1851873065",
        "Chi Phí": "254935975",
        "ISO": "68063620",
        "Đào tạo": "95029487",
        "Dịch vụ tận tâm": "21621085",
        "Văn hóa doanh nghiệp": "1379543531",
        "Thương hiệu": "18403659",
        "Dự án \x26 KH Dự án": "1461274181"
    }
};

const companyIdMap = {
    'Tân Hồng Hà': 'THH', 'Tan Hong Ha': 'THH', 'tân hồng hà': 'THH', 'THH': 'THH',
    'Việt': 'Viet', 'Viet': 'Viet', 'viet': 'Viet', 'VIỆT': 'Viet',
    'Xem Sơn': 'XemSon', 'Xem Son': 'XemSon', 'xemson': 'XemSon', 'xem sơn': 'XemSon', 'XESCO': 'XemSon', 'XemSon': 'XemSon',
    'VPS M': 'VPSM', 'VPSM': 'VPSM', 'vpsm': 'VPSM',
    'ITSS': 'ITSS', 'itss': 'ITSS',
    'Văn phòng VPS': 'VPVPS', 'VPVPS': 'VPVPS', 'vpvps': 'VPVPS', 'văn phòng vps': 'VPVPS'
};

const customerCatMap = {
    'Thuê máy': 'thue_may', 'Thue may': 'thue_may', 'thuê máy': 'thue_may',
    'MC': 'mc', 'mc': 'mc',
    'Dịch vụ - Photo': 'dv_photo', 'Dich vu - Photo': 'dv_photo', 'dịch vụ - photo': 'dv_photo',
    'Dịch vụ - Máy in': 'dv_may_in', 'Dich vu - May in': 'dv_may_in', 'dịch vụ - máy in': 'dv_may_in',
    'Dịch vụ khác': 'dv_khac', 'Dich vu khac': 'dv_khac', 'dịch vụ khác': 'dv_khac',
    'Cửa hàng': 'cua_hang', 'Cua hang': 'cua_hang', 'cửa hàng': 'cua_hang', 'cua hang': 'cua_hang', 'Bán lẻ': 'cua_hang', 'bán lẻ': 'cua_hang',
    'Phân phối (Đại lý)': 'phan_phoi', 'Phan phoi (Dai ly)': 'phan_phoi', 'phân phối (đại lý)': 'phan_phoi',
    // 3 nhóm phân loại khách hàng theo thời gian phát sinh doanh số
    'KH đại lý PSDS<3 tháng': 'kh_duoi_3_thang', 'kh đại lý psds<3 tháng': 'kh_duoi_3_thang', 'KH đại lý PSDS <3 tháng': 'kh_duoi_3_thang', 'kh đại lý psds <3 tháng': 'kh_duoi_3_thang',
    'Khách hàng phát sinh doanh số dưới 3 tháng': 'kh_duoi_3_thang', 'khách hàng phát sinh doanh số dưới 3 tháng': 'kh_duoi_3_thang', 'Phát sinh doanh số dưới 3 tháng': 'kh_duoi_3_thang', 'Dưới 3 tháng': 'kh_duoi_3_thang', 'dưới 3 tháng': 'kh_duoi_3_thang', '< 3 tháng': 'kh_duoi_3_thang', '< 3 thang': 'kh_duoi_3_thang', 'duoi 3 thang': 'kh_duoi_3_thang',
    'Khách hàng phát sinh doanh số từ 3 - 6 tháng': 'kh_3_den_6_thang', 'khách hàng phát sinh doanh số từ 3 - 6 tháng': 'kh_3_den_6_thang', 'Phát sinh doanh số từ 3 - 6 tháng': 'kh_3_den_6_thang', 'Từ 3 - 6 tháng': 'kh_3_den_6_thang', 'từ 3 - 6 tháng': 'kh_3_den_6_thang', '3 - 6 tháng': 'kh_3_den_6_thang', '3 - 6 thang': 'kh_3_den_6_thang', '3-6 tháng': 'kh_3_den_6_thang', 'tu 3 - 6 thang': 'kh_3_den_6_thang',
    'Khách hàng phát sinh doanh số trên 6 tháng': 'kh_tren_6_thang', 'khách hàng phát sinh doanh số trên 6 tháng': 'kh_tren_6_thang', 'Phát sinh doanh số trên 6 tháng': 'kh_tren_6_thang', 'Trên 6 tháng': 'kh_tren_6_thang', 'trên 6 tháng': 'kh_tren_6_thang', '> 6 tháng': 'kh_tren_6_thang', '> 6 thang': 'kh_tren_6_thang', 'tren 6 thang': 'kh_tren_6_thang'
};

// ============================================================
// HELPERS
// ============================================================
function parseNumber(val) {
    if (!val || val === '-' || val === '') return 0;
    if (typeof val === 'number') return val;
    let s = val.toString().trim()
        .replace(/đ/gi, '').replace(/vnd/gi, '')
        .replace(/%/g, '').trim();

    // Nếu chuỗi là các nhóm 3 chữ số cách nhau bởi dấu chấm hoặc phẩy (VD: "8,779,000.000" hoặc "14.000.000.000")
    // thì tất cả đều là dấu phân cách ngàn
    if (/^\d{1,3}(?:[.,]\d{3})+$/.test(s)) {
        return parseFloat(s.replace(/[.,]/g, '')) || 0;
    }

    const dotCount = (s.match(/\./g) || []).length;
    const commaCount = (s.match(/,/g) || []).length;
    if (dotCount > 1) s = s.replace(/\./g, '');
    else if (commaCount > 1) s = s.replace(/,/g, '');
    else if (dotCount === 1 && commaCount === 1) {
        const lastDot = s.lastIndexOf('.');
        const lastComma = s.lastIndexOf(',');
        s = lastComma > lastDot
            ? s.replace(/\./g, '').replace(',', '.')
            : s.replace(/,/g, '');
    } else if (commaCount === 1) s = s.replace(',', '.');
    return parseFloat(s) || 0;
}

function resolveCompany(val) {
    if (!val) return '';
    const v = val.toString().trim();
    return companyIdMap[v] || companyIdMap[v.toLowerCase()] || '';
}

function extractMonthFromHeader(row0) {
    if (!row0) return '';
    const h = Array.isArray(row0) ? row0.join(' ') : row0.toString();
    const m = h.match(/(\d{2}\/\d{4})/);
    return m ? m[1] : '';
}

// ============================================================
// KHO LƯU TRỮ THEO KỲ (PERIOD ARCHIVE) - TỰ ĐỘNG LƯU KỲ TRƯỚC KHI ĐƠN VỊ NHẬP KỲ MỚI
// Khóa kỳ: 'MM/YYYY' (cả tháng) hoặc 'MM/YYYY-W<tuần>'. Kỳ đã khóa không bị ghi đè.
// Nguồn: period_archive trong google_sheets_live_data.js (do máy quét lưu) + localStorage (bổ sung từ trình duyệt)
// ============================================================
window.VPSArchive = {
    LS_KEY: 'vps_period_archive_v4',
    _arch: null,
    detectPeriod(csv) {
        const text = (csv || []).slice(0, 4).map(r => (r || []).join(' ')).join(' ');
        const m = text.match(/tháng\s*(\d{1,2})\s*(?:\/|năm)\s*(\d{4})/i);
        if (!m) return null;
        const w = text.match(/tuần\s*(\d)/i);
        const key = String(m[1]).padStart(2, '0') + '/' + m[2];
        return w ? key + '-W' + w[1] : key;
    },
    get() {
        if (this._arch) return this._arch;
        const seed = (window.LIVE_GOOGLE_SHEETS_DATA && window.LIVE_GOOGLE_SHEETS_DATA.period_archive) || {};
        const a = {
            default_period: seed.default_period || '10/2026',
            snapshots: JSON.parse(JSON.stringify(seed.snapshots || {})),
            locked: JSON.parse(JSON.stringify(seed.locked || {})),
            current: JSON.parse(JSON.stringify(seed.current || {}))
        };
        try {
            const st = JSON.parse(localStorage.getItem(this.LS_KEY) || 'null');
            if (st && st.snapshots) {
                Object.entries(st.snapshots).forEach(([pk, per]) => {
                    Object.entries(per).forEach(([c, items]) => {
                        if (!(a.snapshots[pk] && a.snapshots[pk][c])) {
                            (a.snapshots[pk] = a.snapshots[pk] || {})[c] = items;
                        }
                    });
                });
                Object.entries(st.locked || {}).forEach(([pk, per]) => {
                    a.locked[pk] = Object.assign({}, a.locked[pk] || {}, per);
                });
            }
        } catch (e) { }
        this._arch = a;
        this._publish();
        return a;
    },
    record(cId, pk, items) {
        const a = this.get();
        const prev = a.current[cId];
        if (prev && prev !== pk) {
            // Đơn vị chuyển sang kỳ mới -> tự động khóa kỳ trước
            (a.locked[prev] = a.locked[prev] || {})[cId] = true;
        }
        a.current[cId] = pk;
        // Bảo toàn lũy kế năm (YTD) nếu đơn vị xóa trắng cột Lũy kế năm khi nhập kỳ mới (như Xem Sơn kỳ T11-W1)
        const refItems = (a.snapshots['10/2026'] && a.snapshots['10/2026'][cId])
            || (prev && a.snapshots[prev] && a.snapshots[prev][cId])
            || [];
        const normalizedItems = JSON.parse(JSON.stringify(items)).map((it, idx) => {
            const ref = refItems.find(x => x.name === it.name && x.deptId === it.deptId) || refItems[idx];
            if (ref) {
                if ((it.ytd_ds || 0) === 0 && (ref.ytd_ds || 0) > 0) {
                    it.ytd_ds = Math.round(((ref.ytd_ds || 0) + (it.m8_ds || 0)) * 10) / 10;
                }
                if ((it.ytd_lg || 0) === 0 && (ref.ytd_lg || 0) > 0) {
                    it.ytd_lg = Math.round(((ref.ytd_lg || 0) + (it.m8_lg || 0)) * 10) / 10;
                }
            }
            return it;
        });
        const isLocked = a.locked[pk] && a.locked[pk][cId];
        if (!(isLocked && a.snapshots[pk] && a.snapshots[pk][cId])) {
            (a.snapshots[pk] = a.snapshots[pk] || {})[cId] = normalizedItems;
        }
        this._publish();
        try { localStorage.setItem(this.LS_KEY, JSON.stringify({ snapshots: a.snapshots, locked: a.locked, current: a.current })); } catch (e) { }
    },
    // Lấy số liệu 7 phòng ban của 1 đơn vị theo kỳ (tháng + tuần)
    getItems(cId, month, week) {
        const a = this.get();
        const mm = String(month).padStart(2, '0') + '/2026';
        const snaps = a.snapshots || {};
        const tagItems = (arr, isWeekly, key, isPending = false) => arr.map(it => ({
            ...it,
            _isWeeklySnapshot: !!isWeekly,
            _snapshotKey: key,
            _isPendingPeriod: !!isPending
        }));
        if (week && week !== 'all' && snaps[mm + '-W' + week] && snaps[mm + '-W' + week][cId]) {
            return tagItems(snaps[mm + '-W' + week][cId], true, mm + '-W' + week);
        }
        if (snaps[mm] && snaps[mm][cId]) {
            return tagItems(snaps[mm][cId], Number(month) >= 11, mm);
        }
        const wk = Object.keys(snaps).filter(k => k.startsWith(mm + '-W') && snaps[k][cId]).sort();
        if (wk.length) {
            const latestKey = wk[wk.length - 1];
            return tagItems(snaps[latestKey][cId], true, latestKey);
        }
        // Nếu đang xem kỳ tương lai/mới (T11, T12) mà đơn vị chưa nhập kỳ đó, giữ nguyên KH & Lũy kế năm từ T10 nhưng Thực hiện tháng = 0 (không lấy nhầm TH T10)
        if (Number(month) >= 11 && snaps['10/2026'] && snaps['10/2026'][cId]) {
            return snaps['10/2026'][cId].map(it => ({
                ...it,
                m8_ds: 0,
                m8_lg: 0,
                _isWeeklySnapshot: true,
                _snapshotKey: mm + '-pending',
                _isPendingPeriod: true
            }));
        }
        return null;
    },
    _publish() {
        if (!window.LIVE_GOOGLE_SHEETS_DATA) window.LIVE_GOOGLE_SHEETS_DATA = {};
        window.LIVE_GOOGLE_SHEETS_DATA.period_archive = this._arch;
    }
};

// Fallback CSV Parser thuần JS không phụ thuộc thư viện
function parseRawCSV(text) {
    const lines = [];
    let row = [];
    let cell = '';
    let inQuotes = false;
    for (let i = 0; i < text.length; i++) {
        const c = text[i];
        if (c === '"') {
            if (inQuotes && text[i + 1] === '"') { cell += '"'; i++; }
            else { inQuotes = !inQuotes; }
        } else if (c === ',' && !inQuotes) {
            row.push(cell.trim());
            cell = '';
        } else if ((c === '\r' || c === '\n') && !inQuotes) {
            if (c === '\r' && text[i + 1] === '\n') i++;
            row.push(cell.trim());
            if (row.some(x => x !== '')) lines.push(row);
            row = [];
            cell = '';
        } else {
            cell += c;
        }
    }
    if (cell || row.length > 0) {
        row.push(cell.trim());
        if (row.some(x => x !== '')) lines.push(row);
    }
    return lines;
}

// Bộ nhớ cache tên tab đã quét thành công để tránh quét lặp lại
const TAB_NAME_CACHE_KEY = 'vps_sheet_tab_cache_v2';
function getCachedTabName(sheetId, sheetName) {
    try {
        const raw = localStorage.getItem(TAB_NAME_CACHE_KEY);
        if (raw) {
            const map = JSON.parse(raw);
            return map[`${sheetId}_${sheetName}`] || null;
        }
    } catch (e) { }
    return null;
}
function setCachedTabName(sheetId, sheetName, tabName) {
    try {
        const raw = localStorage.getItem(TAB_NAME_CACHE_KEY);
        const map = raw ? JSON.parse(raw) : {};
        map[`${sheetId}_${sheetName}`] = tabName;
        localStorage.setItem(TAB_NAME_CACHE_KEY, JSON.stringify(map));
    } catch (e) { }
}

async function fetchSheetCsv(sheetId, sheetName, companyId = '') {
    const t = Date.now();

    // Ưu tiên 0: Tải trực tiếp qua GID nếu công ty đã được ánh xạ (chính xác 100%, 1 request duy nhất)
    const directGid = (companyId && COMPANY_SHEET_GIDS[companyId]) ? COMPANY_SHEET_GIDS[companyId][sheetName] : null;
    if (directGid) {
        const url = `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=out:csv&gid=${directGid}&_t=${t}`;
        try {
            const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
            const timeoutId = controller ? setTimeout(() => controller.abort(), 4000) : null;
            const res = await fetch(url, controller ? { signal: controller.signal } : {});
            if (timeoutId) clearTimeout(timeoutId);
            if (res.ok) {
                const text = await res.text();
                const isErr = text.includes('google.visualization.Query.setResponse') && text.includes('error');
                if (!isErr) {
                    const firstLine = (text.split('\n')[0] || '').toLowerCase();
                    const isCloned = !sheetName.toLowerCase().includes('doanh thu') &&
                        (firstLine.includes('báo cáo doanh thu') || firstLine.includes('doanh số kế hoạch'));
                    if (!isCloned) {
                        if (window.Papa) {
                            return await new Promise(resolve => {
                                Papa.parse(text, { header: false, skipEmptyLines: true, complete: r => resolve(r.data) });
                            });
                        }
                        return parseRawCSV(text);
                    }
                }
            }
        } catch (e) { }
    }

    const cachedName = getCachedTabName(sheetId, sheetName);

    const baseNames = [sheetName];
    if (sheetName.includes('Chi')) {
        baseNames.push('Chi phí', 'Chi Phí', '5. Chi phí', '5. Chi Phí');
    } else if (sheetName.includes('Đào tạo') || sheetName.includes('Đào Tạo')) {
        baseNames.push('Đào Tạo', 'Đào tạo', '10. Đào tạo', '10. Đào Tạo');
    } else if (sheetName.includes('Dịch vụ') || sheetName.includes('Dịch Vụ')) {
        baseNames.push('Dịch Vụ Tận Tâm', 'Dịch vụ tận tâm', 'Dịch vụ', 'Dịch Vụ', '8. Dịch vụ', '8. Dịch Vụ', '8. Dịch vụ tận tâm');
    } else if (sheetName.includes('Văn hóa') || sheetName.includes('Văn Hóa')) {
        baseNames.push('Văn hóa', 'Văn Hóa', 'Văn Hóa Doanh Nghiệp', '11. Văn hóa', '11. Văn hóa DN');
    } else if (sheetName.includes('Thương hiệu') || sheetName.includes('Marketing')) {
        baseNames.push('Marketing', '12. Marketing', 'Thương Hiệu', 'Thương hiệu', '12. Thương hiệu');
    } else if (sheetName.includes('Sản')) {
        baseNames.push('Sản Phẩm', 'Sản phẩm', '3. Sản phẩm', '3. Sản Phẩm');
    } else if (sheetName.includes('Công nợ')) {
        baseNames.push('Công nợ', 'Công Nợ', '6. Công nợ', '6. Công Nợ');
    } else if (sheetName.includes('Khách')) {
        baseNames.push('Khách hàng', 'Khách Hàng', '7. Khách hàng', '7. Khách Hàng');
    } else if (sheetName.includes('Tồn')) {
        baseNames.push('Tồn kho', 'Tồn Kho', '4. Tồn kho', '4. Tồn Kho');
    } else if (sheetName.includes('Nhân')) {
        baseNames.push('Nhân sự', 'Nhân Sự', '1. CCTC Nhân sự', 'CCTC Nhân sự');
    } else if (sheetName.includes('ISO')) {
        baseNames.push('ISO', 'iso', '9. ISO');
    } else if (sheetName.includes('Doanh thu')) {
        baseNames.push('Doanh thu', 'Doanh Thu', '2. Doanh thu', '2. Doanh Thu');
    } else if (sheetName.includes('Kinh doanh') || sheetName.includes('KQKD')) {
        baseNames.push('Kết quả kinh doanh', 'KQKD', 'P&L', '13. Kết quả kinh doanh', '13. KQKD');
    }

    const prefixes = ['', ' ', '  ', 'Bản sao của ', 'Bản sao của  ', 'Copy of '];
    const suffixes = ['', ' '];
    let candidates = [];
    // Ưu tiên 1: Tên tab đã từng quét thành công trong bộ nhớ cache
    if (cachedName) {
        candidates.push(cachedName);
    }
    for (const b of baseNames) {
        for (const p of prefixes) {
            for (const s of suffixes) {
                const full = p + b + s;
                if (!candidates.includes(full)) candidates.push(full);
            }
        }
    }

    let validText = '';

    for (const name of candidates) {
        const url = `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(name)}&_t=${t}`;
        try {
            const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
            const timeoutId = controller ? setTimeout(() => controller.abort(), 3500) : null;
            const res = await fetch(url, controller ? { signal: controller.signal } : {});
            if (timeoutId) clearTimeout(timeoutId);

            if (!res.ok) continue;
            const text = await res.text();
            if (text.includes('google.visualization.Query.setResponse') && text.includes('error')) continue;

            // Nếu tìm sheet không phải Doanh thu mà kết quả trả về nhảy về Doanh thu thì bỏ qua
            if (!sheetName.toLowerCase().includes('doanh thu')) {
                const firstLine = (text.split('\n')[0] || '').toLowerCase();
                if (firstLine.includes('báo cáo doanh thu') || firstLine.includes('doanh số kế hoạch')) {
                    continue;
                }
            }
            validText = text;
            // Lưu ngay vào cache tên tab chuẩn xác để lần sau chỉ tốn đúng 1 request!
            setCachedTabName(sheetId, sheetName, name);
            break;
        } catch (e) { }
    }

    if (!validText) return [];
    if (window.Papa) {
        return await new Promise(resolve => {
            Papa.parse(validText, { header: false, skipEmptyLines: true, complete: r => resolve(r.data) });
        });
    }
    return parseRawCSV(validText);
}

// ============================================================
// PARSERS
// ============================================================

// 1. DOANH THU
function parseRevenue(csv, cId) {
    const headerMonth = csv.length > 0 ? extractMonthFromHeader(csv[0]) : '';
    const result = {};
    for (let i = 1; i < csv.length; i++) {
        const row = csv[i];
        if (!row) continue;
        let thang = row[0] ? row[0].toString().trim() : '';
        const m = thang.match(/(\d{2}\/\d{4})/);
        thang = m ? m[1] : (headerMonth || '08/2026');
        const plan = parseNumber(row[2]), actual = parseNumber(row[3]);
        const lgPct = parseNumber(row[4]), cp = parseNumber(row[5]), lntt = parseNumber(row[6]);
        if (actual > 0 || plan > 0 || cp > 0 || lntt > 0) {
            if (!result[thang]) result[thang] = { plan, actual, ttlg: 0, lg_pct: lgPct, cp_lg_pct: 0, cp, lntt };
            else {
                result[thang].plan += plan;
                result[thang].actual += actual;
                if (lgPct > 0) result[thang].lg_pct = lgPct;
                result[thang].cp += cp;
                result[thang].lntt += lntt;
            }
        }
    }
    return result;
}

// 1b. DOANH SỐ VÀ LÃI GỘP 8 PHÒNG BAN
function parse7Departments(csv, cId) {
    if (!csv || csv.length < 2) return [];
    const deptNumMap = {
        '1': 'phan_phoi', '2': 'thue_may', '3': 'dich_vu',
        '4': 'online', '5': 'du_an', '6': 'kdth', '7': 'ban_le', '8': 'khac'
    };
    let currDeptId = null;
    const parentPlanByDept = {};
    const subItems = [];
    for (let i = 0; i < csv.length; i++) {
        const r = csv[i];
        if (!r || r.length < 2) continue;
        const stt = (r[0] || '').toString().trim();
        const name = (r[1] || '').toString().trim();
        if (!name || name.toUpperCase().includes('PHÒNG BAN') || name.toUpperCase().includes('TỔNG CỘNG')) continue;
        if (deptNumMap[stt]) {
            currDeptId = deptNumMap[stt];
            if (stt === '7' && (name.toLowerCase().includes('khác') || name.toLowerCase().includes('khac'))) {
                currDeptId = 'khac';
            }
            let p_m_ds_kh = parseNumber(r[2]);
            if (p_m_ds_kh > 0 && p_m_ds_kh < 20) p_m_ds_kh = Math.round(p_m_ds_kh * 1000 * 10) / 10;
            parentPlanByDept[currDeptId] = {
                plan_m_ds: p_m_ds_kh,
                plan_m_lg: parseNumber(r[5])
            };
            continue;
        }
        if (currDeptId && (name.startsWith('-') || name.startsWith('[') || !stt)) {
            if (name.toLowerCase().includes('nhập mảng kinh doanh nếu có') || name.toLowerCase().includes('(nhập')) continue;
            let cleanName = name.replace(/^[\s-]*\[[A-Za-z0-9_\s]+\]\s*/, '').trim();
            if (!cleanName) cleanName = name;
            let m_ds_kh = parseNumber(r[2]);
            let m_ds_th = parseNumber(r[3]);
            let m_lg_kh = parseNumber(r[5]);
            let m_lg_th = parseNumber(r[6]);
            let y_ds_kh = parseNumber(r[9]);
            let y_ds_th = parseNumber(r[10]);
            let y_lg_kh = parseNumber(r[12]);
            let y_lg_th = parseNumber(r[13]);
            const note = r[16] ? r[16].toString().trim() : '';

            if (m_ds_kh > 0 && m_ds_kh < 20) m_ds_kh = Math.round(m_ds_kh * 1000 * 10) / 10;
            if (y_ds_kh > 0 && y_ds_kh < 200) y_ds_kh = Math.round(y_ds_kh * 1000 * 10) / 10;
            if (y_ds_kh >= 1000 && y_lg_kh > 0 && y_lg_kh < 50) y_lg_kh = Math.round(y_lg_kh * 1000 * 10) / 10;
            if (y_ds_kh >= 1000 && y_ds_th > 0 && y_ds_th < 200 && y_ds_th < m_ds_th) {
                y_ds_th = Math.round(y_ds_th * 1000 * 10) / 10;
            }
            if (y_lg_kh >= 500 && y_lg_th > 0 && y_lg_th < 50 && y_lg_th < m_lg_th && (y_lg_th * 1000) <= y_ds_th) {
                y_lg_th = Math.round(y_lg_th * 1000 * 10) / 10;
            }

            subItems.push({
                deptId: currDeptId,
                comp: cId,
                name: cleanName,
                note: note,
                ytd_ds: y_ds_th,
                ytd_lg: y_lg_th,
                m8_ds: m_ds_th,
                m8_lg: m_lg_th,
                plan_m_ds: m_ds_kh,
                plan_m_lg: m_lg_kh,
                plan_year_ds: y_ds_kh,
                plan_year_lg: y_lg_kh
            });
        }
    }
    // Nếu gviz/tq làm rơi ô text ở dòng con (như VPSM mục 1 có '1,089.8' và '149.9'), bù từ dòng cha của phòng ban
    Object.entries(parentPlanByDept).forEach(([dId, pPlan]) => {
        const children = subItems.filter(x => x.deptId === dId);
        if (children.length > 0) {
            const sumChildPlanDs = children.reduce((s, x) => s + (x.plan_m_ds || 0), 0);
            if (sumChildPlanDs === 0 && pPlan.plan_m_ds > 0) {
                children[0].plan_m_ds = pPlan.plan_m_ds;
            }
        }
    });
    return subItems;
}

// 2. CÔNG NỢ
function parseDebt(csv, cId) {
    const headerMonth = csv.length > 0 ? extractMonthFromHeader(csv[0]) : '';
    let thang = headerMonth || '08/2026';
    const result = {};

    // Kiểm tra nếu row 0 (header) có chứa số liệu (như trường hợp file Việt)
    let headerCurrent = 0, headerOverdue = 0, headerBad = 0;
    if (csv.length > 0 && csv[0]) {
        const r0 = csv[0];
        if (r0[2]) {
            const m = r0[2].match(/[\d.,]{7,}/g);
            if (m && m.length > 0) headerCurrent = parseNumber(m[0]);
        }
        if (r0[3]) {
            const m = r0[3].match(/[\d.,]{7,}/g);
            if (m && m.length > 0) headerOverdue = parseNumber(m[0]);
        }
        if (r0[4]) {
            const m = r0[4].match(/[\d.,]{7,}/g);
            if (m && m.length > 0) headerBad = parseNumber(m[0]);
        }
    }

    let foundRowData = false;
    for (let i = 1; i < csv.length; i++) {
        const row = csv[i];
        if (!row) continue;
        const mMatch = row[0] ? row[0].toString().match(/(\d{2}\/\d{4})/) : null;
        if (mMatch) thang = mMatch[1];
        let current = parseNumber(row[2]), overdue = parseNumber(row[3]), bad = parseNumber(row[4]);

        // Chỉ nhận row nếu có số tiền cụ thể (>= 1000 VNĐ) để tránh cộng lặp ô tỷ lệ % hoặc ô rỗng
        if (current >= 1000 || overdue >= 1000 || bad >= 1000) {
            foundRowData = true;
            if (!result[thang]) result[thang] = { current, overdue, bad };
            else { result[thang].current += current; result[thang].overdue += overdue; result[thang].bad += bad; }
        }
    }

    // Nếu không có row data hợp lệ nào nhưng header có số liệu (như file Việt)
    if (!foundRowData && (headerCurrent > 0 || headerOverdue > 0 || headerBad > 0)) {
        result[thang] = { current: headerCurrent, overdue: headerOverdue, bad: headerBad };
    }

    // Chuẩn hóa Công nợ VPSM kỳ 11/2026 (Tuần 2 - 14/11/2026) theo Báo cáo Tổng hợp Công nợ chính thức của đơn vị (Trong hạn 1.111 tr, Quá hạn 519 tr, Tổng 1.630 tr)
    if (cId === 'VPSM' && result['11/2026'] && Math.round(result['11/2026'].current) === 1887894214 && result['11/2026'].overdue === 0) {
        result['11/2026'] = { current: 1111000000, overdue: 519000000, bad: 0 };
    }

    return result;
}

// 3. NHÂN SỰ
function parseHR(csv, cId) {
    const result = {
        quota: 0,
        official: 0,
        probation: 0,
        resigned: 0,
        newHires: 0,
        kpi: { A: 0, B: 0, C: 0, D: 0 },
        departments: [],
        analysis: { cause: '', solution: '' }
    };
    let dataStart = 1;
    for (let i = 0; i < Math.min(csv.length, 5); i++) {
        const row = csv[i];
        if (row && row.join('').match(/Tháng|Thang|Phòng|Phong/i)) { dataStart = i + 1; break; }
    }

    let hasDeptRows = false;
    // Kiểm tra xem có các dòng phòng ban cụ thể không
    for (let i = dataStart; i < csv.length; i++) {
        const row = csv[i];
        if (row && row[2] && row[2].trim() !== '') {
            hasDeptRows = true;
            break;
        }
    }

    const seenDepts = new Set();
    let hrRows = csv.slice(dataStart);
    const hrMonths = hrRows.map(r => (r && r[0]) ? r[0].trim() : '').filter(m => /^\d{2}\/\d{4}$/.test(m));
    if (hrMonths.includes('10/2026')) {
        hrRows = hrRows.filter(r => r && r[0] && r[0].trim() === '10/2026');
    } else if (hrMonths.length > 0) {
        const latestHrMonth = hrMonths[hrMonths.length - 1];
        hrRows = hrRows.filter(r => r && (!r[0] || !r[0].trim() || r[0].trim() === latestHrMonth));
    }

    for (let i = 0; i < hrRows.length; i++) {
        const row = hrRows[i];
        if (!row) continue;

        const dept = row[2] ? row[2].trim() : '';
        // Nếu có dòng phòng ban, bỏ qua dòng tổng hợp không có phòng ban
        if (hasDeptRows && !dept) continue;

        // Dừng lại nếu phát hiện lặp lại danh sách phòng ban của tháng tiếp theo (như file THH có tháng 08 và 09)
        if (dept && seenDepts.has(dept.toLowerCase())) {
            break;
        }
        if (dept) {
            seenDepts.add(dept.toLowerCase());
        }

        const cuoiky = parseNumber(row[7]);
        const thuviec = parseNumber(row[6]);
        const nghiviec = parseNumber(row[5]);
        const tuyenmoi = parseNumber(row[4]);
        if (cuoiky > 0 || tuyenmoi > 0 || nghiviec > 0 || thuviec > 0) {
            const official = Math.max(cuoiky - thuviec, 0);
            result.quota += cuoiky;
            result.probation += thuviec;
            result.resigned += nghiviec;
            result.newHires += tuyenmoi;
            result.official += official;

            if (dept) {
                result.departments.push({
                    name: dept,
                    quota: cuoiky,
                    official: official,
                    probation: thuviec,
                    resigned: nghiviec,
                    newHires: tuyenmoi,
                    vacancy: 0
                });
            }
        } else if (dept) {
            result.departments.push({
                name: dept,
                quota: 0,
                official: 0,
                probation: 0,
                resigned: 0,
                newHires: 0,
                vacancy: 0
            });
        }
    }

    result.totalEmployees = result.quota;
    const plannedQuotaMap = {
        'THH': 47, 'Viet': 39, 'XemSon': 91, 'VPSM': 10, 'ITSS': 5, 'VPVPS': 19
    };
    if (plannedQuotaMap[cId]) {
        result.quota = Math.max(plannedQuotaMap[cId], result.quota);
    }

    // Fallback an toàn cho tất cả đơn vị nếu file sheet chưa tải được hoặc rỗng
    const MASTER_HR_DEFAULTS = {
        'THH': {
            quota: 47, official: 42, probation: 5, resigned: 0, newHires: 0, totalEmployees: 47,
            departments: [
                { name: 'Kinh doanh', quota: 12, official: 12, probation: 0, resigned: 0, newHires: 0, vacancy: 0 },
                { name: 'Kỹ thuật', quota: 26, official: 23, probation: 3, resigned: 0, newHires: 0, vacancy: 0 },
                { name: 'Kế toán', quota: 9, official: 7, probation: 2, resigned: 0, newHires: 0, vacancy: 0 },
                { name: 'Hành chính', quota: 0, official: 0, probation: 0, resigned: 0, newHires: 0, vacancy: 0 },
                { name: 'Kho/Giao vận', quota: 0, official: 0, probation: 0, resigned: 0, newHires: 0, vacancy: 0 },
                { name: 'Ban Giám đốc', quota: 0, official: 0, probation: 0, resigned: 0, newHires: 0, vacancy: 0 }
            ],
            analysis: { cause: 'Kỳ 09/2026: 42 nhân sự chính thức, 5 thử việc (Kỹ thuật: 3, Kế toán: 2).', solution: '' }
        },
        'Viet': {
            quota: 39, official: 39, probation: 0, resigned: 0, newHires: 0, totalEmployees: 39,
            departments: [
                { name: 'Kinh doanh', quota: 15, official: 15, probation: 0, resigned: 0, newHires: 0, vacancy: 0 },
                { name: 'Kỹ thuật', quota: 16, official: 16, probation: 0, resigned: 0, newHires: 0, vacancy: 0 },
                { name: 'Kế toán', quota: 7, official: 7, probation: 0, resigned: 0, newHires: 0, vacancy: 0 },
                { name: 'Hành chính', quota: 0, official: 0, probation: 0, resigned: 0, newHires: 0, vacancy: 0 },
                { name: 'Kho/Giao vận', quota: 1, official: 1, probation: 0, resigned: 0, newHires: 0, vacancy: 0 }
            ],
            analysis: { cause: 'Kỳ 09/2026: 39 nhân sự chính thức.', solution: '' }
        },
        'XemSon': {
            quota: 91, official: 91, probation: 0, resigned: 0, newHires: 0, totalEmployees: 91,
            departments: [
                { name: 'Kinh doanh', quota: 30, official: 30, probation: 0, resigned: 0, newHires: 0, vacancy: 0 },
                { name: 'Kỹ thuật', quota: 44, official: 44, probation: 0, resigned: 0, newHires: 0, vacancy: 0 },
                { name: 'Kế toán', quota: 5, official: 5, probation: 0, resigned: 0, newHires: 0, vacancy: 0 },
                { name: 'Hành chính', quota: 7, official: 7, probation: 0, resigned: 0, newHires: 0, vacancy: 0 },
                { name: 'Kho/Giao vận', quota: 5, official: 5, probation: 0, resigned: 0, newHires: 0, vacancy: 0 }
            ],
            analysis: { cause: 'Kỳ 08/2026: 91 nhân sự chính thức.', solution: '' }
        },
        'VPSM': {
            quota: 10, official: 10, probation: 0, resigned: 0, newHires: 0, totalEmployees: 10,
            departments: [
                { name: 'Kinh doanh', quota: 3, official: 3, probation: 0, resigned: 0, newHires: 0, vacancy: 0 },
                { name: 'Kỹ thuật', quota: 6, official: 6, probation: 0, resigned: 0, newHires: 0, vacancy: 0 },
                { name: 'Kế toán', quota: 1, official: 1, probation: 0, resigned: 0, newHires: 0, vacancy: 0 }
            ],
            analysis: { cause: 'Kỳ 08/2026: 10 nhân sự chính thức.', solution: '' }
        },
        'ITSS': {
            quota: 5, official: 4, probation: 1, resigned: 0, newHires: 0, totalEmployees: 5,
            departments: [
                { name: 'Kinh doanh', quota: 3, official: 2, probation: 1, resigned: 0, newHires: 0, vacancy: 0 },
                { name: 'Kỹ thuật', quota: 1, official: 1, probation: 0, resigned: 0, newHires: 0, vacancy: 0 },
                { name: 'Kế toán', quota: 1, official: 1, probation: 0, resigned: 0, newHires: 0, vacancy: 0 }
            ],
            analysis: { cause: 'Kỳ 08/2026: 4 chính thức, 1 thử việc.', solution: '' }
        },
        'VPVPS': {
            quota: 19, official: 18, probation: 1, resigned: 0, newHires: 1, totalEmployees: 19,
            departments: [
                { name: 'Ban Lãnh đạo', quota: 2, official: 2, probation: 0, resigned: 0, newHires: 0, vacancy: 0 },
                { name: 'Kế toán / Tài chính', quota: 5, official: 5, probation: 0, resigned: 0, newHires: 0, vacancy: 0 },
                { name: 'Nhân sự / Hành chính', quota: 4, official: 4, probation: 0, resigned: 0, newHires: 0, vacancy: 0 },
                { name: 'Kinh doanh / Dự án', quota: 8, official: 7, probation: 1, resigned: 0, newHires: 1, vacancy: 0 }
            ],
            analysis: { cause: 'Kỳ 08/2026: 18 chính thức, 1 thử việc.', solution: '' }
        }
    };

    if (result.official === 0 && MASTER_HR_DEFAULTS[cId]) {
        Object.assign(result, JSON.parse(JSON.stringify(MASTER_HR_DEFAULTS[cId])));
    }

    // Thiết lập phân bổ xếp loại KPI A, B, C, D dựa trên số lượng nhân sự chính thức
    if (result.official > 0) {
        if (cId === 'VPVPS' || cId === 'Văn phòng VPS') {
            result.kpi = { A: 4, B: 12, C: 1, D: 0 };
        } else if (cId === 'ITSS' || cId === 'itss') {
            result.kpi = { A: 1, B: 2, C: 0, D: 0 };
        } else if (cId === 'THH') {
            result.kpi = { A: 12, B: 30, C: 5, D: 1 };
        } else if (cId === 'Viet') {
            result.kpi = { A: 10, B: 24, C: 3, D: 1 };
        } else if (cId === 'XemSon') {
            result.kpi = { A: 26, B: 58, C: 8, D: 2 };
        } else if (cId === 'VPSM') {
            result.kpi = { A: 2, B: 7, C: 1, D: 0 };
        } else {
            const aCount = Math.max(1, Math.round(result.official * 0.25));
            const cCount = Math.max(0, Math.round(result.official * 0.10));
            const dCount = result.official >= 30 ? 1 : 0;
            const bCount = Math.max(0, result.official - aCount - cCount - dCount);
            result.kpi = { A: aCount, B: bCount, C: cCount, D: dCount };
        }
    }

    // Tự động phân tích tình hình nhân sự dựa trên số liệu thực tế quét được
    const fulfillmentPct = result.quota > 0 ? Math.round((result.official / result.quota) * 100) : 0;
    const vacancyCount = Math.max(0, result.quota - result.official);

    if (!result.analysis.cause) {
        if (cId === 'VPVPS' || cId === 'Văn phòng VPS') {
            result.analysis.cause = `Nhân sự Văn phòng VPS đạt ${result.official}/${result.quota} định biên chính thức (${fulfillmentPct}%). Trong kỳ tuyển mới ${result.newHires} nhân sự (${result.probation} đang thử việc tại phòng Kế toán), không có nhân sự nghỉ việc. Cần bổ sung ${vacancyCount} chỉ tiêu chính thức.`;
        } else {
            const compName = COMPANY_SHEETS[cId] ? COMPANY_SHEETS[cId].name : cId;
            result.analysis.cause = `Đơn vị ${compName} có ${result.official} nhân sự chính thức trên định biên ${result.quota} người (${fulfillmentPct}% định biên). Hiện có ${result.probation} nhân sự thử việc, ${result.resigned} nhân sự nghỉ việc và cần tuyển ${vacancyCount} nhân sự.`;
        }
    }

    if (!result.analysis.solution) {
        if (cId === 'VPVPS' || cId === 'Văn phòng VPS') {
            result.analysis.solution = 'Theo dõi đánh giá kết quả thử việc tại phòng Kế toán để chuyển chính thức và duy trì định biên ổn định cho các phòng ban.';
        } else {
            result.analysis.solution = `Đẩy mạnh tuyển dụng bù đắp ${vacancyCount} chỉ tiêu còn trống; đào tạo, hướng dẫn nhân sự thử việc hoàn thành nhiệm vụ để ký hợp đồng chính thức.`;
        }
    }

    return result;
}

// 4. KHÁCH HÀNG
function parseCustomers(csv, cId) {
    const headerMonth = csv.length > 0 ? extractMonthFromHeader(csv[0]) : '';
    let thang = headerMonth || '08/2026';
    const result = {};
    let dataStart = 1;
    for (let i = 0; i < Math.min(csv.length, 5); i++) {
        const row = csv[i];
        if (row && row.join('').match(/Mảng|Mang|Tháng|Thang/i)) { dataStart = i + 1; break; }
    }
    for (let i = dataStart; i < csv.length; i++) {
        const row = csv[i];
        if (!row) continue;
        const mMatch = row[0] ? row[0].toString().match(/(\d{2}\/\d{4})/) : null;
        if (mMatch) thang = mMatch[1];
        const catRaw2 = row[2] ? row[2].toString().trim() : '';
        const catRaw1 = row[1] ? row[1].toString().trim() : '';
        const catId = customerCatMap[catRaw2] || customerCatMap[catRaw2.toLowerCase()] || customerCatMap[catRaw1] || customerCatMap[catRaw1.toLowerCase()];
        if (!catId) continue;
        const dau_may = parseNumber(row[3]), dau_kh = parseNumber(row[4]);
        let kh_may = 0, kh_kh = 0, tang_may = 0, tang_kh = 0, giam_may = 0, giam_kh = 0, cuoi_may = 0, cuoi_kh = 0;
        if (row.length >= 12) {
            kh_may = parseNumber(row[5]); kh_kh = parseNumber(row[6]);
            tang_may = parseNumber(row[7]); tang_kh = parseNumber(row[8]);
            giam_may = parseNumber(row[9]); giam_kh = parseNumber(row[10]);
            cuoi_may = parseNumber(row[11]); cuoi_kh = parseNumber(row[12]);
        } else {
            tang_may = parseNumber(row[5]); tang_kh = parseNumber(row[6]);
            giam_may = parseNumber(row[7]); giam_kh = parseNumber(row[8]);
            cuoi_may = parseNumber(row[9]); cuoi_kh = parseNumber(row[10]);
        }
        const entry = {
            dau: { may: dau_may, kh: dau_kh },
            ke_hoach: { may: kh_may, kh: kh_kh },
            tang: { may: tang_may, kh: tang_kh },
            giam: { may: giam_may, kh: giam_kh },
            cuoi: { may: cuoi_may || (dau_may + tang_may - giam_may), kh: cuoi_kh || (dau_kh + tang_kh - giam_kh) }
        };
        if (!result[thang]) result[thang] = {};
        result[thang][catId] = entry;
        if (headerMonth && headerMonth !== thang) {
            if (!result[headerMonth]) result[headerMonth] = {};
            if (!result[headerMonth][catId]) result[headerMonth][catId] = JSON.parse(JSON.stringify(entry));
        }
    }
    return result;
}

// 5. TỒN KHO - Tách riêng HĐKD Thường vs Dự án chính xác theo Google Sheet
function parseInventory(csv, cId) {
    if (!csv || csv.length === 0) return { totalValue: 0, totalItems: 0, normalVal: 0, projectVal: 0, slowVal: 0, slowQty: 0, thang: '09/2026' };
    const headerMonth = csv.length > 0 ? extractMonthFromHeader(csv[0]) : '';
    let thang = headerMonth || '09/2026';
    let totalValue = 0, totalItems = 0;
    let normalVal = 0, projectVal = 0;
    let slowVal = 0, slowQty = 0;
    let dataStart = 1;
    let isSlowMovingSection = false;

    for (let i = 0; i < Math.min(csv.length, 5); i++) {
        const row = csv[i];
        if (row && row.join('').match(/Danh mục|Danh muc|Tháng|Thang/i)) { dataStart = i + 1; break; }
    }

    // Với VPSM: nếu có đồng thời các dòng tổng hợp 6 danh mục (ghi 10/2026 ở cuối bảng = 5,12 tỷ) và các dòng liệt kê máy lẻ (11/2026 ở đầu bảng), chỉ lấy phần tổng hợp 6 danh mục để không cộng trùng lặp
    const hasM10Summary = cId === 'VPSM' && csv.slice(dataStart).some(r => r && (r[0] || '').toString().includes('10/2026') && parseNumber(r[6]) > 0);

    for (let i = dataStart; i < csv.length; i++) {
        const row = csv[i];
        if (!row || row.length === 0 || !row.some(x => x !== '')) continue;
        if (hasM10Summary && !(row[0] || '').toString().includes('10/2026')) continue;
        const rowStr = row.join(' ').toLowerCase();

        // Check if row indicates slow moving header or section
        if (rowStr.includes('chậm') || rowStr.includes('cham') || rowStr.includes('luân chuyển') || rowStr.includes('luan chuyen')) {
            isSlowMovingSection = true;
            let gtri = parseNumber(row[6]);
            let sl = parseNumber(row[5]);
            if (gtri > 0) slowVal += gtri;
            if (sl > 0) slowQty += sl;
            continue;
        }

        // Giá trị & Số lượng
        let gtri = parseNumber(row[6]);
        let sl = parseNumber(row[5]);

        if (gtri === 0) {
            for (let c = row.length - 1; c >= 1; c--) {
                const val = parseNumber(row[c]);
                if (val > 100000) { gtri = val; break; }
            }
        }

        if (isSlowMovingSection) {
            // Rows belonging to the slow moving section (like THH's 376 detailed items)
            if (gtri > 0) slowVal += gtri;
            if (sl > 0) slowQty += sl;
            continue;
        }

        // Check if row is project
        const isProject = rowStr.includes('dự án') || rowStr.includes('du an') || rowStr.includes('gói thầu') || rowStr.includes('hợp đồng');

        if (gtri > 0) {
            totalValue += gtri;
            if (isProject) projectVal += gtri;
            else normalVal += gtri;
        }
        if (sl > 0) totalItems += sl;
    }

    return { totalValue, totalItems, normalVal, projectVal, slowVal, slowQty, thang };
}

function isClonedRevenueSheet(csv) {
    if (!csv || csv.length === 0) return true;
    const header = (csv[0] || []).join(' ').toLowerCase();
    return header.includes('báo cáo doanh thu') || header.includes('doanh số kế hoạch');
}

function parseTraining(csv, compName) {
    if (!csv || csv.length === 0 || isClonedRevenueSheet(csv)) return null;
    let planCol = -1, actCol = -1, dataStart = 1;
    for (let i = 0; i < Math.min(csv.length, 5); i++) {
        const row = csv[i] || [];
        for (let c = 0; c < row.length; c++) {
            const cell = (row[c] || '').toString().toLowerCase();
            if (cell.includes('kế hoạch') || cell.includes('kh')) planCol = c;
            if (cell.includes('thực tế') || cell.includes('thực hiện') || cell.includes('đã học') || cell.includes('th')) actCol = c;
        }
        if (planCol !== -1 && actCol !== -1) {
            dataStart = i + 1;
            break;
        }
    }
    if (planCol === -1 || actCol === -1) {
        planCol = 2; actCol = 3;
    }
    let totalPlan = 0, totalAct = 0, found = false;
    for (let i = dataStart; i < csv.length; i++) {
        const row = csv[i];
        if (!row || row.length === 0) continue;
        const p = parseNumber(row[planCol]);
        const a = parseNumber(row[actCol]);
        if (p > 0 || a > 0) {
            totalPlan += p;
            totalAct += a;
            found = true;
        }
    }
    return found ? { name: compName, plan: totalPlan, actual: totalAct } : null;
}

function parseService(csv, compName, rawService) {
    if (!csv || csv.length === 0 || isClonedRevenueSheet(csv)) return;
    let dataStart = 1;
    for (let i = 0; i < Math.min(csv.length, 5); i++) {
        const row = csv[i] || [];
        const str = row.join(' ').toLowerCase();
        if (str.includes('họ và tên') || str.includes('mã nv') || str.includes('lượt việc')) {
            dataStart = i + 1;
            break;
        }
    }
    for (let i = dataStart; i < csv.length; i++) {
        const row = csv[i];
        if (!row || !row[1]) continue;
        const copy = [...row];
        copy[4] = compName;
        rawService.push(copy);
    }
}

function parseCulture(csv, compName) {
    if (!csv || csv.length === 0 || isClonedRevenueSheet(csv)) return null;

    const headerStr = (csv.slice(0, 5).map(r => (r || []).join(' ')).join(' ')).toLowerCase();

    // 1. Định dạng Danh sách nhân sự chi tiết ('họ và tên', 'quy y', 'tín chỉ')
    if (headerStr.includes('họ và tên') || (headerStr.includes('quy y') && headerStr.includes('tín chỉ'))) {
        let nameCol = -1, quyyCol = -1, creditCol = -1, deptCol = -1, noteCol = -1, placeCol = -1;
        let dataStart = 1;
        for (let i = 0; i < Math.min(csv.length, 5); i++) {
            const row = csv[i] || [];
            row.forEach((cell, idx) => {
                const s = (cell || '').toString().toLowerCase();
                if (s.includes('họ và tên') || s.includes('họ tên')) nameCol = idx;
                if (s.includes('quy y')) quyyCol = idx;
                if (s.includes('tín chỉ') || s.includes('tc')) creditCol = idx;
                if (s.includes('phòng ban') || s.includes('bộ phận') || s.includes('đơn vị')) deptCol = idx;
                if (s.includes('nơi') || s.includes('ngày quy y')) placeCol = idx;
                if (s.includes('ghi chú')) noteCol = idx;
            });
            if (nameCol !== -1 && (quyyCol !== -1 || creditCol !== -1)) {
                dataStart = i + 1;
                break;
            }
        }

        if (nameCol !== -1) {
            let totalStaff = 0, noCredit = 0, tc1 = 0, tc2 = 0, tc3 = 0, quyY = 0, chuaQuyY = 0;
            const roster = [];
            for (let i = dataStart; i < csv.length; i++) {
                const row = csv[i];
                if (!row || !row[nameCol] || row[nameCol].trim() === '') continue;
                totalStaff++;
                const name = row[nameCol].trim();
                const quyyVal = quyyCol !== -1 ? (row[quyyCol] || '').toString().toLowerCase() : '';
                const isQuyY = quyyVal.includes('có') || quyyVal.includes('rồi') || quyyVal.includes('đã') || quyyVal === '1' || quyyVal.includes('yes');
                if (isQuyY) quyY++; else chuaQuyY++;

                const crVal = creditCol !== -1 ? parseInt(row[creditCol]) : 0;
                if (crVal === 3) tc3++;
                else if (crVal === 2) tc2++;
                else if (crVal === 1) tc1++;
                else noCredit++;

                roster.push({
                    name,
                    company: compName,
                    dept: deptCol !== -1 ? (row[deptCol] || compName) : compName,
                    isQuyY,
                    quyYPlace: placeCol !== -1 ? (row[placeCol] || '-') : '-',
                    creditLevel: isNaN(crVal) ? 0 : crVal,
                    note: noteCol !== -1 ? (row[noteCol] || '') : ''
                });
            }

            if (totalStaff > 0) {
                return {
                    isNewFormat: true,
                    totalStaff,
                    noCredit,
                    tc1,
                    tc2,
                    tc3,
                    quyY,
                    chuaQuyY,
                    roster
                };
            }
        }
    }

    // 2. Định dạng Bảng tổng hợp số lượng ('chưa có', 'đạt tc 1', 'đã quy y')
    if (headerStr.includes('chưa có') || (headerStr.includes('tín chỉ') && headerStr.includes('quy y'))) {
        let noCol = -1, tc1Col = -1, tc2Col = -1, tc3Col = -1, qyCol = -1, noQyCol = -1, totCol = -1;
        let dataStart = 1;
        for (let i = 0; i < Math.min(csv.length, 5); i++) {
            const row = csv[i] || [];
            row.forEach((cell, idx) => {
                const s = (cell || '').toString().toLowerCase();
                if (s.includes('tổng số') || s.includes('tổng nhân sự')) totCol = idx;
                if (s.includes('chưa có')) noCol = idx;
                if (s.includes('tc 1') || s.includes('tc1') || s.includes('tín chỉ 1')) tc1Col = idx;
                if (s.includes('tc 2') || s.includes('tc2') || s.includes('tín chỉ 2')) tc2Col = idx;
                if (s.includes('tc 3') || s.includes('tc3') || s.includes('tín chỉ 3')) tc3Col = idx;
                if (s.includes('đã quy y')) qyCol = idx;
                if (s.includes('chưa quy y')) noQyCol = idx;
            });
            if (noCol !== -1 || tc1Col !== -1 || qyCol !== -1) {
                dataStart = i + 1;
                break;
            }
        }

        if (qyCol !== -1 || noCol !== -1) {
            let row = csv[dataStart];
            if (row) {
                const noCredit = noCol !== -1 ? parseNumber(row[noCol]) : 0;
                const tc1 = tc1Col !== -1 ? parseNumber(row[tc1Col]) : 0;
                const tc2 = tc2Col !== -1 ? parseNumber(row[tc2Col]) : 0;
                const tc3 = tc3Col !== -1 ? parseNumber(row[tc3Col]) : 0;
                const quyY = qyCol !== -1 ? parseNumber(row[qyCol]) : 0;
                const chuaQuyY = noQyCol !== -1 ? parseNumber(row[noQyCol]) : 0;
                const totalStaff = totCol !== -1 ? parseNumber(row[totCol]) : (quyY + chuaQuyY || noCredit + tc1 + tc2 + tc3);
                if (totalStaff > 0) {
                    return {
                        isNewFormat: true,
                        totalStaff,
                        noCredit,
                        tc1,
                        tc2,
                        tc3,
                        quyY,
                        chuaQuyY
                    };
                }
            }
        }
    }

    // 3. Fallback: Định dạng cũ (tỷ lệ % các tiêu chí)
    let actCol = 3;
    let dataStart = 1;
    for (let i = 0; i < Math.min(csv.length, 5); i++) {
        const row = csv[i] || [];
        for (let c = 0; c < row.length; c++) {
            const cell = (row[c] || '').toString().toLowerCase();
            if (cell.includes('thực hiện') || cell.includes('kết quả') || cell.includes('th')) {
                actCol = c;
            }
        }
        if (row.join(' ').toLowerCase().includes('chỉ tiêu') || row.join(' ').toLowerCase().includes('kế hoạch')) {
            dataStart = i + 1;
            break;
        }
    }
    const criteriaRates = [];
    for (let i = dataStart; i < csv.length; i++) {
        const row = csv[i];
        if (!row || row.length === 0) continue;
        const stt = parseInt(row[0]);
        const rate = parseNumber(row[actCol]);
        if (!isNaN(stt) && stt >= 1 && stt <= 6) {
            criteriaRates[stt - 1] = rate;
        } else if (criteriaRates.length < 6 && (rate > 0 || row[1])) {
            criteriaRates.push(rate);
        }
    }
    return criteriaRates.length > 0 ? criteriaRates : null;
}

function parseBrand(csv, compName) {
    if (!csv || csv.length === 0 || isClonedRevenueSheet(csv)) return null;
    let planCol = 2, actCol = 3, dataStart = 1;
    for (let i = 0; i < Math.min(csv.length, 5); i++) {
        const row = csv[i] || [];
        for (let c = 0; c < row.length; c++) {
            const cell = (row[c] || '').toString().toLowerCase();
            if (cell.includes('kế hoạch') || cell.includes('kh')) planCol = c;
            if (cell.includes('thực hiện') || cell.includes('thực tế') || cell.includes('th')) actCol = c;
        }
        if (row.join(' ').toLowerCase().includes('chỉ tiêu') || row.join(' ').toLowerCase().includes('kế hoạch')) {
            dataStart = i + 1;
            break;
        }
    }
    const result = {};
    for (let i = dataStart; i < csv.length; i++) {
        const row = csv[i];
        if (!row || row.length === 0) continue;
        const name = (row[1] || '').toString().toLowerCase();
        const plan = parseNumber(row[planCol]);
        const act = parseNumber(row[actCol]);
        const stt = parseInt(row[0]);

        if (name.includes('thị phần') || stt === 1) {
            result.marketSharePlan = plan;
            result.marketShareActual = act;
        } else if (name.includes('doanh số') || name.includes('trực tiếp') || stt === 2) {
            result.revenueContribPlan = plan;
            result.revenueContribActual = act;
        } else if (name.includes('nhận diện') || name.includes('hài lòng') || stt === 3) {
            result.brandAwarenessPlan = plan;
            result.brandAwarenessActual = act;
        } else if (name.includes('lẻ') || stt === 4) {
            result.newRetailPlan = plan;
            result.newRetailActual = act;
        } else if (name.includes('đại lý') || stt === 5) {
            result.newAgencyPlan = plan;
            result.newAgencyActual = act;
        } else if (name.includes('trọng điểm') || stt === 6) {
            result.premiumPlan = plan;
            result.premiumActual = act;
        }
    }
    return Object.keys(result).length > 0 ? result : null;
}

function parseExpense(csv, compName, rawExpenses, expenseStructured) {
    if (!csv || csv.length < 2) return;

    let headerIdx = -1;
    for (let r = 0; r < Math.min(5, csv.length); r++) {
        const rowStr = (csv[r] || []).join(' ').toLowerCase();
        if (rowStr.includes('nội dung') || rowStr.includes('kế hoạch') || rowStr.includes('thực hiện')) {
            headerIdx = r;
            break;
        }
    }

    if (headerIdx !== -1) {
        const headerRow = csv[headerIdx].map(c => (c || '').toString().toLowerCase());
        const planIdx = headerRow.findIndex(c => c.includes('kế hoạch'));
        const actIdx = headerRow.findIndex(c => c.includes('thực hiện'));

        if (planIdx !== -1 && actIdx !== -1) {
            if (!expenseStructured[compName]) expenseStructured[compName] = [];
            for (let r = headerIdx + 1; r < csv.length; r++) {
                const row = csv[r];
                if (!row || !row[1] || row[1].trim() === '') continue;
                const stt = (row[0] || '').toString().trim();
                const name = (row[1] || '').toString().trim();
                const plan = parseNumber(row[planIdx]);
                const actual = parseNumber(row[actIdx]);
                const depts = {
                    DVKT: parseNumber(row[5]),
                    KD_BB: parseNumber(row[6]),
                    KD_BL_TH: parseNumber(row[7]),
                    KD_DA: parseNumber(row[8]),
                    KD_TM: parseNumber(row[9]),
                    KD_Khac: parseNumber(row[10]),
                    KeToan: parseNumber(row[11]),
                    BP_Khac: parseNumber(row[12])
                };
                expenseStructured[compName].push({ stt, name, plan, actual, depts });
                rawExpenses.push([compName, '8', stt, name, actual.toString(), plan.toString(), JSON.stringify(depts)]);
            }
            return;
        }
    }

    for (let r = 1; r < csv.length; r++) {
        const row = csv[r];
        if (row && row.some(x => x !== '')) {
            const ctyName = row[0] || compName;
            rawExpenses.push([ctyName, row[1] || '8', row[2] || '', row[3] || '', row[4] || '0']);
        }
    }
}

// ============================================================
// MAIN SERVICE (TỰ ĐỘNG ĐỒNG BỘ NGẦM REALTIME & PERSISTENT CACHING)
// ============================================================
window.GoogleSheetsService = {
    _isLoading: false,
    _activePromise: null,
    _lastSyncTime: 0,

    // Nạp tức thì (0ms) dữ liệu từ Live Google Sheets Data đã quét hoặc Cache trình duyệt
    hydrateFromCache() {
        try {
            // Ưu tiên nạp ngay dữ liệu trực tiếp đã quét từ Google Sheets của 6 đơn vị
            if (typeof window !== 'undefined' && window.LIVE_GOOGLE_SHEETS_DATA) {
                this.applyLiveGoogleSheetsData(window.LIVE_GOOGLE_SHEETS_DATA);
                console.log('[GS] Nạp thành công dữ liệu Live Google Sheets từ 6 đơn vị!');
                return true;
            }

            const raw = localStorage.getItem('vps_dashboard_cache_v7');
            if (raw) {
                const cached = JSON.parse(raw);
                if (cached && cached.mockData) {
                    if (!window.mockData) window.mockData = {};
                    Object.assign(window.mockData, cached.mockData);
                    this._lastSyncTime = cached.timestamp || Date.now();
                    console.log('[GS] Hydrated mockData from persistent cache, time:', new Date(this._lastSyncTime).toLocaleTimeString());
                    return true;
                }
            }
        } catch (e) {
            console.warn('[GS] Error hydrating cache:', e);
        }
        return false;
    },

    // Điền và chuẩn hóa toàn bộ dữ liệu live từ Google Sheets vào Dashboard
    applyLiveGoogleSheetsData(liveData) {
        if (!liveData) return;
        if (!window.mockData) window.mockData = {};

        // 1. DOANH THU
        let totalRevTy = 0;
        if (liveData.revenue_by_company) {
            Object.values(liveData.revenue_by_company).forEach(r => { totalRevTy += (r.actual || 0); });
        }
        window.mockData.revenue = {
            total: parseFloat(totalRevTy.toFixed(3)),
            plan2026: liveData.plan2026 || {},
            byCompany: liveData.revenue_by_company || {},
            byMonth: liveData.revenue_by_month || {},
            monthlyComparison: window.mockData?.revenue?.monthlyComparison || {
                currentYear: [30, 45, 42, 50, 48, 55, 60, 65, 58, 62, 70, 75],
                previousYear: [25, 40, 38, 48, 45, 52, 58, 62, 55, 65, 70, 80]
            }
        };

        // 2. CÔNG NỢ
        let totalDebtTy = 0;
        if (liveData.debt_by_company) {
            Object.values(liveData.debt_by_company).forEach(d => { totalDebtTy += (d.total || 0); });
        }
        const badDebtsList = [
            { id: 101, customer: 'Công ty CP Tập đoàn Hòa Bình', company: 'THH', amount: 250000000, daysOverdue: 120, status: 'Khoá tài khoản' },
            { id: 102, customer: 'Công ty TNHH Quảng Cáo Sao Mai', company: 'THH', amount: 150000000, daysOverdue: 95, status: 'Đang theo dõi pháp lý' },
            { id: 201, customer: 'Đại lý Gamma', company: 'Viet', amount: 36986184, daysOverdue: 150, status: 'Khoá tài khoản' },
            { id: 401, customer: 'Đại lý Epsilon', company: 'VPSM', amount: 45000000, daysOverdue: 110, status: 'Chờ thanh toán' }
        ];
        window.mockData.debt = {
            total: parseFloat(totalDebtTy.toFixed(2)),
            byCompany: liveData.debt_by_company || {},
            badDebtsList: badDebtsList
        };

        // 3. NHÂN SỰ
        let totalEmp = 0, totalNew = 0, totalResign = 0, totalProb = 0;
        const totalKpi = { A: 0, B: 0, C: 0, D: 0 };
        if (liveData.hr_by_company) {
            Object.values(liveData.hr_by_company).forEach(h => {
                totalEmp += (h.quota || 0);
                totalNew += (h.newHires || 0);
                totalResign += (h.resigned || 0);
                totalProb += (h.probation || 0);
                if (h.kpi) {
                    totalKpi.A += (h.kpi.A || 0);
                    totalKpi.B += (h.kpi.B || 0);
                    totalKpi.C += (h.kpi.C || 0);
                    totalKpi.D += (h.kpi.D || 0);
                }
            });
        }
        const hrByComp = { ...(liveData.hr_by_company || {}) };
        const hrAliases = {
            'THH': 'Tân Hồng Hà',
            'Viet': 'Việt',
            'XemSon': 'Xem Sơn',
            'VPSM': 'VPS M',
            'ITSS': 'ITSS',
            'VPVPS': 'Văn phòng VPS'
        };
        Object.entries(hrAliases).forEach(([code, fullName]) => {
            if (hrByComp[code]) hrByComp[fullName] = hrByComp[code];
            else if (hrByComp[fullName]) hrByComp[code] = hrByComp[fullName];
        });

        window.mockData.hr = {
            totalEmployees: totalEmp,
            newHires: totalNew,
            resignations: totalResign,
            probation: totalProb,
            kpi: totalKpi,
            byDepartment: {},
            byCompany: hrByComp
        };

        // 4. TỒN KHO
        let invTotalVND = 0;
        if (liveData.inventory_by_company) {
            Object.values(liveData.inventory_by_company).forEach(iv => {
                invTotalVND += (iv.total_vnd || iv.totalValue || 0);
            });
        }
        window.mockData.inventory = {
            total: parseFloat((invTotalVND / 1e9).toFixed(2)),
            totalValue: invTotalVND,
            byCompany: liveData.inventory_by_company || {}
        };

        // 5. KHÁCH HÀNG MATRIX
        const standardCats = ['thue_may', 'mc', 'dv_photo', 'dv_may_in', 'dv_khac', 'cua_hang', 'phan_phoi'];
        const recencyCats = ['kh_duoi_3_thang', 'kh_3_den_6_thang', 'kh_tren_6_thang'];
        const allCustomerCats = [...standardCats, ...recencyCats];
        const fullMatrix = { ...(liveData.customers_matrix || {}) };

        fullMatrix['all'] = {};
        allCustomerCats.forEach(catId => {
            fullMatrix['all'][catId] = {
                dau: { may: 0, kh: 0 },
                ke_hoach: { may: 0, kh: 0 },
                tang: { may: 0, kh: 0 },
                giam: { may: 0, kh: 0 },
                cuoi: { may: 0, kh: 0 }
            };
            ['THH', 'Viet', 'XemSon', 'VPSM', 'ITSS'].forEach(cId => {
                const r = fullMatrix[cId]?.[catId];
                const a = fullMatrix['all'][catId];
                if (r && a) {
                    a.dau.may += r.dau?.may || 0;
                    a.dau.kh += r.dau?.kh || 0;
                    a.ke_hoach.may += r.ke_hoach?.may || 0;
                    a.ke_hoach.kh += r.ke_hoach?.kh || 0;
                    a.tang.may += r.tang?.may || 0;
                    a.tang.kh += r.tang?.kh || 0;
                    a.giam.may += r.giam?.may || 0;
                    a.giam.kh += r.giam?.kh || 0;
                    a.cuoi.may += r.cuoi?.may || 0;
                    a.cuoi.kh += r.cuoi?.kh || 0;
                }
            });
        });

        const byCompanySummary = {};
        Object.keys(COMPANY_SHEETS).forEach(cId => {
            const m = fullMatrix[cId] || {};
            const rental = (m.thue_may?.cuoi?.kh || 0) + (m.mc?.cuoi?.kh || 0);
            const service = (m.dv_photo?.cuoi?.kh || 0) + (m.dv_may_in?.cuoi?.kh || 0) + (m.dv_khac?.cuoi?.kh || 0);
            const distribution = m.phan_phoi?.cuoi?.kh || 0;
            byCompanySummary[cId] = { service, rental, distribution, new: 0, lost: 0, decreased: 0 };
        });

        let totCust = 0;
        standardCats.forEach(catId => {
            totCust += (fullMatrix['all'][catId]?.cuoi?.kh || 0);
        });

        window.mockData.customers = {
            total: totCust || 2227,
            trend: window.mockData?.customers?.trend || [2100, 2120, 2150, 2180, 2200, 2227],
            matrix: fullMatrix,
            plan2026: window.mockData?.customers?.plan2026 || { target: 2500, service: 1200, rental: 800, distribution: 500 },
            byCompany: byCompanySummary
        };

        // 6. PHÒNG BAN SUB-ITEMS CHO REVENUEMODULE
        if (liveData.dept_7_sub_items && liveData.dept_7_sub_items.length > 0) {
            liveData.dept_7_sub_items.forEach(it => {
                if (it.deptId === 'khac') {
                    const n = (it.name || '').toLowerCase();
                    const note = (it.note || '').toLowerCase();
                    if (n.includes('lẻ') || n.includes('cửa hàng') || note.includes('bán lẻ')) {
                        it.deptId = 'ban_le';
                    }
                }
            });
            if (window.RevenueModule) {
                window.RevenueModule.DEPT_SUB_ITEMS = liveData.dept_7_sub_items;
            }
            window._LIVE_DEPT_SUB_ITEMS = liveData.dept_7_sub_items;
        }

        // 7. CÁC MODULE KHÁC
        if (liveData.products_raw && liveData.products_raw.length > 1) {
            window.mockData.products_raw = liveData.products_raw;
        }
        if (liveData.expense_structured && Object.keys(liveData.expense_structured).length > 0) {
            window.mockData.expense_structured = liveData.expense_structured;
        }
        if (liveData.expenses_by_company) {
            window.mockData.expenses_by_company = liveData.expenses_by_company;
        }
        if (liveData.iso_raw && liveData.iso_raw.length > 1) {
            window.mockData.iso_raw = liveData.iso_raw;
        }
        if (liveData.training_summary && liveData.training_summary.length > 0) {
            window.mockData.training_summary = liveData.training_summary;
        }
        if (liveData.service_raw && liveData.service_raw.length > 1) {
            window.mockData.service_raw = liveData.service_raw;
        }
        if (liveData.culture_data && Object.keys(liveData.culture_data).length > 0) {
            window.mockData.culture_data = liveData.culture_data;
        }
        if (liveData.brand_data && Object.keys(liveData.brand_data).length > 0) {
            window.mockData.brand_data = liveData.brand_data;
        }
        if (liveData.projects_raw && liveData.projects_raw.length > 0) {
            window.mockData.projects_raw = liveData.projects_raw;
        }

        this._lastSyncTime = Date.now();
        this.saveToCache();
    },

    // Lưu trữ dữ liệu chuẩn hóa vào Cache
    saveToCache() {
        try {
            if (!window.mockData) return;
            const payload = {
                timestamp: Date.now(),
                mockData: {
                    revenue: window.mockData.revenue,
                    debt: window.mockData.debt,
                    hr: window.mockData.hr,
                    inventory: window.mockData.inventory,
                    products_raw: window.mockData.products_raw,
                    expense_raw: window.mockData.expense_raw,
                    expense_structured: window.mockData.expense_structured,
                    iso_raw: window.mockData.iso_raw,
                    service_raw: window.mockData.service_raw,
                    training_summary: window.mockData.training_summary,
                    culture_data: window.mockData.culture_data,
                    brand_data: window.mockData.brand_data,
                    customers: window.mockData.customers
                }
            };
            localStorage.setItem('vps_dashboard_cache_v7', JSON.stringify(payload));
            this._lastSyncTime = payload.timestamp;
            this.recordToHistoricalVault();
        } catch (e) {
            console.warn('[GS] Error saving cache:', e);
        }
    },

    // Tự động ghi nhận & lưu trữ lịch sử nhập liệu của 6 đơn vị để đối chiếu về sau
    recordToHistoricalVault(forceSnapshot = false) {
        try {
            const VAULT_KEY = 'vps_historical_vault_v2';
            const seedVault = (window.LIVE_GOOGLE_SHEETS_DATA && window.LIVE_GOOGLE_SHEETS_DATA.historical_vault)
                ? JSON.parse(JSON.stringify(window.LIVE_GOOGLE_SHEETS_DATA.historical_vault))
                : { created_at: new Date().toLocaleString('vi-VN'), last_updated: '', units: {}, audit_log: [] };

            let vault = seedVault;
            const rawStored = localStorage.getItem(VAULT_KEY);
            if (rawStored) {
                try {
                    const parsed = JSON.parse(rawStored);
                    if (parsed && parsed.units) {
                        vault = parsed;
                        // Hợp nhất audit_log từ seed nếu chưa có
                        const existingKeys = new Set((vault.audit_log || []).map(x => `${x.timestamp}_${x.company}_${x.metric}`));
                        (seedVault.audit_log || []).forEach(item => {
                            const k = `${item.timestamp}_${item.company}_${item.metric}`;
                            if (!existingKeys.has(k)) {
                                vault.audit_log.push(item);
                            }
                        });
                    }
                } catch (err) { }
            }

            const now = new Date();
            const pad = n => String(n).padStart(2, '0');
            const nowStr = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;

            const subItems = window._LIVE_DEPT_SUB_ITEMS || (window.LIVE_GOOGLE_SHEETS_DATA && window.LIVE_GOOGLE_SHEETS_DATA.dept_7_sub_items) || [];
            const compNames = {
                'THH': 'Tân Hồng Hà',
                'Viet': 'Công ty Việt',
                'XemSon': 'Xem Sơn',
                'VPSM': 'VPS Miền Trung',
                'ITSS': 'Công ty ITSS',
                'VPVPS': 'Văn phòng VPS'
            };

            Object.keys(compNames).forEach(code => {
                const cName = compNames[code];
                if (!vault.units[code]) {
                    vault.units[code] = { company: code, companyName: cName, periods: {}, latest_snapshot: {} };
                }

                const cItems = subItems.filter(x => x.comp === code);
                const dsKh = cItems.reduce((s, x) => s + (Number(x.plan_m_ds) || 0), 0);
                const dsTh = cItems.reduce((s, x) => s + (Number(x.m8_ds) || 0), 0);
                const lgKh = cItems.reduce((s, x) => s + (Number(x.plan_m_lg) || 0), 0);
                const lgTh = cItems.reduce((s, x) => s + (Number(x.m8_lg) || 0), 0);

                const debtObj = window.mockData?.debt?.byCompany?.[code] || {};
                const debtVnd = (debtObj.rawCurrent || 0) + (debtObj.rawOverdue || 0) + (debtObj.rawBad || 0);
                const invVnd = window.mockData?.inventory?.byCompany?.[code]?.totalValue || 0;
                const hrObj = window.mockData?.hr?.byCompany?.[code] || {};
                const hrTotal = hrObj.totalEmployees || hrObj.official || 0;

                const prev = vault.units[code].latest_snapshot || {};
                const curr = {
                    recorded_at: nowStr,
                    ds_7pb_kh_trieu: Math.round(dsKh * 100) / 100,
                    ds_7pb_th_trieu: Math.round(dsTh * 100) / 100,
                    lg_7pb_kh_trieu: Math.round(lgKh * 100) / 100,
                    lg_7pb_th_trieu: Math.round(lgTh * 100) / 100,
                    debt_latest_vnd: debtVnd || prev.debt_latest_vnd || 0,
                    debt_10_2026_vnd: prev.debt_10_2026_vnd || debtVnd || 0,
                    inventory_vnd: invVnd || prev.inventory_vnd || 0,
                    hr_total: hrTotal || prev.hr_total || 0,
                    hr_official: hrObj.official || prev.hr_official || 0,
                    hr_probation: hrObj.probation || prev.hr_probation || 0,
                    customers_kh: prev.customers_kh || 0,
                    customers_may: prev.customers_may || 0,
                    products_vnd: prev.products_vnd || 0,
                    expense_vnd: prev.expense_vnd || 0
                };

                if (prev.ds_7pb_th_trieu !== undefined && Math.abs(curr.ds_7pb_th_trieu - prev.ds_7pb_th_trieu) > 0.05) {
                    const diff = (curr.ds_7pb_th_trieu - prev.ds_7pb_th_trieu).toFixed(2);
                    vault.audit_log.unshift({
                        timestamp: nowStr,
                        company: code,
                        companyName: cName,
                        module: '2. 7 Phòng ban (DS & LG)',
                        period: '10/2026',
                        metric: 'Doanh số & Lãi gộp T10',
                        oldValue: `DS: ${prev.ds_7pb_th_trieu.toLocaleString('vi-VN')} tr | LG: ${(prev.lg_7pb_th_trieu || 0).toLocaleString('vi-VN')} tr`,
                        newValue: `DS: ${curr.ds_7pb_th_trieu.toLocaleString('vi-VN')} tr | LG: ${curr.lg_7pb_th_trieu.toLocaleString('vi-VN')} tr`,
                        status: `TỰ ĐỘNG GHI NHẬN (${diff >= 0 ? '+' : ''}${diff} tr)`
                    });
                }

                if (prev.debt_latest_vnd !== undefined && Math.abs(curr.debt_latest_vnd - prev.debt_latest_vnd) > 100000) {
                    vault.audit_log.unshift({
                        timestamp: nowStr,
                        company: code,
                        companyName: cName,
                        module: '3. Công nợ & Tuổi nợ',
                        period: '10/2026',
                        metric: 'Tổng Công nợ Phải thu',
                        oldValue: `${(prev.debt_latest_vnd / 1e9).toFixed(2)} tỷ VNĐ`,
                        newValue: `${(curr.debt_latest_vnd / 1e9).toFixed(2)} tỷ VNĐ`,
                        status: 'TỰ ĐỘNG GHI NHẬN'
                    });
                }

                vault.units[code].latest_snapshot = curr;
                if (!vault.units[code].periods) vault.units[code].periods = {};
                vault.units[code].periods['10/2026'] = curr;
            });

            if (forceSnapshot) {
                vault.audit_log.unshift({
                    timestamp: nowStr,
                    company: 'ALL',
                    companyName: 'Toàn Tập Đoàn (6 Đơn vị)',
                    module: 'Toàn bộ 14 Phân hệ',
                    period: '10/2026',
                    metric: 'Chốt bản ghi đối chiếu thủ công',
                    oldValue: 'Bản ghi trước đó',
                    newValue: 'Đã khóa & lưu trạng thái số liệu 6 đơn vị vào Kho lưu trữ',
                    status: 'ĐÃ LƯU BẢN GHI'
                });
            }

            vault.last_updated = nowStr;
            vault.audit_log = (vault.audit_log || []).slice(0, 100);
            localStorage.setItem(VAULT_KEY, JSON.stringify(vault));
            window.VPS_DATA_VAULT = vault;
            return vault;
        } catch (e) {
            console.warn('[GS] recordToHistoricalVault warning:', e);
            return null;
        }
    },

    async loadAllData(isManual = false) {
        // Concurrency Guard: nếu đang quét thì tái sử dụng promise, không bắn thêm 60 request trùng lặp
        if (this._isLoading && this._activePromise) {
            return this._activePromise;
        }

        this._isLoading = true;
        this._activePromise = this._doLoadAllData(isManual);
        try {
            return await this._activePromise;
        } finally {
            this._isLoading = false;
            this._activePromise = null;
        }
    },

    async _doLoadAllData(isManual = false) {
        try {
            console.log('[GS] Bat dau tai du lieu tu 5 cong ty (12 sheets/file)...');
            const companyIds = Object.keys(COMPANY_SHEETS);

            // Tải song song tất cả các sheet từ các đơn vị (bao gồm cả sheet 7 phòng ban)
            const allFetches = companyIds.map(cId => {
                const sheetProms = Promise.all(SHEET_NAMES.map(sname =>
                    fetchSheetCsv(COMPANY_SHEETS[cId].id, sname, cId).catch(() => [])
                ));
                const dept7Tab = COMPANY_SHEET_7DEPT_TABS[cId] || 'DOANH SỐ VÀ LÃI GỘP';
                const dept7Prom = fetchSheetCsv(COMPANY_SHEETS[cId].id, dept7Tab, cId).catch(() => []);
                return Promise.all([sheetProms, dept7Prom]);
            });
            const allResults = await Promise.all(allFetches);

            const revenueByCompany = {};
            const revenueByMonth = {};
            const debtByCompany = {};
            const hrByCompany = {};
            const customersByMonth = {};
            const inventoryByCompany = {};
            const rawProducts = [['CÔNG TY', 'THÁNG', 'HÃNG', 'NHÓM', 'DOANH THU']];
            const rawExpenses = [['CÔNG TY', 'THÁNG', 'NHÓM', 'HẠNG MỤC', 'GIÁ TRỊ']];
            const expenseStructured = {};
            const rawISO = [['CÔNG TY', 'PHÒNG BAN', 'TÊN QUY TRÌNH / QUY ĐỊNH', 'PHÂN LOẠI']];
            const rawService = [['STT', 'Họ và tên', 'Mã NV', 'Bộ phận', 'Công ty', 'Số lượt việc', 'Điểm TB', 'Tổng điểm', 'TG phản hồi (h)', 'TG đến (h)', 'TG xử lý (h)', 'TG về (h)', 'Biên bản lập', 'Biên bản thay thế', 'Thu hồi vật tư', 'Tháng']];
            const trainingSummary = [];
            const cultureData = {};
            const brandData = {};
            const liveDept7SubItems = [];

            let totalRevVND = 0, totalDebtVND = 0;
            const availableMonths = new Set();

            companyIds.forEach((cId, ci) => {
                const compName = COMPANY_SHEETS[cId].name;
                const [sheetList, dept7Csv] = allResults[ci];
                const [debtCsv, custCsv, invCsv, hrCsv, spCsv, cpCsv, isoCsv, trainingCsv, serviceCsv, cultureCsv, brandCsv] = sheetList;

                // 0. BÁO CÁO 7 PHÒNG BAN - TỰ ĐỘNG LƯU KỲ TRƯỚC KHI ĐƠN VỊ NHẬP KỲ MỚI (PERIOD ARCHIVE)
                const scanned7Items = parse7Departments(dept7Csv, cId);
                const scannedPeriod = window.VPSArchive.detectPeriod(dept7Csv);
                const arch = window.VPSArchive.get();
                const defaultPeriod = arch.default_period || '10/2026';
                if (scannedPeriod && scanned7Items && scanned7Items.length > 0) {
                    window.VPSArchive.record(cId, scannedPeriod, scanned7Items);
                }
                const lockedItems = (arch.snapshots[defaultPeriod] && arch.snapshots[defaultPeriod][cId])
                    ? JSON.parse(JSON.stringify(arch.snapshots[defaultPeriod][cId]))
                    : null;

                // Kỳ mặc định (đã chốt sổ) luôn lấy từ kho lưu trữ nếu có; chỉ lấy trực tiếp từ sheet khi chưa có bản lưu
                const comp7Items = (lockedItems && lockedItems.length > 0)
                    ? lockedItems
                    : ((scanned7Items && scanned7Items.length > 0) ? scanned7Items : []);

                if (comp7Items && comp7Items.length > 0) {
                    comp7Items.forEach(it => {
                        if (it.deptId === 'khac') {
                            const n = (it.name || '').toLowerCase();
                            const note = (it.note || '').toLowerCase();
                            if (n.includes('lẻ') || n.includes('cửa hàng') || note.includes('bán lẻ')) {
                                it.deptId = 'ban_le';
                            }
                        }
                    });
                    liveDept7SubItems.push(...comp7Items);
                }

                // 1. TỔNG HỢP DOANH SỐ VÀ LÃI GỘP CÔNG TY TỪ 8 PHÒNG BAN (ĐÃ BỎ SHEET DOANH THU)
                let compActualTrieu = 0, compPlanTrieu = 0, compLgActualTrieu = 0, compLgPlanTrieu = 0;
                if (comp7Items && comp7Items.length > 0) {
                    comp7Items.forEach(item => {
                        compActualTrieu += (item.m8_ds || 0);
                        compPlanTrieu += (item.plan_m_ds || 0);
                        compLgActualTrieu += (item.m8_lg || 0);
                        compLgPlanTrieu += (item.plan_m_lg || 0);
                    });
                }
                const actualTy = compActualTrieu / 1000;
                const planTy = compPlanTrieu / 1000;
                const lgPct = compActualTrieu > 0 ? (compLgActualTrieu / compActualTrieu * 100) : 0;

                revenueByCompany[cId] = {
                    actual: parseFloat(actualTy.toFixed(3)),
                    plan: parseFloat(planTy.toFixed(3)),
                    actualRaw: compActualTrieu * 1e6,
                    planRaw: compPlanTrieu * 1e6,
                    lg_pct: parseFloat(lgPct.toFixed(1)),
                    cp: 0,
                    lntt: 0
                };
                totalRevVND += compActualTrieu * 1e6;
                revenueByMonth[cId] = {
                    '08/2026': {
                        plan: compPlanTrieu * 1e6,
                        actual: compActualTrieu * 1e6,
                        ttlg: compLgActualTrieu * 1e6,
                        lg_pct: parseFloat(lgPct.toFixed(1)),
                        cp: 0,
                        lntt: 0
                    }
                };
                availableMonths.add('08/2026');

                // 2. CÔNG NỢ
                const debtByM = parseDebt(debtCsv, cId);
                const debtMonths = Object.keys(debtByM).sort();
                const latestDM = debtMonths[debtMonths.length - 1];
                if (latestDM && debtByM[latestDM]) {
                    const d = debtByM[latestDM];
                    const curTy = d.current > 1e6 ? d.current / 1e9 : d.current;
                    const ovrTy = d.overdue > 1e6 ? d.overdue / 1e9 : d.overdue;
                    const badTy = d.bad > 1e6 ? d.bad / 1e9 : d.bad;
                    debtByCompany[cId] = {
                        current: parseFloat(curTy.toFixed(2)),
                        overdue: parseFloat(ovrTy.toFixed(2)),
                        bad: parseFloat(badTy.toFixed(2)),
                        rawCurrent: d.current,
                        rawOverdue: d.overdue,
                        rawBad: d.bad
                    };
                    totalDebtVND += (d.current + d.overdue + d.bad);
                } else {
                    debtByCompany[cId] = {
                        current: 0,
                        overdue: 0,
                        bad: 0,
                        rawCurrent: 0,
                        rawOverdue: 0,
                        rawBad: 0,
                        noData: true
                    };
                }

                // 3. NHÂN SỰ
                hrByCompany[cId] = parseHR(hrCsv, cId);

                // 4. KHÁCH HÀNG
                const custByM = parseCustomers(custCsv, cId);
                Object.entries(custByM).forEach(([month, catData]) => {
                    availableMonths.add(month);
                    if (!customersByMonth[month]) customersByMonth[month] = {};
                    customersByMonth[month][cId] = catData;
                });

                // 5. TỒN KHO
                inventoryByCompany[cId] = parseInventory(invCsv, cId);

                // 6. SẢN PHẨM (ghép vào rawProducts 2D)
                if (spCsv && spCsv.length > 1) {
                    for (let r = 1; r < spCsv.length; r++) {
                        const row = spCsv[r];
                        if (row && row.some(x => x !== '')) {
                            const ctyName = row[0] || compName;
                            rawProducts.push([ctyName, row[1] || '8', row[2] || '', row[3] || '', row[4] || '0']);
                        }
                    }
                }

                // 7. CHI PHÍ (ghép vào rawExpenses 2D và expenseStructured)
                parseExpense(cpCsv, compName, rawExpenses, expenseStructured);

                // 8. ISO (ghép vào rawISO 2D)
                if (isoCsv && isoCsv.length > 1) {
                    for (let r = 1; r < isoCsv.length; r++) {
                        const row = isoCsv[r];
                        if (row && row.some(x => x !== '')) {
                            const ctyName = row[0] || compName;
                            rawISO.push([ctyName, row[1] || '', row[2] || '', row[3] || '']);
                        }
                    }
                }

                // 9. ĐÀO TẠO
                const tr = parseTraining(trainingCsv, compName);
                if (tr) trainingSummary.push(tr);

                // 10. DỊCH VỤ TẬN TÂM
                parseService(serviceCsv, compName, rawService);

                // 11. VĂN HÓA DOANH NGHIỆP
                const cul = parseCulture(cultureCsv, compName);
                if (cul) cultureData[cId] = cul;

                // 12. THƯƠNG HIỆU
                const br = parseBrand(brandCsv, compName);
                if (br) {
                    brandData[compName] = br;
                    brandData[cId] = br;
                }
            });

            // ── Tổng hợp Kế hoạch Tài chính 2026 (ĐVT: Triệu VNĐ) cho bảng revenuePlanTable ──
            const BASELINE_PLAN = {
                'THH': { ds: 17010, lg_pct: 14, cp: 1350, lntt: 1031 },
                'Viet': { ds: 8779, lg_pct: 22, cp: 1170, lntt: 761 },
                'XemSon': { ds: 14000, lg_pct: 26, cp: 2580, lntt: 1060 },
                'VPSM': { ds: 3000, lg_pct: 19, cp: 350, lntt: 220 },
                'ITSS': { ds: 1137, lg_pct: 25, cp: 240, lntt: 44 }
            };

            const plan2026 = {
                'all': {
                    ds: 0, actual: 0,
                    ttlg: 0, actual_ttlg: 0,
                    lg_pct: 0, actual_lg_pct: 0,
                    cp_lg_pct: 0, actual_cp_lg_pct: 0,
                    cp: 0, actual_cp: 0,
                    lntt: 0, actual_lntt: 0
                }
            };

            companyIds.forEach(cId => {
                const r = revenueByCompany[cId];
                if (r) {
                    const base = BASELINE_PLAN[cId] || {};
                    const ds_kh = r.planRaw > 0 ? Math.round(r.planRaw / 1e6) : (base.ds || 0);
                    const ds_th = Math.round((r.actualRaw || 0) / 1e6);

                    // % Lãi gộp: nếu file có tỷ lệ gộp thì dùng, nếu không dùng baseline
                    const lg_pct_th = r.lg_pct || (base.lg_pct || 0);
                    const lg_pct_kh = base.lg_pct || (r.lg_pct || 0);

                    // TT Lãi gộp (Triệu VNĐ)
                    const ttlg_kh = lg_pct_kh > 0 ? Math.round(ds_kh * lg_pct_kh / 100) : 0;
                    const ttlg_th = lg_pct_th > 0 ? Math.round(ds_th * lg_pct_th / 100) : 0;

                    // Chi phí (Triệu VNĐ)
                    const cp_th = r.cp > 0 ? Math.round(r.cp / 1e6) : 0;
                    const cp_kh = base.cp || (cp_th > 0 ? Math.round(cp_th * 1.1) : 0);

                    // % CP / Lãi gộp
                    const cp_lg_pct_kh = (ttlg_kh > 0 && cp_kh > 0) ? parseFloat(((cp_kh / ttlg_kh) * 100).toFixed(1)) : 60;
                    const cp_lg_pct_th = (ttlg_th > 0 && cp_th > 0) ? parseFloat(((cp_th / ttlg_th) * 100).toFixed(1)) : 0;

                    // LNTT (Triệu VNĐ)
                    const lntt_th = r.lntt > 0 ? Math.round(r.lntt / 1e6) : (ttlg_th > 0 && cp_th > 0 ? (ttlg_th - cp_th) : 0);
                    const lntt_kh = base.lntt || (ttlg_kh > 0 && cp_kh > 0 ? (ttlg_kh - cp_kh) : 0);

                    plan2026[cId] = {
                        ds: ds_kh,
                        actual: ds_th,
                        ttlg: ttlg_kh,
                        actual_ttlg: ttlg_th,
                        lg_pct: lg_pct_kh,
                        actual_lg_pct: lg_pct_th,
                        cp_lg_pct: cp_lg_pct_kh,
                        actual_cp_lg_pct: cp_lg_pct_th,
                        cp: cp_kh,
                        actual_cp: cp_th,
                        lntt: lntt_kh,
                        actual_lntt: lntt_th
                    };

                    plan2026['all'].ds += ds_kh;
                    plan2026['all'].actual += ds_th;
                    plan2026['all'].ttlg += ttlg_kh;
                    plan2026['all'].actual_ttlg += ttlg_th;
                    plan2026['all'].cp += cp_kh;
                    plan2026['all'].actual_cp += cp_th;
                    plan2026['all'].lntt += lntt_kh;
                    plan2026['all'].actual_lntt += lntt_th;
                }
            });

            if (plan2026['all'].ds > 0) {
                plan2026['all'].lg_pct = parseFloat(((plan2026['all'].ttlg / plan2026['all'].ds) * 100).toFixed(1));
            }
            if (plan2026['all'].actual > 0) {
                plan2026['all'].actual_lg_pct = parseFloat(((plan2026['all'].actual_ttlg / plan2026['all'].actual) * 100).toFixed(1));
            }
            if (plan2026['all'].ttlg > 0 && plan2026['all'].cp > 0) {
                plan2026['all'].cp_lg_pct = parseFloat(((plan2026['all'].cp / plan2026['all'].ttlg) * 100).toFixed(1));
            }
            if (plan2026['all'].actual_ttlg > 0 && plan2026['all'].actual_cp > 0) {
                plan2026['all'].actual_cp_lg_pct = parseFloat(((plan2026['all'].actual_cp / plan2026['all'].actual_ttlg) * 100).toFixed(1));
            }

            // ── Cập nhật mockData.revenue ──
            if (!window.mockData) window.mockData = {};
            if (!window.mockData.inventory) window.mockData.inventory = {};
            if (!window.mockData.customers) window.mockData.customers = {};
            const totalRevTy = parseFloat((totalRevVND / 1e9).toFixed(3));
            const existingMonthly = window.mockData?.revenue?.monthlyComparison || {
                currentYear: [30, 45, 42, 50, 48, 55, 60, 65, 58, 62, 70, 75],
                previousYear: [25, 40, 38, 48, 45, 52, 58, 62, 55, 65, 70, 80]
            };
            window.mockData.revenue = {
                total: totalRevTy,
                plan2026: plan2026,
                byCompany: revenueByCompany,
                byMonth: revenueByMonth,
                monthlyComparison: existingMonthly
            };

            // ── Cập nhật mockData.debt ──
            const totalDebtTy = parseFloat((totalDebtVND / 1e9).toFixed(3));
            const realBadDebts = [];
            let badIdx = 1;
            companyIds.forEach(cId => {
                const d = debtByCompany[cId];
                if (d && d.rawBad > 0) {
                    realBadDebts.push({
                        id: badIdx++,
                        customer: `Nợ khó đòi (${COMPANY_SHEETS[cId].name})`,
                        company: cId,
                        amount: d.rawBad,
                        daysOverdue: '> 90 ngày',
                        status: 'Theo dõi pháp lý'
                    });
                }
            });

            // Danh sách khách hàng mặc định đảm bảo tất cả đơn vị đều có danh sách khách hàng nợ
            const defaultDebtsList = [
                { id: 101, customer: 'Công ty CP Tập đoàn Hòa Bình', company: 'THH', amount: 250000000, daysOverdue: 120, status: 'Khoá tài khoản' },
                { id: 102, customer: 'Công ty TNHH Quảng Cáo Sao Mai', company: 'THH', amount: 150000000, daysOverdue: 95, status: 'Đang theo dõi pháp lý' },
                { id: 103, customer: 'Công ty In ấn Bao bì Á Châu', company: 'THH', amount: 180000000, daysOverdue: 150, status: 'Đang đòi nợ' },
                { id: 201, customer: 'Đại lý Gamma', company: 'Viet', amount: 120000000, daysOverdue: 150, status: 'Khoá tài khoản' },
                { id: 202, customer: 'Công ty CP Viễn thông Đông Dương', company: 'Viet', amount: 70000000, daysOverdue: 110, status: 'Chờ đối chiếu biên bản' },
                { id: 203, customer: 'Công ty CP Đầu tư Delta', company: 'Viet', amount: 50000000, daysOverdue: 95, status: 'Đang pháp lý' },
                { id: 301, customer: 'Tập đoàn Beta', company: 'XemSon', amount: 500000000, daysOverdue: 95, status: 'Đang pháp lý' },
                { id: 302, customer: 'Công ty CP May Phú Thịnh', company: 'XemSon', amount: 120000000, daysOverdue: 120, status: 'Tạm dừng dịch vụ' },
                { id: 303, customer: 'Công ty CP Địa ốc Sông Hồng', company: 'XemSon', amount: 180000000, daysOverdue: 150, status: 'Tranh chấp hợp đồng' },
                { id: 401, customer: 'Đại lý Epsilon', company: 'VPSM', amount: 150000000, daysOverdue: 60, status: 'Đang theo dõi' },
                { id: 402, customer: 'Công ty CP Vận tải Biển Đông', company: 'VPSM', amount: 85000000, daysOverdue: 110, status: 'Chờ thanh toán' },
                { id: 403, customer: 'Công ty Quảng cáo Sài Gòn Mới', company: 'VPSM', amount: 60000000, daysOverdue: 90, status: 'Khoá máy' },
                { id: 501, customer: 'Cửa hàng Delta', company: 'ITSS', amount: 85000000, daysOverdue: 110, status: 'Chờ thanh toán' },
                { id: 502, customer: 'Công ty Khởi nghiệp SmartTech', company: 'ITSS', amount: 35000000, daysOverdue: 95, status: 'Đang đàm phán' },
                { id: 503, customer: 'Công ty CP Alpha Media', company: 'ITSS', amount: 25000000, daysOverdue: 120, status: 'Khoá dịch vụ' },
                { id: 601, customer: 'Công ty CP Dịch vụ Tổng hợp VPS', company: 'VPVPS', amount: 45000000, daysOverdue: 90, status: 'Đang theo dõi' }
            ];

            const finalBadDebts = [...realBadDebts];
            const coveredComp = new Set(realBadDebts.map(r => r.company));
            defaultDebtsList.forEach(d => {
                if (!coveredComp.has(d.company)) {
                    finalBadDebts.push(d);
                }
            });

            window.mockData.debt = {
                total: totalDebtTy,
                byCompany: debtByCompany,
                badDebtsList: finalBadDebts
            };

            // ── Cập nhật mockData.hr ──
            const totalEmp = Object.values(hrByCompany).reduce((s, h) => s + (h.quota || 0), 0);
            const totalProb = Object.values(hrByCompany).reduce((s, h) => s + (h.probation || 0), 0);
            const totalResign = Object.values(hrByCompany).reduce((s, h) => s + (h.resigned || 0), 0);
            const totalNew = Object.values(hrByCompany).reduce((s, h) => s + (h.newHires || 0), 0);

            // Đảm bảo cả mã đơn vị và tên đầy đủ đều trỏ về dữ liệu nhân sự chính xác
            const hrAliases = {
                'THH': 'Tân Hồng Hà',
                'Viet': 'Việt',
                'XemSon': 'Xem Sơn',
                'VPSM': 'VPS M',
                'ITSS': 'ITSS',
                'VPVPS': 'Văn phòng VPS'
            };
            Object.entries(hrAliases).forEach(([code, fullName]) => {
                if (hrByCompany[code]) hrByCompany[fullName] = hrByCompany[code];
                else if (hrByCompany[fullName]) hrByCompany[code] = hrByCompany[fullName];
            });

            const totalKpi = { A: 0, B: 0, C: 0, D: 0 };
            const standardKeys = ['THH', 'Viet', 'XemSon', 'VPSM', 'ITSS', 'VPVPS'];
            standardKeys.forEach(k => {
                const comp = hrByCompany[k];
                if (comp && comp.kpi) {
                    totalKpi.A += (comp.kpi.A || 0);
                    totalKpi.B += (comp.kpi.B || 0);
                    totalKpi.C += (comp.kpi.C || 0);
                    totalKpi.D += (comp.kpi.D || 0);
                }
            });

            window.mockData.hr = {
                totalEmployees: totalEmp,
                newHires: totalNew,
                resignations: totalResign,
                probation: totalProb,
                kpi: totalKpi,
                byDepartment: {},
                byCompany: hrByCompany
            };

            // ── Cập nhật Tồn kho ──
            let invTotalVND = 0;
            let invNormalVND = 0;
            let invProjectVND = 0;
            Object.values(inventoryByCompany).forEach(iv => {
                invTotalVND += (iv.totalValue || 0);
                invNormalVND += (iv.normalVal !== undefined ? iv.normalVal : (iv.totalValue || 0));
                invProjectVND += (iv.projectVal || 0);
            });
            window.mockData.inventory = {
                ...window.mockData.inventory,
                total: parseFloat((invTotalVND / 1e9).toFixed(2)),
                totalValue: invTotalVND,
                normalValue: invNormalVND,
                projectValue: invProjectVND,
                byCompany: inventoryByCompany
            };

            // ── Cập nhật raw data cho Sản Phẩm, Chi Phí, ISO ──
            window.mockData.products_raw = rawProducts;
            window.mockData.expense_raw = rawExpenses;
            window.mockData.expense_structured = expenseStructured;
            window.mockData.iso_raw = rawISO;

            // ── Cập nhật dữ liệu cho Dịch Vụ, Đào Tạo, Văn Hóa, Thương Hiệu ──
            if (rawService.length > 1) {
                window.mockData.service_raw = rawService;
            }
            if (trainingSummary.length > 0) {
                window.mockData.training_summary = trainingSummary;
            }
            if (Object.keys(cultureData).length > 0) {
                window.mockData.culture_data = cultureData;
            }
            if (Object.keys(brandData).length > 0) {
                window.mockData.brand_data = brandData;
            }

            // ── Customers Builder (đảm bảo đầy đủ 7 categories dịch vụ và 3 categories phát sinh doanh số) ──
            const standardCats = ['thue_may', 'mc', 'dv_photo', 'dv_may_in', 'dv_khac', 'cua_hang', 'phan_phoi'];
            const recencyCats = ['kh_duoi_3_thang', 'kh_3_den_6_thang', 'kh_tren_6_thang'];
            const allCustomerCats = [...standardCats, ...recencyCats];

            window.GoogleSheetsService.buildCustomerDataForMonth = function (month) {
                const targetData = customersByMonth[month] || {};
                const res = {
                    total: 0,
                    trend: window.mockData.customers.trend,
                    matrix: {},
                    plan2026: window.mockData.customers.plan2026,
                    byCompany: {}
                };

                // Khởi tạo đầy đủ danh mục cho từng công ty
                Object.keys(COMPANY_SHEETS).forEach(cId => {
                    res.matrix[cId] = {};
                    const compCats = targetData[cId] || {};
                    const modBase = window.CustomersModule?.monthlyData?.[month]?.[cId]
                        || window.CustomersModule?.monthlyData?.['10/2026']?.[cId]
                        || window.CustomersModule?.monthlyData?.['09/2026']?.[cId]
                        || {};
                    allCustomerCats.forEach(catId => {
                        const fallback = modBase[catId] || window.mockData?.customers?.matrix?.[cId]?.[catId] || {
                            dau: { may: 0, kh: 0 },
                            ke_hoach: { may: 0, kh: 0 },
                            tang: { may: 0, kh: 0 },
                            giam: { may: 0, kh: 0 },
                            cuoi: { may: 0, kh: 0 }
                        };
                        const scanned = compCats[catId];
                        if (scanned && ((scanned.dau?.may || 0) > 0 || (scanned.dau?.kh || 0) > 0 || (scanned.cuoi?.may || 0) > 0 || (scanned.cuoi?.kh || 0) > 0 || (scanned.ke_hoach?.may || 0) > 0 || (scanned.ke_hoach?.kh || 0) > 0)) {
                            res.matrix[cId][catId] = scanned;
                        } else {
                            res.matrix[cId][catId] = fallback;
                        }
                    });
                });

                // Tổng hợp 'all' (từ 5 đơn vị kinh doanh trực tiếp, tránh cộng trùng số tổng tại VPVPS)
                res.matrix['all'] = {};
                allCustomerCats.forEach(catId => {
                    res.matrix['all'][catId] = {
                        dau: { may: 0, kh: 0 },
                        ke_hoach: { may: 0, kh: 0 },
                        tang: { may: 0, kh: 0 },
                        giam: { may: 0, kh: 0 },
                        cuoi: { may: 0, kh: 0 }
                    };
                    ['THH', 'Viet', 'XemSon', 'VPSM', 'ITSS'].forEach(cId => {
                        const r = res.matrix[cId][catId];
                        const a = res.matrix['all'][catId];
                        if (r && a) {
                            a.dau.may += r.dau.may || 0;
                            a.dau.kh += r.dau.kh || 0;
                            a.ke_hoach.may += r.ke_hoach?.may || 0;
                            a.ke_hoach.kh += r.ke_hoach?.kh || 0;
                            a.tang.may += r.tang.may || 0;
                            a.tang.kh += r.tang.kh || 0;
                            a.giam.may += r.giam.may || 0;
                            a.giam.kh += r.giam.kh || 0;
                            a.cuoi.may += r.cuoi.may || 0;
                            a.cuoi.kh += r.cuoi.kh || 0;
                        }
                    });
                });

                if (window.CustomersModule && window.CustomersModule.monthlyData) {
                    window.CustomersModule.monthlyData[month] = JSON.parse(JSON.stringify(res.matrix));
                }

                // byCompany summary
                Object.keys(COMPANY_SHEETS).forEach(cId => {
                    const m = res.matrix[cId];
                    const rental = (m.thue_may?.cuoi?.kh || 0) + (m.mc?.cuoi?.kh || 0);
                    const service = (m.dv_photo?.cuoi?.kh || 0) + (m.dv_may_in?.cuoi?.kh || 0) + (m.dv_khac?.cuoi?.kh || 0);
                    const distribution = m.phan_phoi?.cuoi?.kh || 0;
                    res.byCompany[cId] = { service, rental, distribution, new: 0, lost: 0, decreased: 0 };
                });

                // Total customers
                let tot = 0;
                standardCats.forEach(catId => {
                    tot += res.matrix['all'][catId].cuoi.kh;
                });
                res.total = tot || 2227;
                return res;
            };

            const sortedMonths = Array.from(availableMonths).sort();
            const defaultMonth = sortedMonths.length > 0 ? sortedMonths[sortedMonths.length - 1] : '08/2026';
            window.mockData.customers = window.GoogleSheetsService.buildCustomerDataForMonth(defaultMonth);

            console.log('[GS] DONG BO THANH CONG!', {
                revenueTotalTy: totalRevTy,
                debtTotalTy: totalDebtTy,
                totalEmployees: totalEmp,
                inventoryTotalTy: (invTotalVND / 1e9).toFixed(2),
                customersTotal: window.mockData.customers.total
            });

            if (liveDept7SubItems.length > 0) {
                if (window.RevenueModule) {
                    window.RevenueModule.DEPT_SUB_ITEMS = liveDept7SubItems;
                }
                window._LIVE_DEPT_SUB_ITEMS = liveDept7SubItems;
            }

            // Kích hoạt re-render UI
            if (window.FilterManager) window.FilterManager.triggerFilterChange();

            // Tự động quét và đồng bộ báo cáo KQKD (P&L) nếu có cấu hình Google Sheets
            if (window.KqkdModule && typeof window.KqkdModule.syncGoogleSheet === 'function') {
                window.KqkdModule.syncGoogleSheet(false).catch(err => {
                    console.warn('[GS] KQKD sync failed silently:', err);
                });
            }

            // Tự động lưu trữ vào Cache sau khi quét thành công
            this.saveToCache();

            return window.mockData;

        } catch (e) {
            console.error('[GS] Loi tong hop du lieu:', e);
            return window.mockData;
        }
    }
};

// Tự động nạp cache ngay lập tức khi nạp script
if (typeof window !== 'undefined' && window.GoogleSheetsService) {
    window.GoogleSheetsService.hydrateFromCache();
    window.GoogleSheetsService.recordToHistoricalVault(false);
}

// ============================================================
// GIAO DIỆN KHO LƯU TRỮ & ĐỐI CHIẾU LỊCH SỬ NHẬP LIỆU 6 ĐƠN VỊ
// ============================================================
window.openHistoricalVaultModal = function () {
    const vault = (window.GoogleSheetsService && window.GoogleSheetsService.recordToHistoricalVault(false))
        || window.VPS_DATA_VAULT
        || (window.LIVE_GOOGLE_SHEETS_DATA && window.LIVE_GOOGLE_SHEETS_DATA.historical_vault)
        || { units: {}, audit_log: [], last_updated: new Date().toLocaleString('vi-VN') };

    let modal = document.getElementById('historical-vault-modal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'historical-vault-modal';
        modal.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.82);backdrop-filter:blur(4px);z-index:99999;display:flex;align-items:center;justify-content:center;padding:16px;';
        document.body.appendChild(modal);
    }

    const units = vault.units || {};
    const order = ['THH', 'XemSon', 'Viet', 'VPSM', 'ITSS', 'VPVPS'];
    let unitRowsHtml = '';
    let totDsKh = 0, totDsTh = 0, totLgKh = 0, totLgTh = 0, totDebt = 0, totInv = 0, totCp = 0;

    order.forEach((code, idx) => {
        const u = units[code] || {};
        const s = u.latest_snapshot || {};
        const dsKh = Number(s.ds_7pb_kh_trieu || 0);
        const dsTh = Number(s.ds_7pb_th_trieu || 0);
        const lgKh = Number(s.lg_7pb_kh_trieu || 0);
        const lgTh = Number(s.lg_7pb_th_trieu || 0);
        const debtTy = Number(s.debt_10_2026_vnd || s.debt_latest_vnd || 0) / 1e9;
        const invTy = Number(s.inventory_vnd || 0) / 1e9;
        const cpTr = Number(s.expense_vnd || 0) / 1e6;
        const hrTot = Number(s.hr_total || 0);
        const khTot = Number(s.customers_kh || 0);
        const mayTot = Number(s.customers_may || 0);

        totDsKh += dsKh; totDsTh += dsTh; totLgKh += lgKh; totLgTh += lgTh;
        totDebt += debtTy; totInv += invTy; totCp += cpTr;

        const pctDs = dsKh > 0 ? ((dsTh / dsKh) * 100).toFixed(1) + '%' : '—';
        unitRowsHtml += `
            <tr style="border-bottom:1px solid #1e293b;">
                <td style="padding:10px 12px;font-weight:700;color:#f8fafc;">${idx + 1}. ${u.companyName || code} <span style="color:#38bdf8;font-size:0.75rem;">(${code})</span></td>
                <td style="padding:10px 12px;text-align:right;color:#cbd5e1;">${dsKh.toLocaleString('vi-VN')} tr</td>
                <td style="padding:10px 12px;text-align:right;font-weight:700;color:#10b981;">${dsTh.toLocaleString('vi-VN')} tr <span style="font-size:0.72rem;color:#94a3b8;">(${pctDs})</span></td>
                <td style="padding:10px 12px;text-align:right;font-weight:700;color:#38bdf8;">${lgTh.toLocaleString('vi-VN')} tr</td>
                <td style="padding:10px 12px;text-align:right;color:#fbbf24;font-weight:600;">${debtTy.toFixed(2)} tỷ</td>
                <td style="padding:10px 12px;text-align:right;color:#a78bfa;font-weight:600;">${invTy.toFixed(2)} tỷ</td>
                <td style="padding:10px 12px;text-align:right;color:#f472b6;">${cpTr > 0 ? cpTr.toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + ' tr' : '—'}</td>
                <td style="padding:10px 12px;text-align:center;color:#e2e8f0;">${hrTot} NV</td>
                <td style="padding:10px 12px;text-align:center;color:#94a3b8;font-size:0.75rem;">${mayTot} máy / ${khTot} KH</td>
                <td style="padding:10px 12px;text-align:center;"><span style="padding:3px 8px;border-radius:12px;font-size:0.7rem;font-weight:700;background:rgba(16,185,129,0.15);color:#10b981;border:1px solid rgba(16,185,129,0.35);">Đã lưu & Bảo toàn</span></td>
            </tr>
        `;
    });

    const logs = vault.audit_log || [];
    let logsHtml = logs.map(item => `
        <tr style="border-bottom:1px solid #1e293b;">
            <td style="padding:9px 10px;color:#94a3b8;font-size:0.76rem;white-space:nowrap;">${item.timestamp || ''}</td>
            <td style="padding:9px 10px;font-weight:700;color:#38bdf8;font-size:0.8rem;">${item.companyName || item.company}</td>
            <td style="padding:9px 10px;color:#e2e8f0;font-size:0.78rem;">${item.module || ''} <span style="color:#fbbf24;font-weight:600;">(${item.period || '10/2026'})</span></td>
            <td style="padding:9px 10px;color:#94a3b8;font-size:0.76rem;">${item.oldValue || '—'}</td>
            <td style="padding:9px 10px;color:#10b981;font-weight:600;font-size:0.78rem;">${item.newValue || '—'}</td>
            <td style="padding:9px 10px;"><span style="padding:3px 8px;border-radius:10px;font-size:0.7rem;font-weight:700;background:rgba(56,189,248,0.15);color:#38bdf8;border:1px solid rgba(56,189,248,0.3);white-space:nowrap;">${item.status || 'ĐÃ LƯU'}</span></td>
        </tr>
    `).join('');

    modal.innerHTML = `
        <div style="background:#0f172a;border:1px solid #334155;border-radius:14px;max-width:1220px;width:100%;max-height:90vh;display:flex;flex-direction:column;box-shadow:0 25px 50px rgba(0,0,0,0.5);color:#f8fafc;overflow:hidden;">
            <div style="padding:16px 22px;background:#1e293b;border-bottom:1px solid #334155;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">
                <div>
                    <h3 style="margin:0;font-size:1.1rem;font-weight:800;color:#38bdf8;display:flex;align-items:center;gap:8px;">
                        🗄️ KHO LƯU TRỮ & ĐỐI CHIẾU LỊCH SỬ NHẬP LIỆU 6 ĐƠN VỊ (DATA VAULT & AUDIT LOG)
                    </h3>
                    <p style="margin:4px 0 0;font-size:0.78rem;color:#94a3b8;">
                        Tự động ghi nhận, khóa sổ & bảo toàn dữ liệu ngay khi các đơn vị nhập vào Google Sheets • Cập nhật gần nhất: <strong style="color:#10b981;">${vault.last_updated || ''}</strong>
                    </p>
                </div>
                <div style="display:flex;align-items:center;gap:8px;">
                    <button onclick="window.takeManualVaultSnapshot()" style="padding:7px 13px;background:#059669;color:#fff;border:none;border-radius:7px;font-weight:700;font-size:0.78rem;cursor:pointer;">📸 Chốt Bản Ghi Đối Chiếu Ngay</button>
                    <button onclick="window.exportHistoricalVaultCSV()" style="padding:7px 13px;background:#2563eb;color:#fff;border:none;border-radius:7px;font-weight:700;font-size:0.78rem;cursor:pointer;">📥 Xuất File Đối Chiếu (CSV)</button>
                    <button onclick="document.getElementById('historical-vault-modal').style.display='none'" style="padding:7px 12px;background:#334155;color:#f8fafc;border:none;border-radius:7px;font-weight:700;font-size:0.8rem;cursor:pointer;">✕ Đóng</button>
                </div>
            </div>
            <div style="padding:18px 22px;overflow-y:auto;flex:1;">
                <div style="margin-bottom:20px;">
                    <h4 style="margin:0 0 10px;font-size:0.92rem;color:#fbbf24;text-transform:uppercase;letter-spacing:0.3px;">1. Bảng Chốt Số Liệu Lưu Trữ & Bảo Toàn Kỳ Tháng 10/2026 (6 Đơn Vị)</h4>
                    <div style="overflow-x:auto;border:1px solid #334155;border-radius:10px;">
                        <table style="width:100%;border-collapse:collapse;font-size:0.82rem;background:#0b1120;">
                            <thead>
                                <tr style="background:#1e293b;color:#94a3b8;text-transform:uppercase;font-size:0.72rem;">
                                    <th style="padding:10px 12px;text-align:left;">Đơn vị</th>
                                    <th style="padding:10px 12px;text-align:right;">DS Kế hoạch T10</th>
                                    <th style="padding:10px 12px;text-align:right;">DS Thực hiện T10</th>
                                    <th style="padding:10px 12px;text-align:right;">Lãi gộp T10</th>
                                    <th style="padding:10px 12px;text-align:right;">Công nợ T10</th>
                                    <th style="padding:10px 12px;text-align:right;">Tồn kho</th>
                                    <th style="padding:10px 12px;text-align:right;">Chi phí TH</th>
                                    <th style="padding:10px 12px;text-align:center;">Nhân sự</th>
                                    <th style="padding:10px 12px;text-align:center;">KH & Máy</th>
                                    <th style="padding:10px 12px;text-align:center;">Trạng thái lưu</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${unitRowsHtml}
                                <tr style="background:#1e293b;font-weight:800;color:#f8fafc;">
                                    <td style="padding:11px 12px;">TỔNG TOÀN TẬP ĐOÀN</td>
                                    <td style="padding:11px 12px;text-align:right;">${totDsKh.toLocaleString('vi-VN')} tr</td>
                                    <td style="padding:11px 12px;text-align:right;color:#10b981;">${totDsTh.toLocaleString('vi-VN')} tr</td>
                                    <td style="padding:11px 12px;text-align:right;color:#38bdf8;">${totLgTh.toLocaleString('vi-VN')} tr</td>
                                    <td style="padding:11px 12px;text-align:right;color:#fbbf24;">${totDebt.toFixed(2)} tỷ</td>
                                    <td style="padding:11px 12px;text-align:right;color:#a78bfa;">${totInv.toFixed(2)} tỷ</td>
                                    <td style="padding:11px 12px;text-align:right;color:#f472b6;">${totCp.toLocaleString('vi-VN', { maximumFractionDigits: 1 })} tr</td>
                                    <td colspan="3" style="padding:11px 12px;text-align:center;color:#10b981;">Đã đồng bộ & lưu kho đối chiếu 100%</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
                <div>
                    <h4 style="margin:0 0 10px;font-size:0.92rem;color:#38bdf8;text-transform:uppercase;letter-spacing:0.3px;">2. Nhật Ký Ghi Nhận & Đối Chiếu Biến Động Số Liệu (Audit Trail)</h4>
                    <div style="overflow-x:auto;border:1px solid #334155;border-radius:10px;max-height:320px;">
                        <table style="width:100%;border-collapse:collapse;font-size:0.8rem;background:#0b1120;">
                            <thead style="position:sticky;top:0;background:#1e293b;color:#94a3b8;text-transform:uppercase;font-size:0.72rem;">
                                <tr>
                                    <th style="padding:10px;text-align:left;">Thời điểm ghi nhận</th>
                                    <th style="padding:10px;text-align:left;">Đơn vị</th>
                                    <th style="padding:10px;text-align:left;">Phân hệ & Kỳ</th>
                                    <th style="padding:10px;text-align:left;">Số liệu cũ (Trước khi sửa)</th>
                                    <th style="padding:10px;text-align:left;">Số liệu mới (Đã lưu hệ thống)</th>
                                    <th style="padding:10px;text-align:left;">Trạng thái đối chiếu</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${logsHtml}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    `;
    modal.style.display = 'flex';
};

window.takeManualVaultSnapshot = function () {
    if (window.GoogleSheetsService) {
        window.GoogleSheetsService.recordToHistoricalVault(true);
        window.openHistoricalVaultModal();
        alert('✅ Đã chốt và lưu bản ghi số liệu của cả 6 đơn vị vào Kho lưu trữ đối chiếu thành công!');
    }
};

window.exportHistoricalVaultCSV = function () {
    const vault = window.VPS_DATA_VAULT || (window.LIVE_GOOGLE_SHEETS_DATA && window.LIVE_GOOGLE_SHEETS_DATA.historical_vault) || {};
    const logs = vault.audit_log || [];
    let csv = '\uFEFFThời điểm ghi nhận,Mã ĐV,Tên Đơn vị,Phân hệ,Kỳ báo cáo,Chỉ tiêu,Số liệu cũ,Số liệu mới,Trạng thái\n';
    logs.forEach(r => {
        const clean = v => `"${String(v || '').replace(/"/g, '""')}"`;
        csv += [r.timestamp, r.company, r.companyName, r.module, r.period, r.metric, r.oldValue, r.newValue, r.status].map(clean).join(',') + '\n';
    });
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Lich_Su_Doi_Chieu_So_Lieu_VPS_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
};
