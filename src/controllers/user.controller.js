import {asyncHandler} from '../utils/asyncHandler.js';
import {ApiError} from "../utils/ApiError.js"
import uploadOnCloudinary from "../utils/cloudinary.js";
import { User } from "../models/usermodel.js";
import {ApiResponse} from "../utils/ApiResponse.js";
import jwt from "jsonwebtoken"
const generateAccessTokenAndRefreshToken=async(userId) => {
try{
const user=await User.findById(userId)
const accessToken=await user.generateAccessToken()///generate access token
const refreshToken=await user.generateAccessToken()//generate refresh token
user.refreshToken=refreshToken//database save
await user.save({validateBeforeSave:false})

return {accessToken,refreshToken}

}catch(Error){
throw new ApiError(500,"something went wrong while generating access and refresh token")
}
}
const registerUser = asyncHandler(async (req, res) => {
     // get user details from frontend
    // validation - not empty
    // check if user already exists: username, email
    // check for images, check for avatar
    // upload them to cloudinary, avatar
    // create user object - create entry in db
    // remove password and refresh token field from response
    // check for user creation
    // return response with user details
    const { fullName, email, password, userName } = req.body;

    console.log("email:", email);

if ([fullName,email,password,userName].some((field) =>
    field?.trim() === "")){
   throw new ApiError(400, "All fields are required");
}
const existedUser=await User.findOne({
    $or:[{email},{userName}]
})
if (existedUser) {
    throw new ApiError(409, "User with email or username already exists");
}
const avatarLocalPath = req.files?.avatar?.[0]?.path;

const coverImageLocalPath = req.files?.coverImage?.[0]?.path;

if (!avatarLocalPath) {
    throw new ApiError(400, "Avatar image is required");
}
if (!coverImageLocalPath) {
    throw new ApiError(400, "Cover image is required");
}
console.log("Avatar path:", avatarLocalPath);
console.log("Cover path:", coverImageLocalPath);

const avatar = await uploadOnCloudinary(avatarLocalPath);
console.log("Avatar upload result:", avatar);

const coverImage = await uploadOnCloudinary(coverImageLocalPath);
console.log("Cover upload result:", coverImage);
if (!avatar){
throw new ApiError(400, "upload field is required");
}
if (!coverImage){
    throw new ApiError(400, "upload field is required");
}
const user=await User.create({
    fullName,
    email,
    password,
    avatar:avatar.url,
    coverImage:coverImage?.url || "",
    userName:userName.toLowerCase(),

})
const createdUser=await User.findById(user._id).select("-password -refreshToken -__v -createdAt -updatedAt")
if (!createdUser){
    throw new ApiError(500,"something went wrong while registering the user")
}
return res.status(201).json(
    new ApiResponse(201,"User registered successfully" ,createdUser)
)
})
const loginUser=asyncHandler(async(req,res) => {
     // req body -> data
    // username or email
    //find the user
    //password check
    //access and referesh token
    //send cookie
    const {email,userName,password}=req.body
    if (!(email || userName)){
        throw new ApiError(400,"email or username is required")
    }
const user= await User.findOne({
    $or : [{email},{userName}]
})
if (!user){
    throw new ApiError(404,"user not found")
}
const isPasswordValid=await user.isPasswordCorrect(password)
if (!isPasswordValid){
    throw new ApiError(401,"invalid password credentials")
}
const {accessToken,refreshToken}=await generateAccessTokenAndRefreshToken(user._id)
const loggedInUser=await User.findById(user._id).select("-password -refreshToken")
const cookieOptions={
httpOnly:true,
secure:true
}
res.status(200).cookie("refreshToken", refreshToken, cookieOptions)
.cookie("accessToken",accessToken,cookieOptions)
.json(new ApiResponse(200,{
user:loggedInUser,accessToken,refreshToken},
"user logged in sucessfully"
)
)

})
const logoutUser= asyncHandler(async(req,res) => {
    
await User.findByIdAndUpdate(req.user._id,{
  $unset:{refreshToken:"1"}
},
    {new: true}
)
  const options = {
        httpOnly: true,
        secure: true
    }
    return res.status(201)
    .clearCookie("refreshToken",options)
    .clearCookie("accessToken",options)
    .json(new ApiResponse(201,"user logged out succesfully"))
    })
    const refreshAccessToken=asyncHandler(async(req,res) => {
         const incomingRefreshToken=req.cookies.refreshToken || req.headers.refreshToken
         if(!incomingRefreshToken){
        throw new ApiError(401,"refresh token is expired")
         }
         const decodedToken= jwt.verify(incomingRefreshToken,process.env.REFRESH_TOKEN_SECRET)

            const user=await User.findById(decodedToken.id)

            if (!user){
                throw new ApiError(401,"invalid refresh token")
            }
            if (user.refreshToken !== incomingRefreshToken){
                throw new ApiError(401,"refresh token is expired")
            }
            const options={
                httpOnly:true,
                secure:true
            }
            const {accessToken,newRefreshToken}=await generateAccessTokenAndRefreshToken(user._id)
            return res.status(200)
            .cookie("refreshToken",newRefreshToken,options)
            .cookie("accessToken",accessToken,options)
            .json (new ApiResponse(200,{
                    accessToken,newRefreshToken}),"access token refreshed successfully")
            
        })
const ChangePassword=asyncHandler(async(req,res) => {

const {oldPassword,newPassword}=req.body;
const user=await User.findById(req.user._id)
const isPasswordCorrect=await user.isPasswordCorrect(oldPassword)
if (!isPasswordCorrect){
    throw new ApiError(401,"old password is incorrect")
}
user.password=newPassword
await user.save({validateBeforeSave:false})
return res.status(200)
.json(new ApiResponse(200,"password changed successfully"))
})
const getCurrentUser=asyncHandler(async(req,res) => {
    return res.status(200)
    .json(new ApiResponse(200,req.user,"current user retrieved successfully"))
})
const updateAccountDetails=asyncHandler(async(req,res) => {
    const {fullName,userName,email}=req.body
    if (!(fullName || userName || email)){
        throw new ApiError(400,"Atleast one field is required")
    }
    const user=await User.findByIdAndUpdate(req.user._id,{
       $set:{
            fullName,
            userName,
            email
        }
    },
        {new:true}

    ).select("password")
    return res.status(200).json(new ApiResponse(200,user,"User details updated successfully"))

})
const updateUserAvatar=asyncHandler(async (req,res) => {
    const avatarLocalPath=req.file?.path
    if (!avatarLocalPath){
        throw new ApiError(400,"avatar local path is missing")
    }
    const avatar= await uploadOnCloudinary(avatarLocalPath)
    if (!avatar){
        throw new ApiError(400,"avatar is required")
    }
    const user=await User.findByIdAndUpdate(req.user._id, {
        $set:{
             avatar: avatar.url
        }
    },
        {new:true}
       
    ).select("-password")
    if (!user){
        throw new ApiError(404, "User not found")
    }

    return res.status(200)
    .json(200, new ApiResponse(200, user, "Avatar image updated successfully"))

})

const updateUserCoverImage = asyncHandler(async (req, res) => {

    const coverImageLocalPath = req.file?.path

    if (!coverImageLocalPath) {
        throw new ApiError(400, "Cover image is required")
    }

    const coverImage = await uploadOnCloudinary(coverImageLocalPath)

    if (!coverImage) {
        throw new ApiError(400, "Cover image upload failed")
    }

    const user = await User.findByIdAndUpdate(
        req.user._id,
        {
            $set: {
                coverImage: coverImage.url
            }
        },
        { new: true }
    ).select("-password -refreshToken")

    if (!user) {
        throw new ApiError(404, "User not found")
    }

    return res.status(200).json(
        new ApiResponse(
            200,
            user,
            "Cover image updated successfully"
        )
    )
})

export { registerUser, loginUser, logoutUser, refreshAccessToken, ChangePassword, getCurrentUser,updateAccountDetails,updateUserAvatar};