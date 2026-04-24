// CommonJS seed script — run with: node --env-file=.env.local scripts/seed.cjs
const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

const DEPT_MAP = {
  Head_Groceries: 'Groceries', Head_Cooking: 'Cooking',
  Head_Marketing: 'Marketing', Head_Finance: 'Finance', Head_Sales: 'Sales',
};

const userSchema = new mongoose.Schema({
  name: String, email: { type: String, unique: true },
  passwordHash: String, role: String, department: { type: String, default: null },
  createdAt: { type: Date, default: Date.now },
});
userSchema.pre('save', function (next) { this.department = DEPT_MAP[this.role] || null; next(); });
const User = mongoose.models.User || mongoose.model('User', userSchema);

const USERS = [
  { name: 'Bilal Chaudhry',   email: 'bilalchaudhry7@portal.com',  password: 'hiphop',     role: 'Admin'           },
  { name: 'Rezan',            email: 'rezan.cook@portal.com',      password: 'Cook@123',   role: 'Head_Cooking'    },
  { name: 'Haisham',          email: 'haisham.sales@portal.com',   password: 'Sale$456',   role: 'Head_Sales'      },
  { name: 'Kinza',            email: 'kinza.grocery@portal.com',   password: 'Groc#789',   role: 'Head_Groceries'  },
  { name: 'Aqib',             email: 'aqib.market@portal.com',     password: 'Mark@321',   role: 'Head_Marketing'  },
  { name: 'Arsalan',          email: 'arsalan.finance@portal.com', password: 'Fin$654',    role: 'Head_Finance'    },
];

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  await User.deleteMany({});
  for (const u of USERS) {
    const passwordHash = await bcrypt.hash(u.password, 12);
    const doc = new User({ name: u.name, email: u.email, passwordHash, role: u.role });
    await doc.save();
    console.log(`  ✅ ${u.email} [${u.role}]`);
  }
  console.log('\n✨ Seed complete!\n  Admin: admin@portal.com / admin123\n  Others: <dept>@portal.com / pass123');
  await mongoose.disconnect();
}

seed().catch((e) => { console.error(e); process.exit(1); });
