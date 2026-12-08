# Real-Time DDoS Attack Detection and Mitigation System Using Network Traffic Analysis

**3rd-Year College Mini-Project Demonstration App**

---

## 📌 Project Overview
This project is a web-based dashboard and simulation framework designed to demonstrate real-time network traffic analysis, automated DDoS attack detection (using packet thresholding & Machine Learning principles), and proactive mitigation techniques such as IP blocking and rate limiting.

---

## 🚀 How to Run the Demonstration

### Option 1: Standalone Browser Launch (Zero Installation Needed)
Simply open `index.html` in any web browser (Google Chrome, Microsoft Edge, Firefox):
- Double click `index.html` or drag and drop it into your browser window.
- All dynamic features, table stream, Chart.js graph, simulation buttons, and mitigation controls work instantly out of the box!

### Option 2: Python Flask Backend (Optional Full-Stack Mode)
1. Ensure Python 3.8+ is installed on your machine.
2. Install Flask:
   ```bash
   pip install flask
   ```
3. Run the backend server:
   ```bash
   python app.py
   ```
4. Open `http://127.0.0.1:5000` in your web browser.

---

## 📑 Pages / Sections Included

1. **Dashboard:** Displays project title, system status badge (NORMAL vs DDoS ATTACK DETECTED), and stat cards (Total Packets, Normal Traffic %, Suspicious Traffic %, Blocked IPs count).
2. **Live Traffic:** Real-time stream table displaying Timestamp, Source IP, Destination IP, Protocol, Packet Size, Packet Rate, and Status.
3. **DDoS Detection:** Live line chart powered by **Chart.js** showing packet rate spikes and threshold breaches with status indicators.
4. **Mitigation Panel:** Interactive action controls to `Block IP`, `Rate Limit`, `Filter Traffic`, and `Unblock IP`, accompanied by an Active Blocklist.
5. **Security Alerts Log:** Real-time log entries color-coded by severity: Green (Info), Orange (Warning / Suspicious), and Red (Critical DDoS Attack).
6. **System Workflow:** Visual step-by-step pipeline diagram (Network Traffic → Packet Sniffing → Feature Extraction → DDoS Detection → Mitigation).
7. **System Modules:** 5 clean explanatory cards detailing Sniffing, Feature Extraction, Classification, Mitigation Engine, and Dashboard Reporting.
8. **Technology Stack:** Clean summary of core tools (Python, Scapy, Pandas, NumPy, Scikit-learn, Flask, Chart.js, SQLite).
9. **Viva Guide:** Integrated modal popup containing quick Q&A and step-by-step presentation checklist for your project evaluation.

---

## 💡 Viva Presentation Checklist & Step-by-Step Demo Guide

1. **Introduction:** State the project title: *"Real-Time DDoS Attack Detection and Mitigation System Using Network Traffic Analysis"*. Explain that volumetric DDoS attacks overwhelm web servers, necessitating real-time packet inspection and automated mitigation.
2. **Baseline Demonstration:** Point out the **Dashboard** cards and **Live Traffic** table updating under normal traffic (~60-100 packets/sec).
3. **Simulate Attack:** Click **`Simulate DDoS Attack`**. Highlight:
   - System Status badge changing to **"DDoS ATTACK DETECTED"** (Red alert).
   - Traffic graph spiking dramatically above normal thresholds.
   - Red alert banner appearing in the Security Alerts log.
   - Malicious IP (`45.33.32.156`) flagged as suspicious.
4. **Demonstrate Mitigation:** Click **`Block IP`** in the Mitigation panel:
   - Observe message: *"IP blocked successfully."*
   - Point out the IP added to the **Active Firewall Blocklist**.
   - Note the increment in the **Blocked IPs** stat card.
5. **System Recovery:** Click **`Simulate Normal Traffic`** to show system recovery back to baseline status.

---

## 🛠️ Technology Stack & Role in Real Implementation
- **Python & Scapy:** For sniffing raw socket packets and parsing IP/TCP/UDP headers.
- **Pandas & NumPy:** For aggregating flow window statistics (Packet Arrival Rate, SYN/ACK ratios).
- **Scikit-Learn:** For training Random Forest / Decision Tree classifiers on labeled traffic data.
- **Flask:** Lightweight API server bridging Python detection logic with the frontend interface.
- **Chart.js & JS:** For dynamic client-side metric visualization and user controls.
- **SQLite:** For logging historical attack incidents and active blocked IP persistence.
