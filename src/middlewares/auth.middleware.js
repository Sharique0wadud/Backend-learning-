import {asyncHandler} from '../utils/asyncHandler.js';
import {ApiError} from '../utils/ApiError.js';
import jwt from 'jsonwebtoken'
import {User} from '../models/usermodel.js'
 
export const verifyJWT = asyncHandler(async (req, res, next) => {

    const token =
        req.cookies?.accessToken ||
        req.headers?.authorization?.replace(/^Bearer\s+/i, "");

    if (!token) {
        throw new ApiError(401, "Unauthorized access");
    }

    const decodedToken = jwt.verify(
        token,
        process.env.ACCESS_TOKEN_SECRET
    );

    const userData = await User.findById(decodedToken.id)
    .select("-password -refreshToken");

    if (!userData) {
        throw new ApiError(401, "User not found");
    }

    req.user = userData;

    next();
});
