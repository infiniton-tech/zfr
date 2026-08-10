"use client";

import { useEffect, useState, Fragment } from "react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Eye, Edit3, Check, MapPin, Phone, Mail, User } from "lucide-react";
import { toast } from "sonner";
import { formatPrice } from "@/lib/utils";

interface Address {
  street: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  isDefault?: boolean;
}

interface UserData {
  name: string;
  email: string;
  phone?: string;
  addresses?: Address[];
}

interface Order {
  _id: string;
  orderNumber: string;
  status: "pending" | "processing" | "shipped" | "delivered" | "cancelled";
  finalAmount: number;
  items: Array<{ name: string; quantity: number; price: number; size?: string; color?: string }>;
  userId?: UserData;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  shippingAddress?: Address;
  billingAddress?: Address;
  paymentStatus: string;
  paymentMethod: string;
  createdAt: string;
}

const statusColors: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
  processing: "bg-blue-100 text-blue-800 border-blue-200",
  shipped: "bg-purple-100 text-purple-800 border-purple-200",
  delivered: "bg-green-100 text-green-800 border-green-200",
  cancelled: "bg-red-100 text-red-800 border-red-200",
};

function formatAddress(addr: Address | undefined): string {
  if (!addr) return "—";
  const parts = [addr.street, addr.city, addr.state, addr.zip, addr.country].filter(Boolean);
  return parts.join(", ");
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);

  const fetchOrders = async () => {
    try {
      const res = await fetch("/api/v1/orders?limit=100");
      const json = await res.json();
      setOrders(json.data || []);
    } catch {
      setOrders([]);
      toast.error("Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleStatusChange = async (id: string, newStatus: string) => {
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/v1/orders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      if (res.ok) {
        toast.success("Order status updated successfully");
        fetchOrders();
      } else {
        toast.error("Failed to update status");
      }
    } catch {
      toast.error("An error occurred");
    } finally {
      setUpdatingId(null);
    }
  };

  const toggleExpand = (id: string) => {
    setExpandedOrder(expandedOrder === id ? null : id);
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">Orders</h1>

      {loading ? (
        <p className="text-muted-foreground">Loading orders...</p>
      ) : (
        <div className="border rounded-lg bg-background">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order #</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Items</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Payment</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="w-40">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((o) => (
                <Fragment key={o._id}>
                  <TableRow className="cursor-pointer hover:bg-muted/50" onClick={() => toggleExpand(o._id)}>
                    <TableCell className="font-semibold text-xs tracking-wider">{o.orderNumber}</TableCell>
                    <TableCell>
                      <div className="text-sm font-medium">{o.customerName || o.userId?.name || "Guest"}</div>
                      {o.userId?.email && (
                        <div className="text-xs text-muted-foreground">{o.userId.email}</div>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1 text-xs">
                        <Phone className="w-3 h-3" />
                        <span>{o.customerPhone || o.userId?.phone || "—"}</span>
                      </div>
                      {(o.customerEmail || o.userId?.email) && (
                        <div className="flex items-center gap-1 text-xs mt-0.5">
                          <Mail className="w-3 h-3" />
                          <span className="truncate max-w-[150px]">{o.customerEmail || o.userId?.email}</span>
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="text-xs max-w-[180px] truncate">
                        {o.items?.map((item) => `${item.name} (x${item.quantity})`).join(", ") || "—"}
                      </div>
                    </TableCell>
                    <TableCell className="text-sm font-semibold">{formatPrice(o.finalAmount ?? 0)}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={statusColors[o.status] || "bg-gray-100 text-gray-800"}>
                        {o.status.toUpperCase()}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-0.5">
                        <Badge variant="outline" className={o.paymentStatus === "paid" ? "bg-green-50 text-green-700 border-green-200" : "bg-yellow-50 text-yellow-700 border-yellow-200"}>
                          {o.paymentStatus?.toUpperCase() || "PENDING"}
                        </Badge>
                        <span className="text-[10px] text-muted-foreground">{o.paymentMethod?.toUpperCase() || "CARD"}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {o.createdAt ? new Date(o.createdAt).toLocaleDateString() : "—"}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <select
                          className="text-xs border rounded p-1 bg-background"
                          value={o.status}
                          onChange={(e) => handleStatusChange(o._id, e.target.value)}
                          disabled={updatingId === o._id}
                        >
                          <option value="pending">Pending</option>
                          <option value="processing">Processing</option>
                          <option value="shipped">Shipped</option>
                          <option value="delivered">Delivered</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                        <button
                          onClick={(e) => { e.stopPropagation(); toggleExpand(o._id); }}
                          className="p-1 hover:bg-muted rounded transition-colors"
                          aria-label="View details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </div>
                    </TableCell>
                  </TableRow>

                  {/* Expanded Detail Row */}
                  {expandedOrder === o._id && (
                    <TableRow>
                      <TableCell colSpan={9} className="bg-muted/30 p-6">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                          {/* Customer Details */}
                          <div className="space-y-3">
                            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                              <User className="w-3 h-3" /> Customer Details
                            </h4>
                            <div className="space-y-2 text-sm">
                              <div className="flex justify-between border-b pb-2">
                                <span className="text-muted-foreground">Name</span>
                                <span className="font-medium">{o.customerName || o.userId?.name || "—"}</span>
                              </div>
                              <div className="flex justify-between border-b pb-2">
                                <span className="text-muted-foreground">Email</span>
                                <span className="font-medium">{o.customerEmail || o.userId?.email || "—"}</span>
                              </div>
                              <div className="flex justify-between border-b pb-2">
                                <span className="text-muted-foreground">Phone</span>
                                <span className="font-medium">{o.customerPhone || o.userId?.phone || "—"}</span>
                              </div>
                              {o.userId && (
                                <div className="flex justify-between">
                                  <span className="text-muted-foreground">Account</span>
                                  <span className="font-medium text-green-600">Registered User</span>
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Shipping Address */}
                          <div className="space-y-3">
                            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                              <MapPin className="w-3 h-3" /> Shipping Address
                            </h4>
                            <div className="text-sm bg-background p-3 rounded border">
                              {o.shippingAddress ? (
                                <div className="space-y-1">
                                  <p className="font-medium">{o.shippingAddress.street}</p>
                                  <p className="text-muted-foreground">
                                    {o.shippingAddress.city}, {o.shippingAddress.state} {o.shippingAddress.zip}
                                  </p>
                                  <p className="text-muted-foreground">{o.shippingAddress.country}</p>
                                </div>
                              ) : (
                                <p className="text-muted-foreground">—</p>
                              )}
                            </div>
                          </div>

                          {/* Billing Address */}
                          <div className="space-y-3">
                            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                              <MapPin className="w-3 h-3" /> Billing Address
                            </h4>
                            <div className="text-sm bg-background p-3 rounded border">
                              {o.billingAddress ? (
                                <div className="space-y-1">
                                  <p className="font-medium">{o.billingAddress.street}</p>
                                  <p className="text-muted-foreground">
                                    {o.billingAddress.city}, {o.billingAddress.state} {o.billingAddress.zip}
                                  </p>
                                  <p className="text-muted-foreground">{o.billingAddress.country}</p>
                                </div>
                              ) : (
                                <p className="text-muted-foreground">—</p>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Items Detail */}
                        <div className="mt-6 pt-4 border-t">
                          <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Order Items</h4>
                          <div className="space-y-2">
                            {o.items.map((item, idx) => (
                              <div key={idx} className="flex justify-between text-sm bg-background p-3 rounded border">
                                <div className="flex items-center gap-3">
                                  <span className="text-muted-foreground">#{idx + 1}</span>
                                  <span className="font-medium">{item.name}</span>
                                  {item.size && <span className="text-xs text-muted-foreground">Size: {item.size}</span>}
                                  {item.color && <span className="text-xs text-muted-foreground">Color: {item.color}</span>}
                                </div>
                                <div className="flex items-center gap-4">
                                  <span className="text-muted-foreground">x{item.quantity}</span>
                                  <span className="font-semibold">{formatPrice(item.price * item.quantity)}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </Fragment>
              ))}
              {orders.length === 0 && (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-8 text-muted-foreground text-sm">
                    No orders found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
