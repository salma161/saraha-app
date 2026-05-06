import mongoose from "mongoose";
import { genderEnums, providerEnums } from "../../common/enums/user.enums.js";

export const userSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true, minLength: 2, trim: true },
    lastName: { type: String, required: true, minLength: 2, trim: true },

    email: { type: String, required: true, unique: true },
    password: {
      type: String,
      required: function () {
        return this.provider == providerEnums.google ? false : true;
      },
    },
    age: {
      type: Number,
       required: function () {
        return this.provider == providerEnums.google ? false : true;
      },
      min: [18, "Age must be at least 18"],
      max: [60, "Age must be at most 60"],
    },
    phone: String,
    confirmed: Boolean,
    changeCredentials: Date,
    gender: {
      type: String,
      enum: Object.values(genderEnums),
      default: genderEnums.male,
    },
    profilePic: String,
    coverPics: [String],
    provider: {
      type: String,
      enum: Object.values(providerEnums),
      default: providerEnums.system,
    },
  },
  {
    validateBeforeSave: true,
    optimisticConcurrency: true,
    strict: true,
    strictQuery: true,
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

userSchema
  .virtual("userName")
  .set(function (value) {
    const [firstName, lastName] = value?.split(" ") || [];
    this.set({ firstName, lastName });
  })
  .get(function () {
    return this.firstName + " " + this.lastName;
  });

export const userModel =
  mongoose.model.user || mongoose.model("user", userSchema);
