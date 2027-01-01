import React from 'react'
import { Navigate, Outlet, Route, Routes } from 'react-router-dom'
import Layout from './component/layout/Layout'
import Products from './component/Pages/sidebar/Products'
import AddProduct from './component/Pages/sidebar/AddProduct'
import CollectionsPage from './component/Pages/sidebar/CollectionsPage'
import AddCollection from './component/Pages/sidebar/AddCollection'
import HomeWithOnboarding from './component/Pages/sidebar/HomeWithOnboarding'
import BlogPosts from './component/Pages/sidebar/BlogPosts'
import BlogPostsScreen from './component/Pages/sidebar/BlogPostsScreen'
import AddBlogPost from './component/Pages/sidebar/AddBlogPost'
import Customers from './component/Pages/sidebar/Customers'
import Orders from './component/Pages/sidebar/Orders'
import CreateOrder from './component/Pages/sidebar/CreateOrder'
import Drafts from './component/Pages/sidebar/Drafts'
import ShippingLabels from './component/Pages/sidebar/Shippinglabels'
import AbandonedCheckoutsPage from './component/Pages/sidebar/AbandonedCheckoutsPage'
import InventoryTable from './component/Pages/sidebar/InventoryTable'
import PurchaseOrders from './component/Pages/sidebar/PurchaseOrders'
import Transfers from './component/Pages/sidebar/Transfers'
import GiftCards from './component/Pages/sidebar/GiftCards'
import Segments from './component/Pages/sidebar/Segments'
import Companies from './component/Pages/sidebar/Companies'
import Discounts from './component/Pages/sidebar/Discounts'
import Markets from './component/Pages/sidebar/Markets'
import Metaobjects from './component/Pages/sidebar/Metaobjects'
import Menus from './component/Pages/sidebar/Menus'
import MainMenuEditor from './component/Pages/sidebar/MainMenuEditor'
import FooterMenuEditor from './component/Pages/sidebar/FooterMenuEditor'
import Pages from './component/Pages/sidebar/Pages'
import Preferences from './component/Pages/sidebar/Preferences'
import OnlineStore from './component/Pages/sidebar/OnlineStore'
import Agentic from './component/Pages/sidebar/Agentic'
import Suppliers from './component/Pages/sidebar/Suppliers'
import Payments from './component/Pages/sidebar/Payments'
import CollectiveSettings from './component/Pages/sidebar/CollectiveSettings'
import BrandPage from './component/Pages/sidebar/BrandPage'
import Discovery from './component/Pages/sidebar/Discovery'
import CustomerAccount from './component/Pages/sidebarsetting/CustomerAccount'
import Files from './component/Pages/sidebar/Files'
import Growth from './component/Pages/sidebar/Growth'
import Campaigns from './component/Pages/sidebar/Campaigns'
import Reports from './component/Pages/sidebar/Reports'
import Analytics from './component/Pages/sidebar/Analytics'
import AttributionChart from './component/Pages/sidebar/AttributionChart'
import Autopilot from './component/Pages/sidebar/Autopilot'
import LiveViewPage from './component/Pages/sidebar/LiveViewPage'
import Catalogs from './component/Pages/sidebar/Catalogs'
import Rollouts from './component/Pages/sidebar/Rollouts'
import Finance from './component/Pages/sidebar/Finance'
import Credit from './component/Pages/sidebar/Credit'
import BillPay from './component/Pages/sidebar/BillPay'
import SettingSidebar from './component/Pages/sidebarsetting/SettingSidebar'
import AddMetaobjectDefinition from './component/Pages/sidebar/AddMetaobjectDefinition'
import MetafieldsAndMetaobjects from './component/Pages/sidebar/MetafieldsAndMetaobjects'
import ProductMetafieldDefinitions from './component/Pages/sidebar/ProductMetafieldDefinitions'
import MetafieldDefinitionDetail from './component/Pages/sidebar/MetafieldDefinitionDetail'
import Login from './component/auth/Login'
import Password from './component/auth/Password'
import Signup from './component/auth/Signup'
import { isLoggedIn } from './lib/api'

function isAuthenticated() {
  return isLoggedIn()
}

function RequireAuth() {
  return isAuthenticated() ? <Outlet /> : <Navigate to='/login' replace />
}

function PublicOnly({ children }) {
  return isAuthenticated() ? <Navigate to='/products' replace /> : children
}

function PlaceholderPage({ title }) {
  return (
    <div className='min-h-screen bg-[#f1f1f0] p-10'>
      <h1 className='text-[22px] font-semibold text-gray-900'>{title}</h1>
    </div>
  )
}

function App() {
  return (
    <Routes>
      <Route
        path='login'
        element={
          <PublicOnly>
            <Login />
          </PublicOnly>
        }
      />
      <Route
        path='password'
        element={
          <PublicOnly>
            <Password />
          </PublicOnly>
        }
      />
      <Route
        path='signup'
        element={
          <PublicOnly>
            <Signup />
          </PublicOnly>
        }
      />

      <Route element={<RequireAuth />}>
        <Route element={<Layout />}>
          <Route index element={<Navigate to='/products' replace />} />
          <Route path='home' element={<HomeWithOnboarding />} />
          <Route path='orders' element={<Orders />} />
          <Route path='orders/create' element={<CreateOrder />} />
          <Route path='orders/:id' element={<Orders />} />
          <Route path='drafts' element={<Drafts />} />
          <Route path='shipping-labels' element={<ShippingLabels />} />
          <Route path='abandoned-checkouts' element={<AbandonedCheckoutsPage />} />
          <Route path='products' element={<Products />} />
          <Route path='inventory' element={<InventoryTable />} />
          <Route path='purchase-orders' element={<PurchaseOrders />} />
          <Route path='transfers' element={<Transfers />} />
          <Route path='gift-cards' element={<GiftCards />} />
          <Route path='segments' element={<Segments />} />
          <Route path='companies' element={<Companies />} />
          <Route path='discounts' element={<Discounts />} />
          <Route path='markets' element={<Markets />} />
          <Route path='metaobjects' element={<Metaobjects />} />
          <Route path='menus' element={<Menus />} />
          <Route path='menus/main' element={<MainMenuEditor />} />
          <Route path='menus/footer' element={<FooterMenuEditor />} />
          <Route path='menus/customer-account' element={<CustomerAccount />} />
          <Route path='files' element={<Files />} />
          <Route path='pages' element={<Pages />} />
          <Route path='online-store' element={<OnlineStore />} />
          <Route path='online-store/preferences' element={<Preferences />} />
          <Route path='agentic' element={<Agentic />} />
          <Route path='suppliers' element={<Suppliers />} />
          <Route path='payments' element={<Payments />} />
          <Route path='collective-settings' element={<CollectiveSettings />} />
          <Route path='brand' element={<BrandPage />} />
          <Route path='discovery' element={<Discovery />} />
          <Route path='growth' element={<Growth />} />
          <Route path='campaigns' element={<Campaigns />} />
          <Route path='reports' element={<Reports />} />
          <Route path='products/add' element={<AddProduct />} />
          <Route path='collections' element={<CollectionsPage />} />
          <Route path='collections/add' element={<AddCollection />} />
          <Route path='blogs' element={<BlogPosts />} />
          <Route path='blogs/add' element={<AddBlogPost />} />
          <Route path='blogs-screen' element={<BlogPostsScreen />} />
          <Route path='customers' element={<Customers />} />
          <Route path='analytics' element={<Analytics />} />
          <Route path='attribution' element={<AttributionChart />} />
          <Route path='autopilot' element={<Autopilot />} />
          <Route path='live-view' element={<LiveViewPage />} />
          <Route path='catalogs' element={<Catalogs />} />
          <Route path='rollouts' element={<Rollouts />} />
          <Route path='finance' element={<Finance />} />
          <Route path='credit' element={<Credit />} />
          <Route path='bill-pay' element={<BillPay />} />
          <Route path='settings' element={<Navigate to='/settings/plan' replace />} />
          <Route path='settings/*' element={<SettingSidebar />} />
          <Route path='settings/metafields/manage' element={<MetafieldsAndMetaobjects />} />
          <Route path='settings/metafields/products' element={<ProductMetafieldDefinitions />} />
          <Route path='settings/metafields/products/:definitionId' element={<MetafieldDefinitionDetail />} />
          <Route path='settings/metafields/add' element={<AddMetaobjectDefinition />} />
          <Route path='help' element={<PlaceholderPage title='Help' />} />
          <Route path='AddProductScreen' element={<PlaceholderPage title='Add Product Screen' />} />
          <Route path='*' element={<Navigate to='/home' replace />} />
        </Route>
      </Route>

      <Route path='*' element={<Navigate to={isAuthenticated() ? '/home' : '/login'} replace />} />
    </Routes>
  )
}

export default App
