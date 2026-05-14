import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { ToastProvider } from './context/ToastContext'
import { GdcnDashboard } from './components/dashboard/GdcnDashboard'
import { ProductsPage } from './pages/products/ProductsPage'
import { ProductDetailPage } from './pages/product/ProductDetailPage'
import { SuppliersPage } from './pages/suppliers/SuppliersPage'
import { ValidationPage } from './pages/validation/ValidationPage'
import { PassportsPage } from './pages/passports/PassportsPage'
import { SettingsPage } from './pages/settings/SettingsPage'
import { SupplierPortalPage } from './pages/portal/SupplierPortalPage'

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <Routes>
          <Route path="/" element={<GdcnDashboard />} />
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/products/:sku" element={<ProductDetailPage />} />
          <Route path="/suppliers" element={<SuppliersPage />} />
          <Route path="/validation" element={<ValidationPage />} />
          <Route path="/passports" element={<PassportsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/portal/:token" element={<SupplierPortalPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </ToastProvider>
    </BrowserRouter>
  )
}
