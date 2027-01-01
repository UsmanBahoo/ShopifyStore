import { useEffect, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import Header from './Header'
import Sidebar from './Sidebar'


function Layout() {
  const [storeSetupPending, setStoreSetupPending] = useState(
    () => localStorage.getItem('shopify-admin-needs-store-setup') === 'true'
  )
  const location = useLocation()
  const navigate = useNavigate()
  const isAddProduct = location.pathname === '/products/add'
  const isAddCollection = location.pathname === '/collections/add'
  const isSettings = location.pathname === '/settings' || location.pathname.startsWith('/settings/')
  const showUnsavedBar = isAddProduct || isAddCollection
  const backPath = isAddCollection ? '/collections' : '/products'

  useEffect(() => {
    const syncStoreSetupState = () => {
      setStoreSetupPending(
        localStorage.getItem('shopify-admin-needs-store-setup') === 'true'
      )
    }
    window.addEventListener('shopify-admin-store-setup-changed', syncStoreSetupState)
    return () =>
      window.removeEventListener('shopify-admin-store-setup-changed', syncStoreSetupState)
  }, [])

  const handleSave = () => {
    if (isAddCollection) {
      window.dispatchEvent(new CustomEvent('collection:save'))
      return
    }

    navigate(backPath)
  }

  return (
    <div>
      <Header
        showUnsavedBar={showUnsavedBar}
        onDiscard={() => navigate(backPath)}
        onSave={handleSave}
        saveDisabled={false}
      />
      <div className='flex w-full min-w-0 pt-13.25'>
        {!storeSetupPending && !isSettings && <Sidebar />}
        <main className='w-full min-w-0 flex-1'>
          {!storeSetupPending && <Outlet />}
        </main>
      </div>
    </div>
  )
}

export default Layout