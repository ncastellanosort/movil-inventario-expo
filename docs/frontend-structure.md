# Frontend Structure — Clean Architecture (Expo + TypeScript)

```
frontend/
├── app.json
├── App.tsx                          ← Entry point, providers
├── babel.config.js
├── tsconfig.json
├── package.json
├── .env                             ← EXPO_PUBLIC_API_URL, EXPO_PUBLIC_SUPABASE_URL, etc.
│
├── src/
│   ├── domain/                      ← INNER LAYER: zero dependencies
│   │   ├── models/
│   │   │   ├── User.ts
│   │   │   ├── Client.ts
│   │   │   ├── Product.ts
│   │   │   ├── Invoice.ts
│   │   │   └── InvoiceItem.ts
│   │   └── repositories/
│   │       ├── AuthRepository.ts    ← Abstract class / interface
│   │       ├── ClientRepository.ts
│   │       ├── ProductRepository.ts
│   │       ├── InvoiceRepository.ts
│   │       └── DashboardRepository.ts
│   │
│   ├── application/                 ← Use cases, DTOs
│   │   ├── dto/
│   │   │   ├── RegisterDTO.ts
│   │   │   ├── LoginDTO.ts
│   │   │   ├── ClientDTO.ts
│   │   │   ├── ProductDTO.ts
│   │   │   ├── CreateInvoiceDTO.ts
│   │   │   ├── DashboardSummaryDTO.ts
│   │   │   ├── TopProductDTO.ts
│   │   │   └── RevenueOverTimeDTO.ts
│   │   └── usecases/
│   │       ├── auth/
│   │       │   ├── RegisterUseCase.ts
│   │       │   └── LoginUseCase.ts
│   │       ├── clients/
│   │       │   ├── GetClientsUseCase.ts
│   │       │   └── CreateClientUseCase.ts
│   │       ├── products/
│   │       │   ├── GetProductsUseCase.ts
│   │       │   └── CreateProductUseCase.ts
│   │       ├── invoices/
│   │       │   ├── GetInvoicesUseCase.ts
│   │       │   ├── GetInvoiceByIdUseCase.ts
│   │       │   └── CreateInvoiceUseCase.ts
│   │       └── dashboard/
│   │           ├── GetDashboardSummaryUseCase.ts
│   │           ├── GetTopProductsUseCase.ts
│   │           └── GetRevenueOverTimeUseCase.ts
│   │
│   ├── infrastructure/              ← Adapters, HTTP client, Supabase
│   │   ├── http/
│   │   │   ├── HttpClient.ts        ← Axios instance with JWT interceptor
│   │   │   └── apiRoutes.ts         ← URL constants
│   │   ├── repositories/
│   │   │   ├── SupabaseAuthRepository.ts
│   │   │   ├── ApiClientRepository.ts
│   │   │   ├── ApiProductRepository.ts
│   │   │   ├── ApiInvoiceRepository.ts
│   │   │   └── ApiDashboardRepository.ts
│   │   └── storage/
│   │       └── SecureTokenStorage.ts ← Expo SecureStore wrapper
│   │
│   └── interface/                   ← UI (screens, components, navigation)
│       ├── navigation/
│       │   ├── RootNavigator.tsx
│       │   ├── AuthStack.tsx
│       │   ├── MainTabs.tsx
│       │   └── InvoiceStack.tsx
│       ├── screens/
│       │   ├── auth/
│       │   │   ├── LoginScreen.tsx
│       │   │   └── RegisterScreen.tsx
│       │   ├── clients/
│       │   │   ├── ClientsListScreen.tsx
│       │   │   └── CreateClientScreen.tsx
│       │   ├── products/
│       │   │   ├── ProductsListScreen.tsx
│       │   │   └── CreateProductScreen.tsx
│       │   ├── invoices/
│       │   │   ├── InvoicesListScreen.tsx
│       │   │   ├── CreateInvoiceScreen.tsx
│       │   │   └── InvoiceDetailScreen.tsx
│       │   └── dashboard/
│       │       └── DashboardScreen.tsx
│       ├── components/
│       │   ├── common/
│       │   │   ├── Button.tsx
│       │   │   ├── Input.tsx
│       │   │   ├── Card.tsx
│       │   │   ├── Loading.tsx
│       │   │   └── EmptyState.tsx
│       │   ├── clients/
│       │   │   └── ClientCard.tsx
│       │   ├── products/
│       │   │   └── ProductCard.tsx
│       │   ├── invoices/
│       │   │   ├── InvoiceCard.tsx
│       │   │   └── InvoiceItemRow.tsx
│       │   └── dashboard/
│       │       ├── SummaryCard.tsx
│       │       └── RevenueChart.tsx
│       └── hooks/
│           ├── useAuth.ts
│           ├── useClients.ts
│           ├── useProducts.ts
│           ├── useInvoices.ts
│           └── useDashboard.ts
│
└── assets/
    ├── images/
    └── fonts/
```

---

## Layer Rules

| Layer          | Can import from               | Cannot import from                  |
|----------------|-------------------------------|-------------------------------------|
| domain         | nothing                       | application, infrastructure, interface |
| application    | domain                        | infrastructure, interface           |
| infrastructure | domain, application           | interface                           |
| interface      | domain, application           | infrastructure (via DI/context)     |

---

## Key Files

### `domain/models/Client.ts`
```ts
export interface Client {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  createdAt: string;
}
```

### `domain/repositories/ClientRepository.ts`
```ts
export abstract class ClientRepository {
  abstract getAll(search?: string): Promise<Client[]>;
  abstract create(data: CreateClientDTO): Promise<Client>;
}
```

### `infrastructure/repositories/ApiClientRepository.ts`
```ts
export class ApiClientRepository extends ClientRepository {
  constructor(private http: HttpClient) { super(); }

  async getAll(search?: string): Promise<Client[]> {
    const res = await this.http.get('/clients', { params: { search } });
    return res.data.items;
  }

  async create(data: CreateClientDTO): Promise<Client> {
    const res = await this.http.post('/clients', data);
    return res.data;
  }
}
```

### `application/usecases/clients/GetClientsUseCase.ts`
```ts
export class GetClientsUseCase {
  constructor(private repo: ClientRepository) {}

  async execute(search?: string): Promise<Client[]> {
    return this.repo.getAll(search);
  }
}
```

### `interface/screens/clients/ClientsListScreen.tsx`
```tsx
// Uses GetClientsUseCase via dependency injection (context or prop)
// Renders FlatList of ClientCard components
// Search bar at top → calls execute(search)
// FAB → navigates to CreateClientScreen
```

---

## DI Pattern

Use React Context for simple DI (no need for a DI library):

```tsx
// App.tsx
const http = new HttpClient();
const clientRepo = new ApiClientRepository(http);
const getClientsUseCase = new GetClientsUseCase(clientRepo);

<AppContext.Provider value={{ getClientsUseCase, ... }}>
  <Navigation />
</AppContext.Provider>
```
