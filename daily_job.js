// daily_job.js
const fs = require("fs");
const fetch = require("node-fetch");

const DATA_FILE = "./autoUsers.json";

function loadUsers() {
  if (!fs.existsSync(DATA_FILE)) return [];
  return JSON.parse(fs.readFileSync(DATA_FILE));
}

function saveUsers(users) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(users, null, 2));
}

async function hitAPI(user) {
  try {
    const res = await fetch(`https://mukesh-ult-like.vercel.app/like?uid=${user.uid}&region=ind&key=UDIT`);
    const text = await res.text();
    user.result = text;
  } catch {
    user.result = "API ERROR";
  }
}

async function runDaily() {
  const users = loadUsers();
  const now = Date.now();
  for (let u of users) {
    const left = Math.max(u.days - Math.floor((now - u.start)/86400000),0);
    if(left>0) await hitAPI(u);
  }
  saveUsers(users);
  console.log("Daily job completed!");
}

// Run manually if needed
runDaily();