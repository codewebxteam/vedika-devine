import { NextRequest, NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebaseAdmin";
import {
  ApiAuthError,
  getCorsHeaders,
  verifyRequestUser,
} from "@/lib/security";
import {
  computeAuthoritativeOrder,
  getRazorpayClient,
  OrderValidationError,
} from "@/lib/orderServer";

export async function OPTIONS(req: NextRequest) {
  return NextResponse.json({}, { headers: getCorsHeaders(req) });
}

export async function POST(req: NextRequest) {
  const headers = getCorsHeaders(req);

  try {
    // 1. Verify authenticated Firebase user (prevents anonymous abuse & ties session to UID)
    const authUser = await verifyRequestUser(req);

    // 2. Parse request body (price/amount from client is NEVER trusted!)
    const body = await req.json();
    const computed = await computeAuthoritativeOrder({
      items: body?.items,
      shippingAddress: body?.shippingAddress,
      deliveryNote: body?.deliveryNote,
    });

    const userEmail =
      authUser.email ||
      (typeof body?.userEmail === "string" && body.userEmail.trim()) ||
      `${computed.shippingAddress.phone}@vedikadivine.com`;

    // 3. Create Razorpay Order for server-calculated total in paise
    const { razorpay, keyId } = getRazorpayClient();
    const receipt = `vd_${authUser.uid.slice(0, 8)}_${Date.now()}`.slice(0, 40);

    const rzpOrder = await razorpay.orders.create({
      amount: computed.amountInPaise,
      currency: "INR",
      receipt,
      notes: {
        userId: authUser.uid,
        customerName: computed.shippingAddress.fullName,
        city: computed.shippingAddress.city,
        itemsCount: String(computed.items.length),
      },
    });

    // 4. Persist immutable server payment session so /verify and /webhook can lock amount & items
    const db = getAdminDb();
    await db.collection("payment_sessions").doc(rzpOrder.id).set({
      razorpayOrderId: rzpOrder.id,
      userId: authUser.uid,
      userEmail,
      items: computed.items,
      subtotal: computed.subtotal,
      shippingFee: computed.shippingFee,
      discount: computed.discount,
      total: computed.total,
      amountInPaise: computed.amountInPaise,
      currency: "INR",
      shippingAddress: computed.shippingAddress,
      cleanShippingAddress: computed.cleanShippingAddress,
      saveAddress: body?.saveAddress !== false,
      status: "created",
      createdAt: Date.now(),
    });

    return NextResponse.json(
      {
        success: true,
        orderId: rzpOrder.id,
        amount: rzpOrder.amount,
        currency: rzpOrder.currency,
        keyId,
        serverTotal: computed.total,
        subtotal: computed.subtotal,
        shippingFee: computed.shippingFee,
      },
      { headers }
    );
  } catch (error: any) {
    if (error instanceof ApiAuthError || error instanceof OrderValidationError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status, headers }
      );
    }
    console.error("Razorpay create-order error:", error);
    return NextResponse.json(
      {
        error:
          error?.error?.description ||
          error?.message ||
          "Failed to initialize Razorpay payment order.",
      },
      { status: 500, headers }
    );
  }
}
