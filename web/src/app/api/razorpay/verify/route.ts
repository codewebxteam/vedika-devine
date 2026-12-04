import { NextRequest, NextResponse } from "next/server";
import {
  ApiAuthError,
  getCorsHeaders,
  verifyRequestUser,
} from "@/lib/security";
import {
  fulfillRazorpayOrder,
  OrderValidationError,
} from "@/lib/orderServer";

export async function OPTIONS(req: NextRequest) {
  return NextResponse.json({}, { headers: getCorsHeaders(req) });
}

export async function POST(req: NextRequest) {
  const headers = getCorsHeaders(req);

  try {
    // 1. Verify Firebase Auth user
    const authUser = await verifyRequestUser(req);
    const body = await req.json();

    // 2. Cryptographically verify signature + Razorpay live payment status & amount + create Paid order on server
    const order = await fulfillRazorpayOrder({
      razorpayOrderId: body?.razorpay_order_id,
      razorpayPaymentId: body?.razorpay_payment_id,
      razorpaySignature: body?.razorpay_signature,
      expectedUserId: authUser.uid,
    });

    return NextResponse.json(
      {
        verified: true,
        order,
      },
      { headers }
    );
  } catch (error: any) {
    if (error instanceof ApiAuthError || error instanceof OrderValidationError) {
      return NextResponse.json(
        { verified: false, error: error.message },
        { status: error.status, headers }
      );
    }
    console.error("Razorpay verify error:", error);
    return NextResponse.json(
      {
        verified: false,
        error: error?.message || "Failed to verify Razorpay payment.",
      },
      { status: 500, headers }
    );
  }
}
