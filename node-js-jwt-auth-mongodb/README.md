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

## ⚙️ Environment Configuration

Create a `.env` file in the **root directory** of the project and add the following variables:

```env
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/<db-name>?retryWrites=true&w=majority&appName=<app-name>
PORT=8080
JWT_SECRET=bezkoder-secret-key
HOST=10.20.40.253
```

> 🔒 **Note:** Replace `<username>`, `<password>`, `<cluster-url>`, `<db-name>`, and `<app-name>` with your actual MongoDB connection details. Do **not** commit real credentials to version control.

---

## 🚀 Start the Application

```bash
npm start
```

The application will start at the specified **HOST** and **PORT**.

---

## 📖 API Documentation

Once the server is running, navigate to:

```
http://<HOST>:<PORT>/api-docs/
```

This opens the **Swagger UI**, where you can explore and test the available APIs.

---

✅ You’re now ready to use the application!
