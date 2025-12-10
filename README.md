# CivicLink: AI-Powered Civic Issue Reporting & Resolution System

A modern civic engagement platform that enables citizens to report issues easily while empowering workers and administrators with real-time task management. CivicLink uses **AI, geolocation, and automated notifications** to create a transparent and efficient civic reporting system.

---

## 🌍 Problem Statement
Communities everywhere face challenges like potholes, broken streetlights, garbage collection delays, or water supply problems. Traditional reporting systems are fragmented and inefficient, leading to:  
- ❌ **No single reporting channel** – Citizens don’t know whom to contact.  
- ❌ **Poor tracking** – No visibility into issue progress.  
- ❌ **Delayed resolutions** – Workers lack clear prioritization.  
- ❌ **Accountability gaps** – No way to measure response and resolution times.  

---

## ✅ The CivicLink Solution
CivicLink introduces a **multi-channel AI-driven platform** that makes issue reporting seamless and resolution transparent.  

### Workflow
1. **Citizen Reports Issue**  
   - Citizens interact with a **chatbot** (text or voice).  
   - Voice reports are converted to text automatically.  
   - Citizens can attach images and descriptions.  

2. **AI Analysis (Gemini)**  
   - **Gemini AI** analyzes the text and image.  
   - Determines **severity level** (Low, Medium, High).  
   - Suggests the **worker role/team** responsible.  

3. **Backend Processing**  
   - Flask backend stores issues in **MongoDB Atlas**.  
   - Issues are assigned to workers **based on priority & role**.  

4. **Geolocation API**  
   - User’s location is captured automatically.  
   - Workers receive the location for **navigation** to the issue site.  

5. **Worker Dashboard**  
   - Workers use a **React dashboard** to view and manage assigned issues.  
   - They can update the status (“In Progress”, “Resolved”).  

6. **Citizen Notifications**  
   - Citizens receive **email notifications** at every stage.  

7. **Escalation to Admin**  
   - If an issue remains unresolved for **48 hours**, it is **automatically escalated** to the administrator for further action.  

---

## ✨ Key Features

### For Citizens
- 🎙️ **Voice-to-Text Reporting** – Report issues by speaking.  
- 🖼️ **Image + Description Upload** – Provide more context.  
- 🤖 **AI-Powered Analysis** – Severity & responsible worker auto-detected.  
- 📧 **Email Notifications** – Stay updated on progress.  
- 📍 **Geo-tagging** – Location captured automatically.  
- ⏱️ **Accountability** – Issues escalated if not resolved in 48 hours.  

### For Workers
- 📋 **Priority-Based Task List** – Auto-assigned based on severity & role.  
- 🗺️ **Navigation with Geolocation** – Direct routes to issue locations.  
- ⚡ **Quick Updates** – Change issue status in one click.  

### For Administrators
- 📊 **Centralized Dashboard** – Monitor all reported issues.  
- 🧠 **AI-Driven Assignment** – Smart allocation of tasks.  
- 📈 **Analytics** – Track performance, hotspots, and resolution times.  
- 🚨 **Escalation Alerts** – Notified when an issue is unresolved for 48+ hours.  

---

## 🛠️ Technology Stack

| Category   | Technology / Service |
|------------|----------------------|
| **Backend** | Python 3, Flask, Flask-CORS |
| **Frontend** | React.js (Vite), Axios, Bootstrap |
| **Database** | MongoDB Atlas (PyMongo) |
| **AI Integration** | Gemini API (for text & image analysis) |
| **Services** | Google Geolocation API (user location), SMTP/SendGrid (Email) |

---

## ⚙️ Setup & Installation

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/civiclink.git
cd civiclink
```
### 2. Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate   # On Windows use venv\Scripts\activate
pip install -r requirements.txt
```
### 3. .env setup

Create a .env file in backend/ with:
```
MONGO_URI=your_mongodb_connection
GEMINI_API_KEY=your_gemini_api_key
EMAIL_HOST=smtp.yourprovider.com
EMAIL_PORT=587
EMAIL_USER=your_email@example.com
EMAIL_PASS=your_email_password
GEOLOCATION_API_KEY=your_geolocation_api_key
ESCALATION_HOURS=48
```
### 4. run backend in backend directory
Start the server:
```bash
.\venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

### 5. Run Frontend in frontend directory
```bash
cd frontend
npm install
npm run dev
```
