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

Open **two terminals**:

### Terminal 1 – Start the Server  
```bash
PORT=5000 node index.js
```

### Terminal 2 – Start the Socket Client  
```bash
PORT=5000 node socket-client.js
```

---
