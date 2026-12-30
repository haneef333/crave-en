// npm run seed        owner account, the menu and the FIRST10 coupon
// npm run seed:menu   only the menu (use this on a database that already has an owner)
//
// Safe to run again. Items this version already wrote are left alone, so
// prices changed on the Manage menu page are kept. Items written by an older
// version of the menu are brought up to date once (see seedMenu for what that changes).
import mongoose from 'mongoose'
import { connectDB } from './config/db.js'
import Coupon from './models/Coupon.js'
import Product from './models/Product.js'
import Review from './models/Review.js'
import User from './models/User.js'

const menuOnly = process.argv.includes('--menu-only')

// Bump when the menu below changes, so existing databases pick up the change
const MENU_VERSION = 3

// recipeName must match a product_name in the inventory app's recipes table.
const MENU = [
  {
    name: 'Bento Cake',
    recipeName: 'Bento Cake',
    category: 'Cakes',
    price: 250,
    unitLabel: 'bento box',
    description: 'A mini cake packed in its own little box, made for small celebrations. Pick a flavour and tell us what to write on top.',
    minNoticeDays: 1,
    tags: ['Personalised'],
    flavours: [
      { label: 'Vanilla', extra: 0, group: 'Classic flavours' },
      { label: 'Chocolate', extra: 50, group: 'Classic flavours' },
      { label: 'Truffle', extra: 100, group: 'Indulgent flavours' },
      { label: 'Red velvet', extra: 100, group: 'Indulgent flavours' },
      { label: 'Nutella', extra: 150, group: 'Indulgent flavours' },
      { label: 'Ferrero Rocher', extra: 300, group: 'Indulgent flavours' },
    ],
    customizable: true,
  },
  {
    // Priced by weight: each flavour's extra is for 1 kg, so 2 kg pays it twice
    // (2 kg Ferrero Rocher = 1,800 + 2 × 1,350 = 4,500, twice the 1 kg price).
    name: 'Cake',
    recipeName: 'Cake',
    category: 'Cakes',
    price: 900,
    unitLabel: '1 kg to 3 kg',
    description: 'A full-size cake for birthdays, anniversaries and parties. Prices go by weight, so a 2 kg cake costs twice the 1 kg price. Red velvet comes with a cream cheese topping. Add a message and candles, or upload a design you like.',
    minNoticeDays: 1,
    tags: ['Personalised'],
    sizes: [
      { label: '1 kg', price: 900, recipeScale: 1 },
      { label: '1.5 kg', price: 1350, recipeScale: 1.5 },
      { label: '2 kg', price: 1800, recipeScale: 2 },
      { label: '2.5 kg', price: 2250, recipeScale: 2.5 },
      { label: '3 kg', price: 2700, recipeScale: 3 },
    ],
    flavours: [
      { label: 'Vanilla', extra: 0 },
      { label: 'Chocolate', extra: 100 },
      { label: 'Red velvet', extra: 450 },
      { label: 'Truffle', extra: 500 },
      { label: 'Nutella', extra: 650 },
      { label: 'Nutella with hazelnuts', extra: 950 },
      { label: 'Ferrero Rocher', extra: 1350 },
    ],
    customizable: true,
  },
  // Placeholder prices until the owner sets them on the Manage menu page:
  // customized cake, bowl cake, cheesecake, dream cake, brownies and cookies
  {
    // Theme cakes (a bow, a book…) priced by weight like Cake, with the design work on top
    name: 'Customized Cake',
    recipeName: 'Customized Cake',
    category: 'Cakes',
    price: 1200,
    unitLabel: '1 kg to 3 kg',
    description: 'A cake made to your theme, like a big sugar bow or an open book. Upload a photo of a design you like and tell us the message; we confirm the details by phone. Prices go by weight.',
    minNoticeDays: 2,
    tags: ['Personalised'],
    sizes: [
      { label: '1 kg', price: 1200, recipeScale: 1 },
      { label: '1.5 kg', price: 1800, recipeScale: 1.5 },
      { label: '2 kg', price: 2400, recipeScale: 2 },
      { label: '2.5 kg', price: 3000, recipeScale: 2.5 },
      { label: '3 kg', price: 3600, recipeScale: 3 },
    ],
    flavours: [
      { label: 'Vanilla', extra: 0 },
      { label: 'Chocolate', extra: 100 },
      { label: 'Red velvet', extra: 450 },
      { label: 'Truffle', extra: 500 },
      { label: 'Nutella', extra: 650 },
      { label: 'Nutella with hazelnuts', extra: 950 },
      { label: 'Ferrero Rocher', extra: 1350 },
    ],
    customizable: true,
  },
  {
    name: 'Bowl Cake',
    recipeName: 'Bowl Cake',
    category: 'Cakes',
    price: 300,
    unitLabel: 'per bowl',
    description: 'Soft chocolate cake in a bowl under a layer of chocolate ganache, swirled with hazelnut spread and topped with hazelnuts. Eat it with a spoon.',
    isFeatured: true,
  },
  {
    name: 'Cheesecake',
    recipeName: 'Cheesecake',
    category: 'Cakes',
    price: 850,
    unitLabel: 'whole cheesecake',
    description: 'Creamy cheesecake on a biscuit base. Mixed berry is topped with strawberries and blueberries; Biscoff comes under a caramel drip.',
    minNoticeDays: 1,
    isFeatured: true,
    flavours: [
      { label: 'Mixed berry', extra: 0 },
      { label: 'Biscoff', extra: 0 },
    ],
  },
  {
    name: 'Dream Cake',
    recipeName: 'Dream Cake',
    category: 'Dream Cake',
    price: 450,
    unitLabel: 'per tin',
    description: 'Layers of soft chocolate sponge and cream under a chocolate top, finished with chocolate bars, chocolate truffles and banana chips, packed in a tin. Eat it with a spoon.',
    isFeatured: true,
  },
  {
    name: 'Brownies',
    recipeName: 'Brownie',
    category: 'Brownies',
    price: 80,
    unitLabel: 'per piece',
    description: 'Rich, fudgy chocolate brownies in four flavours: Nutella, walnut, chocolate chip and Biscoff.',
    isFeatured: true,
    flavours: [
      { label: 'Nutella', extra: 0 },
      { label: 'Walnut', extra: 0 },
      { label: 'Chocolate chip', extra: 0 },
      { label: 'Biscoff', extra: 0 },
    ],
  },
  {
    name: 'Cookies',
    recipeName: 'Cookies',
    category: 'Cookies',
    price: 70,
    unitLabel: 'per piece',
    description: 'Soft, chewy cookies in three flavours: chocolate chip, red velvet and double chocolate.',
    isFeatured: true,
    flavours: [
      { label: 'Chocolate chip', extra: 0 },
      { label: 'Red velvet', extra: 0 },
      { label: 'Double chocolate', extra: 0 },
    ],
  },
]

// Taken off the menu in version 3, but kept in the database (hidden, with their
// reviews), so the owner can bring them back on the Manage menu page
const HIDDEN = ['Cupcakes']

// What version 3 changed on items that were already there. Only these fields are
// written, so prices and photos set on the Manage menu page stay as they are.
const V3_FIELDS = ['flavours', 'description']

// Sample items from the first version of the menu. They are removed so an
// older database ends up with the real menu. Past orders keep their own copy
// of each item's name and price, so they still show correctly.
const RETIRED = [
  'Fudgy Chocolate Brownie', 'Chocolate Fudge Squares', 'Choco Chip Cookies',
  'Vanilla Celebration Cake', 'Victoria Sponge', 'Almond Bakewell Tart',
  'Flaky Butter Pastry', 'Medialuna', 'Vanilla Muffin', 'Butter Scone',
  'Soft Milk Bread', 'Farmhouse Loaf', 'Classic Baguette', 'Bread Pudding',
  // First version of the real menu: the 1 kg cake is now "Cake", from 1 kg to 3 kg
  'Celebration Cake',
]

// Options an item no longer has are cleared when an older item is updated
const BLANK = {
  sizes: [], flavours: [], egglessExtra: null, customizable: false,
  minNoticeDays: 0, tags: [], isFeatured: false,
}

async function seedOwner() {
  const email = (process.env.ADMIN_EMAIL || 'owner@bakery.local').toLowerCase()
  const password = process.env.ADMIN_PASSWORD || 'change-this-password'
  const admin = await User.findOne({ email })
  if (!admin) {
    await User.create({ name: process.env.ADMIN_NAME || 'Bakery Owner', email, password, role: 'admin' })
    console.log(`[seed] created owner account ${email} (password from ADMIN_PASSWORD)`)
  } else if (admin.role !== 'admin') {
    admin.role = 'admin'
    await admin.save()
    console.log(`[seed] promoted ${email} to owner`)
  } else {
    console.log(`[seed] owner account ${email} already exists`)
  }
}

async function seedMenu() {
  const retired = await Product.find({ name: { $in: RETIRED } }).select('_id')
  if (retired.length) {
    const ids = retired.map(p => p._id)
    await Review.deleteMany({ product: { $in: ids } })
    await Product.deleteMany({ _id: { $in: ids } })
    console.log(`[seed] removed ${retired.length} old item(s)`)
  }

  // Hidden once; if the owner turns one back on, running the seed again leaves it on
  const hidden = await Product.updateMany(
    { name: { $in: HIDDEN }, seedVersion: { $lt: MENU_VERSION } },
    { $set: { isAvailable: false, seedVersion: MENU_VERSION } },
  )
  if (hidden.modifiedCount) console.log(`[seed] hid ${hidden.modifiedCount} item(s) no longer on the menu: ${HIDDEN.join(', ')}`)

  let created = 0
  let updated = 0
  for (const item of MENU) {
    const existing = await Product.findOne({ name: item.name })
    const version = existing?.seedVersion || 0
    if (!existing) {
      await Product.create({ ...item, seedVersion: MENU_VERSION })
      created++
    } else if (version < 2) {
      // Written by the first menu: bring the whole item up to date.
      // Photo and availability are the owner's, so they stay as they are
      existing.set({ ...BLANK, ...item, seedVersion: MENU_VERSION })
      await existing.save()
      updated++
    } else if (version < MENU_VERSION) {
      existing.set({ ...Object.fromEntries(V3_FIELDS.map(k => [k, item[k] ?? BLANK[k] ?? ''])), seedVersion: MENU_VERSION })
      await existing.save()
      updated++
    }
  }
  console.log(`[seed] menu: ${created} added, ${updated} updated, ${MENU.length - created - updated} already up to date`)
}

async function seedCoupon() {
  if (!(await Coupon.findOne({ code: 'FIRST10' }))) {
    await Coupon.create({
      code: 'FIRST10', description: '10% off your first order (up to ₹100)', type: 'percent',
      value: 10, maxDiscount: 100, minOrder: 200, firstOrderOnly: true,
    })
    console.log('[seed] created coupon FIRST10')
  }
}

async function seed() {
  await connectDB()
  if (!menuOnly) await seedOwner()
  await seedMenu()
  await seedCoupon()
  await mongoose.disconnect()
}

seed().catch(async err => {
  console.error('[seed] failed:', err)
  await mongoose.disconnect()
  process.exit(1)
})
