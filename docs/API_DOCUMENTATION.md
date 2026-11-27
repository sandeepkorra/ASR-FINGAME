# ASR_FinGamiiedSimulator — API Documentation

**API Base URL:** `http://localhost:5001/api/v1`  
**Current Phase:** Phase 8 audit  
**Planned Business Endpoints:** 60  
**Registered and Implemented:** 55  
**Missing:** 5 Phase 6 market-event endpoints  

The complete endpoint status inventory is in [PROJECT_AUDIT.md](./PROJECT_AUDIT.md). A registered route is counted as implemented only when its controller behavior and database operations are present; test coverage is documented separately in [TESTING_REPORT.md](./TESTING_REPORT.md).

---

## Module 1: Authentication & User Profiles

### 1. Register Account
- **Endpoint:** `POST /api/v1/auth/register`
- **Access:** Public
- **Description:** Registers a new student or teacher account with bcrypt password hashing, assigns ₹5,000 starting virtual cash, and issues access & refresh tokens.
- **Security Rule:** Prevents public self-registration with `role: "admin"` (returns `400 Bad Request`).
- **Request Body:**
```json
{
  "name": "Sandeep Korra",
  "email": "sandeep.korra@asr.edu",
  "username": "sandeep_asr",
  "password": "SecurePassword@2026",
  "role": "student",
  "schoolOrCollege": "Paderu High School, ASR District",
  "preferredLanguage": "te"
}
```
- **Success Response (`201 Created`):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "_id": "670f5e1a2f3a4b0012a9c801",
      "name": "Sandeep Korra",
      "email": "sandeep.korra@asr.edu",
      "username": "sandeep_asr",
      "role": "student",
      "schoolOrCollege": "Paderu High School, ASR District",
      "district": "Alluri Sitharama Raju",
      "preferredLanguage": "te",
      "status": "active",
      "points": 0,
      "virtualCash": 5000,
      "createdAt": "2026-10-16T10:15:00.000Z"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsIn...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsIn..."
  }
}
```
- **Error Responses:**
  - `400 Bad Request`: Missing required fields, password < 6 chars, or admin role attempted.
  - `409 Conflict`: Duplicate email or duplicate username.

---

### 2. Login Account
- **Endpoint:** `POST /api/v1/auth/login`
- **Access:** Public
- **Description:** Authenticates credentials via email or username, verifies account status, generates JWT access and refresh tokens, and saves the refresh token in MongoDB.
- **Request Body:**
```json
{
  "identifier": "sandeep_asr",
  "password": "SecurePassword@2026"
}
```
*(Or send `email` and `password`)*
- **Success Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": { ... },
    "accessToken": "eyJhbGciOiJIUzI1NiIsIn...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsIn..."
  }
}
```
- **Error Responses:**
  - `400 Bad Request`: Missing identifier or password.
  - `401 Unauthorized`: Invalid credentials.
  - `403 Forbidden`: Account is suspended or pending.

---

### 3. Refresh Access Token
- **Endpoint:** `POST /api/v1/auth/refresh`
- **Access:** Public / Refresh Token Bearer
- **Description:** Verifies refresh token signature and existence in MongoDB, then issues a fresh short-lived JWT access token.
- **Request Body:**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsIn..."
}
```
- **Success Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Token refreshed successfully",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsIn...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsIn..."
  }
}
```
- **Error Responses:**
  - `400 Bad Request`: No refresh token provided.
  - `401 Unauthorized`: Invalid, expired, or revoked refresh token.

---

### 4. Logout Account
- **Endpoint:** `POST /api/v1/auth/logout`
- **Access:** Authenticated / Token holder
- **Description:** Invalidates and deletes the refresh token from MongoDB, clearing cookies.
- **Request Body:**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsIn..."
}
```
- **Success Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Logged out successfully."
}
```

---

### 5. Get Current User Profile
- **Endpoint:** `GET /api/v1/users/me`
- **Access:** Authenticated (`Bearer <accessToken>`)
- **Description:** Retrieves the authenticated user profile, excluding sensitive password hashes.
- **Headers:** `Authorization: Bearer <accessToken>`
- **Success Response (`200 OK`):**
```json
{
  "success": true,
  "data": {
    "user": {
      "_id": "670f5e1a2f3a4b0012a9c801",
      "name": "Sandeep Korra",
      "email": "sandeep.korra@asr.edu",
      "username": "sandeep_asr",
      "role": "student",
      "schoolOrCollege": "Paderu High School, ASR District",
      "district": "Alluri Sitharama Raju",
      "preferredLanguage": "te",
      "status": "active",
      "points": 0,
      "virtualCash": 5000,
      "bio": "Passionate about financial literacy."
    }
  }
}
```
- **Error Responses:**
  - `401 Unauthorized`: Missing, invalid, or expired access token.
  - `403 Forbidden`: Account is suspended or pending.

---

### 6. Update User Profile
- **Endpoint:** `PATCH /api/v1/users/me`
- **Access:** Authenticated (`Bearer <accessToken>`)
- **Description:** Allows user to update `name`, `schoolOrCollege`, `district`, `preferredLanguage`, and `bio`.
- **Security Rule:** Modifying protected fields (`role`, `status`, `points`, `virtualCash`, `password`) returns `400 Bad Request`.
- **Headers:** `Authorization: Bearer <accessToken>`
- **Request Body:**
```json
{
  "name": "Sandeep Korra",
  "schoolOrCollege": "Chintapalli Govt Junior College",
  "preferredLanguage": "en",
  "bio": "Studying budgeting and savings goals for tribal students."
}
```
- **Success Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Profile updated successfully",
  "data": {
    "user": { ... }
  }
}
```

- **Error Responses:**
  - `400 Bad Request`: Attempting to modify protected fields (`role`, `virtualCash`, etc.) or providing an invalid language.
  - `401 Unauthorized`: Unauthenticated request.

---

## Module 2: Virtual Economy & Monthly Budget (8 APIs)

### 7. Create Financial Simulation
- **Endpoint:** `POST /api/v1/simulations`
- **Access:** Authenticated (`Bearer <accessToken>`)
- **Description:** Initializes a new financial simulation with ₹5,000 in virtual starting cash, base monthly stipend of ₹3,000, and standard default budget allocations in Month 1 (`status: 'draft'`).
- **Request Body:**
```json
{
  "title": "Raju's 1-Year Financial Challenge",
  "maxMonths": 12
}
```
- **Success Response (`201 Created`):**
```json
{
  "success": true,
  "message": "Simulation created successfully with ₹5,000 starting virtual cash.",
  "data": {
    "simulation": {
      "_id": "670f5e1a2f3a4b0012a9c855",
      "user": "670f5e1a2f3a4b0012a9c801",
      "title": "Raju's 1-Year Financial Challenge",
      "status": "draft",
      "currentMonth": 1,
      "maxMonths": 12,
      "virtualCash": 5000,
      "baseMonthlyIncome": 3000,
      "emergencyFundTarget": 2000,
      "budget": {
        "food": 1000,
        "educationSupplies": 500,
        "transport": 300,
        "personalCare": 400,
        "entertainment": 300,
        "savings": 500
      }
    }
  }
}
```

---

### 8. Get Simulation by ID
- **Endpoint:** `GET /api/v1/simulations/:id`
- **Access:** Authenticated (Owner or Admin)
- **Description:** Retrieves simulation details, current status, balances, and monthly records.
- **Success Response (`200 OK`):** Returns simulation document.
- **Error Responses:**
  - `403 Forbidden`: Attempting to access another student's simulation.
  - `404 Not Found`: Invalid or missing simulation ID.

---

### 9. Start Simulation
- **Endpoint:** `POST /api/v1/simulations/:id/start`
- **Access:** Authenticated (Owner)
- **Description:** Transitions simulation from `draft` to `running`, deposits the Month 1 stipend (₹3,000), and creates the initial transaction.
- **Success Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Simulation started successfully. Month 1 active!",
  "data": {
    "simulation": {
      "status": "running",
      "virtualCash": 8000
    }
  }
}
```

---

### 10. Advance Month
- **Endpoint:** `POST /api/v1/simulations/:id/advance-month`
- **Access:** Authenticated (Owner)
- **Description:** Closes current month, generates immutable snapshot of monthly income, expenses, savings, and savings rate. Awards knowledge points (+50 base, +50 bonus if savings rate >= 20%). Advances `currentMonth`, deposits the next month base stipend (₹3,000), or completes the simulation if `maxMonths` reached.
- **Success Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Successfully advanced to Month 2. Received ₹3000 virtual stipend!",
  "data": {
    "advancedFromMonth": 1,
    "currentMonth": 2,
    "monthlySummary": {
      "income": 3000,
      "expenses": 600,
      "savings": 2400,
      "savingsRate": 80,
      "pointsAwarded": 100
    },
    "simulation": { ... }
  }
}
```
- **Error Responses:**
  - `400 Bad Request`: Simulation is not in `running` status or already closed.

---

### 11. Record Virtual Income
- **Endpoint:** `POST /api/v1/simulations/:id/income`
- **Access:** Authenticated (Owner)
- **Description:** Records virtual earnings (scholarships, part-time tutoring, stipends, allowances) and atomically credits simulation cash.
- **Request Body:**
```json
{
  "amount": 1500,
  "category": "scholarship",
  "description": "ITDA Tribal Merit Scholarship"
}
```
- **Success Response (`201 Created`):**
```json
{
  "success": true,
  "message": "Successfully recorded virtual income of ₹1500.",
  "data": {
    "transaction": { ... },
    "virtualCash": 9500
  }
}
```

---

### 12. Record Virtual Expense
- **Endpoint:** `POST /api/v1/simulations/:id/expenses`
- **Access:** Authenticated (Owner)
- **Description:** Records virtual expenditure (food, study supplies, transport, personal care, entertainment). Validates amount and category. **Strictly enforces negative balance prevention (returns `400 INSUFFICIENT_VIRTUAL_FUNDS` if expense exceeds balance)**. Alerts student if category budget limit is exceeded.
- **Request Body:**
```json
{
  "amount": 450,
  "category": "food",
  "description": "Weekly groceries and mess fees",
  "isEssential": true
}
```
- **Success Response (`201 Created`):**
```json
{
  "success": true,
  "message": "Successfully recorded virtual expense of ₹450.",
  "data": {
    "transaction": { ... },
    "virtualCash": 7550,
    "budgetAlert": null
  }
}
```

---

### 13. Update Monthly Budget
- **Endpoint:** `POST /api/v1/simulations/:id/budget`
- **Access:** Authenticated (Owner)
- **Description:** Sets category limits for monthly spending discipline.
- **Request Body:**
```json
{
  "food": 1200,
  "educationSupplies": 600,
  "transport": 400,
  "personalCare": 300,
  "entertainment": 200,
  "savings": 600
}
```
- **Success Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Monthly budget updated successfully.",
  "data": {
    "budget": { ... }
  }
}
```

---

### 14. Get Simulation Summary
- **Endpoint:** `GET /api/v1/simulations/:id/summary`
- **Access:** Authenticated (Owner or Admin)
- **Description:** Provides full educational scorecard: current month metrics, category spending vs budget progress, emergency fund buffer ratio, and Financial Health Score (0 - 100).
- **Success Response (`200 OK`):**
```json
{
  "success": true,
  "data": {
    "simulationId": "670f5e1a2f3a4b0012a9c855",
    "currentMonth": 1,
    "maxMonths": 12,
    "status": "running",
    "virtualCash": 7550,
    "currentMonthMetrics": {
      "income": 3000,
      "expenses": 450,
      "essentialExpenses": 450,
      "netSavings": 2550,
      "savingsRate": 85
    },
    "categorySpending": {
      "food": { "spent": 450, "limit": 1000, "remaining": 550, "percentUsed": 45 }
    },
    "financialHealth": {
      "score": 85,
      "emergencyFundRatio": 16.78,
      "emergencyFundTarget": 2000,
      "isEmergencyTargetMet": true,
      "overBudgetCategoriesCount": 0
    },
    "monthlyRecords": [],
    "recentTransactions": [ ... ]
  }
}
```

---

## Module 3: Portfolio & Savings Goals (Phase 3)

### 15. Get Student Portfolio
- **Endpoint:** `GET /api/v1/portfolios/me`
- **Access:** Authenticated (Student/Owner)
- **Description:** Retrieves the logged-in student's simulated investment portfolio, active holdings with calculated valuations, total invested capital, realized profits/losses, and catalog of available simulated investment assets.
- **Success Response (`200 OK`):**
```json
{
  "success": true,
  "data": {
    "portfolio": {
      "_id": "670f5e1a2f3a4b0012a9c901",
      "user": "670f5e1a2f3a4b0012a9c801",
      "totalInvested": 2000,
      "currentPortfolioValue": 2000,
      "totalRealizedProfitLoss": 0,
      "holdings": [
        {
          "assetSymbol": "FD_SECURE",
          "assetName": "Fixed Deposit (Guaranteed)",
          "quantity": 2,
          "averageBuyPrice": 1000,
          "currentMarketPrice": 1000,
          "currentValuation": 2000,
          "unrealizedProfitLoss": 0
        }
      ]
    },
    "availableCatalogAssets": [ ... ]
  }
}
```

---

### 16. Add or Track Portfolio Asset
- **Endpoint:** `POST /api/v1/portfolios/:id/assets`
- **Access:** Authenticated (Portfolio Owner)
- **Description:** Adds an asset class to the student's portfolio watchlist or initial tracking.
- **Request Body:**
```json
{
  "assetSymbol": "GOLD_DIGITAL",
  "assetName": "Digital Sovereign Gold (Simulated)",
  "assetType": "gold",
  "currentMarketPrice": 500
}
```
- **Success Response (`201 Created` or `200 OK`):**
```json
{
  "success": true,
  "message": "Asset added to portfolio holdings",
  "data": { "portfolio": { ... } }
}
```

---

### 17. Execute Simulated Trade (BUY / SELL)
- **Endpoint:** `POST /api/v1/portfolios/:id/trades`
- **Access:** Authenticated (Portfolio Owner)
- **Description:** Executes a virtual trade (BUY or SELL).
  - **BUY:** Debits virtual cash from user's account and updates weighted average buy price. Fails if user has insufficient virtual cash (`400 Bad Request`).
  - **SELL:** Debits asset quantity, credits virtual cash (including capital gains/losses), and computes realized P&L using weighted average cost basis. Fails if student attempts to sell more units than owned (`400 Bad Request`).
- **Request Body:**
```json
{
  "assetSymbol": "FD_SECURE",
  "tradeType": "BUY",
  "quantity": 2,
  "pricePerUnit": 1000
}
```
- **Success Response (`201 Created`):**
```json
{
  "success": true,
  "message": "Trade executed successfully",
  "data": {
    "trade": {
      "assetSymbol": "FD_SECURE",
      "tradeType": "BUY",
      "quantity": 2,
      "pricePerUnit": 1000,
      "totalAmount": 2000,
      "realizedProfitLoss": 0
    },
    "updatedVirtualCash": 3000,
    "portfolio": { ... }
  }
}
```

---

### 18. Get Portfolio Trade History
- **Endpoint:** `GET /api/v1/portfolios/:id/history`
- **Access:** Authenticated (Portfolio Owner)
- **Description:** Returns chronological audit log of all simulated buy and sell trades executed in this portfolio.
- **Success Response (`200 OK`):**
```json
{
  "success": true,
  "data": {
    "portfolioId": "670f5e1a2f3a4b0012a9c901",
    "tradesCount": 4,
    "trades": [ ... ]
  }
}
```

---

### 19. Create Savings Goal
- **Endpoint:** `POST /api/v1/portfolios/:id/savings-goals`
- **Access:** Authenticated (Portfolio Owner)
- **Description:** Creates an educational savings goal (e.g. Higher Education Fund, Bicycle Commute, Emergency Buffer).
- **Request Body:**
```json
{
  "title": "Bicycle for School Commute",
  "targetAmount": 3500,
  "category": "vehicle",
  "targetMonth": 6
}
```
- **Success Response (`201 Created`):**
```json
{
  "success": true,
  "message": "Savings goal created successfully",
  "data": {
    "goal": {
      "_id": "670f5e1a2f3a4b0012a9c910",
      "title": "Bicycle for School Commute",
      "targetAmount": 3500,
      "currentSaved": 0,
      "progressPercentage": 0,
      "isCompleted": false
    }
  }
}
```

---

### 20. Update Savings Goal (Deposit or Edit)
- **Endpoint:** `PATCH /api/v1/savings-goals/:id`
- **Access:** Authenticated (Goal Owner)
- **Description:** Deposits virtual funds toward an active goal or updates goal details. When `amountToDeposit` is provided, virtual cash is transferred from the student's liquid balance into the goal's earmarked savings balance, automatically marking the goal completed if target is reached.
- **Request Body:**
```json
{
  "amountToDeposit": 1000
}
```
- **Success Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Funds deposited toward savings goal",
  "data": {
    "goal": {
      "_id": "670f5e1a2f3a4b0012a9c910",
      "title": "Bicycle for School Commute",
      "targetAmount": 3500,
      "currentSaved": 1000,
      "progressPercentage": 28.57,
      "isCompleted": false
    },
    "remainingVirtualCash": 2000
  }
}
```

---

## Module 4: Financial Events & Scenarios (Phase 3)

### 21. Get Available Events
- **Endpoint:** `GET /api/v1/events/available`
- **Access:** Authenticated
- **Description:** Lists all active educational dilemmas and learning scenarios tailored for student decision-making.
- **Success Response (`200 OK`):**
```json
{
  "success": true,
  "data": {
    "scenariosCount": 3,
    "scenarios": [
      {
        "scenarioId": "BICYCLE_REPAIR",
        "category": "emergency",
        "title": { "en": "Bicycle Repair Dilemma", "te": "సైకిల్ మరమ్మత్తు సమస్య" },
        "options": [ ... ]
      }
    ]
  }
}
```

---

### 22. Trigger Simulation Event
- **Endpoint:** `POST /api/v1/simulations/:id/events/trigger`
- **Access:** Authenticated (Simulation Owner)
- **Description:** Triggers an educational scenario event in the active simulation month. Includes duplicate protection to ensure the same scenario cannot be triggered repeatedly in the same month.
- **Request Body:**
```json
{
  "scenarioId": "BICYCLE_REPAIR"
}
```
- **Success Response (`201 Created`):**
```json
{
  "success": true,
  "message": "Simulation event triggered",
  "data": {
    "event": {
      "_id": "670f5e1a2f3a4b0012a9c920",
      "simulation": "670f5e1a2f3a4b0012a9c855",
      "scenario": "670f5e1a2f3a4b0012a9c915",
      "month": 1,
      "status": "triggered"
    },
    "scenario": { ... }
  }
}
```

---

### 23. Get Simulation Events History
- **Endpoint:** `GET /api/v1/simulations/:id/events/history`
- **Access:** Authenticated (Simulation Owner)
- **Description:** Returns all events triggered during the simulation, along with student choices made, financial consequences, and awarded XP.
- **Success Response (`200 OK`):**
```json
{
  "success": true,
  "data": {
    "eventsCount": 1,
    "events": [ ... ]
  }
}
```

---

### 24. Submit Decision for Event
- **Endpoint:** `POST /api/v1/simulations/:id/decisions`
- **Access:** Authenticated (Simulation Owner)
- **Description:** Submits student's decision choice for an active dilemma. Applies financial consequences (adjusting virtual cash), awards literacy knowledge points, records learning review, and closes the event (`status: resolved`). Prevents duplicate submission for already decided events.
- **Request Body:**
```json
{
  "eventId": "670f5e1a2f3a4b0012a9c920",
  "optionId": "OPT_BASIC_FIX"
}
```
- **Success Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Decision recorded and financial impact applied",
  "data": {
    "eventId": "670f5e1a2f3a4b0012a9c920",
    "chosenOption": {
      "optionId": "OPT_BASIC_FIX",
      "financialImpact": -250
    },
    "pointsAwarded": 40,
    "newVirtualCash": 4750,
    "learningReview": {
      "en": "You chose essential basic repair. This preserved cash while solving transportation needs safely.",
      "te": "మీరు అవసరమైన ప్రాథమిక మరమ్మత్తును ఎంచుకున్నారు. ఇది నగదును ఆదా చేస్తూ రవాణా అవసరాన్ని తీర్చింది."
    }
  }
}
```

---

### 25. Get Event Learning Review
- **Endpoint:** `GET /api/v1/events/:id/learning-review`
- **Access:** Authenticated
- **Description:** Retrieves the detailed pedagogical explanation of the consequences of a decision in both English and Telugu.
- **Success Response (`200 OK`):**
```json
{
  "success": true,
  "data": {
    "eventId": "670f5e1a2f3a4b0012a9c920",
    "status": "resolved",
    "chosenOption": "OPT_BASIC_FIX",
    "financialImpact": -250,
    "knowledgePointsAwarded": 40,
    "learningReview": {
      "en": "You chose essential basic repair. This preserved cash while solving transportation needs safely.",
      "te": "మీరు అవసరమైన ప్రాథమిక మరమ్మత్తును ఎంచుకున్నారు. ఇది నగదును ఆదా చేస్తూ రవాణా అవసరాన్ని తీర్చింది."
    }
  }
}
```

---

### 26. Get Scenarios Catalog
- **Endpoint:** `GET /api/v1/scenarios/catalog`
- **Access:** Authenticated (Student/Teacher)
- **Description:** Browses the catalog of available pre-packaged educational dilemmas, including unexpected medical bills, bicycle repair, tribal handicrafts micro-business, and scholarship savings options.
- **Success Response (`200 OK`):**
```json
{
  "success": true,
  "data": {
    "catalogCount": 3,
    "scenarios": [ ... ]
  }
}
```

---

## Module 5: Classroom & Cohort Management (Phase 4)

### 27. Create Classroom
- **Endpoint:** `POST /api/v1/classrooms`
- **Access:** Authenticated (Teacher or Admin only)
- **Description:** Creates an educational cohort classroom and auto-generates a unique 6-character alphanumeric join code for student enrollment.
- **Request Body:**
```json
{
  "name": "Class 10A Financial Champions",
  "section": "A",
  "school": "Paderu High School, ASR District",
  "description": "Gamified financial literacy pilot for tribal youth"
}
```
- **Success Response (`201 Created`):**
```json
{
  "success": true,
  "message": "Classroom created successfully",
  "data": {
    "classroom": {
      "_id": "670f5e1a2f3a4b0012a9c950",
      "name": "Class 10A Financial Champions",
      "section": "A",
      "school": "Paderu High School, ASR District",
      "teacher": "670f5e1a2f3a4b0012a9c805",
      "joinCode": "ASR78K",
      "students": [],
      "status": "active"
    }
  }
}
```

---

### 28. Get Classroom Details
- **Endpoint:** `GET /api/v1/classrooms/:id`
- **Access:** Permitted Members (Classroom Teacher Owner, Enrolled Student, or Admin)
- **Description:** Retrieves classroom details, populated teacher profile, student enrollment count, and active assignment counts. Access restricted to members; returns `403 Forbidden` to non-members.
- **Success Response (`200 OK`):**
```json
{
  "success": true,
  "data": {
    "classroom": {
      "_id": "670f5e1a2f3a4b0012a9c950",
      "name": "Class 10A Financial Champions",
      "section": "A",
      "school": "Paderu High School, ASR District",
      "joinCode": "ASR78K",
      "teacher": {
        "name": "Venkata Rao Teacher",
        "email": "venkata.teacher@asr.edu"
      },
      "studentCount": 18,
      "assignmentsCount": 3,
      "status": "active"
    }
  }
}
```

---

### 29. Join Classroom via Code
- **Endpoint:** `POST /api/v1/classrooms/:id/join`
- **Access:** Authenticated Student only
- **Description:** Enrolls a student into a classroom using either the classroom ID or the 6-character join code. Automatically registers the student for existing active classroom assignments. Prevents duplicate enrollment (`400 Bad Request`).
- **Request Body:**
```json
{
  "joinCode": "ASR78K"
}
```
- **Success Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Successfully enrolled in classroom",
  "data": {
    "classroom": {
      "_id": "670f5e1a2f3a4b0012a9c950",
      "name": "Class 10A Financial Champions",
      "section": "A",
      "school": "Paderu High School, ASR District",
      "studentCount": 19
    }
  }
}
```

---

### 30. List Enrolled Students (Roster)
- **Endpoint:** `GET /api/v1/classrooms/:id/students`
- **Access:** Authenticated (Classroom Teacher Owner or Admin only)
- **Description:** Lists all enrolled students with usernames, emails, schools, literacy points, and virtual cash balances. To protect student privacy, enrolled students and non-owner teachers receive `403 Forbidden`.
- **Success Response (`200 OK`):**
```json
{
  "success": true,
  "data": {
    "classroomId": "670f5e1a2f3a4b0012a9c950",
    "classroomName": "Class 10A Financial Champions",
    "count": 1,
    "students": [
      {
        "_id": "670f5e1a2f3a4b0012a9c801",
        "name": "Kondababu Student",
        "username": "kondababu_asr",
        "email": "kondababu.student@asr.edu",
        "points": 140,
        "virtualCash": 4750
      }
    ]
  }
}
```

---

### 31. Create Classroom Assignment
- **Endpoint:** `POST /api/v1/classrooms/:id/assignments`
- **Access:** Authenticated (Classroom Teacher Owner or Admin only)
- **Description:** Creates an assignment (scenario dilemma, simulation milestone, or budget challenge) for all enrolled students in the cohort.
- **Request Body:**
```json
{
  "title": "Solve Medical Emergency Dilemma",
  "description": "Evaluate emergency savings options and submit your financial choice.",
  "type": "scenario",
  "scenarioId": "670f5e1a2f3a4b0012a9c915",
  "rewardPoints": 75,
  "dueDate": "2026-10-25T18:30:00.000Z"
}
```
- **Success Response (`201 Created`):**
```json
{
  "success": true,
  "message": "Assignment created successfully",
  "data": {
    "assignment": {
      "_id": "670f5e1a2f3a4b0012a9c960",
      "classroom": "670f5e1a2f3a4b0012a9c950",
      "title": "Solve Medical Emergency Dilemma",
      "rewardPoints": 75,
      "submissions": [ ... ]
    }
  }
}
```

---

### 32. View Classroom Progress Report
- **Endpoint:** `GET /api/v1/classrooms/:id/progress`
- **Access:** Permitted Members (Teacher Owner, Enrolled Student, or Admin)
- **Description:**
  - **For Teachers:** Delivers aggregated cohort analytics: total enrolled students, total assignments, overall classroom completion rate %, and student-by-student breakdown.
  - **For Students:** Delivers only their personal assignment status (pending/completed) and scores, protecting fellow students' private data.
- **Success Response for Teacher (`200 OK`):**
```json
{
  "success": true,
  "data": {
    "classroomId": "670f5e1a2f3a4b0012a9c950",
    "classroomName": "Class 10A Financial Champions",
    "totalStudents": 18,
    "totalAssignments": 3,
    "overallCompletionRate": 78,
    "studentProgress": [ ... ]
  }
}
```

---

## Module 6: Teacher Custom Scenario Builder (Phase 4)

### 33. Create Custom Scenario Draft
- **Endpoint:** `POST /api/v1/teacher/scenarios`
- **Access:** Authenticated (Teacher or Admin only)
- **Description:** Allows educators to create new situational financial dilemmas tailored to local tribal realities. Requires bilingual (English & Telugu) text and at least 2 distinct choices. Saved initially as `draft`.
- **Request Body:**
```json
{
  "title": {
    "en": "Comparing Loan Options for Higher Education",
    "te": "ఉన్నత విద్య కోసం రుణ ఎంపికల పోలిక"
  },
  "description": {
    "en": "You need ₹5,000 for polytechnic entrance books. Choose the safest financial route.",
    "te": "పాలిటెక్నిక్ ప్రవేశ పరీక్ష పుస్తకాల కోసం ₹5,000 అవసరం. సరైన ఆర్థిక మార్గాన్ని ఎంచుకోండి."
  },
  "category": "education",
  "options": [
    {
      "optionId": "OPT_BANK",
      "title": { "en": "Bank Education Loan (4% Subsidized)", "te": "ప్రభుత్వ విద్యా రుణం" },
      "consequence": { "en": "Low interest rate with student moratorium.", "te": "తక్కువ వడ్డీ మరియు సురక్షితమైనది." },
      "financialImpact": -5000,
      "knowledgePoints": 60,
      "learningReview": { "en": "Safe and regulated credit.", "te": "సురక్షితమైన రుణం." }
    },
    {
      "optionId": "OPT_LENDER",
      "title": { "en": "Moneylender Loan (36% interest)", "te": "వడ్డీ వ్యాపారి రుణం" },
      "consequence": { "en": "Debt spirals out of control.", "te": "అప్పుల ఊబిలోకి నెడుతుంది." },
      "financialImpact": -6800,
      "knowledgePoints": 10,
      "learningReview": { "en": "Exorbitant interest trap.", "te": "అధిక వడ్డీ ప్రమాదం." }
    }
  ]
}
```
- **Success Response (`201 Created`):**
```json
{
  "success": true,
  "message": "Custom scenario draft created successfully",
  "data": {
    "scenario": {
      "_id": "670f5e1a2f3a4b0012a9c970",
      "status": "draft",
      "isPublished": false,
      "author": "670f5e1a2f3a4b0012a9c805"
    }
  }
}
```

---

### 34. List Teacher Authored Scenarios
- **Endpoint:** `GET /api/v1/teacher/scenarios`
- **Access:** Authenticated (Teacher or Admin only)
- **Description:** Returns all custom scenario drafts, published scenarios, and assigned status authored by the authenticated educator.
- **Success Response (`200 OK`):**
```json
{
  "success": true,
  "data": {
    "count": 4,
    "scenarios": [ ... ]
  }
}
```

---

### 35. Get Teacher Scenario Details
- **Endpoint:** `GET /api/v1/teacher/scenarios/:id`
- **Access:** Authenticated (Author Teacher or Admin only)
- **Description:** Fetches detailed scenario configuration. Forbids teachers from viewing draft scenarios authored by other teachers (`403 Forbidden`).
- **Success Response (`200 OK`):**
```json
{
  "success": true,
  "data": {
    "scenario": { ... }
  }
}
```

---

### 36. Edit Draft Scenario
- **Endpoint:** `PATCH /api/v1/teacher/scenarios/:id`
- **Access:** Authenticated (Author Teacher or Admin only)
- **Description:** Modifies draft scenario properties, title, bilingual text, choices, or scoring. Enforces author ownership (`403 Forbidden` if another teacher attempts modification).
- **Request Body:**
```json
{
  "category": "opportunity"
}
```
- **Success Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Scenario updated successfully",
  "data": { "scenario": { ... } }
}
```

---

### 37. Validate and Publish Scenario
- **Endpoint:** `POST /api/v1/teacher/scenarios/:id/publish`
- **Access:** Authenticated (Author Teacher or Admin only)
- **Description:** Validates bilingual integrity, ensures $\ge 2$ choices with valid numeric payoffs, validates point rules (0–500 XP), and transitions scenario status from `draft` to `published`.
- **Success Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Scenario validated and published successfully",
  "data": {
    "scenario": {
      "_id": "670f5e1a2f3a4b0012a9c970",
      "status": "published",
      "isPublished": true
    }
  }
}
```

---

### 38. Assign Scenario to Classroom
- **Endpoint:** `POST /api/v1/teacher/scenarios/:id/assign`
- **Access:** Authenticated (Author Teacher or Admin only)
- **Description:** Assigns a published custom scenario to the teacher's classroom cohort. Prevents assigning draft scenarios (`400 Bad Request`) or assigning to classrooms not owned by the teacher (`403 Forbidden`).
- **Request Body:**
```json
{
  "classroomId": "670f5e1a2f3a4b0012a9c950",
  "instructions": "Complete this higher education comparison by Friday.",
  "rewardPoints": 60
}
```
- **Success Response (`201 Created`):**
```json
{
  "success": true,
  "message": "Scenario assigned to classroom successfully",
  "data": {
    "assignment": {
      "_id": "670f5e1a2f3a4b0012a9c980",
      "classroom": "670f5e1a2f3a4b0012a9c950",
      "type": "scenario",
      "rewardPoints": 60
    }
  }
}
```

---

## Module 10: Platform Administration

All administration endpoints require a valid access token for an active `admin` account. User responses exclude password hashes. New admin privileges must be provisioned outside the role-update endpoint.

### Dashboard
- **Endpoint:** `GET /api/v1/admin/dashboard`
- **Description:** Returns live counts of users by status, scenarios by publication state, and simulations.

### List Users
- **Endpoint:** `GET /api/v1/admin/users`
- **Filters:** `role` (`student`, `teacher`, `admin`), `status` (`active`, `suspended`, `pending`), and literal text `search` over name, email, and username.
- **Pagination:** `page` defaults to 1; `limit` defaults to 20 and is capped at 100.

### Change User Status
- **Endpoint:** `PATCH /api/v1/admin/users/:id/status`
- **Request:** `{ "status": "active" | "suspended" | "pending" }`
- **Security:** Self-lockout and deactivation/demotion of the last active administrator are rejected. Non-active accounts lose refresh tokens and cannot authenticate.

### Change User Role
- **Endpoint:** `PATCH /api/v1/admin/users/:id/role`
- **Request:** `{ "role": "student" | "teacher" | "admin" }`
- **Security:** The endpoint does not grant admin privileges. Self-demotion and demotion of the last active administrator are rejected.

### List Scenarios
- **Endpoint:** `GET /api/v1/admin/scenarios`
- **Filters:** `status` (`draft`, `published`, `archived`), `category`, and literal text `search` over scenario ID and localized English/Telugu titles.
- **Pagination:** `page` defaults to 1; `limit` defaults to 20 and is capped at 100.

### Moderate Scenario
- **Endpoint:** `PATCH /api/v1/admin/scenarios/:id/status`
- **Request:** `{ "status": "draft" | "published" | "archived" }`
- **Description:** Updates scenario status and the `isPublished` flag together.

### Read Audit Logs
- **Endpoint:** `GET /api/v1/admin/audit-logs`
- **Filters:** `actorId`, `action`, `targetType`, `from`, and `to`; paginated with a default limit of 50 and maximum of 100.
- **Security:** Read-only admin access. Logs record only the actor, target, changed field, and old/new values; credentials and tokens are never stored.

---

## Module 11: Leaderboards, Achievements & Analytics

All endpoints in this module require authentication. Self-service routes return the authenticated user's information. Classroom analytics require teacher/admin authorization and classroom access. Query options and error responses are subject to the validation and authorization implemented by each route; see the linked controller behavior and tests before relying on unlisted filters.

| Method and endpoint | Permission / purpose |
|---|---|
| `GET /api/v1/leaderboards/global` | Authenticated users; global leaderboard with privacy-preserving learner display |
| `GET /api/v1/leaderboards/classroom/:id` | Authenticated classroom access; classroom leaderboard |
| `GET /api/v1/achievements` | Authenticated users; achievement catalog |
| `GET /api/v1/users/me/achievements` | Authenticated account; own achievement progress |
| `GET /api/v1/users/me/points` | Authenticated account; own points |
| `GET /api/v1/analytics/me/overview` | Authenticated account; own learning overview |
| `GET /api/v1/analytics/me/decisions` | Authenticated account; own decision analytics |
| `GET /api/v1/analytics/me/financial-health` | Authenticated account; own financial-health metrics |
| `GET /api/v1/analytics/classrooms/:id` | Teacher/admin with classroom access; classroom analytics |
| `GET /api/v1/analytics/classrooms/:id/report` | Teacher/admin with classroom access; classroom report |

Example self-service request:

```http
GET /api/v1/analytics/me/overview
Authorization: Bearer <access-token>
```

---

## Module 12: Multiplayer Market Events — Not Implemented

The following five endpoints are part of the original 60-API plan but are **not registered or implemented**. Requests currently have no supported workflow and should not be sent as if these APIs were available:

| Planned method and endpoint | Status |
|---|---|
| `POST /api/v1/market-events` | Missing |
| `GET /api/v1/market-events/:id` | Missing |
| `POST /api/v1/market-events/:id/join` | Missing |
| `POST /api/v1/market-events/:id/actions` | Missing |
| `GET /api/v1/market-events/:id/results` | Missing |

No payload, success response, or permission contract is specified here because there is no implementation to verify. The existing simulation event routes are separate educational events and are not substitutes for the planned multiplayer market-event APIs.

## Phase 8 Audit Note

There are 55 registered business APIs out of the 60 planned. The five missing routes above are the only planned Phase 6 routes identified as absent. `GET /api/v1/health` is operational and is not counted in the business API total. The release is not complete; see [PROJECT_AUDIT.md](./PROJECT_AUDIT.md) and [TESTING_REPORT.md](./TESTING_REPORT.md) for evidence, risks, and limitations.
