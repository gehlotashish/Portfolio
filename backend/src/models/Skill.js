import mongoose from 'mongoose';

const skillSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Skill name is required'],
      unique: true,
      trim: true,
      maxlength: [60, 'Skill name cannot exceed 60 characters'],
    },
    category: {
      type: String,
      required: [true, 'Skill category is required'],
      enum: {
        values: ['Frontend', 'Backend', 'Database', 'Tools'],
        message: 'Category must be Frontend, Backend, Database, or Tools',
      },
    },
    iconKey: {
      type: String,
      trim: true,
      default: 'code',
    },
    accentColor: {
      type: String,
      trim: true,
      default: '#6366F1',
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

skillSchema.index({ order: 1, createdAt: 1 });

const Skill = mongoose.model('Skill', skillSchema);
export default Skill;
