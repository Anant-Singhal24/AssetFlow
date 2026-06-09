const User = require('../models/User');
const Asset = require('../models/Asset');

const DEFAULT_ASSETS = [
  { name: 'Dell Latitude 5440 Laptop', category: 'Laptops', sku: 'LAP-DEL-5440', totalQuantity: 15, condition: 'good', description: '14" business laptop, i5, 16GB RAM, 512GB SSD' },
  { name: 'MacBook Pro 14"', category: 'Laptops', sku: 'LAP-MBP-14', totalQuantity: 8, condition: 'good', description: 'Apple M3 Pro, 18GB RAM, 512GB SSD' },
  { name: 'Dell UltraSharp 27" Monitor', category: 'Monitors', sku: 'MON-DEL-27', totalQuantity: 20, condition: 'good', description: '4K IPS monitor with USB-C' },
  { name: 'LG 24" Full HD Monitor', category: 'Monitors', sku: 'MON-LG-24', totalQuantity: 25, condition: 'good', description: 'IPS panel, HDMI + DisplayPort' },
  { name: 'Epson EB-X06 Projector', category: 'Projectors', sku: 'PRJ-EPS-X06', totalQuantity: 5, condition: 'good', description: 'XGA 3LCD projector, 3600 lumens' },
  { name: 'Canon EOS 1500D DSLR', category: 'Cameras', sku: 'CAM-CAN-1500D', totalQuantity: 4, condition: 'good', description: '24.1MP DSLR with 18-55mm lens' },
  { name: 'GoPro HERO11', category: 'Cameras', sku: 'CAM-GP-H11', totalQuantity: 3, condition: 'good', description: 'Action camera, 5.3K video' },
  { name: 'Blue Yeti USB Microphone', category: 'Audio', sku: 'AUD-BY-YETI', totalQuantity: 6, condition: 'good', description: 'Professional USB condenser mic' },
  { name: 'Sony WH-1000XM5 Headphones', category: 'Audio', sku: 'AUD-SNY-XM5', totalQuantity: 10, condition: 'good', description: 'Noise-cancelling over-ear headphones' },
  { name: 'Logitech C920 Webcam', category: 'Accessories', sku: 'ACC-LOG-C920', totalQuantity: 12, condition: 'good', description: '1080p HD webcam' },
  { name: 'HDMI Cable 6ft', category: 'Accessories', sku: 'ACC-HDMI-6', totalQuantity: 50, condition: 'good', description: 'High-speed HDMI 2.0 cable' },
  { name: 'USB-C Hub (7-in-1)', category: 'Accessories', sku: 'ACC-HUB-7', totalQuantity: 18, condition: 'good', description: 'HDMI, USB-A, SD, microSD, USB-C PD' },
  { name: 'Apple iPad (10th Gen)', category: 'Tablets', sku: 'TAB-IPAD-10', totalQuantity: 7, condition: 'good', description: '10.9" tablet with Apple Pencil support' },
  { name: 'Samsung Galaxy Tab S9', category: 'Tablets', sku: 'TAB-SAM-S9', totalQuantity: 5, condition: 'good', description: '11" AMOLED tablet with S Pen' },
  { name: 'Portable Whiteboard 4x3', category: 'Furniture', sku: 'FUR-WB-4X3', totalQuantity: 10, condition: 'good', description: 'Magnetic dry-erase whiteboard on stand' },
  { name: 'Conference Room Speaker', category: 'Audio', sku: 'AUD-CONF-SPK', totalQuantity: 4, condition: 'good', description: 'Bluetooth omnidirectional conference speaker' },
  { name: 'Wireless Presenter Remote', category: 'Accessories', sku: 'ACC-PRES-RMT', totalQuantity: 15, condition: 'good', description: 'Logitech R400 wireless presenter' },
  { name: 'Tripod Stand (Pro)', category: 'Cameras', sku: 'CAM-TRI-PRO', totalQuantity: 6, condition: 'good', description: 'Professional aluminum tripod' },
];

async function seedDatabase() {
  // Seed admin
  const adminEmail = (process.env.SEED_ADMIN_EMAIL || 'admin@asset.local').toLowerCase();
  let admin = await User.findOne({ email: adminEmail });
  if (!admin) {
    admin = new User({ name: 'System Admin', email: adminEmail, role: 'admin' });
    await admin.setPassword(process.env.SEED_ADMIN_PASSWORD || 'Admin@12345');
    await admin.save();
    console.log(`👤 Seeded admin: ${adminEmail}`);
  }

  // Seed regular user
  const userEmail = (process.env.SEED_USER_EMAIL || 'user@asset.local').toLowerCase();
  let user = await User.findOne({ email: userEmail });
  if (!user) {
    user = new User({ name: 'Demo User', email: userEmail, role: 'user' });
    await user.setPassword(process.env.SEED_USER_PASSWORD || 'User@12345');
    await user.save();
    console.log(`👤 Seeded user: ${userEmail}`);
  }

  // Seed assets if empty
  const count = await Asset.countDocuments();
  if (count === 0) {
    await Asset.insertMany(
      DEFAULT_ASSETS.map((a) => ({
        ...a,
        availableQuantity: a.totalQuantity,
        createdBy: admin._id,
      }))
    );
    console.log(`📦 Seeded ${DEFAULT_ASSETS.length} assets`);
  }
}

module.exports = { seedDatabase };
