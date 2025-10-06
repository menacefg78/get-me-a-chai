"use client"
import React, { useState, useEffect, useRef } from 'react'
import { useSession, signOut } from "next-auth/react"
import Link from 'next/link'

const Navbar = () => {
  const { data: session } = useSession()
  const [showDropdown, setShowDropdown] = useState(false)
  const dropdownRef = useRef(null)

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleSignOut = async () => {
    setShowDropdown(false)
    await signOut({ callbackUrl: '/login', redirect: true })
  }

  return (
    <nav className="bg-purple-950 shadow-xl text-white flex justify-between items-center px-4 md:h-16 relative z-40">
      {/* Logo */}
      <Link href="/" className="logo font-bold text-lg flex items-center">
        <img className="invertImg" src="tea.gif" width={44} alt="logo" />
        <span className="text-xl md:text-base">Get Me a Chai!</span>
      </Link>

      {/* Right Side */}
      <div className="flex items-center gap-4" ref={dropdownRef}>
        {session ? (
          <>
            {/* Account Dropdown */}
            <div className="relative">
              <button
                onClick={() => setShowDropdown(!showDropdown)}
                className="text-white mx-2 bg-purple-700 hover:bg-purple-800 focus:ring-4 focus:outline-none focus:ring-purple-300 px-3 py-2 rounded-lg text-sm font-medium inline-flex items-center"
              >
                Account
                <svg
                  className="w-3 h-3 ml-2"
                  aria-hidden="true"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 10 6"
                >
                  <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m1 1 4 4 4-4" />
                </svg>
              </button>

              {showDropdown && (
                <div className="absolute right-0 top-12 w-48 bg-white rounded-lg shadow-lg divide-y divide-gray-100 dark:bg-gray-700 z-50">
                  <ul className="py-2 text-sm text-gray-700 dark:text-gray-200">
                    <li>
                      <Link 
                        href="/user-dashboard"
                        onClick={() => setShowDropdown(false)}
                        className="block px-4 py-2 hover:bg-purple-100 dark:hover:bg-purple-600 dark:hover:text-white hover:text-purple-800"
                      >
                        Dashboard
                      </Link>
                    </li>
                    <li>
                      <Link 
                        href={`/${session.user.name}`}
                        onClick={() => setShowDropdown(false)}
                        className="block px-4 py-2 hover:bg-purple-100 dark:hover:bg-purple-600 dark:hover:text-white hover:text-purple-800"
                      >
                        Your Page
                      </Link>
                    </li>
                    <li>
                      <button
                        onClick={handleSignOut}
                        className="w-full text-left px-4 py-2 hover:bg-purple-100 dark:hover:bg-purple-600 dark:hover:text-white hover:text-purple-800"
                      >
                        Sign out
                      </button>
                    </li>
                  </ul>
                </div>
              )}
            </div>
          </>
        ) : (
          <Link href="/login">
            <button className="text-white bg-gradient-to-br from-purple-600 to-purple-700 hover:bg-gradient-to-bl focus:ring-4 focus:outline-none focus:ring-purple-300 px-5 py-2.5 rounded-lg text-sm font-medium">
              Login
            </button>
          </Link>
        )}
      </div>
    </nav>
  )
}

export default Navbar