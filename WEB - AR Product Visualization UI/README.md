# AR Product Visualization UI

This is a premium web-based AR Product Visualization UI mapped from the native Android app, using React/Vite (frontend) and Django/DRF (backend).

## How to Run the Application (Step-by-Step)

The application consists of two separate processes: the **Django API Backend** (Port 8000) and the **React Vite Frontend** (Port 5173). Both must be running in separate terminals!

> [!NOTE]
> **No XAMPP or Apache required**: You do **NOT** need XAMPP, Apache, PHP, or MySQL. Django and Vite include their own built-in development web servers and SQLite database. Keep XAMPP turned off.

### 1. Terminal 1: Start the Backend (Django API)
Open your first terminal window and execute:
```bash
cd ar_backend
python manage.py migrate
python manage.py runserver 0.0.0.0:8000
```
*Note: Using `0.0.0.0:8000` binds Django to all network interfaces so both laptop and mobile devices can connect.*

### 2. Terminal 2: Start the Frontend (React / Vite)
Open a **second** terminal window and execute:
```bash
npm install
npm run dev -- --host
```
*Note: The `--host` flag exposes the app over Wi-Fi for mobile testing.*

---

## Troubleshooting Mobile LAN Connections

If your mobile screen loads but says **"Backend is offline"**:
1. **Host Binding**: Ensure you ran the backend with `python manage.py runserver 0.0.0.0:8000`. If you run without `0.0.0.0`, Django only listens on `127.0.0.1` (localhost), which blocks your mobile phone.
2. **Same Wi-Fi Network**: Ensure both your laptop and mobile phone are connected to the exact same Wi-Fi/local network.
3. **Windows Firewall Block**: Windows Defender Firewall often blocks incoming connections on ports `8000` (Django) and `5173` (Vite) from other devices. To fix this:
   - Search for **"Allow an app through Windows Firewall"** in your laptop's Start menu.
   - Ensure **Node.js** (for Vite) and **Python** (for Django) have both **Private** and **Public** checkboxes checked.
   - Alternatively, add an inbound port rule in Windows Firewall settings for TCP ports `8000` and `5173`.