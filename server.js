const express = require("express");
const fs = require("fs");
const fetch = require("node-fetch");
const cron = require("node-cron");
const cors = require("cors");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

const DATA = "./autoUsers.json";

// Load users
const load = () => fs.existsSync(DATA)
 ? JSON.parse(fs.readFileSync(DATA))
 : [];

// Save users
const save = u => fs.writeFileSync(DATA, JSON.stringify(u,null,2));

// API hit
async function hit(user){
 try{
  const r = await fetch(`https://mukesh-ult-like.vercel.app/like?uid=${user.uid}&region=ind&key=UDIT`);
  user.result = await r.text();
 }catch{
  user.result="API ERROR";
 }
}

// 🔥 DAILY 5:00 AM CRON (REAL)
cron.schedule("0 5 * * *", async ()=>{
 console.log("⏰ 5 AM AUTO RUN");
 const users = load();
 const now=Date.now();
 for(let u of users){
  const left=Math.max(u.days-Math.floor((now-u.start)/86400000),0);
  if(left>0) await hit(u);
 }
 save(users);
},{timezone:"Asia/Kolkata"});

// routes
app.get("/users",(req,res)=>res.json(load()));

app.post("/users",(req,res)=>{
 const {uid,days}=req.body;
 if(!uid||!days) return res.sendStatus(400);
 const users=load();
 users.push({uid,days,start:Date.now(),result:"Waiting..."});
 save(users);
 res.json({ok:true});
});

app.get("/",(req,res)=>{
 res.sendFile(path.join(__dirname,"index.html"));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT,()=>console.log("🚀 Server running on",PORT));