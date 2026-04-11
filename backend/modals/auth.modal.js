import mongoose from "mongoose";
import bcrypt from "bcryptjs";

// 1️⃣ Define the schema
const signupSchema = new mongoose.Schema({
    fullName: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    password: {
        type: String,
        required: true
    },
    provider: {
        type: String,
        required: false
    },
    apiKey: {
        type: String,
        required: false
    },
    isDeleted: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

// 3️⃣ Pre-save hook for hashing passwords
signupSchema.pre("save", async function () {
    if (!this.isModified("password")) return; // no next() needed

    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

// // 4️⃣ Optional method to compare passwords
// signupSchema.methods.comparePassword = async function (candidatePassword) {
//     return await bcrypt.compare(candidatePassword, this.password);
// };

// 5️⃣ Compile the model
const Signup = mongoose.model("Signup", signupSchema);

export default Signup;