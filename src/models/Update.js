import mongoose from 'mongoose';

const DEPARTMENTS = ['Groceries', 'Cooking', 'Marketing', 'Finance', 'Sales'];
const STATUSES    = ['On Track', 'Delayed', 'Completed', 'Needs Attention'];

const attachmentSchema = new mongoose.Schema(
  {
    fileName: String,
    fileUrl:  String,
    fileType: String,
    publicId: String, // Cloudinary public_id for deletion
  },
  { _id: false }
);

const updateSchema = new mongoose.Schema(
  {
    department: { type: String, enum: DEPARTMENTS, required: true },
    authorId:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title:      { type: String, required: true, trim: true, maxlength: 200 },
    content:    { type: String, required: true },
    status:     { type: String, enum: STATUSES, default: 'On Track' },
    attachments: [attachmentSchema],
  },
  { timestamps: true }
);

const Update = mongoose.models.Update || mongoose.model('Update', updateSchema);
export default Update;
