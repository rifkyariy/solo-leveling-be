# Project Summary: solo-leveling-backend

## 1. Project Overview

This project is the backend system for a **"Solo Leveling" themed gamified application**. It manages user accounts, authentication, progress, and a dynamic quest system. The backend is built with **NestJS** and integrates with **Supabase** for database and authentication services.  

The system provides a **gamified experience** where users complete daily quests, unlock achievements, and progress through levels, enhanced with AI-driven quest generation.

---

## 2. Key Features

* **User Authentication**  
  Secure registration, login, and password recovery.  

* **User Profile Management**  
  Update profiles and upload profile photos.  

* **Gamification Entities**  
  - `User`: Core user model.  
  - `UserProgress`: Tracks progress (XP, streaks, quest completions).  
  - `UserAchievement`: Manages achievements and milestones.  
  - `QuestPreference`: Stores quest-related preferences (focus, difficulty, goals).  

* **Quest Scheduler & AI Quest Generation**  
  A dynamic quest system powered by the Gemini API that generates personalized and context-aware quests.  
  - **Daily Quests** → Based on user preferences and current stats.  
  - **Random Events** → Sudden, surprise quests unrelated to preferences.  
  - **Quest Chains** → Multi-step narrative quests (e.g., *Path to Tidiness*).  
  - **Boss Battles** → Special multi-day quests for major personal goals.  
  - **Real-World Context** → Adjusts quests based on time, weather, or location.  
  - **Negative Feedback Loop** → Adapts quest difficulty/types if the user frequently skips certain quests.  

* **Supabase Integration**  
  Handles database, authentication, and storage services.  

---

## 3. Technology Stack

* **Backend Framework:** [NestJS](https://nestjs.com/)  
* **Language:** TypeScript  
* **Database & BaaS:** [Supabase](https://supabase.com/)  
* **Linting & Formatting:** ESLint  
* **Package Manager:** npm  

---

## 4. Getting Started

1. **Install Dependencies**
    ```bash
    npm install
    ```

2. **Set Up Environment Variables**  
   Copy `.env.example` and update with Supabase project details.  
    ```bash
    cp .env.example .env
    ```
    ```env
    SUPABASE_URL=your_supabase_url
    SUPABASE_KEY=your_supabase_anon_key
    ```

3. **Run the Application**
    ```bash
    npm run start:dev
    ```
    Server will be running at `http://localhost:3000`.  

---
