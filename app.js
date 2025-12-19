const express=require("express");
const Razorpay=require("razorpay")
const {validateWebhookSignature}=require("razorpay/dist/utils/razorpay-utils")
const path=require("path");
const dotenv=require("dotenv")

 const razorpay=new Razorpay({
    key_id:process.env.RAZORPAY_KEY_ID,
    key_secret:process.env.RAZORPAY_KEY_SECRET
 })

dotenv.config()
const app=express()

const PORT=process.env.PORT || 5000;


app.set("view engine", "ejs")
app.use(express.json())
app.use(express.static("public"))


app.get("/",(req,res)=>{
    res.render("index.ejs",{KEY:process.env.RAZORPAY_KEY_ID})
})
// create order
app.post("/create-order",async(req,res)=>{
   try{
    const options={
        amount:req.body.amount*100,
        currency:"INR",
        recepit:"receipt_"+ Date.now()

    }
    const order=await razorpay.orders.create(options)
res.json(order)
   }
   catch(err){
    res.status(500).send({error:err.message})

   } 
})

app.post("/verify-payment",(req,res)=>{
    try{
const {razorpay_order_id,razorpay_payment_id,razorpay_signature}=req.body
const secret=process.env.RAZORPAY_KEY_SECRET
const body=razorpay_order_id + '|' + razorpay_payment_id
const isValidSignature=validateWebhookSignature(body,razorpay_signature,secret)
if(isValidSignature){
res.status(200).json({status:'ok'})
console.log("payment verification successful")
}
else{
    res.status(400).json({status:"payment verifaction failed"})
console.log("payment verifaction failed")

}
    }
    catch(err){
        res.status(500).send({error:err.message}) 
    }
})

app.get("/payment-success",(req,res)=>{
    res.sendFile(path.join(__dirname,"views/success.html"))
})

app.listen(PORT,(req,res)=>{
    console.log(`server is running on port ${PORT}`)
})
