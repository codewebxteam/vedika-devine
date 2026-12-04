import { NextRequest, NextResponse } from "next/server";
import {
  ApiAuthError,
  getCorsHeaders,
  verifyRequestUser,
} from "@/lib/security";
import {
  createVerifiedCodOrder,
  OrderValidationError,
} from "@/lib/orderServer";

export async function OPTIONS(req: NextRequest) {
  return NextResponse.json({}, { headers: getCorsHeaders(req) });
}

export async function POST(req: NextRequest) {
  const headers = getCorsHeaders(req);

  try {
    const authUser = await verifyRequestUser(req);
    const body = await req.json();

    const phoneClean = String(body?.shippingAddress?.phone || "").replace(
      /[^0-9]/g,
      ""
    );
    const userEmail =
      authUser.email ||
      (typeof body?.userEmail === "string" && body.userEmail.trim()) ||
      `${phoneClean}@vedikadivine.com`;

    const order = await createVerifiedCodOrder({
      userId: authUser.uid,
      userEmail,
      items: body?.items,
      shippingAddress: body?.shippingAddress,
      deliveryNote: body?.deliveryNote,
      saveAddress: body?.saveAddress !== false,
    });

    return NextResponse.json(
      {
        success: true,
        order,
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
    console.error("COD create order error:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to place COD order." },
      { status: 500, headers }
    );
  }
}
