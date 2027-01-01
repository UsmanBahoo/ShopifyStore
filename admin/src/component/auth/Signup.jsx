import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { registerRequest } from '../../lib/api'

export default function ShopifySignup() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (loading) return
    setError('')
    setLoading(true)
    try {
    const email = form.email.trim()
    await registerRequest(form.name.trim(), email, form.password)
    localStorage.setItem('shopify-admin-email', email)
    localStorage.setItem('shopify-admin-needs-store-setup', 'true')
    navigate('/login', { replace: true })
    } catch (err) {
      setError(err.message || 'Account nahi ban saka. Dobara koshish karein.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className='min-h-screen w-full bg-black flex flex-col items-center justify-center px-4 py-12 relative overflow-hidden'>
      <div className='pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(40,40,40,0.6)_0%,rgba(0,0,0,1)_70%)]' />

      <div className='relative z-10 flex flex-col items-center w-full'>
        <div className='mb-8'>
          <ShopifyBagIcon className='w-16 h-16' />
        </div>

        <form onSubmit={handleSubmit} className='w-full max-w-md bg-white rounded-2xl shadow-2xl p-8'>
          <h1 className='text-2xl font-bold text-gray-900'>Create your account</h1>
          <p className='text-sm text-gray-500 mt-1 mb-6'>Start your Shopify journey</p>

          {error && (
            <div className='mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700'>
              {error}
            </div>
          )}

          <label htmlFor='name' className='block text-sm text-gray-800 mb-1'>
            Full name
          </label>
          <input
            id='name'
            name='name'
            type='text'
            autoComplete='name'
            value={form.name}
            onChange={handleChange}
            required
            className='w-full rounded-lg border-2 border-gray-200 px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 mb-4'
          />

          <label htmlFor='signup-email' className='block text-sm text-gray-800 mb-1'>
            Email
          </label>
          <input
            id='signup-email'
            name='email'
            type='email'
            autoComplete='email'
            value={form.email}
            onChange={handleChange}
            required
            className='w-full rounded-lg border-2 border-gray-200 px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 mb-4'
          />

          <label htmlFor='signup-password' className='block text-sm text-gray-800 mb-1'>
            Password
          </label>
          <div className='relative mb-6'>
            <input
              id='signup-password'
              name='password'
              type={showPassword ? 'text' : 'password'}
              autoComplete='new-password'
              value={form.password}
              onChange={handleChange}
              required
              minLength={6}
              className='w-full rounded-lg border-2 border-gray-200 px-3 py-2.5 pr-10 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200'
            />
            <button
              type='button'
              onClick={() => setShowPassword((value) => !value)}
              className='absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700'
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              <EyeIcon className='w-4 h-4' open={showPassword} />
            </button>
          </div>

          <button
            type='submit'
            disabled={loading}
            className='w-full bg-gray-900 hover:bg-black text-white font-semibold text-sm rounded-lg py-2.5 transition-colors disabled:opacity-60'
          >
            {loading ? 'Creating account...' : 'Create account'}
          </button>

          <p className='text-sm text-gray-600 mt-6 text-center'>
            Already have an account?{' '}
            <button
              type='button'
              onClick={() => navigate('/login')}
              className='text-blue-600 hover:underline font-medium'
            >
              Log in
            </button>
          </p>
        </form>

        <p className='text-gray-400 text-xs mt-10 text-center max-w-lg leading-relaxed'>
          By creating an account, you agree to the Terms and Privacy Policy.
        </p>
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

function EyeIcon({ className, open }) {
  if (open) {
    return (
      <svg viewBox='0 0 24 24' className={className} fill='none' stroke='currentColor' strokeWidth='1.8'>
        <path d='M3 3l18 18' strokeLinecap='round' />
        <path
          d='M10.6 5.1A10.9 10.9 0 0112 5c6 0 9.5 5.5 9.5 7 0 .6-.5 1.8-1.6 3.1M6.6 6.6C3.9 8.3 2.5 10.8 2.5 12c0 1.5 3.5 7 9.5 7 1.4 0 2.6-.3 3.7-.8'
          strokeLinecap='round'
        />
        <path d='M9.9 10a3 3 0 004.2 4.2' strokeLinecap='round' />
      </svg>
    )
  }

  return (
    <svg viewBox='0 0 24 24' className={className} fill='none' stroke='currentColor' strokeWidth='1.8'>
      <path d='M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7z' strokeLinecap='round' strokeLinejoin='round' />
      <circle cx='12' cy='12' r='3' />
    </svg>
  )
}
