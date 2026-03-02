import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { authenticate } from "../middleware/auth";
import { AppError } from "../middleware/errorHandler";

export const paymentsRouter = Router();
paymentsRouter.use(authenticate);

const createOrderSchema = z.object({
  listingId: z.string(),
  amount: z.number().positive(),
});

// Placeholder for Razorpay - integrate with razorpay SDK in production
paymentsRouter.post("/create-order", async (req, res, next) => {
  try {
    const parsed = createOrderSchema.safeParse(req.body);
    if (!parsed.success) return next(new AppError(400, parsed.error.errors[0].message));
    const { listingId, amount } = parsed.data;

    const listing = await prisma.listing.findUnique({ where: { id: listingId } });
    if (!listing) return next(new AppError(404, "Listing not found"));
    if (listing.userId !== req.user!.userId) {
      return next(new AppError(403, "Not your listing"));
    }

    const payment = await prisma.payment.create({
      data: {
        userId: req.user!.userId,
        listingId,
        amount,
        currency: "INR",
        status: "pending",
      },
    });

    // In production: const order = await razorpay.orders.create({ amount: amount * 100, currency: 'INR' });
    res.status(201).json({
      paymentId: payment.id,
      orderId: `order_${payment.id}`,
      amount,
      currency: "INR",
    });
  } catch (e) {
    next(e);
  }
});

paymentsRouter.get("/my", async (req, res, next) => {
  try {
    const payments = await prisma.payment.findMany({
      where: { userId: req.user!.userId },
      include: {
        listing: { select: { id: true, title: true, slug: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    res.json(payments);
  } catch (e) {
    next(e);
  }
});
