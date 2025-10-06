"use client"
import React, { useState, useEffect } from "react"
import { useParams } from "next/navigation"
import { FaUserCircle } from "react-icons/fa"
import Script from "next/script"
import { fetchuser, fetchpayments, initiate } from "@/actions/useractions"
import { ToastContainer, toast } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'

const Username = () => {
  const params = useParams()
  const username = params.username

  const [formData, setFormData] = useState({
    name: '',
    message: '',
    amount: ''
  })

  const [currentUser, setCurrentUser] = useState(null)
  const [supporters, setSupporters] = useState([])
  const [loading, setLoading] = useState(true)
  const [razorpayLoaded, setRazorpayLoaded] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)

  // Fetch user data and payments from database
  useEffect(() => {
    const getData = async () => {
      try {
        setLoading(true)
        const [userData, paymentsData] = await Promise.all([
          fetchuser(username),
          fetchpayments(username)
        ])

        if (!userData) {
          toast.error("User not found")
          return
        }

        setCurrentUser(userData)

        if (paymentsData) {
          setSupporters(paymentsData)
        }
      } catch (error) {
        console.error("Error fetching data:", error)
        toast.error("Failed to load user data")
      } finally {
        setLoading(false)
      }
    }

    if (username) {
      getData()
    }
  }, [username])

  // Refresh supporters after payment success
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search)
    const paymentDone = urlParams.get('paymentdone')
    
    if (paymentDone === 'true') {
      toast.success("Payment successful! Refreshing supporters...")
      
      const refreshSupporters = async () => {
        const paymentsData = await fetchpayments(username)
        if (paymentsData) {
          setSupporters(paymentsData)
        }
      }
      
      refreshSupporters()
      window.history.replaceState({}, '', `/${username}`)
    } else if (paymentDone === 'false') {
      toast.error("Payment verification failed")
      window.history.replaceState({}, '', `/${username}`)
    }
  }, [username])

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleAmountClick = (amount) => {
    setFormData(prev => ({ ...prev, amount: amount.toString() }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (isProcessing) return

    if (!formData.name || formData.name.trim().length < 3) {
      toast.error("Name must be at least 3 characters")
      return
    }

    if (!formData.message || formData.message.trim().length < 4) {
      toast.error("Message must be at least 4 characters")
      return
    }

    const rupees = parseInt(formData.amount, 10)
    if (isNaN(rupees) || rupees <= 0) {
      toast.error("Enter a valid amount")
      return
    }

    if (!razorpayLoaded || !window.Razorpay) {
      toast.error("Payment gateway not loaded. Please refresh the page.")
      return
    }

    try {
      setIsProcessing(true)
      toast.info("Initializing payment...")

      const paise = rupees * 100

      // Create order on backend
      const orderData = await initiate(paise, username, formData)

      if (!orderData.success) {
        toast.error(orderData.error || "Failed to create order")
        return
      }

      // Configure Razorpay
      const options = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "Get Me a Chai",
        description: `Support ${username}`,
        order_id: orderData.orderId,
        callback_url: `${process.env.NEXT_PUBLIC_URL}/api/razorpay`,
        prefill: {
          name: formData.name,
          email: "donor@example.com",
          contact: "9999999999"
        },
        theme: {
          color: "#8B5CF6"
        },
        modal: {
          ondismiss: () => {
            toast.info("Payment cancelled")
            setIsProcessing(false)
          }
        }
      }

      const rzp = new window.Razorpay(options)

      rzp.on("payment.failed", function (response) {
        console.error("Payment failed:", response.error)
        toast.error(`Payment failed: ${response.error.description}`)
        setIsProcessing(false)
      })

      rzp.open()
    } catch (error) {
      console.error("Payment error:", error)
      toast.error("Payment error: " + error.message)
      setIsProcessing(false)
    }
  }

  if (loading) {
    return <p className="text-white text-center mt-10">Loading...</p>
  }

  if (!currentUser) {
    return <p className="text-white text-center mt-10">User not found</p>
  }

  const totalRaised = supporters.reduce((sum, p) => sum + p.amount, 0)

  return (
    <>
      <Script 
        src="https://checkout.razorpay.com/v1/checkout.js" 
        strategy="afterInteractive"
        onLoad={() => setRazorpayLoaded(true)}
        onError={() => toast.error("Failed to load payment gateway")}
      />
      
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        closeOnClick
        pauseOnHover
        theme="dark"
      />

      <h1 className="text-2xl font-bold text-center my-4 text-white z-10">
        {currentUser.name}
      </h1>

      <div className="relative w-full h-64 overflow-hidden z-0">
        {(currentUser.coverpic || "/bats.mp4").endsWith('.mp4') ? (
          <video
            src={currentUser.coverpic || "/bats.mp4"}
            autoPlay
            loop
            muted
            playsInline
            className="w-full h-full object-cover"
          />
        ) : (
          <img
            src={currentUser.coverpic || "/cover-default.jpg"}
            alt="Cover"
            className="w-full h-full object-cover"
          />
        )}
      </div>

      <div className="relative -mt-20 flex justify-center z-0">
        <img
          src={(currentUser.profilepic && currentUser.profilepic.trim() !== "") ? currentUser.profilepic : "/nightwing.jpeg"}
          alt="Profile"
          className="w-40 h-40 rounded-full border-4 border-white object-cover relative z-10"
          onError={(e) => {
            e.target.src = "/nightwing.jpeg"
          }}
        />
      </div>

      <div className="info text-white text-center mb-10">
        <div className="font-bold text-lg">@{username}</div>
        <div className="text-slate-400 mt-2">
          {supporters.length} Payments • ₹{totalRaised.toFixed(2)} raised
        </div>
      </div>

      <div className="bg-gray-900 text-white py-10 px-5">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-10">
          
          {/* Supporters List */}
          <div className="space-y-2">
            <h2 className="text-xl font-bold mb-4">Supporters ({supporters.length})</h2>
            <div className="max-h-96 overflow-y-auto space-y-2">
              {supporters.length === 0 ? (
                <p className="text-gray-400 italic">No supporters yet. Be the first one!</p>
              ) : (
                supporters.map((supporter, index) => (
                  <div 
                    key={supporter._id || index} 
                    className="flex items-start gap-3 bg-gray-800 p-3 rounded-lg border-l-4 border-purple-500 transform transition duration-300 hover:scale-[1.02]"
                  >
                    <div className={`animate-bounce text-${index % 2 === 0 ? "purple" : "blue"}-400`}>
                      <FaUserCircle size={36} />
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between items-start mb-1">
                        <span className="font-semibold text-white">{supporter.name}</span>
                        <span className="text-green-400 font-bold">₹{supporter.amount}</span>
                      </div>
                      <p className="text-gray-300 text-sm">{supporter.message}</p>
                      {supporter.createdAt && (
                        <span className="text-xs text-gray-500">
                          {new Date(supporter.createdAt).toLocaleString()}
                        </span>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Payment Form */}
          <div className="bg-gray-800 p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-bold mb-4">Make a Payment</h2>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="Enter Name"
                className="p-2 rounded bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                required
              />
              <input
                type="text"
                name="message"
                value={formData.message}
                onChange={handleInputChange}
                placeholder="Enter Message"
                className="p-2 rounded bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                required
              />
              <input
                type="number"
                name="amount"
                value={formData.amount}
                onChange={handleInputChange}
                placeholder="Enter Amount (₹)"
                className="p-2 rounded bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                min="1"
                required
              />
              <button
                type="submit"
                disabled={isProcessing || !razorpayLoaded}
                className="bg-purple-600 hover:bg-purple-700 py-2 rounded text-white font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                {isProcessing ? 'Processing...' : razorpayLoaded ? 'Pay with Razorpay' : 'Loading...'}
              </button>
              <div className="flex gap-2 mt-2">
                {[10, 20, 30].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => handleAmountClick(amt)}
                    disabled={isProcessing || !razorpayLoaded}
                    className="bg-gray-600 hover:bg-gray-700 py-1 px-4 rounded disabled:opacity-50 transition-colors"
                  >
                    Pay ₹{amt}
                  </button>
                ))}
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  )
}

export default Username