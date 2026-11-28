import 'dotenv/config';
import express from 'express'
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { connectDB } from './config/mongo.ts';
import { paystackWebhook } from './controller/paymentController.ts';
import userRouter from './router/userRouter.ts'
import productRouter from './router/productRouter.ts'
import cartRouter from './router/cartRouter.ts'
import orderRouter from './router/orderRouter.ts'
import paymentRouter from './router/paymentRouter.ts'
import enquiryRouter from './router/enquiryRouter.ts'
import reviewRouter from './router/reviewRouter.ts'
import wishlistRouter from './router/wishlistRouter.ts'
import dashboardRouter from './router/dashboardRouter.ts'

const app = express();

app.post('/payment/webhook', express.raw({
    type: 'application/json'
}), paystackWebhook)

app.use(express.json());
app.use(cors({
    origin: [
        'http://localhost:5173',
        'https://jumia-style-e-commerce-store.onrender.com'
    ],
    credentials: true
}));

app.use(express.urlencoded({ extended: true }));
app.use(cookieParser())

connectDB();

app.use('/api/user', userRouter)
app.use('/api/product', productRouter)
app.use('/api/cart', cartRouter)
app.use('/api/order', orderRouter)
app.use('/api/payment', paymentRouter)
app.use('/api/enquiry', enquiryRouter)
app.use('/api/review', reviewRouter)
app.use('/api/wishlist', wishlistRouter)
app.use('/api/dashboard', dashboardRouter)  

app.listen(process.env.PORT, () => console.log(`Port ${process.env.PORT} is running.`));