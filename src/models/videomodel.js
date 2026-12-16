import mongoose, {Schema} from mongoose;
import mongooseAggregatePaginatev2 from "mongoose-aggregate-paginate-v2";
const videoSchema=new Schema({
    videoFile:{
        type:String,//cloudinary url
        required:true
    },
    thumbnail:{
        type:String,//cloudinary url
        required:true
    },
title:{
    type:String,
    required:true
},
description:{
    type:String,
    required:true
},
duration:{
    type:Number,
    required:true
},
views:{
    type:Number,
    default:0
},
isPublished:{
    type:Boolean,
    default:false
},
owner:{
    type:mongoose.Schema.Types.ObjectId,
    ref:"User",
    required:true
},
},{timestamps:true})
videoSchema.plugin(mongooseAggregatePaginatev2)
export default Video=mongoose.model("Video",videoSchema)