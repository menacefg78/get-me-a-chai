import connectDb from './db/connectDb.js';
import User from './model/User.js';

async function migrateUsers() {
  try {
    console.log('Connecting to database...');
    await connectDb();
    
    console.log('Finding users with missing fields...');
    const users = await User.find({});
    
    console.log(`Found ${users.length} users`);
    
    for (let user of users) {
      let needsUpdate = false;
      const updates = {};
      
      // Add missing fields with default values
      if (!user.profilepic) {
        updates.profilepic = '';
        needsUpdate = true;
      }
      
      if (!user.coverpic) {
        updates.coverpic = '';
        needsUpdate = true;
      }
      
      if (!user.razorpayid) {
        updates.razorpayid = '';
        needsUpdate = true;
      }
      
      if (!user.razorpaysecret) {
        updates.razorpaysecret = '';
        needsUpdate = true;
      }
      
      if (!user.updatedAt) {
        updates.updatedAt = new Date();
        needsUpdate = true;
      }
      
      if (needsUpdate) {
        await User.findByIdAndUpdate(user._id, updates);
        console.log(`Updated user: ${user.email}`);
      } else {
        console.log(`User already up to date: ${user.email}`);
      }
    }
    
    console.log('Migration completed successfully!');
    
    // Display updated users
    const updatedUsers = await User.find({});
    console.log('Updated users:', updatedUsers);
    
  } catch (error) {
    console.error('Migration failed:', error);
  } finally {
    process.exit();
  }
}

migrateUsers();