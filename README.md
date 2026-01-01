<div align="center">
<img width="1200" height="475" alt="AnimaaVerseBanner" src="https://i.ibb.co/bgWrPYvV/Annotation-2025-10-26-055707.png" />
</div>

## 🌟 Overview

**Animaa Verse** is a premium entertainment discovery platform. Leveraging the powerful **Jikan** and **Consumet APIs**, it brings together content from every corner of the globe—specializing in Anime, Manga, and international animated features. Whether you're looking for the latest seasonal hits, a trending Manga, or global animation masterpieces, Animaa Verse is your ultimate destination.

## ✨ Features

- 🌍 **Global Coverage**: Comprehensive metadata for Anime and Manga, integrating global media trends.
- 🤖 **AI Assistant & Analysis**: Powered by Google Gemini, featuring a real-time assistant and deep psychological character analysis.
- 🔍 **Universal Search**: Intelligent multi-search functionality to find your favorite titles, characters, and creators instantly.
- ❤️ **Personalized Lists**: Save your must-watch titles to a synced profile with custom statuses (Watching, Watched, Plan to Watch).
- 🎬 **Rich Media Details**: Deep-dive into synopses, cast information, user ratings, and AI-generated insights.
- 🎞️ **Integrated Players**: High-quality YouTube trailer integration and seamless links to reading and streaming providers.
- 📱 **Mobile First**: Fully responsive design that looks stunning on desktops, tablets, and smartphones.
- 🎨 **Modern UI**: Sleek, high-performance interface with dark/light mode support and smooth transitions.

## 🛠️ Built With

| Category | Technology |
| :--- | :--- |
| **Frontend** | [React 19](https://react.dev/), [TypeScript](https://www.typescriptlang.org/) |
| **Routing** | [React Router 7](https://reactrouter.com/) |
| **Styling** | [Tailwind CSS](https://tailwindcss.com/) |
| **AI Engine** | [Google Gemini API](https://ai.google.dev/) |
| **Database & Auth** | [Supabase](https://supabase.com/) |
| **Data Source** | [Jikan API](https://docs.api.jikan.moe/) & [Consumet API](https://docs.consumet.org/) |

## ⚙️ AnimeHub API Configuration

```ts
/**
 * 🔒 AnimeHub API Configuration
 * -----------------------------
 * This file defines API endpoints and fetch utilities for your AnimeHub app.
 * All sensitive URLs, API keys, and proxies are removed for safety.
 *
 * 👉 Before using this file:
 * 1. Replace all "YOUR_API_URL_HERE" and "YOUR_CORS_PROXY_URL" with your own URLs.
 * 2. Use environment variables (e.g., `.env`) to store sensitive links securely.
 *
 * 🌍 Useful Resources:
 * - Consumet API Docs: https://docs.consumet.org/
 * - Jikan API Docs: https://docs.api.jikan.moe/
 * - CORS Proxy Setup: https://github.com/Rob--W/cors-anywhere/
 */
```

## 🚀 Run Locally

**Prerequisites:**  Node.js

1. **Clone the repository**
    ```bash
    git clone https://github.com/miankhizarr-projects/-animaversee.git
    cd animaverse
    ```

2. **Install dependencies**
    ```bash
    npm install
    ```

3. **Environment Setup**
    - Set the `GEMINI_API_KEY` (for AI).
    - Set the `CONSUMET_API_URL` and `JIKAN_API_URL` for metadata fetching.

4. **Database Setup**  
    - Set Your `Database Url and Anon_key in utils/supabase.ts`  
    - Use the db_scheme file to create the tables in database  

5. **Run the app**
    ```bash
    npm run dev
    ```

---

## 🌐 Deployment Options

### 🖤 Vercel  
Host your own instance on Vercel  
[![Deploy to Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/miankhizarr-projects/-animaversee.git)

### 💙 Render  
[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/miankhizarr-projects/-animaversee.git)

### 💚 Netlify  
[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/miankhizarr-projects/-animaversee.git)

---

## 📁 Project Structure

```text
├── components/          # UI Components (Cards, Modals, VoiceChat)
├── contexts/            # State Providers (Auth, Theme)
├── services/            # API Clients (TMDB, Jikan, Consumet)
├── netlify/functions/   # Backend Serverless Functions (Gemini Proxy)
├── utils/               # Helpers (Audio, Supabase Client)
└── pages/               # Route-level views
```

## 📜 License

Distributed under the MIT License. See `LICENSE` for more information.

## 🙌 Credits

- Data provided by [Consumet API](https://docs.consumet.org/) and [Jikan API](https://docs.api.jikan.moe/).
- AI powered by [Google Gemini](https://ai.google.dev/).
- Database Supabase
- Built with ❤️ by **Mian Khizar**.

---

<div align="center">

**[⬆ Back to top](#-overview)**

</div>
