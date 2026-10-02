# LearnAble 🎓

**AI-Powered Inclusive Learning Platform**

LearnAble is an inclusive learning platform designed to make digital education more accessible, collaborative, and personalized for students and teachers. It combines AI assistance, accessible learning tools, peer-to-peer resource sharing, teacher moderation, interactive quizzes, and academic doubt support in one platform.

## 🚀 Live Demo

[**Open LearnAble**](https://learn-able-topaz.vercel.app/)

> The source code repository is private. The deployed application is publicly accessible.

## 🧪 Demo Access

Built-in demo access is available directly on the login page for both:

* 🎓 Student workflow
* 👩‍🏫 Teacher workflow

No separate account setup is required to explore the deployed application.

---

## ✨ Key Features

### 👨‍🎓 Student Features

* Student authentication and role-based access
* Personalized student dashboard
* Study material browsing and downloads
* Student-to-student resource sharing
* Teacher-approved community materials
* AI-powered learning assistant
* Interactive quizzes
* Quiz attempt monitoring
* Test monitoring with violation tracking
* Academic doubt submission
* Teacher responses to submitted doubts
* Accessibility-focused learning experience
* Dyslexia-friendly learning support

### 👩‍🏫 Teacher Features

* Teacher dashboard
* Upload and manage study materials
* Review student-submitted materials
* Approve, reject, or request improvements
* Answer student doubts
* Manage uploaded resources
* Ownership-based deletion of uploaded materials

### 🤖 AI & Accessibility

* AI-powered academic assistance
* AI integration through a Supabase Edge Function
* Accessibility-focused interface
* Support for inclusive digital learning
* Structured learning resources and interactive assessments

---

## 🛠️ Tech Stack

**Frontend**

* React
* TypeScript
* Vite
* Tailwind CSS
* React Router
* Lucide React

**Backend & Database**

* Supabase
* PostgreSQL
* Supabase Authentication
* Supabase Storage
* Supabase Edge Functions

**AI**

* Google Gemini API

**Deployment**

* Vercel

---

## 🏗️ Architecture

```text
LearnAble Frontend (React + TypeScript)
        │
        ├── Supabase Authentication
        ├── Supabase Database (PostgreSQL)
        ├── Supabase Storage
        │
        └── Supabase Edge Function
                  │
                  └── Google Gemini API
```

---

## 🔐 Security & Access Control

LearnAble implements role-based access control and ownership-based permissions using Supabase Authentication, PostgreSQL Row Level Security (RLS), and private Storage.

* Separate student and teacher roles
* Role-based access to student and teacher workflows
* PostgreSQL Row Level Security (RLS) policies for protected data
* Students can manage their own uploaded resources
* Teachers can review and moderate student submissions
* Only resource owners can delete their uploads
* Private Supabase Storage for study materials
* AI API credentials are kept server-side through a Supabase Edge Function

---

## 📚 Core Modules

| **Module**        | **Purpose**                            |
| ----------------- | -------------------------------------- |
| Authentication    | Student and teacher login              |
| Student Dashboard | Personalized learning workspace        |
| Study Materials   | Access approved learning resources     |
| Student Community | Share and discover peer resources      |
| AI Assistant      | AI-powered academic support            |
| Quizzes           | Interactive assessments                |
| Teacher Dashboard | Resource and doubt management          |
| Doubts            | Student-teacher academic communication |
| Accessibility     | Inclusive learning experience          |

---

## 🎯 Problem Statement

Many students face barriers when using conventional digital learning platforms, including limited accessibility, fragmented study resources, lack of personalized assistance, and difficulty getting academic support.

LearnAble brings these capabilities together into a single platform with separate workflows for students and teachers.

---

## 💡 Design Focus

LearnAble is designed around **inclusive and collaborative learning**, rather than functioning only as a content-delivery platform.

The platform combines:

* AI-assisted learning
* Peer-to-peer knowledge sharing
* Teacher moderation
* Interactive assessments
* Academic doubt resolution
* Accessibility-oriented features

This creates a more structured learning environment for both students and educators.

---

## 👩‍💻 Developer

**Anushka Singh**

B.Tech Computer Science & Engineering

Built as a full-stack academic project focused on AI-assisted and inclusive education.

---

## 📌 Project Status

**Deployed and functional**

* Frontend: React + TypeScript
* Backend: Supabase
* AI: Google Gemini via Supabase Edge Function
* Deployment: Vercel
* Demo access: Student and Teacher workflows available from the login page
* Source repository: Private

[🚀 Open LearnAble](https://learn-able-topaz.vercel.app/)

---

## 🔒 Source Code

The source repository is private.

The live application is publicly available for demonstration and evaluation through the Live Demo link above.
