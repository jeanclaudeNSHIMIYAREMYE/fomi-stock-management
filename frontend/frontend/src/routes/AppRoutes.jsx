import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from '../components/common/Layout/Layout';
import PrivateRoute from './PrivateRoute';

// Auth Pages
import Login from '../components/auth/Login';
import Register from '../components/auth/Register';
import ForgotPassword from '../components/auth/ForgotPassword';
import ResetPassword from '../components/auth/ResetPassword';
import Logout from '../components/auth/Logout';

// Dashboard
import Dashboard from '../components/dashboard/Dashboard';

// Categories
import CategoriesList from '../components/categories/CategoriesList';
import CategoryForm from '../components/categories/CategoryForm';
import CategoryDetails from '../components/categories/CategoryDetails';

// Units
import UnitsList from '../components/units/UnitsList';
import UnitForm from '../components/units/UnitForm';
import UnitDetails from '../components/units/UnitDetails';

// Suppliers
import SuppliersList from '../components/suppliers/SuppliersList';
import SupplierForm from '../components/suppliers/SupplierForm';
import SupplierDetails from '../components/suppliers/SupplierDetails';

// Products
import ProductsList from '../components/products/ProductsList';
import ProductForm from '../components/products/ProductForm';
import ProductDetails from '../components/products/ProductDetails';

// Stock Entries
import StockEntriesList from '../components/stock-entries/StockEntriesList';
import StockEntryForm from '../components/stock-entries/StockEntryForm';
import StockEntryDetails from '../components/stock-entries/StockEntryDetails';

// Stock Outputs
import StockOutputsList from '../components/stock-outputs/StockOutputsList';
import StockOutputForm from '../components/stock-outputs/StockOutputForm';
import StockOutputDetails from '../components/stock-outputs/StockOutputDetails';

// Inventory
import InventoryList from '../components/inventory/InventoryList';
import InventoryForm from '../components/inventory/InventoryForm';
import InventoryDetails from '../components/inventory/InventoryDetails';

// Audits
import AuditLogList from '../components/audits/AuditLogList';
import AuditDetails from '../components/audits/AuditDetails';

// Notifications
import NotificationsList from '../components/notifications/NotificationsList';
import NotificationPreferences from '../components/notifications/NotificationPreferences';



// Users
import UsersList from '../components/users/UsersList';
import UserForm from '../components/users/UserForm';
import UserProfile from '../components/users/UserProfile';
import UserDetails from '../components/users/UserDetails';

// Departments
import DepartmentsList from '../components/departments/DepartmentsList';
import DepartmentForm from '../components/departments/DepartmentForm';
import DepartmentDetails from '../components/departments/DepartmentDetails';

// Settings
import Settings from '../components/settings/Settings';
import Reports from '../components/reports/Reports';

const AppRoutes = () => {
  return (
    <BrowserRouter
      future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true,
      }}
    >
      <Routes>
        {/* ============ AUTH ROUTES ============ */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/logout" element={<Logout />} />

        {/* ============ PROTECTED ROUTES ============ */}
        <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          
          {/* ===== DASHBOARD ===== */}
          <Route path="dashboard" element={<Dashboard />} />
          
          {/* ===== CATEGORIES ===== */}
          <Route path="categories" element={<CategoriesList />} />
          <Route path="categories/new" element={<CategoryForm />} />
          <Route path="categories/:id" element={<CategoryDetails />} />
          <Route path="categories/:id/edit" element={<CategoryForm />} />
          
          {/* ===== UNITS ===== */}
          <Route path="units" element={<UnitsList />} />
          <Route path="units/new" element={<UnitForm />} />
          <Route path="units/:id" element={<UnitDetails />} />
          <Route path="units/:id/edit" element={<UnitForm />} />
          
          {/* ===== SUPPLIERS ===== */}
          <Route path="suppliers" element={<SuppliersList />} />
          <Route path="suppliers/new" element={<SupplierForm />} />
          <Route path="suppliers/:id" element={<SupplierDetails />} />
          <Route path="suppliers/:id/edit" element={<SupplierForm />} />
          
          {/* ===== PRODUCTS ===== */}
          <Route path="products" element={<ProductsList />} />
          <Route path="products/new" element={<ProductForm />} />
          <Route path="products/:id" element={<ProductDetails />} />
          <Route path="products/:id/edit" element={<ProductForm />} />
          
          {/* ===== STOCK ENTRIES ===== */}
          <Route path="stock-entries" element={<StockEntriesList />} />
          <Route path="stock-entries/new" element={<StockEntryForm />} />
          <Route path="stock-entries/:id" element={<StockEntryDetails />} />
          <Route path="stock-entries/:id/edit" element={<StockEntryForm />} />
          
          {/* ===== STOCK OUTPUTS ===== */}
          <Route path="stock-outputs" element={<StockOutputsList />} />
          <Route path="stock-outputs/new" element={<StockOutputForm />} />
          <Route path="stock-outputs/:id" element={<StockOutputDetails />} />
          <Route path="stock-outputs/:id/edit" element={<StockOutputForm />} />
          
          {/* ===== INVENTORY ===== */}
          <Route path="inventory" element={<InventoryList />} />
          <Route path="inventory/new" element={<InventoryForm />} />
          <Route path="inventory/:id" element={<InventoryDetails />} />
          <Route path="inventory/:id/edit" element={<InventoryForm />} />
          
          {/* ===== AUDITS ===== */}
          <Route path="audits" element={<AuditLogList />} />
          <Route path="audits/:id" element={<AuditDetails />} />
          
          {/* ===== NOTIFICATIONS ===== */}
          <Route path="notifications" element={<NotificationsList />} />
          <Route path="notifications/preferences" element={<NotificationPreferences />} />
          
     
          
          {/* ===== USERS (Admin only) ===== */}
          <Route path="users" element={
            <PrivateRoute requiredRole="ADMIN">
              <UsersList />
            </PrivateRoute>
          } />
          <Route path="users/new" element={
            <PrivateRoute requiredRole="ADMIN">
              <UserForm />
            </PrivateRoute>
          } />
          <Route path="users/:id" element={
            <PrivateRoute requiredRole="ADMIN">
              <UserDetails />
            </PrivateRoute>
          } />
          <Route path="users/:id/edit" element={
            <PrivateRoute requiredRole="ADMIN">
              <UserForm />
            </PrivateRoute>
          } />
          
          {/* ===== DEPARTMENTS ===== */}
          <Route path="departments" element={<DepartmentsList />} />
          <Route path="departments/new" element={<DepartmentForm />} />
          <Route path="departments/:id" element={<DepartmentDetails />} />
          <Route path="departments/:id/edit" element={<DepartmentForm />} />
          
          {/* ===== PROFILE & SETTINGS ===== */}
          <Route path="profile" element={<UserProfile />} />
          <Route path="settings" element={<Settings />} />
          <Route path="reports" element={<Reports />} />
        </Route>

        {/* ===== 404 - NOT FOUND ===== */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default AppRoutes;
