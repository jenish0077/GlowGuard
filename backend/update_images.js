const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Product = require('./models/Product');

dotenv.config();
mongoose.connect(process.env.MONGO_URI);

const update = async () => {
    try {
        await Product.updateOne({ name: /Rose Water Toner/i }, { imageUrl: '/uploads/rose_water_toner.png' });
        await Product.updateOne({ name: /Hyaluronic Acid/i }, { imageUrl: '/uploads/hyaluronic_acid.png' });
        await Product.updateOne({ name: /Volumizing Mascara/i }, { imageUrl: '/uploads/volumizing_mascara.png' });
        console.log('Images updated successfully');
        process.exit();
    } catch (e) {
        console.error(e);
        process.exit(1);
    }
}
update();
