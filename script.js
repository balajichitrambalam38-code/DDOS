/* ==========================================================================
   Real-Time DDoS Detection & Mitigation System - JavaScript Engine
   Handles: Live Packet Stream, Chart.js Traffic Graph, Simulation Logic,
   Mitigation Actions, Alert Notifications & Viva Presentation Controls.
   ========================================================================== */

// --- Global Application State ---
const state = {
    isMonitoring: true,
    isAttackActive: false,
    totalPackets: 12450,
    normalTrafficPct: 98.4,
    suspiciousTrafficPct: 1.6,
    blockedIpCount: 3,
    currentPacketRate: 85, // pkts/sec
    trafficHistory: [45, 60, 55, 75, 80, 95, 70, 85, 90, 82],
    timeLabels: ['10:00:10', '10:00:15', '10:00:20', '10:00:25', '10:00:30', '10:00:35', '10:00:40', '10:00:45', '10:00:50', '10:00:55'],
    timerId: null
};

// Target IP Pool for realistic simulation
const normalIpPool = [
    '192.168.1.102', '192.168.1.115', '10.0.0.45', '172.16.0.12',
    '192.168.1.189', '10.0.0.88', '172.16.0.99', '192.168.1.50'
];
const attackerIpPool = [
    '45.33.32.156', '185.220.101.5', '103.21.244.0', '194.26.29.112'
];
const protocols = ['TCP', 'UDP', 'ICMP', 'HTTP', 'HTTPS'];

let trafficChart = null;

// --- Initialize App on DOM Load ---
document.addEventListener('DOMContentLoaded', () => {
    initChart();
    populateInitialTable();
    startMonitoringLoop();
    updateDashboardMetrics();
});

// --- Initialize Chart.js Traffic Graph ---
function initChart() {
    const ctx = document.getElementById('trafficChart').getContext('2d');
    
    trafficChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: state.timeLabels,
            datasets: [{
                label: 'Network Traffic Rate (Packets / sec)',
                data: state.trafficHistory,
                borderColor: '#00f2fe',
                backgroundColor: 'rgba(0, 242, 254, 0.12)',
                borderWidth: 2.5,
                fill: true,
                tension: 0.35,
                pointRadius: 4,
                pointHoverRadius: 6,
                pointBackgroundColor: '#00f2fe'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: { duration: 400 },
            scales: {
                x: {
                    grid: { color: 'rgba(30, 45, 74, 0.5)' },
                    ticks: { color: '#94a3b8', font: { family: 'JetBrains Mono', size: 11 } }
                },
                y: {
                    grid: { color: 'rgba(30, 45, 74, 0.5)' },
                    ticks: { color: '#94a3b8', font: { family: 'JetBrains Mono', size: 11 } },
                    suggestedMin: 0,
                    suggestedMax: 200
                }
            },
            plugins: {
                legend: {
                    labels: { color: '#f1f5f9', font: { family: 'Inter', size: 12 } }
                },
                tooltip: {
                    backgroundColor: '#131c31',
                    titleColor: '#00f2fe',
                    bodyColor: '#f1f5f9',
                    borderColor: '#1e2d4a',
                    borderWidth: 1
                }
            }
        }
    });
}

// --- Dynamic Table Logic ---
function populateInitialTable() {
    const tbody = document.getElementById('trafficTableBody');
    tbody.innerHTML = '';
    
    const initialRows = [
        { time: getTimeString(-20), src: '192.168.1.102', dst: '10.0.0.1 (Web Server)', proto: 'TCP', size: '54 Bytes', rate: 45, status: 'NORMAL' },
        { time: getTimeString(-15), src: '192.168.1.115', dst: '10.0.0.1 (Web Server)', proto: 'HTTP', size: '320 Bytes', rate: 60, status: 'NORMAL' },
        { time: getTimeString(-10), src: '10.0.0.45', dst: '10.0.0.1 (Web Server)', proto: 'HTTPS', size: '512 Bytes', rate: 85, status: 'NORMAL' },
        { time: getTimeString(-5), src: '45.33.32.156', dst: '10.0.0.1 (Web Server)', proto: 'SYN', size: '64 Bytes', rate: 210, status: 'SUSPICIOUS' }
    ];

    initialRows.forEach(row => addRowToTable(row, false));
}

function addRowToTable(data, prepend = true) {
    const tbody = document.getElementById('trafficTableBody');
    const tr = document.createElement('tr');
    
    let badgeClass = 'badge-normal';
    if (data.status === 'SUSPICIOUS') badgeClass = 'badge-suspicious';
    if (data.status === 'DDoS ATTACK' || data.status === 'BLOCKED') badgeClass = 'badge-attack';

    tr.innerHTML = `
        <td>${data.time}</td>
        <td>${data.src}</td>
        <td>${data.dst}</td>
        <td>${data.proto}</td>
        <td>${data.size}</td>
        <td><strong>${data.rate}</strong></td>
        <td><span class="table-badge ${badgeClass}">${data.status}</span></td>
    `;

    if (prepend) {
        tbody.insertBefore(tr, tbody.firstChild);
        if (tbody.children.length > 8) {
            tbody.removeChild(tbody.lastChild);
        }
    } else {
        tbody.appendChild(tr);
    }
}

// --- Live Traffic Simulation Loop ---
function startMonitoringLoop() {
    if (state.timerId) clearInterval(state.timerId);
    
    state.timerId = setInterval(() => {
        if (!state.isMonitoring) return;

        let rate = 0;
        let ip = '';
        let proto = '';
        let status = 'NORMAL';
        let size = Math.floor(Math.random() * 400) + 60 + ' Bytes';

        if (state.isAttackActive) {
            // DDoS Attack Simulation metrics
            rate = Math.floor(Math.random() * 400) + 900; // 900-1300 pkts/sec
            ip = attackerIpPool[Math.floor(Math.random() * attackerIpPool.length)];
            proto = Math.random() > 0.5 ? 'SYN Flood' : 'UDP Flood';
            status = 'DDoS ATTACK';
            size = '64 Bytes (Malformed)';
            state.totalPackets += Math.floor(Math.random() * 150) + 100;
        } else {
            // Normal Traffic metrics
            rate = Math.floor(Math.random() * 50) + 60; // 60-110 pkts/sec
            ip = normalIpPool[Math.floor(Math.random() * normalIpPool.length)];
            proto = protocols[Math.floor(Math.random() * protocols.length)];
            status = 'NORMAL';
            state.totalPackets += Math.floor(Math.random() * 12) + 5;
        }

        state.currentPacketRate = rate;
        
        // Push to Chart
        const timeNow = getTimeString(0);
        updateGraph(timeNow, rate);

        // Add row to table
        addRowToTable({
            time: timeNow,
            src: ip,
            dst: '10.0.0.1 (Web Server)',
            proto: proto,
            size: size,
            rate: rate,
            status: status
        });

        updateDashboardMetrics();

    }, 1500);
}

// --- Chart Update Helper ---
function updateGraph(label, newValue) {
    if (!trafficChart) return;

    trafficChart.data.labels.push(label);
    trafficChart.data.datasets[0].data.push(newValue);

    if (trafficChart.data.labels.length > 12) {
        trafficChart.data.labels.shift();
        trafficChart.data.datasets[0].data.shift();
    }

    if (state.isAttackActive) {
        trafficChart.data.datasets[0].borderColor = '#ef4444';
        trafficChart.data.datasets[0].backgroundColor = 'rgba(239, 68, 68, 0.2)';
        trafficChart.data.datasets[0].pointBackgroundColor = '#ef4444';
    } else {
        trafficChart.data.datasets[0].borderColor = '#00f2fe';
        trafficChart.data.datasets[0].backgroundColor = 'rgba(0, 242, 254, 0.12)';
        trafficChart.data.datasets[0].pointBackgroundColor = '#00f2fe';
    }

    trafficChart.update();
}

// --- Update Dashboard Numbers ---
function updateDashboardMetrics() {
    document.getElementById('metricTotalPackets').innerText = state.totalPackets.toLocaleString();
    document.getElementById('metricNormalTraffic').innerText = state.normalTrafficPct + '%';
    document.getElementById('metricSuspiciousTraffic').innerText = state.suspiciousTrafficPct + '%';
    document.getElementById('metricBlockedIPs').innerText = state.blockedIpCount;
}

// --- User Interaction & Control Handlers ---

// 1. Toggle Monitoring
function toggleMonitoring() {
    state.isMonitoring = !state.isMonitoring;
    const btnText = document.getElementById('monitorBtnText');
    const btn = document.getElementById('btnStartMonitoring');

    if (state.isMonitoring) {
        btnText.innerText = 'Pause Monitoring';
        btn.innerHTML = `<i class="fa-solid fa-pause"></i> <span id="monitorBtnText">Pause Monitoring</span>`;
        showToast('Monitoring resumed in real-time mode', 'info');
    } else {
        btnText.innerText = 'Start Monitoring';
        btn.innerHTML = `<i class="fa-solid fa-play"></i> <span id="monitorBtnText">Start Monitoring</span>`;
        showToast('Packet sniffing stream paused', 'warning');
    }
}

// 2. Simulate Normal Traffic
function simulateNormalTraffic() {
    state.isAttackActive = false;
    state.normalTrafficPct = 98.4;
    state.suspiciousTrafficPct = 1.6;

    // Update Status Badge
    const badge = document.getElementById('systemStatusBadge');
    const badgeText = document.getElementById('systemStatusText');
    badge.className = 'status-badge status-normal';
    badgeText.innerText = 'NORMAL TRAFFIC';

    // Update Detection Badges
    document.getElementById('badgeNormal').classList.add('active');
    document.getElementById('badgeSuspicious').classList.remove('active');
    document.getElementById('badgeAttack').classList.remove('active');

    // Add Alert Log
    addAlertLog('Normal Traffic Restored', 'Green', 'Traffic volume within baseline parameters (60-120 pkts/sec).');
    showToast('System returned to Normal Traffic state', 'success');

    updateDashboardMetrics();
}

// 3. Simulate DDoS Attack
function simulateDDoSAttack() {
    state.isAttackActive = true;
    state.normalTrafficPct = 24.5;
    state.suspiciousTrafficPct = 75.5;
    state.totalPackets += 5000;

    // Update Status Badge
    const badge = document.getElementById('systemStatusBadge');
    const badgeText = document.getElementById('systemStatusText');
    badge.className = 'status-badge status-attack';
    badgeText.innerText = 'DDoS ATTACK DETECTED';

    // Update Detection Badges
    document.getElementById('badgeNormal').classList.remove('active');
    document.getElementById('badgeSuspicious').classList.remove('active');
    document.getElementById('badgeAttack').classList.add('active');

    // Add Red Alert Log
    const targetIp = '45.33.32.156';
    addAlertLog('DDoS Attack Detected', 'Red', `High volume SYN flood anomaly detected from source IP: ${targetIp} (1,250 pkts/sec).`);
    
    // Auto populate mitigation input
    document.getElementById('targetIpInput').value = targetIp;

    // Show Alert Toasts
    showToast('ALERT: High packet rate DDoS attack detected!', 'danger');
    
    setTimeout(() => {
        showToast(`Automated Action: Malicious IP ${targetIp} auto-quarantined. Click Block IP to confirm firewall rule.`, 'warning');
    }, 1200);

    updateDashboardMetrics();
}

// --- Mitigation Action Handler ---
function executeMitigation(type) {
    const ipInput = document.getElementById('targetIpInput');
    const ip = ipInput.value.trim() || '45.33.32.156';

    if (type === 'block') {
        showToast(`IP blocked successfully: ${ip}`, 'danger');
        addAlertLog('IP Blocked Successfully', 'Red', `Firewall rule applied: DROP all packets from ${ip}`);
        addBlockedIpToList(ip, 'Volumetric DDoS');
        state.blockedIpCount++;
        updateDashboardMetrics();

    } else if (type === 'ratelimit') {
        showToast(`Rate Limit applied to ${ip} (Max 50 pkts/sec)`, 'warning');
        addAlertLog('Rate Limit Active', 'Orange', `Bandwidth throttling active for ${ip}`);

    } else if (type === 'filter') {
        showToast(`Traffic Inspection Filter activated for ${ip}`, 'info');
        addAlertLog('Traffic Filter Enabled', 'Green', `Deep packet inspection (DPI) rule engaged for malformed SYN flags.`);

    } else if (type === 'unblock') {
        showToast(`IP unblocked successfully: ${ip}`, 'success');
        addAlertLog('IP Unblocked', 'Green', `Firewall rule removed for IP ${ip}`);
        removeBlockedIpFromList(ip);
    }
}

// --- Active Blocked List Helpers ---
function addBlockedIpToList(ip, reason) {
    const ul = document.getElementById('blockedIpList');
    
    // Prevent duplicate entry
    const existing = Array.from(ul.querySelectorAll('li span:first-child')).find(el => el.innerText === ip);
    if (existing) return;

    const li = document.createElement('li');
    li.innerHTML = `
        <span>${ip}</span>
        <span class="badge-red">${reason}</span>
        <button class="btn-sm" onclick="removeBlockedIp(this, '${ip}')">Unblock</button>
    `;
    ul.insertBefore(li, ul.firstChild);
}

function removeBlockedIp(button, ip) {
    const li = button.parentElement;
    li.remove();
    if (state.blockedIpCount > 0) state.blockedIpCount--;
    updateDashboardMetrics();
    showToast(`IP unblocked successfully: ${ip}`, 'success');
    addAlertLog('IP Firewall Rule Cleared', 'Green', `IP ${ip} removed from mitigation blocklist.`);
}

function removeBlockedIpFromList(ip) {
    const ul = document.getElementById('blockedIpList');
    const items = ul.querySelectorAll('li');
    items.forEach(li => {
        if (li.querySelector('span:first-child').innerText === ip) {
            li.remove();
            if (state.blockedIpCount > 0) state.blockedIpCount--;
            updateDashboardMetrics();
        }
    });
}

// --- Alerts Log Helper ---
function addAlertLog(title, color, desc) {
    const container = document.getElementById('alertsLog');
    const div = document.createElement('div');
    
    let colorClass = 'alert-green';
    let iconClass = 'fa-circle-info';

    if (color === 'Orange') {
        colorClass = 'alert-orange';
        iconClass = 'fa-triangle-exclamation';
    } else if (color === 'Red') {
        colorClass = 'alert-red';
        iconClass = 'fa-skull-crossbones';
    }

    div.className = `alert-item ${colorClass}`;
    div.innerHTML = `
        <div class="alert-icon"><i class="fa-solid ${iconClass}"></i></div>
        <div class="alert-content">
            <div class="alert-title">${title}</div>
            <div class="alert-time">${getTimeString(0)}</div>
            <div class="alert-desc">${desc}</div>
        </div>
    `;

    container.insertBefore(div, container.firstChild);
}

function clearAlerts() {
    const container = document.getElementById('alertsLog');
    container.innerHTML = `
        <div class="alert-item alert-green">
            <div class="alert-icon"><i class="fa-solid fa-circle-info"></i></div>
            <div class="alert-content">
                <div class="alert-title">Alert Log Cleared</div>
                <div class="alert-time">${getTimeString(0)}</div>
                <div class="alert-desc">System listening for new events.</div>
            </div>
        </div>
    `;
    showToast('Alert log cleared', 'info');
}

// --- Toast Notification Helper ---
function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    
    let icon = 'fa-circle-info';
    let toastClass = 'toast-info';
    
    if (type === 'success') { icon = 'fa-circle-check'; toastClass = 'toast-success'; }
    if (type === 'danger') { icon = 'fa-triangle-exclamation'; toastClass = 'toast-danger'; }
    if (type === 'warning') { icon = 'fa-circle-exclamation'; toastClass = 'toast-warning'; }

    toast.className = `toast ${toastClass}`;
    toast.innerHTML = `<i class="fa-solid ${icon}"></i> <span>${message}</span>`;
    
    container.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(10px)';
        toast.style.transition = 'all 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 3500);
}

// --- Viva Modal Handlers ---
function openVivaModal() {
    document.getElementById('vivaModal').style.display = 'flex';
}

function closeVivaModal() {
    document.getElementById('vivaModal').style.display = 'none';
}

// Close modal when clicking outside box
window.onclick = function(event) {
    const modal = document.getElementById('vivaModal');
    if (event.target === modal) {
        modal.style.display = 'none';
    }
};

// --- Time Helper Function ---
function getTimeString(offsetSeconds = 0) {
    const d = new Date(Date.now() + offsetSeconds * 1000);
    const hrs = String(d.getHours()).padStart(2, '0');
    const mins = String(d.getMinutes()).padStart(2, '0');
    const secs = String(d.getSeconds()).padStart(2, '0');
    return `${hrs}:${mins}:${secs}`;
}
