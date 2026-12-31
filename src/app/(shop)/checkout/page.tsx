"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useCart } from "@/store/cart";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ChevronLeft, Check, Truck } from "lucide-react";
import { toast } from "sonner";
import { getVisitorId } from "@/lib/tracker";
import { formatPrice } from "@/lib/utils";
import { BANGLADESH_DISTRICTS, getShippingCost, getShippingLocationLabel } from "@/lib/districts";

const STEPS = ["Shipping", "Payment", "Review"];

interface SavedAddress {
  _id: string;
  street: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  isDefault: boolean;
}

export default function CheckoutPage() {
  const { items, getTotalPrice, clearCart } = useCart();
  const { data: session, status } = useSession();

  const [step, setStep] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [orderNumber, setOrderNumber] = useState("");

  // Saved addresses state
  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string>("");

  // Shipping form state
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [street, setStreet] = useState("");
  const [city, setCity] = useState("Dhaka");
  const [state, setState] = useState("Dhaka");
  const [zip, setZip] = useState("1200");
  const [country, setCountry] = useState("Bangladesh");
  const [saveAddress, setSaveAddress] = useState(false);

  // Payment form state
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "online" | "card">("card");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [cardName, setCardName] = useState("");

  const total = getTotalPrice();
  const shippingCost = getShippingCost(city);
  const grandTotal = total + shippingCost;

  // Guest checkout is allowed — no login redirect. Logged-in users get
  // their profile data pre-filled below.
  // Fetch saved addresses if logged in
  useEffect(() => {
    const fetchAddresses = async () => {
      try {
        const res = await fetch("/api/v1/users/addresses");
        const json = await res.json();
        if (res.ok && json.data) {
          const list = json.data as SavedAddress[];
          setSavedAddresses(list);
          const defaultAddr = list.find((a) => a.isDefault) || list[0];
          if (defaultAddr) {
            setSelectedAddressId(defaultAddr._id);
            setStreet(defaultAddr.street);
            setCity(defaultAddr.city || "Dhaka");
            setState(defaultAddr.state || "Dhaka");
            setZip(defaultAddr.zip || "1200");
            setCountry(defaultAddr.country || "Bangladesh");
          }
        }
      } catch {
        console.error("Failed to load saved addresses");
      }
    };

    if (session?.user) {
      setEmail(session.user.email || "");
      if (session.user.name) {
        const parts = session.user.name.split(" ");
        setFirstName(parts[0] || "");
        setLastName(parts.slice(1).join(" ") || "");
      }
      fetchAddresses();
    }
  }, [session]);

  const handleAddressSelect = (id: string) => {
    setSelectedAddressId(id);
    if (id === "new") {
      setStreet("");
      setCity("Dhaka");
      setState("Dhaka");
      setZip("1200");
      setCountry("Bangladesh");
    } else {
      const addr = savedAddresses.find((a) => a._id === id);
      if (addr) {
        setStreet(addr.street);
        setCity(addr.city || "Dhaka");
        setState(addr.state || "Dhaka");
        setZip(addr.zip || "1200");
        setCountry(addr.country || "Bangladesh");
      }
    }
  };

  const handleShippingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName || !lastName || !email || !phone || !street || !city || !state || !country) {
      toast.error("Please fill in all shipping fields");
      return;
    }
    setStep(1);
  };

  const handlePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (paymentMethod === "card") {
      if (!cardNumber || !cardExpiry || !cardCvv || !cardName) {
        toast.error("Please fill in all card details");
        return;
      }
    }
    setStep(2);
  };

  const handlePlaceOrder = async () => {
    setLoading(true);
    try {
      // 1. Optionally save address to profile if checked (logged-in users only)
      if (saveAddress && selectedAddressId === "new" && session?.user) {
        await fetch("/api/v1/users/addresses", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ street, city, state, zip, country, isDefault: false }),
        });
      }

      // 2. Submit order to database
      const orderItems = items.map((i) => ({
        productId: i.productId,
        name: i.name,
        image: i.image,
        price: i.price,
        quantity: i.quantity,
        size: i.size,
        color: i.color,
      }));

      const shippingAddress = {
        street,
        city,
        state,
        zip: zip || "1200",
        country,
        isDefault: false,
      };

      const visitorId = getVisitorId();

      const orderPayload = {
        items: orderItems,
        customerName: `${firstName} ${lastName}`.trim(),
        customerEmail: email,
        customerPhone: phone,
        shippingAddress,
        billingAddress: shippingAddress,
        totalAmount: total,
        shippingCost,
        discountAmount: 0,
        finalAmount: grandTotal,
        visitorId,
        paymentMethod,
      };

      const res = await fetch("/api/v1/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderPayload),
      });

      const json = await res.json();
      if (res.ok && json.data) {
        toast.success("Order placed successfully!");
        setOrderNumber(json.data.orderNumber);
        clearCart();
        setCompleted(true);
      } else {
        toast.error(json.error?.message || "Order placement failed");
      }
    } catch {
      toast.error("An error occurred during order placement");
    } finally {
      setLoading(false);
    }
  };

  if (status === "loading") {
    return (
      <div className="pt-[56px] min-h-screen bg-background flex items-center justify-center">
        <p className="text-sm text-muted-foreground">Verifying session...</p>
      </div>
    );
  }

  if (items.length === 0 && !completed) {
    return (
      <div className="pt-[56px] min-h-screen bg-background flex flex-col items-center justify-center px-4">
        <h1 className="text-xl font-medium mb-2">Your cart is empty</h1>
        <p className="text-sm text-muted-foreground mb-6">Add items to proceed to checkout</p>
        <Link href="/woman" className="bg-brand text-ivory text-sm font-medium px-8 py-3 rounded-lg">
          Shop now
        </Link>
      </div>
    );
  }

  if (completed) {
    return (
      <div className="pt-[56px] min-h-screen bg-background flex flex-col items-center justify-center px-4 text-center">
        <div className="w-24 h-24 rounded-full border-[3px] border-ivory flex items-center justify-center mb-8">
          <Check className="w-10 h-10 text-ivory" />
        </div>
        <h1 className="text-3xl text-ivory mb-3">Thank you</h1>
        <p className="text-lg text-sage mb-2">Your order has been placed</p>
        <p className="text-sm text-muted-foreground mb-1">
          Order number: <span className="font-semibold text-foreground">{orderNumber}</span>
        </p>
        <p className="text-sm text-muted-foreground mb-8 max-w-sm">
          {session?.user
            ? "You can track this order in your account."
            : "Please save your order number — we will contact you shortly to confirm delivery."}
        </p>
        <a
          href="https://wa.me/8801616764344"
          target="_blank"
          rel="noopener noreferrer"
          className="min-w-[240px] px-8 py-3.5 rounded-xl border-2 border-ivory text-lg text-ivory hover:bg-ivory hover:text-green transition-colors"
        >
          WhatsApp us
        </a>
        <div className="flex flex-wrap justify-center gap-3 mt-4">
          {session?.user && (
            <Link href="/orders" className="px-6 py-3 rounded-xl text-sm text-ivory bg-secondary hover:bg-secondary/70 transition-colors">
              My orders
            </Link>
          )}
          <Link href="/" className="px-6 py-3 rounded-xl text-sm bg-brand text-ivory hover:bg-brand-hover transition-colors">
            Continue shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-[56px] min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-4 md:px-8 py-8">
        <h1 className="text-2xl mb-4">Checkout</h1>
        {/* Back link */}
        <Link href="/cart" className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground mb-6">
          <ChevronLeft className="w-4 h-4" />
          Back to cart
        </Link>

        {/* Steps header */}
        <div className="flex items-center justify-center gap-4 mb-10">
          {STEPS.map((s, i) => (
            <div key={s} className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium ${
                    i <= step ? "bg-ivory text-green" : "bg-secondary text-sage"
                  }`}
                >
                  {i < step ? <Check className="w-4 h-4" /> : i + 1}
                </div>
                <span className={`text-xs ${i <= step ? "text-foreground" : "text-muted-foreground"}`}>{s}</span>
              </div>
              {i < STEPS.length - 1 && <div className="w-8 h-px bg-border" />}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Form container */}
          <div className="md:col-span-2">
            {step === 0 && (
              <form className="space-y-5" onSubmit={handleShippingSubmit}>
                <h2 className="text-base font-medium">Shipping information</h2>
                
                {savedAddresses.length > 0 && (
                  <div className="space-y-2 border border-border p-4 bg-muted/10 mb-4 rounded-2xl">
                    <Label className="text-xs tracking-wider">Select saved address</Label>
                    <select
                      className="w-full border border-input h-11 rounded-xl px-3 text-sm bg-field text-field-foreground"
                      value={selectedAddressId}
                      onChange={(e) => handleAddressSelect(e.target.value)}
                    >
                      {savedAddresses.map((addr) => (
                        <option key={addr._id} value={addr._id}>
                          {addr.street}, {addr.city} ({addr.isDefault ? "Default" : "Saved"})
                        </option>
                      ))}
                      <option value="new">+ Enter New Address</option>
                    </select>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-xs tracking-wider">First name</Label>
                    <Input className="h-11 rounded-xl" value={firstName} onChange={(e) => setFirstName(e.target.value)} required />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs tracking-wider">Last name</Label>
                    <Input className="h-11 rounded-xl" value={lastName} onChange={(e) => setLastName(e.target.value)} required />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label className="text-xs tracking-wider">Email</Label>
                  <Input type="email" className="h-11 rounded-xl" value={email} onChange={(e) => setEmail(e.target.value)} required />
                </div>
                
                <div className="space-y-2">
                  <Label className="text-xs tracking-wider">Phone</Label>
                  <Input className="h-11 rounded-xl" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+880 1XXX XXXXXX" required />
                </div>
                
                <div className="space-y-2">
                  <Label className="text-xs tracking-wider">ADDRESS / STREET</Label>
                  <Input className="h-11 rounded-xl" value={street} onChange={(e) => setStreet(e.target.value)} placeholder="House/Road/Area address" required disabled={selectedAddressId !== "new" && selectedAddressId !== ""} />
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {/* District / Zilla Dropdown */}
                  <div className="space-y-2 sm:col-span-1">
                    <Label className="text-xs tracking-wider">DISTRICT / ZILLA</Label>
                    <select
                      className="w-full border border-input h-11 rounded-xl px-3 text-sm bg-field text-field-foreground focus:outline-none focus:border-link"
                      value={city}
                      onChange={(e) => {
                        setCity(e.target.value);
                        if (!state || state === "Dhaka") {
                          setState(e.target.value);
                        }
                      }}
                      required
                      disabled={selectedAddressId !== "new" && selectedAddressId !== ""}
                    >
                      {BANGLADESH_DISTRICTS.map((d) => (
                        <option key={d} value={d}>
                          {d} {d === "Dhaka" ? "(Inside Dhaka - ৳60)" : "(Outside Dhaka - ৳120)"}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs tracking-wider">DIVISION / REGION</Label>
                    <Input className="h-11 rounded-xl text-xs" value={state} onChange={(e) => setState(e.target.value)} placeholder="e.g. Dhaka Division" required disabled={selectedAddressId !== "new" && selectedAddressId !== ""} />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs tracking-wider">ZIP / POSTAL CODE</Label>
                    <Input className="h-11 rounded-xl text-xs" value={zip} onChange={(e) => setZip(e.target.value)} placeholder="e.g. 1200" disabled={selectedAddressId !== "new" && selectedAddressId !== ""} />
                  </div>
                </div>

                {/* Shipping Fee Notice Badge */}
                <div className="p-3 bg-muted/40 border border-border flex items-center justify-between text-xs rounded-sm">
                  <div className="flex items-center gap-2">
                    <Truck className="w-4 h-4 text-ink shrink-0" />
                    <div>
                      <span className="font-semibold text-foreground">Delivery Charge: </span>
                      <span className="text-muted-foreground">{getShippingLocationLabel(city)}</span>
                    </div>
                  </div>
                  <span className="font-bold font-sans text-ink">{formatPrice(shippingCost)}</span>
                </div>

                <div className="space-y-2">
                  <Label className="text-xs tracking-wider">Country</Label>
                  <Input className="h-11 rounded-xl" value={country} onChange={(e) => setCountry(e.target.value)} required disabled={selectedAddressId !== "new" && selectedAddressId !== ""} />
                </div>

                {selectedAddressId === "new" && (
                  <div className="flex items-center gap-2 mt-2">
                    <input
                      type="checkbox"
                      id="saveAddress"
                      checked={saveAddress}
                      onChange={(e) => setSaveAddress(e.target.checked)}
                      className="w-3 h-3 accent-brand"
                    />
                    <Label htmlFor="saveAddress" className="text-xs cursor-pointer">Save this address to my profile</Label>
                  </div>
                )}

                <button type="submit" className="w-full bg-brand text-ivory text-sm font-medium py-4 hover:bg-brand-hover transition-colors rounded-lg">
                  Continue to payment
                </button>
              </form>
            )}

            {step === 1 && (
              <form className="space-y-5" onSubmit={handlePaymentSubmit}>
                <h2 className="text-base font-medium">Payment method</h2>
                
                <div className="space-y-3">
                  {/* Credit / Debit Card */}
                  <div className="surface p-4 rounded-2xl">
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="radio"
                        name="paymentMethod"
                        checked={paymentMethod === "card"}
                        onChange={() => setPaymentMethod("card")}
                        className="w-4 h-4 accent-brand"
                      />
                      <span className="text-sm font-semibold">Credit / Debit Card</span>
                    </label>
                    {paymentMethod === "card" && (
                      <div className="space-y-3 pl-7 mt-4">
                        <Input
                          placeholder="Card number"
                          className="h-11 rounded-xl"
                          value={cardNumber}
                          onChange={(e) => setCardNumber(e.target.value)}
                          required
                        />
                        <div className="grid grid-cols-2 gap-3">
                          <Input
                            placeholder="MM/YY"
                            className="h-11 rounded-xl"
                            value={cardExpiry}
                            onChange={(e) => setCardExpiry(e.target.value)}
                            required
                          />
                          <Input
                            placeholder="CVV"
                            className="h-11 rounded-xl"
                            value={cardCvv}
                            onChange={(e) => setCardCvv(e.target.value)}
                            required
                          />
                        </div>
                        <Input
                          placeholder="Name on card"
                          className="h-11 rounded-xl"
                          value={cardName}
                          onChange={(e) => setCardName(e.target.value)}
                          required
                        />
                      </div>
                    )}
                  </div>

                  {/* Online Payment */}
                  <div className="surface p-4 rounded-2xl">
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="radio"
                        name="paymentMethod"
                        checked={paymentMethod === "online"}
                        onChange={() => setPaymentMethod("online")}
                        className="w-4 h-4 accent-brand"
                      />
                      <span className="text-sm font-semibold">Online Payment (Apple Pay, Google Pay, bKash / Nagad)</span>
                    </label>
                    {paymentMethod === "online" && (
                      <div className="pl-7 mt-2 text-xs text-muted-foreground leading-relaxed">
                        Securely complete your transaction using digital wallet or mobile banking on the next screen.
                      </div>
                    )}
                  </div>

                  {/* Cash on Delivery */}
                  <div className="surface p-4 rounded-2xl">
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="radio"
                        name="paymentMethod"
                        checked={paymentMethod === "cod"}
                        onChange={() => setPaymentMethod("cod")}
                        className="w-4 h-4 accent-brand"
                      />
                      <span className="text-sm font-semibold">Cash on Delivery (COD)</span>
                    </label>
                    {paymentMethod === "cod" && (
                      <div className="pl-7 mt-2 text-xs text-muted-foreground leading-relaxed">
                        Pay in cash when courier delivers your package. Delivery fee: <span className="font-semibold text-foreground">{formatPrice(shippingCost)}</span> ({getShippingLocationLabel(city)}).
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex gap-3">
                  <button type="button" onClick={() => setStep(0)} className="flex-1 text-sm py-4 border border-border hover:border-foreground transition-colors rounded-lg">
                    Back
                  </button>
                  <button type="submit" className="flex-1 bg-brand text-ivory text-sm font-medium py-4 hover:bg-brand-hover transition-colors rounded-lg">
                    Review order
                  </button>
                </div>
              </form>
            )}

            {step === 2 && (
              <div className="space-y-5">
                <h2 className="text-base font-medium">Review your order</h2>
                <div className="border border-border p-4 space-y-3 rounded-2xl">
                  {items.map((item) => (
                    <div key={item.productId} className="flex justify-between text-sm">
                      <span>{item.name} x {item.quantity}</span>
                      <span>{formatPrice(item.price * item.quantity)}</span>
                    </div>
                  ))}
                </div>
                <div className="border border-border p-4 space-y-2 text-xs rounded-2xl">
                  <h3 className="font-semibold uppercase tracking-wider">Shipping Address</h3>
                  <p className="font-medium">{firstName} {lastName}</p>
                  <p>{street}, {city}, {state} {zip}</p>
                  <p>{country}</p>
                  <p>Phone: {phone}</p>
                </div>
                <div className="border border-border p-4 space-y-2 text-xs rounded-2xl">
                  <h3 className="font-semibold uppercase tracking-wider">Delivery Charge & Payment</h3>
                  <p><span className="font-semibold">Delivery:</span> {getShippingLocationLabel(city)} — {formatPrice(shippingCost)}</p>
                  <p><span className="font-semibold">Payment:</span> {
                    paymentMethod === "card" ? "Credit / Debit Card" :
                    paymentMethod === "online" ? "Online Payment" : "Cash on Delivery (COD)"
                  }</p>
                </div>
                <div className="flex gap-3">
                  <button onClick={() => setStep(1)} className="flex-1 text-sm py-4 border border-border hover:border-foreground transition-colors rounded-lg">
                    Back
                  </button>
                  <button
                    onClick={handlePlaceOrder}
                    disabled={loading}
                    className="flex-1 bg-brand text-ivory text-sm font-medium py-4 hover:bg-brand-hover transition-colors disabled:opacity-50 rounded-lg"
                  >
                    {loading ? "PLACING ORDER..." : "PLACE ORDER"}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Summary Sidebar */}
          <div className="surface rounded-2xl p-6 h-fit space-y-4">
            <h3 className="text-base font-medium border-b pb-3">Order summary</h3>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{formatPrice(total)}</span>
              </div>
              <div className="flex justify-between items-start text-xs">
                <div>
                  <span className="text-muted-foreground block">Shipping</span>
                  <span className="text-[10px] text-muted-foreground block">{city === "Dhaka" ? "Inside Dhaka" : "Outside Dhaka"}</span>
                </div>
                <span className="font-medium">{formatPrice(shippingCost)}</span>
              </div>
            </div>
            <div className="flex justify-between text-base font-bold pt-3 border-t border-border">
              <span>Total</span>
              <span>{formatPrice(grandTotal)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
