# BOOKVERSE – Smart Campus Library Platform

## Live Website

https://libraryhub-six-beta.vercel.app/

## Project Overview

BOOKVERSE is a responsive, browser-based campus library platform developed to improve the way students discover, explore, and manage books. It provides a centralized interface where users can search for books, explore different subjects, receive personalized recommendations, and track their reading activities.

The platform considers users' interests, academic subjects, reading levels, learning goals, and career preferences to help them find relevant books.

BOOKVERSE also includes features for reading progress management, community interaction, book comparison, and library catalog administration.

## Objectives

- Develop an interactive digital library platform.
- Make book searching and discovery easier for students.
- Provide book recommendations based on individual preferences.
- Connect academic subjects with relevant reading materials.
- Encourage regular reading through progress tracking and challenges.
- Help students explore books related to their career interests.
- Provide basic catalog management features for administrators.

## Features and Functionalities

### 1. Book Discovery
- Search books by title, author, and subject.
- Browse books across different categories.
- Filter books based on difficulty, availability, rating, and page count.
- Explore trending subjects and hidden-gem books.

### 2. AI Matchmaker
- Find books based on personal interests and preferences.
- Consider reading level, learning goals, and mood.
- Generate personalized book suggestions from the available catalog.

### 3. Book DNA
- Identify reading preferences through a questionnaire.
- Discover different reader personalities.
- Use reading preferences to personalize book recommendations.

### 4. Reading Journeys
- Explore structured reading paths.
- Follow recommended reading sequences.
- Track progress through different stages of a reading journey.

### 5. Syllabus Matcher
- Enter academic subjects and course topics.
- Find books related to syllabus content.
- Compare books based on topic coverage.

### 6. Career-Based Recommendations
- Explore books related to different career paths.
- Identify useful subjects and knowledge areas for professional development.
- Build a reading list based on career interests.

### 7. Personal Reading Shelf
- Maintain a personal collection of books.
- Organize books according to reading status.
- Save favorite books.
- Track reading progress and reservations.

### 8. Reading Challenges
- Track daily reading activities.
- Maintain reading streaks.
- Earn experience points.
- Complete reading challenges and unlock badges.

### 9. Reading Community
- Create and join reading circles.
- Share book reviews and opinions.
- Interact with other readers through community posts.

### 10. Admin Dashboard
- Add new books to the catalog.
- Update existing book information.
- Manage catalog records.
- View library statistics and activity information.
- Review reservations and community moderation items.

### 11. User Authentication and Profiles
- Access login and registration interfaces.
- Use demo student, librarian, and guest accounts.
- Manage personal profile information.
- Save reading preferences.

### 12. Theme Customization
- Switch between light and dark modes.
- Access the application through a responsive interface.

## Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Structure of the application |
| CSS3 | Styling and responsive design |
| JavaScript | Application logic and functionality |
| LocalStorage | Browser-based data persistence |
| Git | Version control |
| GitHub | Source code management |
| Vercel | Website deployment |

## Project Structure

```text
BOOKVERSE/
│
├── index.html
│   Main application structure
│
├── style.css
│   Styling, responsive layouts and themes
│
├── data.js
│   Book catalog and shared application data
│
├── app.js
│   Application logic, routing, recommendations,
│   authentication and state management
│
└── README.md
    Project documentation
```

## How to Run the Project Locally

### Prerequisites

- Visual Studio Code
- Modern web browser
- Live Server extension (recommended)

### Step 1: Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### Step 2: Open the Project

Open the downloaded project folder in Visual Studio Code.

### Step 3: Run the Application

1. Open `index.html`.
2. Right-click on the file.
3. Select Open with Live Server.
4. The application will open in your default browser.

Alternatively, use Python:

```bash
python -m http.server 8000
```

Visit:

```text
http://localhost:8000
```

## Data Storage

The current version uses browser LocalStorage to maintain application data.

The stored information includes:

- User profiles and session information.
- Reading preferences.
- Personal reading shelves.
- Favorite books.
- Reading progress.
- Reservations.
- Community posts and reading circles.
- Theme preferences.
- Catalog modifications.
- Reading challenges and achievements.

The data remains stored in the browser where the application is used. It is not automatically synchronized across different devices.

The original book catalog is maintained in `data.js`.

## Authentication

BOOKVERSE currently provides a demonstration-based authentication interface with student, librarian, and guest access options.

The authentication experience is intended for project demonstration and does not provide production-grade account security.

## Deployment

The application is deployed using Vercel.

**Live Application:** https://libraryhub-six-beta.vercel.app/

Users can access the deployed website through a modern web browser without installing additional software.

## Future Enhancements

- Integration with a centralized cloud database.
- Secure user authentication and account management.
- Advanced AI-powered book recommendations.
- Real-time book availability updates.
- Online book reservation and issue management.
- Email and in-app notifications.
- Improved library analytics and reporting.
- Synchronization of reading progress across devices.

## Learning Outcomes

This project helped demonstrate practical implementation of:

- Frontend web development.
- HTML, CSS, and JavaScript.
- Responsive web design.
- JavaScript DOM manipulation.
- Browser LocalStorage.
- Search and filtering functionality.
- Recommendation logic.
- User interface and experience design.
- Admin dashboard development.
- GitHub version control.
- Website deployment using Vercel.

## Project Details

**Project Name:** BOOKVERSE

**Project Category:** Web Application

**Domain:** Smart Library Management and Book Recommendation

**Application Type:** Responsive Browser-Based Platform

**Target Users:** Students, Faculty Members, Readers, and Library Administrators

**Deployment Platform:** Vercel

## Conclusion

BOOKVERSE provides a digital platform that combines book discovery, personalized recommendations, academic resources, and reading progress management. It aims to make library resources easier to explore while encouraging students to develop consistent reading habits.

The project demonstrates the use of frontend web technologies to develop a practical and interactive campus library application.