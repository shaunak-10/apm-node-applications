# Project Setup Guide  

This document provides step-by-step instructions to clone, configure, and run the project locally.  

---

## 📥 Clone the Repository  

```bash
git clone <repository_url>
cd <project_directory>
```

---

## 📦 Install Dependencies  

```bash
npm install
```

---

## 🚀 Run the Project  

Open **terminal**:

### Start the Server  
```bash
PORT=5000 node index.js
```

---

## 📡 API Usage  

Below are the available endpoints:  

- **GET /** → Hello world  
- **GET /api** → Delayed response  
- **GET /error** → Force error  
- **GET /calculation** → CPU heavy task  
- **GET /file-ops** → File operations  
- **GET /external** → External API call  
- **GET /complex-operation** → Multiple async tasks  
- **GET /microservice-simulation** → Fake microservices  

---
