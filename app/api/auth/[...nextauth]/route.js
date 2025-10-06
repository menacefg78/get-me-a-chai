import NextAuth from 'next-auth'
import GitHubProvider from "next-auth/providers/github";
import mongoose from "mongoose";
import connectDb from '@/db/connectDb';
import User from '@/model/User';
import Payment from '@/model/Payment';
 
const authoptions = {
    providers: [
      GitHubProvider({
        clientId: process.env.GITHUB_ID,
        clientSecret: process.env.GITHUB_SECRET
      }),
    ],
    callbacks: {
      async signIn({ user, account, profile, email, credentials }) {
        try {
          console.log("=== SignIn callback START ===");
          console.log("Provider:", account?.provider);
          console.log("User data from GitHub:", user);
          console.log("Profile data from GitHub:", profile);
          console.log("Account data:", account);
          
          if(account?.provider === "github") { 
            console.log("GitHub provider detected, connecting to database...");
            await connectDb()
            console.log("Database connected successfully");
            
            console.log("Checking for existing user with email:", user.email);
            const currentUser = await User.findOne({email: user.email})
            console.log("Existing user found:", !!currentUser);
            
            if(!currentUser){
              console.log("Creating new user...");
              const newUser = await User.create({
                email: user.email, 
                username: user.email.split("@")[0],
                name: user.name || profile?.name || user.email.split("@")[0],
                profilepic: user.image || profile?.avatar_url || '',
                coverpic: '',
                razorpayid: '',
                razorpaysecret: '',
                createdAt: new Date(),
                updatedAt: new Date()
              })
              console.log("New user created successfully:", newUser._id);
            } else {
              console.log("User already exists with ID:", currentUser._id);
              
              // Update existing user if they're missing new fields
              const updates = {};
              let needsUpdate = false;
              
              if (!currentUser.profilepic) {
                updates.profilepic = user.image || '';
                needsUpdate = true;
              }
              if (!currentUser.coverpic) {
                updates.coverpic = '';
                needsUpdate = true;
              }
              if (!currentUser.razorpayid) {
                updates.razorpayid = '';
                needsUpdate = true;
              }
              if (!currentUser.razorpaysecret) {
                updates.razorpaysecret = '';
                needsUpdate = true;
              }
              if (!currentUser.name) {
                updates.name = user.name || user.email.split("@")[0];
                needsUpdate = true;
              }
              if (!currentUser.updatedAt) {
                updates.updatedAt = new Date();
                needsUpdate = true;
              }
              
              if (needsUpdate) {
                await User.findByIdAndUpdate(currentUser._id, updates);
                console.log("Updated existing user with missing fields");
              }
            }
            
            console.log("=== SignIn callback END ===");
            return true
          }
          return true
        } catch (error) {
          console.error("=== SignIn callback ERROR ===");
          console.error("Error details:", error);
          console.error("Error stack:", error.stack);
          return false
        }
      },
      
      async session({ session, token }) {
        try {
          console.log("Session callback triggered for:", session?.user?.email);
          // Connect to database before querying
          await connectDb()
          
          const dbUser = await User.findOne({email: session.user.email})
          
          if(dbUser) {
            // Keep the GitHub name, don't overwrite with username
            session.user.name = dbUser.name || session.user.name; // Use database name, fallback to GitHub name
            // You can add other fields if needed
            session.user.username = dbUser.username; // Add username as separate field if needed
            console.log("Session updated with name:", dbUser.name);
          }
          
          return session
        } catch (error) {
          console.error("Session callback error:", error);
          return session // Return original session if there's an error
        }
      },
    } 
}

const handler = NextAuth(authoptions)
export { handler as GET, handler as POST }