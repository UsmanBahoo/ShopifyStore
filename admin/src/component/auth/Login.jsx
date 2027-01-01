import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'

export default function ShopifyLogin() {
  const navigate = useNavigate()
  const [email, setEmail] = useState(() => localStorage.getItem('shopify-admin-email') || '')

  const handleContinue = (event) => {
    event.preventDefault()
    localStorage.setItem('shopify-admin-email', email)
    navigate('/password')
  }

  return (
    <div className='min-h-screen w-full bg-black flex flex-col items-center justify-center px-4 py-12 relative overflow-hidden'>
      <div className='pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(40,40,40,0.6)_0%,rgba(0,0,0,1)_70%)]' />

      <div className='relative z-10 flex flex-col items-center w-full'>
        <div className='mb-8'>
          <ShopifyBagIcon className='w-16 h-16' />
        </div>

        <form onSubmit={handleContinue} className='w-full max-w-md bg-white rounded-2xl shadow-2xl p-8'>
          <h1 className='text-2xl font-bold text-gray-900'>Log in</h1>
          <p className='text-sm text-gray-500 mt-1 mb-6'>Continue to Shopify</p>

          <label htmlFor='email' className='block text-sm text-gray-800 mb-1'>
            Email
          </label>
          <input
            id='email'
            type='email'
            autoComplete='email'
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder='you@example.com'
            className='w-full rounded-lg border-2 border-blue-500 bg-blue-50 px-3 py-2.5 text-sm text-gray-900 outline-none focus:ring-2 focus:ring-blue-200 mb-4'
          />

          <button
            type='submit'
            className='w-full bg-gray-900 hover:bg-black text-white font-semibold text-sm rounded-lg py-2.5 transition-colors'
          >
            Continue with email
          </button>

          <p className='text-sm text-gray-600 mt-6'>
            New to Shopify?{' '}
            <button
              type='button'
              onClick={() => navigate('/signup')}
              className='text-blue-600 hover:underline font-medium'
            >
              Get started →
            </button>
          </p>
        </form>

        <div className='mt-10 text-center max-w-lg'>
          <a href='#' className='text-white text-sm font-medium hover:underline'>
            Need Help?
          </a>
          <p className='text-gray-400 text-xs mt-2 leading-relaxed'>
            By continuing, you agree to the{' '}
            <a href='#' className='text-gray-200 hover:underline'>
              Terms
            </a>{' '}
            and{' '}
            <a href='#' className='text-gray-200 hover:underline'>
              Privacy Policy
            </a>
            , and to receive marketing emails from Shopify. Unsubscribe anytime.
          </p>
        </div>
      </div>
    </div>
  )
}

function ShopifyBagIcon({ className }) {
  return (
    <svg viewBox='0 0 48 48' className={className} fill='none'>
      <path
        d='M34 12c0-4-3-8-8-8s-8 4-8 8H12l-3 26c-.3 2.2 1.4 4 3.6 4h22.8c2.2 0 3.9-1.8 3.6-4L36 12h-2z'
        fill='#95BF47'
      />
      <path
        d='M26 4c-5 0-8 4-8 8h4c0-2.5 1.5-5 4-5 .3 0 .6 0 .9.1 1 .3 1.6 1.2 1.9 2.2h3.9C31.8 6.3 29.2 4 26 4z'
        fill='#5E8E3E'
      />
      <path d='M24 20l-2 8h4l2-8z' fill='#fff' />
      <text x='20' y='30' fontSize='14' fill='#fff' fontFamily='Arial, sans-serif' fontWeight='bold'>
        S
      </text>
    </svg>
  )
}
