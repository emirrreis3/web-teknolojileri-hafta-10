import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "name alanı zorunludur"],
      trim: true
    },
    email: {
      type: String,
      required: [true, "email alanı zorunludur"],
      unique: true,
      lowercase: true,
      trim: true
    },
    passwordHash: {
      type: String,
      required: [true, "passwordHash alanı zorunludur"]
    }
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.passwordHash;
        delete ret.__v;
        return ret;
      }
    }
  }
);

const User = mongoose.model("User", userSchema);

export default User;
