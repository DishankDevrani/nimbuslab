# NimbusLab Cloud Architecture

## Architecture Diagram

```mermaid
flowchart TD
    A[Admin] --> C
    B[Tenant] --> C

    C["Vercel - React Frontend"]
    C -->|HTTPS REST API| D

    subgraph Render Backend
        D[Node.js and Express]
        D --> E[Authentication and Authorization]
        D --> F[VM Lifecycle Management]
        D --> G[Placement Engine]
        D --> H[Host Management]
        D --> I[Billing Engine]
        D --> J[Event Logging]
    end

    E --> K
    F --> K
    G --> K
    H --> K
    I --> K
    J --> K

    K[(MongoDB Atlas)]

    L[GitHub Repository] -. Deployment .-> C
    L -. Deployment .-> D
```

## Cloud Services

| Layer | Platform | Service Model |
|---|---|---|
| Frontend | Vercel | PaaS |
| Backend | Render | PaaS |
| Database | MongoDB Atlas | DBaaS |
| Version Control | GitHub | SaaS |

## Architecture Explanation

- Vercel hosts the React frontend.
- Render hosts the stateless Express REST API.
- MongoDB Atlas provides persistent cloud storage.
- GitHub provides version control and deployment integration.
- JWT authentication controls admin and tenant access.
- Physical hosts and virtual machines are simulated by the backend.
- The placement engine implements Best-Fit and First-Fit algorithms.
- The billing engine calculates charges using VM running periods.
- Event logging records VM lifecycle and migration operations.

