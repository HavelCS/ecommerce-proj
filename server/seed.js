const mongoose = require("mongoose");
const bcryptjs = require("bcryptjs");
const User = require("./models/user");
const { Product } = require("./models/product");

const DB =
  "mongodb+srv://aakarshsingh810_db_user:xc4RMSjUhtbSwdhd@cluster0.oj4jmcp.mongodb.net/?appName=Cluster0";

const products = [
  // Mobiles
  {
    name: "iPhone 15",
    description: "Apple iPhone 15 with A16 Bionic chip, 128GB storage, and Dynamic Island.",
    images: ["https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/iphone-15-finish-select-202309-6-1inch-blue?wid=400&hei=400&fmt=jpeg"],
    quantity: 25,
    price: 799,
    category: "Mobiles",
  },
  {
    name: "Samsung Galaxy S24",
    description: "Samsung Galaxy S24 with Snapdragon 8 Gen 3, 6.2 inch AMOLED display.",
    images: ["https://images.samsung.com/is/image/samsung/p6pim/in/2401/gallery/in-galaxy-s24-sm-s921blbcins-thumb-539573027?$172_172_PNG$"],
    quantity: 30,
    price: 749,
    category: "Mobiles",
  },
  {
    name: "Google Pixel 8",
    description: "Google Pixel 8 with Tensor G3 chip, advanced AI camera features.",
    images: ["https://lh3.googleusercontent.com/sV_ck6sIXJfIFCqGRaTf9CKZE4bneHFGZBxxKl6ePID-CGFP3Vl0V0gCnEjMad0z1vQz_l1qES7lLSl_sw=s0"],
    quantity: 20,
    price: 699,
    category: "Mobiles",
  },

  // Essentials
  {
    name: "Organic Green Tea (100 Bags)",
    description: "Premium organic green tea bags, naturally rich in antioxidants.",
    images: ["https://m.media-amazon.com/images/I/61DCMhKJCzL._SL1500_.jpg"],
    quantity: 100,
    price: 12,
    category: "Essentials",
  },
  {
    name: "Stainless Steel Water Bottle",
    description: "Double-walled insulated water bottle, keeps drinks cold for 24 hours.",
    images: ["https://m.media-amazon.com/images/I/51GBKBSRnwL._SL1500_.jpg"],
    quantity: 60,
    price: 25,
    category: "Essentials",
  },
  {
    name: "First Aid Kit",
    description: "Complete 150-piece first aid kit for home, office, and travel.",
    images: ["https://m.media-amazon.com/images/I/71m2gV+MImL._SL1500_.jpg"],
    quantity: 40,
    price: 30,
    category: "Essentials",
  },

  // Appliances
  {
    name: "Air Fryer 5.5L",
    description: "Digital air fryer with 8 preset cooking functions and rapid air technology.",
    images: ["https://m.media-amazon.com/images/I/71OyBMEDdBL._SL1500_.jpg"],
    quantity: 15,
    price: 89,
    category: "Appliances",
  },
  {
    name: "Robot Vacuum Cleaner",
    description: "Smart robot vacuum with mapping technology and app control.",
    images: ["https://m.media-amazon.com/images/I/61FnrskdV+L._SL1500_.jpg"],
    quantity: 10,
    price: 249,
    category: "Appliances",
  },
  {
    name: "Electric Kettle 1.7L",
    description: "Stainless steel electric kettle with auto shut-off and boil-dry protection.",
    images: ["https://m.media-amazon.com/images/I/61kI1ENYtBL._SL1500_.jpg"],
    quantity: 50,
    price: 35,
    category: "Appliances",
  },

  // Books
  {
    name: "Atomic Habits",
    description: "By James Clear. An easy and proven way to build good habits and break bad ones.",
    images: ["https://m.media-amazon.com/images/I/81F90H7hnML._SL1500_.jpg"],
    quantity: 80,
    price: 16,
    category: "Books",
  },
  {
    name: "The Psychology of Money",
    description: "By Morgan Housel. Timeless lessons on wealth, greed, and happiness.",
    images: ["https://m.media-amazon.com/images/I/71aG0m9XRcL._SL1500_.jpg"],
    quantity: 70,
    price: 14,
    category: "Books",
  },
  {
    name: "Clean Code",
    description: "By Robert C. Martin. A handbook of agile software craftsmanship.",
    images: ["https://m.media-amazon.com/images/I/51E2055ZGUL._SL1000_.jpg"],
    quantity: 35,
    price: 40,
    category: "Books",
  },

  // Fashion
  {
    name: "Classic White Sneakers",
    description: "Minimalist white leather sneakers, comfortable everyday wear.",
    images: ["https://m.media-amazon.com/images/I/71PGVOXqhbL._SL1500_.jpg"],
    quantity: 45,
    price: 59,
    category: "Fashion",
  },
  {
    name: "Denim Jacket",
    description: "Classic fit denim jacket with button closure, perfect for layering.",
    images: ["https://m.media-amazon.com/images/I/81CzMGsPYoL._SL1500_.jpg"],
    quantity: 25,
    price: 49,
    category: "Fashion",
  },
  {
    name: "Canvas Backpack",
    description: "Vintage style canvas backpack with laptop compartment, fits 15 inch laptops.",
    images: ["https://m.media-amazon.com/images/I/81cId1RTZOL._SL1500_.jpg"],
    quantity: 35,
    price: 39,
    category: "Fashion",
  },
];

async function seed() {
  try {
    await mongoose.connect(DB);
    console.log("Connected to MongoDB");

    // Create admin user
    const existingAdmin = await User.findOne({ email: "admin@shopeasy.com" });
    if (!existingAdmin) {
      const hashedPassword = await bcryptjs.hash("admin123", 8);
      await new User({
        name: "Admin",
        email: "admin@shopeasy.com",
        password: hashedPassword,
        type: "admin",
      }).save();
      console.log("Admin user created (admin@shopeasy.com / admin123)");
    } else {
      console.log("Admin user already exists");
    }

    // Insert products
    await Product.deleteMany({});
    await Product.insertMany(products);
    console.log(`Inserted ${products.length} products (3 per category)`);

    await mongoose.disconnect();
    console.log("Done!");
  } catch (e) {
    console.error(e);
    process.exit(1);
  }
}

seed();
