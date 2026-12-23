# Practical 2 — Windows Host to Kali Linux VM Communication

**Roll No:** C065  
**Practical Report:** [C065 - cloud prac2.docx](./C065%20-%20cloud%20prac2.docx)

## Overview
Demonstrates host-to-guest networking between a Windows host and a Kali Linux VM running in Oracle VirtualBox using NAT Port Forwarding (`127.0.0.1:9090` -> `10.0.2.15:5000`), across three stages:

1. **Basic HTTP Verification (`index.html`):** Serving a test page (`Hello from Linux VM`) over Python's built-in HTTP server.
2. **File Upload & GUI Execution (`file_upload_server.py` & `uploads/gui2.py`):** Uploading a Tkinter Python script from Windows to `~/vmapp/uploads` on Kali Linux and launching the GUI on the VM.
3. **Remote Command Runner (`uploads/runner2_linux.py`):** Executing Kali Linux shell commands (`ls -l`) from the Windows browser via `POST /run` and rendering live output.

## VirtualBox NAT Port Forwarding Rule
| Name | Protocol | Host IP | Host Port | Guest IP | Guest Port |
|---|---|---|---|---|---|
| Rule 1 | TCP | *(blank)* | `9090` | `10.0.2.15` | `5000` |

## Folder Structure
```text
prac-2-vm-communication/
├── C065 - cloud prac2.docx
├── README.md
├── index.html
├── file_upload_server.py
└── uploads/
    ├── gui2.py
    └── runner2_linux.py
```

## How to Run (Inside Kali Linux VM)

### 1. Test Port Forwarding (`index.html`)
```bash
cd ~/vmapp
python3 -m http.server 5000 --bind 0.0.0.0
```
Open `http://127.0.0.1:9090` on Windows -> displays **Hello from Linux VM**.

### 2. File Upload Server & Run Uploaded GUI
```bash
cd ~/vmapp
python3 file_upload_server.py
```
Upload `gui2.py` from `http://127.0.0.1:9090`, then run inside Kali:
```bash
cd ~/vmapp/uploads
ls -l
python3 gui2.py
```

### 3. Remote Command Execution Server
```bash
python3 ~/vmapp/uploads/runner2_linux.py
```
Open `http://127.0.0.1:9090` on Windows, enter `ls -l`, and click **Run in Linux**.
