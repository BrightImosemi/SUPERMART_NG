const mongoose = require('mongoose')

const dbTTesting = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('database connected successfully');
    } catch (error) {
        console.log('failed to connect to database', error.message);
    }
}

module.exports = dbTTesting