import { NextRequest, NextResponse } from "next/server";
import { getAdminAuth, getAdminDb } from "@/lib/firebaseAdmin";
import { getCorsHeaders } from "@/lib/security";
import { COLLECTIONS } from "@backend/config/constants";
import { Order } from "@backend/types/order";

export async function OPTIONS(req: NextRequest) {
  return NextResponse.json({}, { headers: getCorsHeaders(req) });
}

export async function POST(req: NextRequest) {
  const headers = getCorsHeaders(req);

  try {
    const body = await req.json();
    const orderNumberRaw = String(body?.orderNumber || "").trim();
    const contactRaw = String(body?.contact || "").trim().toLowerCase();

    if (!orderNumberRaw) {
      return NextResponse.json(
        { error: "Order number is required." },
        { status: 400, headers }
      );
    }

    const db = getAdminDb();
    const cleanUpper = orderNumberRaw.toUpperCase();

    let orderData: Order | null = null;

    const querySnap = await db
      .collection(COLLECTIONS.ORDERS)
      .where("orderNumber", "==", cleanUpper)
      .limit(1)
      .get();

    if (!querySnap.empty) {
      const docSnap = querySnap.docs[0];
      orderData = { id: docSnap.id, ...docSnap.data() } as Order;
    } else {
      const idSnap = await db
        .collection(COLLECTIONS.ORDERS)
        .doc(orderNumberRaw)
        .get();
      if (idSnap.exists) {
        orderData = { id: idSnap.id, ...idSnap.data() } as Order;
      }
    }

    if (!orderData) {
      return NextResponse.json(
        { found: false, order: null },
        { headers }
      );
    }

    // Verify optional caller identity
    let callerUid: string | null = null;
    const authHeader = req.headers.get("authorization") || "";
    const tokenMatch = authHeader.match(/^Bearer\s+(.+)$/i);
    if (tokenMatch?.[1]) {
      try {
        const decoded = await getAdminAuth().verifyIdToken(tokenMatch[1].trim());
        callerUid = decoded.uid;
      } catch {
        callerUid = null;
      }
    }

    // If user explicitly entered contact verification and it does not match, reject
    const contactMatches =
      Boolean(contactRaw) &&
      (orderData.userEmail?.toLowerCase() === contactRaw ||
        orderData.shippingAddress?.phone?.includes(contactRaw));

    if (contactRaw && !contactMatches) {
      return NextResponse.json(
        { found: false, order: null },
        { headers }
      );
    }

    const isOwner = Boolean(callerUid && orderData.userId === callerUid);

    if (isOwner || contactMatches) {
      return NextResponse.json(
        { found: true, order: orderData },
        { headers }
      );
    }

    // Return sanitized shipment tracking info without leaking street/phone/email PII
    const phoneStr = orderData.shippingAddress?.phone || "";
    const maskedPhone =
      phoneStr.length >= 4 ? `******${phoneStr.slice(-4)}` : "Verified";

    const safeOrder: Order = {
      id: orderData.id,
      orderNumber: orderData.orderNumber,
      userId: "",
      userEmail: "",
      items: orderData.items,
      subtotal: orderData.subtotal,
      shippingFee: orderData.shippingFee,
      discount: orderData.discount,
      total: orderData.total,
      shippingAddress: {
        fullName: "Verified Customer",
        phone: maskedPhone,
        street: "Protected for privacy (enter registered phone/email to view full address)",
        city: orderData.shippingAddress?.city || "",
        state: orderData.shippingAddress?.state || "",
        pincode: orderData.shippingAddress?.pincode || "",
      },
      paymentMethod: orderData.paymentMethod,
      paymentStatus: orderData.paymentStatus,
      status: orderData.status,
      createdAt: orderData.createdAt,
      estimatedDelivery: orderData.estimatedDelivery,
      courierPartner: orderData.courierPartner,
      trackingNumber: orderData.trackingNumber,
      trackingUrl: orderData.trackingUrl,
      dispatchedAt: orderData.dispatchedAt,
      deliveredAt: orderData.deliveredAt,
      cancelledAt: orderData.cancelledAt,
      cancelReason: orderData.cancelReason,
    };

    return NextResponse.json(
      { found: true, order: safeOrder },
      { headers }
    );
  } catch (error: any) {
    console.error("Track order API error:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to track order." },
      { status: 500, headers }
    );
  }
}
