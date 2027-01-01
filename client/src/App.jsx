import { useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import Navbar from './component/Navbar'
import Header from './component/Header'
import Hero from './component/Hero'
import Footer from './component/Footer'
import ProductsPage from './pages/ProductsPage'
import ProductDetailPage from './pages/ProductDetailPage'
import CollectionsPage from './pages/CollectionsPage'
import CollectionDetailPage from './pages/CollectionDetailPage'
import BlogPage from './pages/BlogPage'
import BlogPostPage from './pages/BlogPostPage'
import FeaturedProducts from './component/FeaturedProducts'
import BestSellers from './component/BestSellers'
import ProductFeature from './component/ProductFeature'
import ShopByCategory from './component/ShopByCategory'
import ShopByHairConcerns from './component/ShopByHairConcerns'
import Bundles from './component/Bundles'
import LovedByFans from './component/LovedByFans'
import JoinTheJourney from './component/JoinTheJourney'
import NewsletterSubscribe from './component/NewsletterSubscribe'
import TheRoutineEdit from './component/TheRoutineEdit'
import Checkout from './pages/Checkout'
import PublishedThemePage from './component/PublishedThemePage'
import { API_BASE, getStoreHandle } from './lib/api'
import ThemeDataProvider from './lib/ThemeDataProvider'
import { useThemeVersion } from './lib/themeContext'
import { readStorage, writeStorage } from './lib/storage'

function HomePage() {
  return (
    <>
      <Hero />
      <BestSellers />
      <ShopByHairConcerns />
      <ShopByCategory />
      <ProductFeature />
      <Bundles />
      <LovedByFans />
      <JoinTheJourney />
      <FeaturedProducts />
      <NewsletterSubscribe />
      <TheRoutineEdit />
    </>
  )
}

// The theme you import and publish in the admin is shown as the website.
// If no theme is published (or it has no page for the address), the built-in
// storefront below is shown instead. Edits are merged into that built-in design
// by lib/themeContext.js. To always use the built-in storefront only, put
// VITE_THEME_IFRAME=false in client/.env
const USE_THEME_IFRAME = import.meta.env.VITE_THEME_IFRAME !== 'false'

function App() {
  const location = useLocation()
  const isCheckout = location.pathname === '/checkout'
  // changes when the admin saves or publishes the theme -> the page is fetched again
  const themeVersion = useThemeVersion()
  const isStandalonePage = isCheckout
  const [themeResult, setThemeResult] = useState({
    pathname: null,
    html: null,
    error: '',
  })

  useEffect(() => {
    if (navigator.doNotTrack === '1') return

    let visitorId = readStorage('shopify-live-visitor-id', 'session')
    if (!visitorId) {
      visitorId = window.crypto?.randomUUID
        ? window.crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`
      writeStorage('shopify-live-visitor-id', visitorId, 'session')
    }

    const query = new URLSearchParams()
    const storeHandle = getStoreHandle(location.search)
    if (storeHandle) query.set('store', storeHandle)
    const queryString = query.toString()
    const trackingUrl = `${API_BASE}/live-view/track${queryString ? `?${queryString}` : ''}`
    const sendHeartbeat = () => {
      let cartCount = 0
      let cartItems = []
      try {
        const cart = readStorage('shopify-cart')
        const parsedCart = cart ? JSON.parse(cart) : []
        cartCount = Array.isArray(parsedCart)
          ? parsedCart.reduce((total, item) => total + (Number(item.quantity) || 0), 0)
          : 0
        cartItems = Array.isArray(parsedCart) ? parsedCart : []
      } catch (error) {
        console.warn('Live View cart count could not be read:', error)
      }

      fetch(trackingUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ visitorId, pagePath: location.pathname, cartCount, cartItems }),
        keepalive: true,
      }).catch((error) => console.warn('Live View heartbeat failed:', error))
    }

    sendHeartbeat()
    const intervalId = window.setInterval(sendHeartbeat, 30_000)
    return () => window.clearInterval(intervalId)
  }, [location.pathname, location.search])

  useEffect(() => {
    if (isCheckout || !USE_THEME_IFRAME) return

    const controller = new AbortController()
    async function loadPublishedTheme() {
      try {
        const query = new URLSearchParams({ path: location.pathname })
        const storeHandle = getStoreHandle(location.search)
        if (storeHandle) query.set('store', storeHandle)
        const response = await fetch(
          `${API_BASE}/themes/live/render?${query.toString()}`,
          { cache: 'no-store', signal: controller.signal },
        )
        if (response.status === 404) {
          setThemeResult({ pathname: location.pathname, html: null, error: '' })
          return
        }
        const result = await response.json()
        if (!response.ok) {
          throw new Error(result.message || `Theme render failed (${response.status})`)
        }
        setThemeResult({
          pathname: location.pathname,
          html: result.html,
          error: '',
        })
      } catch (error) {
        if (error.name === 'AbortError') return
        setThemeResult({
          pathname: location.pathname,
          html: null,
          error: error.message || 'Published theme could not be loaded.',
        })
      }
    }

    loadPublishedTheme()
    return () => controller.abort()
  }, [isCheckout, location.pathname, location.search, themeVersion])

  const currentThemeResult =
    themeResult.pathname === location.pathname ? themeResult : null
  const publishedTheme = isCheckout || !USE_THEME_IFRAME ? null : currentThemeResult?.html
  const themeError = isCheckout ? '' : currentThemeResult?.error

  if (publishedTheme) {
    return <PublishedThemePage html={publishedTheme} />
  }

  return (
    <div>
      {themeError && (
        <p role="alert" className="bg-amber-50 px-4 py-2 text-sm text-amber-900">
          Published theme could not be rendered; showing the built-in storefront instead.
          {' '}{themeError}
        </p>
      )}
      {!isStandalonePage && <Header />}
      {!isStandalonePage && <Navbar />}
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/products" element={<ProductsPage />} />
        <Route path="/products/:id" element={<ProductDetailPage />} />
        <Route path="/collections" element={<CollectionsPage />} />
        <Route path="/collections/all" element={<ProductsPage />} />
        <Route path="/collections/:id" element={<CollectionDetailPage />} />
        <Route path="/blogs" element={<BlogPage />} />
        <Route path="/blogs/:id" element={<BlogPostPage />} />
        <Route path="/checkout" element={<Checkout />} />
      </Routes>
      {!isStandalonePage && <Footer />}
    </div>
  )
}

function Root() {
  return (
    <BrowserRouter>
      <ThemeDataProvider>
        <div>
          <App />
        </div>
      </ThemeDataProvider>
    </BrowserRouter>
  )
}

export default Root
