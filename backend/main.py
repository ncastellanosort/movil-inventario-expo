from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from interfaces.routers import (
    auth_router,
    client_router,
    product_router,
    invoice_router,
    dashboard_router,
)

app = FastAPI(title="Invoice Management API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router.router, prefix="/api/v1/auth", tags=["Auth"])
app.include_router(client_router.router, prefix="/api/v1/clients", tags=["Clients"])
app.include_router(product_router.router, prefix="/api/v1/products", tags=["Products"])
app.include_router(invoice_router.router, prefix="/api/v1/invoices", tags=["Invoices"])
app.include_router(dashboard_router.router, prefix="/api/v1/dashboard", tags=["Dashboard"])


@app.get("/api/health")
def health():
    return {"status": "ok"}
