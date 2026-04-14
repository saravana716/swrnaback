const mongoose = require('mongoose');
const Admin = require('./src/models/Admin');
const dotenv = require('dotenv');

dotenv.config();

const createNewAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        const email = 'admin@gmail.com';
        const adminExists = await Admin.findOne({ email });
        if (adminExists) {
            console.log(`Admin ${email} already exists`);
            // Update password if it already exists to match user request
            const existingAdmin = await Admin.findOne({ email });
            existingAdmin.password = 'Admin@123';
            await existingAdmin.save();
            console.log(`Password updated for ${email}`);
            process.exit();
        }

        const admin = new Admin({
            name: 'Super Admin',
            email: email,
            password: 'Admin@123',
            role: 'superadmin'
        });

        await admin.save();
        console.log(`Admin user ${email} created successfully with password: Admin@123`);
        process.exit();
    } catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
};

createNewAdmin();
