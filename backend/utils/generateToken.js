import jwt from "jsonwebtoken";

export const generateTokenAndSetCookies = async (userDetails, res) => {
    const token = jwt.sign({
        userId: userDetails._id,
        email: userDetails.email,
        fullName: userDetails.fullName
    }, process.env.JWT_SECRET, {
        expiresIn: '15d'
    })

    res.cookie(process.env.TOKEN_NAME, token, {
        maxAge: 1 * 24 * 60 * 60 * 1000,
        httpOnly: false,
        sameSite: "strict",
        secure: process.env.NODE_ENV !== "DEV",
    })
}