import crypto from "crypto";
import Razorpay from "razorpay";
import { FieldValue, getAdminDb, DocRefLike, DocSnapshotLike, TransactionLike } from "./firebaseAdmin";
import { APP_CONFIG, COLLECTIONS, ORDER_STATUS } from "@backend/config/constants";
import { Order, OrderItem } from "@backend/types/order";
import { Address } from "@backend/types/user";
import { generateOrderNumber, mergeAddressIntoList } from "@backend/utils/formatters";

export class OrderValidationError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

export interface ClientCartLineInput {
  productId: string;
  quantity: number;
}

export interface ValidatedOrderComputation {
  items: OrderItem[];
  subtotal: number;
  shippingFee: number;
  discount: number;
  total: number;
  amountInPaise: number;
  shippingAddress: Address;
  cleanShippingAddress: Address;
}

export function getRazorpayClient(): {
  razorpay: Razorpay;
  keyId: string;
  keySecret: string;
} {
  const keyId =
    process.env.RAZORPAY_KEY_ID || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    throw new OrderValidationError(
      "Razorpay gateway credentials are not configured on server.",
      500
    );
  }

  return {
    razorpay: new Razorpay({ key_id: keyId, key_secret: keySecret }),
    keyId,
    keySecret,
  };
}

export function validateShippingAddress(raw: any): Address {
  const fullName = String(raw?.fullName || "").trim();
  const phone = String(raw?.phone || "").replace(/[^0-9]/g, "");
  const street = String(raw?.street || "").trim();
  const city = String(raw?.city || "").trim();
  const state = String(raw?.state || "Uttar Pradesh").trim() || "Uttar Pradesh";
  const pincode = String(raw?.pincode || "").replace(/[^0-9]/g, "");

  if (!fullName || fullName.length < 2) {
    throw new OrderValidationError("Valid recipient full name is required.");
  }
  if (phone.length < 10 || phone.length > 12) {
    throw new OrderValidationError("Valid 10-digit mobile number is required.");
  }
  if (!street || street.length < 4) {
    throw new OrderValidationError("Complete street delivery address is required.");
  }
  if (!city) {
    throw new OrderValidationError("City is required.");
  }
  if (pincode.length !== 6) {
    throw new OrderValidationError("Valid 6-digit pincode is required.");
  }

  return {
    fullName,
    phone: phone.slice(-10),
    street,
    city,
    state,
    pincode,
  };
}

/**
 * Fetches every requested product directly from Firestore on the server,
 * ignores any client-submitted price/total, validates availability & stock,
 * and computes the authoritative subtotal, shippingFee, and total.
 */
export async function computeAuthoritativeOrder(params: {
  items: unknown;
  shippingAddress: unknown;
  deliveryNote?: unknown;
}): Promise<ValidatedOrderComputation> {
  const db = getAdminDb();

  if (!Array.isArray(params.items) || params.items.length === 0) {
    throw new OrderValidationError("Your bag is empty.");
  }
  if (params.items.length > 50) {
    throw new OrderValidationError("Too many line items in a single order.");
  }

  const baseAddress = validateShippingAddress(params.shippingAddress);
  const note =
    typeof params.deliveryNote === "string" ? params.deliveryNote.trim() : "";
  const shippingAddress: Address = note
    ? { ...baseAddress, street: `${baseAddress.street} (Note: ${note.slice(0, 140)})` }
    : baseAddress;

  // Consolidate quantities per productId cleanly
  const qtyByProduct = new Map<string, number>();
  for (const rawItem of params.items) {
    const productId = String((rawItem as any)?.productId || "").trim();
    const quantity = Number((rawItem as any)?.quantity);
    if (!productId) {
      throw new OrderValidationError("Invalid product ID in cart.");
    }
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 100) {
      throw new OrderValidationError("Invalid product quantity in cart.");
    }
    qtyByProduct.set(productId, (qtyByProduct.get(productId) || 0) + quantity);
  }

  const verifiedItems: OrderItem[] = [];
  let subtotal = 0;

  for (const [productId, quantity] of qtyByProduct.entries()) {
    let productSnap = await db.collection(COLLECTIONS.PRODUCTS).doc(productId).get();
    if (!productSnap.exists) {
      const slugQuery = await db
        .collection(COLLECTIONS.PRODUCTS)
        .where("slug", "==", productId)
        .limit(1)
        .get();
      if (!slugQuery.empty) {
        productSnap = slugQuery.docs[0];
      }
    }

    if (!productSnap.exists) {
      throw new OrderValidationError(`Product "${productId}" was not found.`);
    }

    const pData = productSnap.data() as Record<string, any>;
    if (pData.isAvailable === false) {
      throw new OrderValidationError(
        `"${pData.name || productId}" is currently unavailable.`
      );
    }
    if (typeof pData.stock === "number" && pData.stock < quantity) {
      throw new OrderValidationError(
        pData.stock <= 0
          ? `"${pData.name || productId}" is currently out of stock.`
          : `Only ${pData.stock} unit(s) available for "${pData.name || productId}".`
      );
    }

    const authoritativePrice = Number(pData.price);
    if (!Number.isFinite(authoritativePrice) || authoritativePrice <= 0) {
      throw new OrderValidationError(
        `Invalid server catalog price for "${pData.name || productId}".`
      );
    }

    const thumbnail =
      pData.thumbnail ||
      (Array.isArray(pData.images) && pData.images[0]) ||
      "";

    verifiedItems.push({
      productId: productSnap.id,
      name: String(pData.name || "Sacred Pooja Item"),
      price: authoritativePrice,
      quantity,
      image: String(thumbnail),
    });

    subtotal += authoritativePrice * quantity;
  }

  const shippingFee =
    subtotal >= APP_CONFIG.FREE_SHIPPING_THRESHOLD ? 0 : APP_CONFIG.SHIPPING_FEE;
  const discount = 0;
  const total = Math.max(0, subtotal + shippingFee - discount);
  const amountInPaise = Math.round(total * 100);

  if (amountInPaise <= 0) {
    throw new OrderValidationError("Calculated order total must be positive.");
  }

  return {
    items: verifiedItems,
    subtotal,
    shippingFee,
    discount,
    total,
    amountInPaise,
    shippingAddress,
    cleanShippingAddress: baseAddress,
  };
}

function applyUserAddressTxUpdate(
  tx: TransactionLike,
  userRef: DocRefLike,
  userSnap: DocSnapshotLike | null,
  address: Address | undefined,
  now: number
): void {
  if (!userSnap?.exists || !address) return;
  const userData = userSnap.data() || {};
  const nextAddresses = mergeAddressIntoList(
    userData.addresses as Address[] | undefined,
    address
  );
  const updates: Record<string, any> = {
    addresses: nextAddresses,
    updatedAt: now,
  };
  const cleanPhone = String(address.phone || "").replace(/[^0-9]/g, "").slice(-10);
  if (!userData.phoneNumber && cleanPhone.length === 10) {
    updates.phoneNumber = cleanPhone;
  }
  tx.update(userRef, updates);
}

function getEstimatedDeliveryDate(): string {
  const deliveryDate = new Date(Date.now() + 4 * 24 * 60 * 60 * 1000);
  return deliveryDate.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

/**
 * Creates a server-verified Cash on Delivery (COD) order atomically with stock update.
 */
export async function createVerifiedCodOrder(params: {
  userId: string;
  userEmail: string;
  items: unknown;
  shippingAddress: unknown;
  deliveryNote?: unknown;
  saveAddress?: boolean;
}): Promise<Order> {
  const db = getAdminDb();
  const computed = await computeAuthoritativeOrder({
    items: params.items,
    shippingAddress: params.shippingAddress,
    deliveryNote: params.deliveryNote,
  });

  const orderRef = db.collection(COLLECTIONS.ORDERS).doc();
  const orderNumber = generateOrderNumber();
  const createdAt = Date.now();
  const estimatedDelivery = getEstimatedDeliveryDate();

  const fullOrder: Order = {
    id: orderRef.id,
    orderNumber,
    userId: params.userId,
    userEmail: params.userEmail,
    items: computed.items,
    subtotal: computed.subtotal,
    shippingFee: computed.shippingFee,
    discount: computed.discount,
    total: computed.total,
    shippingAddress: computed.shippingAddress,
    paymentMethod: "Cash on Delivery",
    paymentStatus: "Pending",
    status: ORDER_STATUS.CONFIRMED,
    createdAt,
    estimatedDelivery,
  };

  await db.runTransaction(async (tx) => {
    const productRefs = computed.items.map((it) =>
      db.collection(COLLECTIONS.PRODUCTS).doc(it.productId)
    );
    const shouldSaveAddr = params.saveAddress !== false;
    const userRef = db.collection(COLLECTIONS.USERS).doc(params.userId);
    const [productSnaps, userSnap] = await Promise.all([
      Promise.all(productRefs.map((ref) => tx.get(ref))),
      shouldSaveAddr ? tx.get(userRef) : Promise.resolve(null),
    ]);

    productSnaps.forEach((snap, idx) => {
      const item = computed.items[idx];
      if (!snap.exists) {
        throw new OrderValidationError(`Product "${item.name}" no longer exists.`);
      }
      const stock = snap.data()?.stock;
      if (typeof stock === "number" && stock < item.quantity) {
        throw new OrderValidationError(`Insufficient stock for "${item.name}".`);
      }
      if (typeof stock === "number") {
        tx.update(productRefs[idx], {
          stock: FieldValue.increment(-item.quantity),
        });
      }
    });

    tx.set(orderRef, fullOrder);
    tx.delete(db.collection(COLLECTIONS.CARTS).doc(params.userId));
    if (shouldSaveAddr) {
      applyUserAddressTxUpdate(
        tx,
        userRef,
        userSnap,
        computed.cleanShippingAddress,
        createdAt
      );
    }
  });

  return fullOrder;
}

/**
 * Cryptographically verifies Razorpay payment signature + fetches authoritative
 * payment details from Razorpay + checks exact paid paise amount against server
 * session + idempotently creates the Paid order inside a Firestore transaction.
 */
export async function fulfillRazorpayOrder(params: {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature?: string;
  expectedUserId?: string;
  skipSignatureCheck?: boolean;
}): Promise<Order> {
  const db = getAdminDb();
  const { razorpay, keySecret } = getRazorpayClient();

  const rzpOrderId = String(params.razorpayOrderId || "").trim();
  const rzpPaymentId = String(params.razorpayPaymentId || "").trim();
  const rzpSignature = String(params.razorpaySignature || "").trim();

  if (!rzpOrderId || !rzpPaymentId) {
    throw new OrderValidationError(
      "Missing Razorpay order ID or payment ID.",
      400
    );
  }

  // 1. Verify HMAC-SHA256 signature unless caller already verified Razorpay Webhook signature
  if (!params.skipSignatureCheck) {
    if (!rzpSignature) {
      throw new OrderValidationError("Missing Razorpay payment signature.", 400);
    }

    const expectedSig = crypto
      .createHmac("sha256", keySecret)
      .update(`${rzpOrderId}|${rzpPaymentId}`)
      .digest("hex");

    const expectedBuf = Buffer.from(expectedSig, "utf8");
    const receivedBuf = Buffer.from(rzpSignature, "utf8");

    const valid =
      expectedBuf.length === receivedBuf.length &&
      crypto.timingSafeEqual(expectedBuf, receivedBuf);

    if (!valid) {
      throw new OrderValidationError("Payment signature verification failed.", 400);
    }
  }

  // 2. Fetch live payment object directly from Razorpay API
  let payment: any = await razorpay.payments.fetch(rzpPaymentId);
  if (!payment || payment.order_id !== rzpOrderId) {
    throw new OrderValidationError(
      "Razorpay payment does not match the order.",
      400
    );
  }
  if (String(payment.currency || "").toUpperCase() !== "INR") {
    throw new OrderValidationError("Unsupported payment currency.", 400);
  }

  // Read payment session to verify exact expected paise before capture
  const sessionRef = db.collection("payment_sessions").doc(rzpOrderId);
  const preSessionSnap = await sessionRef.get();
  if (!preSessionSnap.exists) {
    throw new OrderValidationError("Server payment session not found.", 404);
  }

  const preSession = preSessionSnap.data() as Record<string, any>;
  if (params.expectedUserId && preSession.userId !== params.expectedUserId) {
    throw new OrderValidationError(
      "You are not authorized to verify this payment session.",
      403
    );
  }

  if (Number(payment.amount) !== Number(preSession.amountInPaise)) {
    throw new OrderValidationError(
      "Paid amount does not match server-calculated order total.",
      400
    );
  }

  // Auto-capture if Razorpay returned authorized state
  if (payment.status === "authorized") {
    try {
      payment = await razorpay.payments.capture(
        rzpPaymentId,
        Number(preSession.amountInPaise),
        "INR"
      );
    } catch (capErr: any) {
      const refreshed = await razorpay.payments.fetch(rzpPaymentId);
      if (refreshed.status !== "captured") {
        throw new OrderValidationError(
          capErr?.error?.description ||
            capErr?.message ||
            "Failed to capture authorized payment."
        );
      }
      payment = refreshed;
    }
  }

  if (payment.status !== "captured") {
    throw new OrderValidationError(
      `Payment is not captured (current status: ${payment.status || "unknown"}).`,
      400
    );
  }

  // 3. Idempotent Firestore Transaction (prevents duplicate orders between /verify and /webhook)
  const createdOrder = await db.runTransaction(async (tx) => {
    const sessionSnap = await tx.get(sessionRef);
    if (!sessionSnap.exists) {
      throw new OrderValidationError("Payment session missing.", 404);
    }
    const session = sessionSnap.data() as Record<string, any>;

    // If order already finalized (e.g., webhook arrived first or user retried), return existing order
    if (session.createdOrderId) {
      const existingOrderSnap = await tx.get(
        db.collection(COLLECTIONS.ORDERS).doc(session.createdOrderId)
      );
      if (existingOrderSnap.exists) {
        return {
          id: existingOrderSnap.id,
          ...existingOrderSnap.data(),
        } as Order;
      }
    }

    const sessionItems = (session.items || []) as OrderItem[];
    const productRefs = sessionItems.map((it) =>
      db.collection(COLLECTIONS.PRODUCTS).doc(it.productId)
    );
    const shouldSaveAddr = session.saveAddress !== false;
    const userRef = db.collection(COLLECTIONS.USERS).doc(String(session.userId));
    const [productSnaps, userSnap] = await Promise.all([
      Promise.all(productRefs.map((ref) => tx.get(ref))),
      shouldSaveAddr ? tx.get(userRef) : Promise.resolve(null),
    ]);

    productSnaps.forEach((snap, idx) => {
      const item = sessionItems[idx];
      if (snap.exists && typeof snap.data()?.stock === "number") {
        tx.update(productRefs[idx], {
          stock: FieldValue.increment(-item.quantity),
        });
      }
    });

    const orderRef = db.collection(COLLECTIONS.ORDERS).doc();
    const orderNumber = generateOrderNumber();
    const now = Date.now();

    const newOrder: Order = {
      id: orderRef.id,
      orderNumber,
      userId: String(session.userId),
      userEmail: String(session.userEmail || ""),
      items: sessionItems,
      subtotal: Number(session.subtotal),
      shippingFee: Number(session.shippingFee),
      discount: Number(session.discount || 0),
      total: Number(session.total),
      shippingAddress: session.shippingAddress as Address,
      paymentMethod: "UPI / Online Payment",
      paymentStatus: "Paid",
      razorpayOrderId: rzpOrderId,
      razorpayPaymentId: rzpPaymentId,
      razorpaySignature: rzpSignature || "webhook_verified",
      status: ORDER_STATUS.CONFIRMED,
      createdAt: now,
      estimatedDelivery: getEstimatedDeliveryDate(),
    };

    tx.set(orderRef, newOrder);
    tx.update(sessionRef, {
      status: "completed",
      createdOrderId: orderRef.id,
      orderNumber,
      razorpayPaymentId: rzpPaymentId,
      razorpaySignature: rzpSignature || "webhook_verified",
      completedAt: now,
    });
    tx.delete(db.collection(COLLECTIONS.CARTS).doc(String(session.userId)));
    if (shouldSaveAddr) {
      applyUserAddressTxUpdate(
        tx,
        userRef,
        userSnap,
        (session.cleanShippingAddress || session.shippingAddress) as Address,
        now
      );
    }

    return newOrder;
  });

  return createdOrder;
}
