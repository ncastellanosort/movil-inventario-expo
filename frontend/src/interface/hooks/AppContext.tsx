import React, { createContext, useContext } from "react";
import { ClientRepository } from "../../infrastructure/repositories/ClientRepository";
import { ProductRepository } from "../../infrastructure/repositories/ProductRepository";
import { InvoiceRepository } from "../../infrastructure/repositories/InvoiceRepository";
import { DashboardRepository } from "../../infrastructure/repositories/DashboardRepository";

interface Dependencies {
  clientRepository: ClientRepository;
  productRepository: ProductRepository;
  invoiceRepository: InvoiceRepository;
  dashboardRepository: DashboardRepository;
}

const deps: Dependencies = {
  clientRepository: new ClientRepository(),
  productRepository: new ProductRepository(),
  invoiceRepository: new InvoiceRepository(),
  dashboardRepository: new DashboardRepository(),
};

const AppContext = createContext<Dependencies>(deps);

export function AppProvider({ children }: { children: React.ReactNode }) {
  return <AppContext.Provider value={deps}>{children}</AppContext.Provider>;
}

export function useDeps() {
  return useContext(AppContext);
}
