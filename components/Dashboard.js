"use client"
import React, { useEffect, useState } from 'react'
import { useSession, signIn, signOut } from "next-auth/react"
import { useRouter } from 'next/navigation'
import { fetchuser, updateProfile } from '@/actions/useractions'
import { ToastContainer, toast } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'

const Dashboard = () => {
    const { data: session, update } = useSession()
    const router = useRouter()
    const [form, setform] = useState({
        name: '',
        email: '',
        username: '',
        profilepic: '',
        coverpic: '',
        razorpayid: '',
        razorpaysecret: ''
    })
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        if (!session) {
            router.push('/login')
        } else {
            getData()
        }
    }, [session])

    const getData = async () => {
        try {
            setLoading(true)
            const userData = await fetchuser(session.user.name)
            
            if (userData) {
                setform({
                    name: userData.name || '',
                    email: userData.email || '',
                    username: userData.username || '',
                    profilepic: userData.profilepic || '',
                    coverpic: userData.coverpic || '',
                    razorpayid: userData.razorpayid || '',
                    razorpaysecret: userData.razorpaysecret || ''
                })
            }
        } catch (error) {
            console.error("Error fetching user data:", error)
            toast.error("Failed to load your data")
        } finally {
            setLoading(false)
        }
    }

    const handleChange = (e) => {
        setform({ ...form, [e.target.name]: e.target.value })
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        
        try {
            // Create FormData
            const formData = new FormData()
            formData.append('name', form.name)
            formData.append('email', form.email)
            formData.append('username', form.username)
            formData.append('profilepic', form.profilepic)
            formData.append('coverpic', form.coverpic)
            formData.append('razorpayid', form.razorpayid)
            formData.append('razorpaysecret', form.razorpaysecret)

            // Save to database
            const result = await updateProfile(formData, session.user.name)
            
            if (result.error) {
                toast.error(result.error)
            } else {
                toast.success("Profile updated successfully!")
                
                // Update session if name changed
                if (form.name !== session.user.name) {
                    await update({
                        ...session,
                        user: {
                            ...session.user,
                            name: form.name
                        }
                    })
                }
            }
        } catch (error) {
            console.error("Error saving profile:", error)
            toast.error("Failed to save changes")
        }
    }

    if (!session || loading) {
        return (
            <div className="min-h-screen bg-gray-900 flex items-center justify-center">
                <div className="text-white text-lg">Loading...</div>
            </div>
        )
    }

    return (
        <>
            <ToastContainer
                position="top-right"
                autoClose={3000}
                hideProgressBar={false}
                closeOnClick
                pauseOnHover
                theme="dark"
            />
            
            <div className="min-h-screen bg-gray-900 text-white">
                {/* Header */}
                <div className="bg-gray-800 border-b border-gray-700">
                    <div className="container mx-auto px-6 py-4">
                        <div className="flex items-center justify-between">
                            <h1 className="text-2xl font-bold">Dashboard</h1>
                            <div className="flex items-center space-x-4">
                                <span className="text-sm text-gray-400">Welcome</span>
                                <span className="text-blue-400 font-medium">{session?.user?.email}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Main Content */}
                <div className="container mx-auto px-6 py-8">
                    <div className="max-w-2xl mx-auto">
                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Name Field */}
                            <div>
                                <label htmlFor="name" className="block text-sm font-medium text-gray-300 mb-2">
                                    Name
                                </label>
                                <input
                                    type="text"
                                    id="name"
                                    name="name"
                                    value={form.name}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white placeholder-gray-400 transition-all duration-200"
                                    placeholder="Enter your name"
                                />
                            </div>

                            {/* Email Field */}
                            <div>
                                <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-2">
                                    Email
                                </label>
                                <input
                                    type="email"
                                    id="email"
                                    name="email"
                                    value={form.email}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white placeholder-gray-400 transition-all duration-200"
                                    placeholder="Enter your email"
                                    readOnly
                                />
                            </div>

                            {/* Username Field */}
                            <div>
                                <label htmlFor="username" className="block text-sm font-medium text-gray-300 mb-2">
                                    Username
                                </label>
                                <input
                                    type="text"
                                    id="username"
                                    name="username"
                                    value={form.username}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white placeholder-gray-400 transition-all duration-200"
                                    placeholder="Enter your username"
                                />
                            </div>

                            {/* Profile Picture Field */}
                            <div>
                                <label htmlFor="profilepic" className="block text-sm font-medium text-gray-300 mb-2">
                                    Profile Picture URL
                                </label>
                                <input
                                    type="url"
                                    id="profilepic"
                                    name="profilepic"
                                    value={form.profilepic}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white placeholder-gray-400 transition-all duration-200"
                                    placeholder="https://example.com/profile.jpg"
                                />
                            </div>

                            {/* Cover Picture Field */}
                            <div>
                                <label htmlFor="coverpic" className="block text-sm font-medium text-gray-300 mb-2">
                                    Cover Picture URL
                                </label>
                                <input
                                    type="url"
                                    id="coverpic"
                                    name="coverpic"
                                    value={form.coverpic}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white placeholder-gray-400 transition-all duration-200"
                                    placeholder="https://example.com/cover.jpg"
                                />
                            </div>

                            {/* Razorpay Section */}
                            <div className="border-t border-gray-700 pt-6 mt-6">
                                <h2 className="text-lg font-semibold mb-4 text-blue-400">Payment Gateway Settings</h2>
                                
                                {/* Razorpay ID Field */}
                                <div className="mb-4">
                                    <label htmlFor="razorpayid" className="block text-sm font-medium text-gray-300 mb-2">
                                        Razorpay Key ID
                                    </label>
                                    <input
                                        type="text"
                                        id="razorpayid"
                                        name="razorpayid"
                                        value={form.razorpayid}
                                        onChange={handleChange}
                                        className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white placeholder-gray-400 transition-all duration-200"
                                        placeholder="rzp_test_xxxxxxxxxxxx"
                                    />
                                    <p className="text-xs text-gray-500 mt-1">Get this from Razorpay Dashboard → Settings → API Keys</p>
                                </div>

                                {/* Razorpay Secret Field */}
                                <div>
                                    <label htmlFor="razorpaysecret" className="block text-sm font-medium text-gray-300 mb-2">
                                        Razorpay Key Secret
                                    </label>
                                    <input
                                        type="password"
                                        id="razorpaysecret"
                                        name="razorpaysecret"
                                        value={form.razorpaysecret}
                                        onChange={handleChange}
                                        className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white placeholder-gray-400 transition-all duration-200"
                                        placeholder="Enter your Razorpay Secret Key"
                                    />
                                    <p className="text-xs text-gray-500 mt-1">Keep this secret and never share it publicly</p>
                                </div>
                            </div>

                            {/* Submit Button */}
                            <div className="pt-4">
                                <button
                                    type="submit"
                                    className="w-full px-6 py-3 bg-blue-600 hover:bg-blue-700 focus:ring-4 focus:ring-blue-500 focus:ring-opacity-50 rounded-lg font-medium text-white transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98]"
                                >
                                    Save Changes
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </>
    )
}

export default Dashboard