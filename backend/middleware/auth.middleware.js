import jwt from "jsonwebtoken";

const AuthMiddleware = (req, res, next) => {
    try {
        const authToken = req.headers.authorization;

        const token = authToken?.split(" ")[1];

        if (!token) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
            if (err) {
                return res.status(401).json({ message: "Unauthorized" });
            }
            req.user = user;
            next();
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: "Internal server error" });
    }

}

export default AuthMiddleware;