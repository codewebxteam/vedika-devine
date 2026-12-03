import { NextRequest, NextResponse } from "next/server";
import Razorpay from "razorpay";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

export async function OPTIONS() {
  return NextResponse.json({}, { headers: corsHeaders });
}

export async function POST(req: NextRequest) {
  try {
    const keyId =
      process.env.RAZORPAY_KEY_ID || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keyId || !keySecret) {
      return NextResponse.json(
        { error: "Razorpay gateway credentials are not configured on server." },
        { status: 500, headers: corsHeaders }
      );
    }

    const body = await req.json();
    const amountInRupees = Number(body?.amount);

    if (!Number.isFinite(amountInRupees) || amountInRupees <= 0) {
      return NextResponse.json(
        { error: "Valid payable amount is required." },
        { status: 400, headers: corsHeaders }
      );
    }

    const amountInPaise = Math.round(amountInRupees * 100);
    const receipt =
      typeof body?.receipt === "string" && body.receipt.trim()
        ? body.receipt.trim().slice(0, 40)
        : `vd_rcpt_${Date.now()}`;

    const razorpay = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });

    const order = await razorpay.orders.create({
      amount: amountInPaise,
      currency: "INR",
      receipt,
      notes: typeof body?.notes === "object" && body.notes ? body.notes : {},
    });

    return NextResponse.json(
      {
        success: true,
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        keyId,
      },
      { headers: corsHeaders }
    );
  } catch (error: any) {
    console.error("Razorpay create-order error:", error);
    return NextResponse.json(
      {
        error:
          error?.error?.description ||
          error?.message ||
          "Failed to initialize Razorpay payment order.",
      },
      { status: 500, headers: corsHeaders }
    );
  }
}
