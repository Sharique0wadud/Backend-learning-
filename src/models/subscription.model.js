import mongoose, {Schema} from "mongoose";

const SubscriptionSchema= new Schema ({
    subscriberId:{
     type:mongoose.Schema.Types.ObjectId,//the user who is subscribing
     ref:User,
required:true
    },
    SubscriptionId:{
        type:mongoose.Schema.Types.ObjectId,//the user who is being subscribed to
        ref:User,
        required:true
    }}
   ,{timestamps:true}
)
export const Subscription=mongoose.model("Subscription",SubscriptionSchema)