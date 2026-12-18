import { createHmac, timingSafeEqual } from 'crypto';
import type { Request, Response } from 'express';
import Razorpay from 'razorpay';

// TODO: apne productData ke bundle id aur price (cents me) yahan bharein, jaise $38.99 = 3899
const PRICES: Record<string, number> = {
  one: 3899, // $38.99
  two: 6999, // $69.99
  three: 8997, // $89.97
};

// Env request ke time padhte hain, taaki dotenv load hone se pehle error na aaye
const getRazorpay = () =>
  new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID!,
    key_secret: process.env.RAZORPAY_KEY_SECRET!,
  });

export const createOrder = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user; // aapka auth middleware ise set karta hai
    if (!user) return res.status(401).json({ error: 'Please sign in' });

    const { items, notes } = req.body ?? {};
    if (!Array.isArray(items) || !items.length)
      return res.status(400).json({ error: 'Cart is empty' });

    let amount = 0;
    for (const item of items) {
      const price = PRICES[String(item?.id).replace(/-(sub|once)$/, '')];
      const qty = Number(item?.quantity);
      if (!price || !Number.isInteger(qty) || qty < 1 || qty > 20) {
        return res.status(400).json({ error: 'Invalid cart item or price not set' });
      }
      amount += price * qty;
    }

    const currency = process.env.RAZORPAY_CURRENCY || 'USD';
    const order = await getRazorpay().orders.create({
      amount,
      currency,
      receipt: `rcpt_${Date.now()}`,
      notes,
    });

    return res.json({ keyId: process.env.RAZORPAY_KEY_ID, orderId: order.id, amount, currency });
  } catch (error: any) {
    console.error('createOrder:', error);
    return res
      .status(500)
      .json({ error: error?.error?.description ?? 'Order could not be created' });
  }
};

export const verifyPayment = async (req: Request, res: Response) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body ?? {};
    const expected = Buffer.from(
      createHmac('sha256', process.env.RAZORPAY_KEY_SECRET!)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest('hex')
    );
    const received = Buffer.from(String(razorpay_signature ?? ''));
    if (expected.length !== received.length || !timingSafeEqual(expected, received)) {
      return res.status(400).json({ ok: false, error: 'Invalid signature' });
    }
    // TODO: order database me save karein
    return res.json({ ok: true });
  } catch (error) {
    console.error('verifyPayment:', error);
    return res.status(500).json({ ok: false, error: 'Verification failed' });
  }
};
