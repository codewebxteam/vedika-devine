import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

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
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keySecret) {
      return NextResponse.json(
        { verified: false, error: "Razorpay secret is not configured on server." },
        { status: 500, headers: corsHeaders }
      );
    }

    const body = await req.json();
    const razorpayOrderId = String(body?.razorpay_order_id || "").trim();
    const razorpayPaymentId = String(body?.razorpay_payment_id || "").trim();
    const razorpaySignature = String(body?.razorpay_signature || "").trim();

    if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      return NextResponse.json(
        {
          verified: false,
          error: "Missing Razorpay payment verification parameters.",
        },
        { status: 400, headers: corsHeaders }
      );
    }

    const expectedSignature = crypto
      .createHmac("sha256", keySecret)
      .update(`${razorpayOrderId}|${razorpayPaymentId}`)
      .digest("hex");

    const expectedBuf = Buffer.from(expectedSignature, "utf8");
    const receivedBuf = Buffer.from(razorpaySignature, "utf8");

    const isValid =
      expectedBuf.length === receivedBuf.length &&
      crypto.timingSafeEqual(expectedBuf, receivedBuf);

    if (!isValid) {
      return NextResponse.json(
        {
          verified: false,
          error: "Payment signature verification failed.",
        },
        { status: 400, headers: corsHeaders }
      );
    }

    return NextResponse.json(
      {
        verified: true,
        razorpayOrderId,
        razorpayPaymentId,
        razorpaySignature,
      },
      { headers: corsHeaders }
    );
  } catch (error: any) {
    console.error("Razorpay verify error:", error);
    return NextResponse.json(
      {
        verified: false,
        error: error?.message || "Failed to verify Razorpay payment.",
      },
      { status: 500, headers: corsHeaders }
    );
  }
}
