import mongoose, { Schema, Document } from 'mongoose';

export interface IAuth extends Document {
  name: string;
  email: string;
  password: string;
  avatar?: string;
  refreshToken?: string;
  role: 'admin' | 'user';
}

const authSchema = new Schema<IAuth>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      select: false,
    },

    avatar: {
      type: String,
      default: null,
    },
    role: {
      type: String,
      enum: ['admin', 'user'],
      default: 'user',
    },

    refreshToken: {
      type: String,
      default: null,
      select: false,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

const Auth = mongoose.model<IAuth>('Auth', authSchema);

export default Auth;
