# 🌾 AgriSmart — Full-Stack Agriculture Service-Coordination Platform

AgriSmart is a complete, scalable full-stack web platform designed to connect farmers, consumers, agri shops, equipment providers, service providers, and delivery partners through **centralized AgriSmart coordination**.

## 🚨 Core Architectural Principle: No Direct User-to-User Connection

AgriSmart acts as the **central service coordination layer**. Users submit requests through AgriSmart, which are processed, verified, and routed by the AgriSmart Service Team to verified local providers. Personal contact details are protected, and all status updates flow transparently through AgriSmart.

```text
USER (Farmer / Consumer) ──► AGRISMART SERVICE TEAM ──► VERIFIED PROVIDER ──► AGRISMART ──► USER
```

## 👥 Platform User Roles

1. 👨🌾 **Farmer**: Access Mandi prices, fertilizers, equipment rentals, farm services, AI crop recommendation, AI disease detection, crop selling assistance, and district support numbers.
2. 🛒 **Consumer**: Purchase fresh produce and agricultural products directly through AgriSmart coordination.
3. 🏪 **Agri Shop**: Supply verified seeds, fertilizers, pesticides, and farming tools.
4. 🚜 **Equipment Provider**: Offer tractors, harvesters, drones, rotavators, and sprayers.
5. 🛠️ **Service Provider**: Offer soil testing, drone spraying, pest control, harvesting, and farm maintenance.
6. 🚚 **Delivery Partner**: Transport products, inputs, and produce with status tracking.
7. 👨💼 **Admin / AgriSmart Service Team**: Central management panel for user verification, request routing, catalog approval, district support, and analytics.

## 🏗️ Project Structure

```text
agrismart/
├── backend/       # Node.js + Express + MongoDB + JWT + REST API
├── frontend/      # React + Vite + TypeScript + Tailwind CSS (Mobile-First Farmer/User Portal)
├── admin/         # React + Vite + TypeScript + Tailwind CSS (AgriSmart Admin & Service Team Portal)
└── README.md
```

## 🚀 Quick Start

### 1. Backend Setup
```bash
cd backend
npm install
npm run seed  # Populate location hierarchy, fertilizers, equipment, mandi data, test accounts
npm run dev   # Runs backend server on port 5000
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev   # Runs main AgriSmart web app on port 5173
```

### 3. Admin Panel Setup
```bash
cd admin
npm install
npm run dev   # Runs AgriSmart Admin portal on port 5174
```

## 🔐 Credentials & Environment Setup

Copy `.env.example` to `.env` in `backend/` and configure environment variables as needed.
