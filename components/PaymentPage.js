// components/PaymentPage.js
"use client"
import React, { useEffect, useState } from 'react'
import { fetchuser, fetchpayments, initiate } from '@/actions/useractions'
import { useSearchParams, useRouter } from 'next/navigation'
import { ToastContainer, toast } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import { Bounce } from 'react-toastify'
import Script from 'next/script'

const PaymentPage = ({ username }) => {
    const [paymentform, setPaymentform] = useState({ 
        name: "", 
        message: "", 
        amount: "" 
    })
    const [currentUser, setCurrentUser] = useState(null)
    const [payments, setPayments] = useState([])
    const [isLoading, setIsLoading] = useState(true)
    const [razorpayLoaded, setRazorpayLoaded] = useState(false)
    
    const searchParams = useSearchParams()
    const router = useRouter()

    // Handle success redirect
    useEffect(() => {
        if (searchParams.get("paymentdone") === "true") {
            toast.success('Thanks for your donation!', {
                position: "top-right",
                autoClose: 5000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: true,
                draggable: true,
                theme: "light",
                transition: Bounce,
            })
            router.push(`/${username}`)
        }
    }, [searchParams, username, router])

    // Fetch user data and payments
    useEffect(() => {
        const getData = async () => {
            try {
                setIsLoading(true)
                const [userData, paymentsData] = await Promise.all([
                    fetchuser(username),
                    fetchpayments(username)
                ])
                
                if (!userData) {
                    toast.error("User not found")
                    return
                }
                
                setCurrentUser(userData)
                setPayments(paymentsData)
            } catch (error) {
                console.error("Error fetching data:", error)
                toast.error("Failed to load user data")
            } finally {
                setIsLoading(false)
            }
        }

        getData()
    }, [username])

    const handleChange = (e) => {
        const { name, value } = e.target
        setPaymentform(prev => ({ ...prev, [name]: value }))
    }

    const validateForm = () => {
        if (!paymentform.name || paymentform.name.trim().length < 3) {
            toast.error("Name must be at least 3 characters")
            return false
        }
        if (!paymentform.message || paymentform.message.trim().length < 4) {
            toast.error("Message must be at least 4 characters")
            return false
        }
        if (!paymentform.amount || paymentform.amount <= 0) {
            toast.error("Please enter a valid amount")
            return false
        }
        return true
    }

    const initiatePayment = async (amountInPaise) => {
        try {
            // Validate Razorpay script loaded
            if (!razorpayLoaded || typeof window.Razorpay === 'undefined') {
                toast.error("Payment gateway not loaded. Please refresh the page.")
                return
            }

            // Validate user credentials
            if (!currentUser?.razorpayid) {
                toast.error("Payment gateway not configured for this user")
                return
            }

            // Show loading
            toast.info("Initializing payment...")

            // Create order on server
            const orderData = await initiate(amountInPaise, username, paymentform)

            if (!orderData.success) {
                toast.error(orderData.error || "Failed to create order")
                return
            }

            // Configure Razorpay options
            const options = {
                key: orderData.keyId,
                amount: orderData.amount,
                currency: orderData.currency,
                name: "Get Me A Chai",
                description: `Support ${username}`,
                order_id: orderData.orderId,
                callback_url: `${process.env.NEXT_PUBLIC_URL}/api/razorpay`,
                prefill: {
                    name: paymentform.name,
                    email: "donor@example.com",
                    contact: "9999999999"
                },
                theme: {
                    color: "#8B5CF6"
                },
                modal: {
                    ondismiss: () => {
                        toast.info("Payment cancelled")
                    }
                }
            }

            // Open Razorpay checkout
            const rzp = new window.Razorpay(options)
            
            rzp.on('payment.failed', (response) => {
                console.error("Payment failed:", response.error)
                toast.error(`Payment failed: ${response.error.description}`)
            })

            rzp.open()
            
        } catch (error) {
            console.error("Payment error:", error)
            toast.error("Payment error: " + error.message)
        }
    }

    const handlePayClick = () => {
        if (!validateForm()) return
        
        const rupees = Number.parseInt(paymentform.amount)
        if (isNaN(rupees) || rupees <= 0) {
            toast.error("Please enter a valid amount")
            return
        }
        
        initiatePayment(rupees * 100) // Convert to paise
    }

    const handleQuickPay = (rupees) => {
        if (!paymentform.name || paymentform.name.length < 3) {
            toast.error("Please enter your name first")
            return
        }
        if (!paymentform.message || paymentform.message.length < 4) {
            toast.error("Please enter a message first")
            return
        }
        initiatePayment(rupees * 100)
    }

    if (isLoading) {
        return (
            <div className="flex justify-center items-center min-h-screen">
                <div className="text-xl text-slate-400">Loading...</div>
            </div>
        )
    }

    if (!currentUser) {
        return (
            <div className="flex justify-center items-center min-h-screen">
                <div className="text-xl text-slate-400">User not found</div>
            </div>
        )
    }

    const totalRaised = payments.reduce((sum, p) => sum + p.amount, 0)

    return (
        <>
            <Script 
                src="https://checkout.razorpay.com/v1/checkout.js" 
                onLoad={() => setRazorpayLoaded(true)}
                onError={() => {
                    console.error('Failed to load Razorpay script')
                    toast.error('Failed to load payment gateway')
                }}
            />
            
            <ToastContainer
                position="top-right"
                autoClose={5000}
                hideProgressBar={false}
                newestOnTop={false}
                closeOnClick
                rtl={false}
                pauseOnFocusLoss
                draggable
                pauseOnHover
                theme="light"
            />

            <div className='cover w-full bg-red-50 relative'>
                <img 
                    className='object-cover w-full h-48 md:h-[350px] shadow-blue-700 shadow-sm' 
                    src={currentUser.coverpic || '/default-cover.jpg'} 
                    alt="Cover" 
                />
                <div className='absolute -bottom-20 right-[33%] md:right-[46%] border-white overflow-hidden border-2 rounded-full size-36'>
                    <img 
                        className='rounded-full object-cover size-36' 
                        width={128} 
                        height={128} 
                        src={currentUser.profilepic || '/default-avatar.png'} 
                        alt="Profile" 
                    />
                </div>
            </div>
            
            <div className="info flex justify-center items-center my-24 mb-32 flex-col gap-2">
                <div className='font-bold text-lg'>
                    @{username}
                </div>
                <div className='text-slate-400'>
                    Let's help {username} get a chai!
                </div>
                <div className='text-slate-400'>
                    {payments.length} Payments • ₹{totalRaised.toFixed(2)} raised
                </div>

                <div className="payment flex gap-3 w-[80%] mt-11 flex-col md:flex-row">
                    {/* Supporters Section */}
                    <div className="supporters w-full md:w-1/2 bg-slate-900 rounded-lg text-white p-5 md:p-10">
                        <h2 className='text-2xl font-bold my-5'>Top 10 Supporters</h2>
                        <ul className='mx-5 text-lg'>
                            {payments.length === 0 ? (
                                <li className='text-slate-400 italic'>No payments yet. Be the first!</li>
                            ) : (
                                payments.map((p, i) => (
                                    <li key={i} className='my-4 flex gap-2 items-center'>
                                        <img width={33} src="/avatar.gif" alt="user avatar" />
                                        <span>
                                            <strong>{p.name}</strong> donated <span className='font-bold text-green-400'>₹{p.amount}</span> with a message &quot;{p.message}&quot;
                                        </span>
                                    </li>
                                ))
                            )}
                        </ul>
                    </div>

                    {/* Payment Form Section */}
                    <div className="makePayment w-full md:w-1/2 bg-slate-900 rounded-lg text-white p-5 md:p-10">
                        <h2 className='text-2xl font-bold my-5'>Make a Payment</h2>
                        <div className='flex gap-2 flex-col'>
                            <input 
                                onChange={handleChange} 
                                value={paymentform.name} 
                                name='name' 
                                type="text" 
                                className='w-full p-3 rounded-lg bg-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500' 
                                placeholder='Enter Name' 
                                required
                            />
                            <input 
                                onChange={handleChange} 
                                value={paymentform.message} 
                                name='message' 
                                type="text" 
                                className='w-full p-3 rounded-lg bg-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500' 
                                placeholder='Enter Message' 
                                required
                            />
                            <input 
                                onChange={handleChange} 
                                value={paymentform.amount} 
                                name="amount" 
                                type="number" 
                                min="1"
                                className='w-full p-3 rounded-lg bg-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500' 
                                placeholder='Enter Amount (₹)' 
                                required
                            />

                            <button 
                                onClick={handlePayClick} 
                                type="button" 
                                className="text-white bg-gradient-to-br from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center disabled:opacity-50 disabled:cursor-not-allowed transition-all" 
                                disabled={
                                    !razorpayLoaded ||
                                    !paymentform.name || 
                                    paymentform.name.length < 3 || 
                                    !paymentform.message || 
                                    paymentform.message.length < 4 || 
                                    !paymentform.amount
                                }
                            >
                                {razorpayLoaded ? 'Pay Now' : 'Loading...'}
                            </button>
                        </div>

                        {/* Quick Pay Buttons */}
                        <div className='flex flex-col md:flex-row gap-2 mt-5'>
                            <p className='text-sm text-slate-400 w-full mb-2'>Or choose a quick amount:</p>
                        </div>
                        <div className='flex flex-col md:flex-row gap-2'>
                            <button 
                                className='bg-slate-800 p-3 rounded-lg hover:bg-slate-700 transition-colors disabled:opacity-50' 
                                onClick={() => handleQuickPay(10)}
                                disabled={!razorpayLoaded}
                            >
                                Pay ₹10
                            </button>
                            <button 
                                className='bg-slate-800 p-3 rounded-lg hover:bg-slate-700 transition-colors disabled:opacity-50' 
                                onClick={() => handleQuickPay(20)}
                                disabled={!razorpayLoaded}
                            >
                                Pay ₹20
                            </button>
                            <button 
                                className='bg-slate-800 p-3 rounded-lg hover:bg-slate-700 transition-colors disabled:opacity-50' 
                                onClick={() => handleQuickPay(30)}
                                disabled={!razorpayLoaded}
                            >
                                Pay ₹30
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}

export default PaymentPage