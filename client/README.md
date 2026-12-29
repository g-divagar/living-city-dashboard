# The Living City – Smart City Monitoring Dashboard

A real-time smart city monitoring dashboard that displays traffic, power, pollution, district activities, and city-wide statistics across four districts.

## Features

### City Overview
- Displays average traffic, power, and pollution.
- Shows the overall city happiness score.
- Automatically refreshes city data every 2 seconds.

### District Monitoring
- Displays four districts: Residential, Commercial, Industrial, and Green Zone.
- Expandable district cards with independent open/close controls.
- Traffic, power, and pollution levels with visual indicators.
- Color-coded levels:
  - Green: Low (0–39)
  - Yellow: Medium (40–69)
  - Red: High (70–100)
- Power-off status indicators.

### District Actions
- Add Bus
- Plant Trees
- Toggle Power
- Displays action success or error messages.
- Briefly highlights a district after a successful action.

### Events and Alerts
- Displays active incidents and their duration.
- Shows the three most recent events inside each expanded district card.
- Includes a city-wide live event log.

### Historical Analytics
- Displays historical city statistics using interactive line charts.
- Tracks traffic, power, pollution, and happiness over time.

### Filtering and Sorting
- Filter districts by power status.
- Sort districts alphabetically.
- Sort numerical metrics in descending order.

### Reliability and Responsiveness
- Detects backend connection loss.
- Automatically attempts to reconnect.
- Retains the last available city data during connection loss.
- Responsive dashboard layout for different screen sizes.

## Tech Stack

- React
- Vite
- JavaScript
- CSS
- Recharts
- Node.js backend API

## Project Structure

```text
living-city-dashboard/
├── client/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── ...
│   ├── package.json
│   └── vite.config.js
├── server/
│   ├── ...
│   └── package.json
├── README.md
└── AI_USE.md
```

## Setup Instructions

### Prerequisites

- Node.js 18 or newer
- npm
- Git
- VS Code

### 1. Clone the repository

```bash
git clone https://github.com/g-divagar/living-city-dashboard.git
cd living-city-dashboard
```

### 2. Start the backend

Open a terminal:

```bash
cd server
npm install
npm start
```

The backend runs at:

`http://localhost:4000`

### 3. Start the frontend

Open another terminal from the project root:

```bash
cd client
npm install
npm run dev
```

Open the Vite development URL shown in your terminal, usually:

`http://localhost:5173`

Keep both the backend and frontend running while using the dashboard.

## Screenshots

### City Overview
<img width="958" height="474" alt="city overview" src="https://github.com/user-attachments/assets/8fbb95a6-90bc-42bc-9d8d-055e09ee7570" />


### Expanded District Cards
<img width="698" height="468" alt="expanded city" src="https://github.com/user-attachments/assets/5ef32272-9c15-42aa-8c98-f67fc17df5c0" />


### Historical City Analytics
<img width="539" height="309" alt="line graph" src="https://github.com/user-attachments/assets/e47aa3f6-6028-4927-92a2-257485a0601c" />

### Live Event Log
<img width="590" height="440" alt="live event log" src="https://github.com/user-attachments/assets/9421b6b5-82d2-40b6-818b-02c160abc5b7" />


## Author

Divagar G

## Repository

https://github.com/g-divagar/living-city-dashboard
