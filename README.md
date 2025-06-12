# PIM - Machinarium

> **Bilgiyi Yönetin, Başarıyı Yakalayın: Rakiplerinizden Fark Yaratın!**

This project is a **Next.js** frontend application developed for **PIM - Machinarium**, designed to offer a clean and performant user experience for managing structured data and improving operational success.

---

## 🚀 Project Setup

### Prerequisites

Make sure you have the following installed:

- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- [npm](https://www.npmjs.com/) (v9+ recommended)

Clone the repository and install dependencies:

```bash
git clone https://github.com/themachinarium/pim-fe
cd pim-fe
npm install --legacy-peer-deps
```

---

## 📦 Available Scripts

In the project directory, you can run:

### `npm run dev`

Runs the app in development mode.  
Open [http://localhost:3000](http://localhost:3000) to view it in your browser.

### `npm run build`

Builds the app for production to the `.next` folder.  
It bundles React in production mode and optimizes the build for best performance.

### `npm run start`

Starts the production build locally.  
Use this after running `npm run build`.

### `npm run lint`

Runs ESLint to check for code style issues and potential errors.


---

## 📡 Deployment Instructions

This project is deployed manually via SSH on a remote server.

### 🔐 Server Info

- **IP:** `165.227.175.42`
- **Username:** `root`
- **Directory:** `/var/www/pim-fe`

### 🚀 Deploy Steps

```bash
ssh root@165.227.175.42
# Password: 123456SSa**a

cd /var/www/pim-fe
git pull (if required)
npm install --legacy-peer-deps (if required)
npm run build
pm2 restart all
```

The application will be live and served via PM2.



---

## 🔐 Environment Variables

The project uses the following environment variable:

```env
NEXT_PUBLIC_API_BASE_URL=https://pim-api.machinarium.dev/v1
```

Ensure this variable is set correctly in your `.env` file for the application to connect to the backend API.


---

## ✅ Production Checklist

- [x] Environment variables configured
- [x] PM2 is set up for process management
- [x] `build` and `start` scripts are working correctly
- [x] Server file permissions are properly set

---

## 📬 Contact

For any issues or support, please contact the Machinarium development team.
