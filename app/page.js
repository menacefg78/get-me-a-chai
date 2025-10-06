"use client"
import { useSession } from "next-auth/react"
import Link from "next/link"

export default function Home() {
  const { data: session } = useSession()

  return (
    <>
      {/* Hero Section */}
      <div className="flex flex-col justify-center items-center text-white h-[44vh] gap-3">
        <div className="font-bold text-5xl flex gap-2 justify-center items-center">
          Buy Me a Chai{" "}
          <span>
            <img src="/tea.gif" alt="tea" width={88} height={88} />
          </span>
        </div>
        <p className="text-center">
          A crowdfunding platform for creators. Get funded by your followers!
        </p>
        <div className="flex gap-3 mt-3">
          <button className="text-white bg-gradient-to-r from-purple-500 via-purple-600 to-purple-700 hover:bg-gradient-to-br focus:ring-4 focus:outline-none focus:ring-purple-300 dark:focus:ring-purple-800 font-medium rounded-lg text-sm px-5 py-2.5">
            Start Here
          </button>
          <button className="text-white bg-gradient-to-r from-purple-500 via-purple-600 to-purple-700 hover:bg-gradient-to-br focus:ring-4 focus:outline-none focus:ring-purple-300 dark:focus:ring-purple-800 font-medium rounded-lg text-sm px-5 py-2.5">
            Sign Up
          </button>
        </div>
      </div>

      {/* Divider */}
      <div className="bg-white h-1 opacity-10"></div>

      {/* Features Section 1 */}
      <div className="text-white container mx-auto py-14">
        <h1 className="text-3xl font-bold text-center mb-10">
          Your supporters can buy you a Chai
        </h1>
        <div className="flex flex-col md:flex-row gap-10 justify-around items-center">
          <div className="flex flex-col items-center gap-3">
            <div className="bg-purple-800 rounded-full p-2">
              <img src="/man.gif" alt="Fund yourself" width={88} height={88} />
            </div>
            <p className="font-bold">Fund yourself</p>
            <p className="text-center w-40">Get paid</p>
          </div>
          <div className="flex flex-col items-center gap-3">
            <div className="bg-purple-800 rounded-full p-2">
              <img src="/coin.gif" alt="Payment" width={88} height={88} />
            </div>
            <p className="font-bold">Payment</p>
            <p className="text-center w-40">Get information about payment</p>
          </div>
          <div className="flex flex-col items-center gap-3">
            <div className="bg-purple-800 rounded-full p-2">
              <img src="/group.gif" alt="Supporter's Help" width={88} height={88} />
            </div>
            <p className="font-bold">Supporter's Help</p>
            <p className="text-center w-40">Your supporters are available to help</p>
          </div>
        </div>
      </div>

      {/* Divider */}
      <div className="bg-white h-1 opacity-10"></div>

      {/* Contact / Video Section */}
      <div className="text-white container mx-auto py-14 flex flex-col justify-center items-center">
        <h1 className="text-3xl font-bold text-center mb-10">
          Learn More About Us
        </h1>
        <iframe
          width="560"
          height="315"
          src="https://www.youtube.com/embed/fjHO4fAfCf0?si=2nA2tnLDdKhnjI7G"
          title="YouTube video player"
          frameBorder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        ></iframe>
      </div>
    </>
  )
}