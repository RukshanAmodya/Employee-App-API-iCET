# Employee App - Frontend (iCET Final Coursework)

A clean, minimalist Employee Management web application built with **HTML5**, **Bootstrap 5**, and **Vanilla JavaScript (ES6+)** consuming the **Employee App REST API** (`/api/EmployeeApp`).

## Tech Stack
- HTML5
- Bootstrap 5 (CDN)
- Vanilla JavaScript (`fetch` API)

## Project Structure
```text
Employee App API/
├── index.html      # Main layout, employee table, and add/edit modal
├── css/
│   └── style.css   # Minimalist custom styling
├── js/
│   ├── api.js      # API_BASE config, fetch helpers, and alert helper
│   └── app.js      # Department/designation lookups, search, and CRUD logic
└── README.md
```

## Implemented Endpoints
| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `GET` | `/api/EmployeeApp/GetDepartments` | Load department dropdown |
| `GET` | `/api/EmployeeApp/GetDesignationsByDeptId` | Load designations for selected department |
| `GET` | `/api/EmployeeApp/GetEmployees` | List all employees |
| `GET` | `/api/EmployeeApp/{id}` | Get single employee details for editing |
| `POST` | `/api/EmployeeApp/CreateEmployee` | Create a new employee |
| `PUT` | `/api/EmployeeApp/UpdateEmployee` | Update an existing employee (`?id=...`) |
| `DELETE` | `/api/EmployeeApp/DeleteEmployee` | Delete an employee (`?id=...`) |

## How to Run
1. Update `API_BASE` in `js/api.js` if your backend URL is different.
2. Open `index.html` in your browser (or use VS Code Live Server).
