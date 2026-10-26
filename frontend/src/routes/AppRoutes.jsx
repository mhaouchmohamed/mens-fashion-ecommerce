import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import ProtectedRoute from './ProtectedRoute'
import ShopLayout from '../layouts/ShopLayout'

import HomePage from '../pages/HomePage'
import ProductsPage from '../pages/ProductsPage'
import CategoryPage from '../pages/CategoryPage'
import ProductDetailPage from '../pages/ProductDetailPage'
import CartPage from '../pages/CartPage'
import CheckoutPage from '../pages/CheckoutPage'
import OrderSuccessPage from '../pages/OrderSuccessPage'
import SearchPage from '../pages/SearchPage'
import InfoPage from '../pages/InfoPage'
import NotFoundPage from '../pages/NotFoundPage'
import { INFO_PAGES } from '../utils/infoPages'

// Administration : chargée à la demande (jamais téléchargée par les clients)
const AdminLayout = lazy(() => import('../layouts/AdminLayout'))
const AdminLoginPage = lazy(() => import('../pages/admin/AdminLoginPage'))
const AdminDashboardPage = lazy(() => import('../pages/admin/AdminDashboardPage'))
const AdminProductsPage = lazy(() => import('../pages/admin/AdminProductsPage'))
const AdminProductFormPage = lazy(() => import('../pages/admin/AdminProductFormPage'))
const AdminCategoriesPage = lazy(() => import('../pages/admin/AdminCategoriesPage'))
const AdminOrdersPage = lazy(() => import('../pages/admin/AdminOrdersPage'))
const AdminOrderDetailPage = lazy(() => import('../pages/admin/AdminOrderDetailPage'))
const AdminInventoryPage = lazy(() => import('../pages/admin/AdminInventoryPage'))
const AdminSettingsPage = lazy(() => import('../pages/admin/AdminSettingsPage'))

function PageLoader() {
  return <div className="flex min-h-[50vh] items-center justify-center text-sand-500">Chargement...</div>
}

function AppRoutes() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* ----- Partie publique (client) ----- */}
        <Route element={<ShopLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/category/:slug" element={<CategoryPage />} />
          <Route path="/product/:slug" element={<ProductDetailPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/order-success" element={<OrderSuccessPage />} />
          <Route path="/search" element={<SearchPage />} />

          {/* Pages d'information : /about, /contact, /delivery... */}
          {Object.keys(INFO_PAGES).map((key) => (
            <Route key={key} path={`/${key}`} element={<InfoPage pageKey={key} />} />
          ))}
        </Route>

        {/* ----- Login admin : sans layout ----- */}
        <Route path="/admin/login" element={<AdminLoginPage />} />

        {/* ----- Administration : protégée ----- */}
        <Route element={<ProtectedRoute />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboardPage />} />
            <Route path="products" element={<AdminProductsPage />} />
            <Route path="products/create" element={<AdminProductFormPage />} />
            <Route path="products/:id/edit" element={<AdminProductFormPage />} />
            <Route path="categories" element={<AdminCategoriesPage />} />
            <Route path="orders" element={<AdminOrdersPage />} />
            <Route path="orders/:id" element={<AdminOrderDetailPage />} />
            <Route path="inventory" element={<AdminInventoryPage />} />
            <Route path="settings" element={<AdminSettingsPage />} />
          </Route>
        </Route>

        {/* ----- 404 ----- */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  )
}

export default AppRoutes