import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const ROLES = ['Admin', 'Head_Groceries', 'Head_Cooking', 'Head_Marketing', 'Head_Finance', 'Head_Sales'];
const DEPT_MAP = {
  Head_Groceries: 'Groceries', Head_Cooking: 'Cooking', Head_Marketing: 'Marketing',
  Head_Finance: 'Finance',     Head_Sales: 'Sales',
};

const userSchema = new mongoose.Schema({
  name:         { type: String, required: true, trim: true },
  email:        { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  role:         { type: String, enum: ROLES, required: true },
  department:   { type: String, default: null },
  createdAt:    { type: Date, default: Date.now },
});

userSchema.pre('save', function (next) {
  this.department = DEPT_MAP[this.role] || null;
  next();
});

userSchema.methods.matchPassword = async function (password) {
  return bcrypt.compare(password, this.passwordHash);
};

const User = mongoose.models.User || mongoose.model('User', userSchema);
export default User;
