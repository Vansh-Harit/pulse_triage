# PulseTriage AI 🏥🚀

Autonomous Emergency Triage, Resource Allocation, and Clinical Dispatch System.

## Overview
PulseTriage AI is an intelligent medical dispatch platform designed to eliminate ER intake bottlenecks. By leveraging the ultra-fast Groq LLM, deterministic n8n orchestration, and a secure Vercel frontend, PulseTriage autonomously categorizes incoming patients, assigns them a clinical urgency score, and instantly routes them to the most appropriate, available medical officer.

## Tech Stack
- **Frontend:** HTML5, CSS3 (Glassmorphism & Medical Dark Mode Theme), Vanilla JS
- **Backend Infrastructure:** Vercel Serverless Functions (`api/triage.js`)
- **Workflow Orchestration:** n8n (hosted on Railway)
- **AI/LLM Engine:** Groq API (`openai/gpt-oss-20b`)
- **Database:** Google Sheets API (Real-time Doctor Availability & Task Auditing)

## System Architecture
1. **Perception:** Patient symptoms are entered into the Vercel-hosted web UI.
2. **Secure Relay:** A Vercel Serverless Function intercepts the request, masking all API endpoints and forwarding it securely to n8n.
3. **Context Retrieval:** n8n queries the live Google Sheets database for currently available doctors and their respective wards.
4. **Agentic Reasoning:** Groq's LLM evaluates the symptoms against doctor availability, determining the Triage Category (`EMERGENCY`, `GENERAL`, `MENTAL_HEALTH`), Urgency Score, and the ideal Doctor assignment.
5. **Audit & Dispatch:** The routing decision is permanently logged into the Google Sheets `Tasks` ledger.
6. **UI Reflection:** The frontend dynamically renders the diagnosis with premium CSS animations.

## Setup & Deployment
1. **Frontend Deployment:**
   - Push the `pulse-triage` directory to GitHub.
   - Import the repository into Vercel.
   - In Vercel Environment Variables, set `N8N_WEBHOOK_URL` to your production n8n webhook endpoint.
2. **Backend n8n Configuration:**
   - Ensure your n8n instance has the Google Sheets credentials authenticated.
   - Configure the Groq Chat Model node with a valid API key.
   - Toggle the workflow to **Active** to ensure the production webhook listens 24/7.
