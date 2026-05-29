import React from "react";
import { NavigationContainer, DefaultTheme } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import LoginScreen from "../screens/auth/LoginScreen";
import RegisterScreen from "../screens/auth/RegisterScreen";
import DashboardScreen from "../screens/dashboard/DashboardScreen";
import ClientListScreen from "../screens/clients/ClientListScreen";
import CreateClientScreen from "../screens/clients/CreateClientScreen";
import EditClientScreen from "../screens/clients/EditClientScreen";
import ProductListScreen from "../screens/products/ProductListScreen";
import CreateProductScreen from "../screens/products/CreateProductScreen";
import EditProductScreen from "../screens/products/EditProductScreen";
import InvoiceListScreen from "../screens/invoices/InvoiceListScreen";
import CreateInvoiceScreen from "../screens/invoices/CreateInvoiceScreen";
import InvoiceDetailScreen from "../screens/invoices/InvoiceDetailScreen";
import LoadingSpinner from "../components/LoadingSpinner";
import { useAuth } from "../hooks/useAuth";
import { Client } from "../../domain/entities/Client";
import { Product } from "../../domain/entities/Product";
import { colors } from "../../theme/colors";

const navTheme = {
  ...DefaultTheme,
  dark: true,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.accent,
    background: colors.bg,
    card: colors.surface,
    text: colors.textPrimary,
    border: colors.border,
    notification: colors.danger,
  },
};

const headerOptions = {
  headerStyle: { backgroundColor: colors.surface },
  headerTintColor: colors.textPrimary,
  headerTitleStyle: { fontWeight: "600" as const },
};

export type RootStackParamList = {
  Login: undefined;
  Register: undefined;
  Dashboard: undefined;
  ClientList: undefined;
  CreateClient: undefined;
  EditClient: { client: Client };
  ProductList: undefined;
  CreateProduct: undefined;
  EditProduct: { product: Product };
  InvoiceList: undefined;
  CreateInvoice: undefined;
  InvoiceDetail: { invoiceId: string };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingSpinner message="Loading..." />;
  }

  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator initialRouteName={user ? "Dashboard" : "Login"} screenOptions={{ headerShown: false, ...headerOptions }}>
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Register" component={RegisterScreen} />
        <Stack.Screen name="Dashboard" component={DashboardScreen} options={{ headerShown: true, title: "Dashboard", headerBackVisible: false }} />
        <Stack.Screen name="ClientList" component={ClientListScreen} options={{ headerShown: true, title: "Clients" }} />
        <Stack.Screen name="CreateClient" component={CreateClientScreen} options={{ headerShown: true, title: "New Client" }} />
        <Stack.Screen name="EditClient" component={EditClientScreen} options={{ headerShown: true, title: "Edit Client" }} />
        <Stack.Screen name="ProductList" component={ProductListScreen} options={{ headerShown: true, title: "Products" }} />
        <Stack.Screen name="CreateProduct" component={CreateProductScreen} options={{ headerShown: true, title: "New Product" }} />
        <Stack.Screen name="EditProduct" component={EditProductScreen} options={{ headerShown: true, title: "Edit Product" }} />
        <Stack.Screen name="InvoiceList" component={InvoiceListScreen} options={{ headerShown: true, title: "Invoices" }} />
        <Stack.Screen name="CreateInvoice" component={CreateInvoiceScreen} options={{ headerShown: true, title: "New Invoice" }} />
        <Stack.Screen name="InvoiceDetail" component={InvoiceDetailScreen} options={{ headerShown: true, title: "Invoice Detail" }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
