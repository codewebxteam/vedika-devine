import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { fulfillRazorpayOrder } from "@/lib/orderServer";

export async function POST(req: NextRequest) {
  try {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
    if (!webhookSecret) {
      return NextResponse.json(
        { error: "RAZORPAY_WEBHOOK_SECRET is not configured on server." },
        { status: 500 }
      );
    }

    const signature = req.headers.get("x-razorpay-signature")?.trim() || "";
    const rawBody = await req.text();

    if (!signature || !rawBody) {
      return NextResponse.json(
        { error: "Missing webhook signature or payload." },
        { status: 400 }
      );
    }

    const expectedSig = crypto
      .createHmac("sha256", webhookSecret)
      .update(rawBody)
      .digest("hex");

    const expectedBuf = Buffer.from(expectedSig, "utf8");
    const receivedBuf = Buffer.from(signature, "utf8");

    const valid =
      expectedBuf.length === receivedBuf.length &&
      crypto.timingSafeEqual(expectedBuf, receivedBuf);

    if (!valid) {
      return NextResponse.json(
        { error: "Invalid Razorpay webhook signature." },
        { status: 401 }
      );
    }

    const eventPayload = JSON.parse(rawBody);
    const eventName = String(eventPayload?.event || "");

    if (eventName === "payment.captured" || eventName === "order.paid") {
      const paymentEntity = eventPayload?.payload?.payment?.entity;
      const orderEntity = eventPayload?.payload?.order?.entity;

      const razorpayOrderId =
        paymentEntity?.order_id || orderEntity?.id || "";
      const razorpayPaymentId = paymentEntity?.id || "";

      if (razorpayOrderId && razorpayPaymentId) {
        await fulfillRazorpayOrder({
          razorpayOrderId,
          razorpayPaymentId,
          skipSignatureCheck: true,
        });
      }
    }

    return NextResponse.json({ received: true });
  } catch (error: any) {
    console.error("Razorpay webhook error:", error);
    return NextResponse.json(
      { error: error?.message || "Webhook processing error." },
      { status: 500 }
    );
  }
}
