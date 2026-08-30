import express from "express"
import dotenv from "dotenv"
import connectDb from "./config/db.js"
import authRouter from "./routes/auth.route.js"
import cookieParser from "cookie-parser"
dotenv.config()
import cors from "cors"
import userRouter from "./routes/user.route.js"
import listingRouter from "./routes/listing.route.js"
import bookingRouter from "./routes/booking.route.js"
import path from "path"
import fs from "fs"

let port = process.env.PORT || 6000

let app = express()
app.use(express.json())
app.use(cookieParser())
app.use(cors({
    origin: function (origin, callback) {
<<<<<<< HEAD
        if (!origin || process.env.NODE_ENV === "production" || origin.includes("localhost") || origin.includes("onrender.com")) {
            callback(null, true)
        } else {
            callback(null, true)
        }
    },
    credentials: true
}))
=======
        if (!origin || origin.includes("localhost") || origin.includes("onrender.com")) {
            callback(null, true);
        } else {
            callback(null, true);
        }
    },
    credentials: true
}));
>>>>>>> 447cf1169eb76015c4efef7ab3079f6622f4794b

app.use("/api/auth", authRouter)
app.use("/api/user", userRouter)
app.use("/api/listing", listingRouter)
app.use("/api/booking", bookingRouter)

const __dirname = path.resolve()
const frontendDistPath = fs.existsSync(path.join(__dirname, "frontend/dist"))
    ? path.join(__dirname, "frontend/dist")
    : path.join(__dirname, "../frontend/dist")

if (fs.existsSync(frontendDistPath)) {
    app.use(express.static(frontendDistPath))
    app.get("*", (req, res) => {
        res.sendFile(path.join(frontendDistPath, "index.html"))
    })
}

app.listen(port, () => {
    connectDb()
<<<<<<< HEAD
    console.log(`Server started on port ${port}`)
=======
    console.log("server started")
>>>>>>> 447cf1169eb76015c4efef7ab3079f6622f4794b
})
