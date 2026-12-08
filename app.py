"""
Real-Time DDoS Attack Detection and Mitigation System
Python Flask Backend Service for College Mini-Project Demonstration
"""

from flask import Flask, jsonify, render_template, request, send_from_directory
import time
import random
import os

app = Flask(__name__, static_folder='.', static_url_path='')

# Global System State
system_state = {
    "status": "NORMAL",
    "total_packets": 12450,
    "normal_traffic_pct": 98.4,
    "suspicious_traffic_pct": 1.6,
    "blocked_ips": ["198.51.100.42", "203.0.113.19", "192.0.2.88"],
    "packet_rate": 85,
    "is_attack_simulated": False
}

@app.route('/')
def index():
    """Serve main dashboard index.html page."""
    return send_from_directory('.', 'index.html')

@app.route('/<path:path>')
def static_files(path):
    """Serve static CSS, JS, and asset files."""
    return send_from_directory('.', path)

@app.route('/api/status', methods=['GET'])
def get_status():
    """API Endpoint: Return current system status metrics."""
    return jsonify(system_state)

@app.route('/api/traffic/live', methods=['GET'])
def get_live_traffic():
    """
    API Endpoint: Simulate real-time packet sniffing (Scapy integration point).
    Returns mock live traffic metrics.
    """
    if system_state["is_attack_simulated"]:
        rate = random.randint(900, 1400)
        status = "DDoS ATTACK"
        src_ip = random.choice(["45.33.32.156", "185.220.101.5", "103.21.244.0"])
        protocol = random.choice(["SYN Flood", "UDP Flood"])
        size = "64 Bytes (Malformed)"
    else:
        rate = random.randint(50, 110)
        status = "NORMAL"
        src_ip = random.choice(["192.168.1.102", "192.168.1.115", "10.0.0.45", "172.16.0.12"])
        protocol = random.choice(["TCP", "HTTP", "HTTPS", "ICMP"])
        size = f"{random.randint(64, 512)} Bytes"

    system_state["total_packets"] += random.randint(10, 100) if system_state["is_attack_simulated"] else random.randint(2, 10)
    system_state["packet_rate"] = rate

    packet_data = {
        "timestamp": time.strftime("%H:%M:%S"),
        "source_ip": src_ip,
        "destination_ip": "10.0.0.1 (Web Server)",
        "protocol": protocol,
        "packet_size": size,
        "packet_rate": rate,
        "status": status
    }

    return jsonify(packet_data)

@app.route('/api/simulate/ddos', methods=['POST'])
def trigger_ddos_simulation():
    """API Endpoint: Trigger DDoS Attack State."""
    system_state["status"] = "DDoS ATTACK DETECTED"
    system_state["is_attack_simulated"] = True
    system_state["normal_traffic_pct"] = 24.5
    system_state["suspicious_traffic_pct"] = 75.5
    return jsonify({
        "message": "DDoS Attack Simulated Successfully",
        "alert": "High Volume SYN Flood Anomaly Detected from 45.33.32.156",
        "state": system_state
    })

@app.route('/api/simulate/normal', methods=['POST'])
def trigger_normal_simulation():
    """API Endpoint: Trigger Normal Traffic State."""
    system_state["status"] = "NORMAL"
    system_state["is_attack_simulated"] = False
    system_state["normal_traffic_pct"] = 98.4
    system_state["suspicious_traffic_pct"] = 1.6
    return jsonify({
        "message": "Normal Traffic Restored",
        "state": system_state
    })

@app.route('/api/mitigate/block', methods=['POST'])
def block_ip():
    """API Endpoint: Execute IP Blocking Mitigation Rule."""
    data = request.get_json() or {}
    ip = data.get('ip', '45.33.32.156')
    
    if ip not in system_state["blocked_ips"]:
        system_state["blocked_ips"].append(ip)

    return jsonify({
        "status": "success",
        "message": f"IP blocked successfully: {ip}",
        "action": "DROP all packets from source IP",
        "blocked_ips": system_state["blocked_ips"]
    })

@app.route('/api/mitigate/unblock', methods=['POST'])
def unblock_ip():
    """API Endpoint: Remove IP from blocklist."""
    data = request.get_json() or {}
    ip = data.get('ip', '')
    
    if ip in system_state["blocked_ips"]:
        system_state["blocked_ips"].remove(ip)

    return jsonify({
        "status": "success",
        "message": f"IP unblocked successfully: {ip}",
        "blocked_ips": system_state["blocked_ips"]
    })

if __name__ == '__main__':
    print("=" * 65)
    print("  Real-Time DDoS Attack Detection & Mitigation System")
    print("  College Mini-Project Flask Backend Running on http://127.0.0.1:5000")
    print("=" * 65)
    app.run(debug=True, host='0.0.0.0', port=5000)
