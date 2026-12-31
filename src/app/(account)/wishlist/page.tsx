import Link from "next/link";
import { Heart } from "lucide-react";

export default function WishlistPage() {
  return (
    <div>
      <h2 className="text-base font-medium mb-6">My wishlist</h2>
      <div className="border border-border p-12 text-center rounded-2xl">
        <Heart className="w-8 h-8 text-muted-foreground mx-auto mb-4" />
        <p className="text-sm text-muted-foreground mb-4">Your wishlist is empty</p>
        <Link
          href="/woman"
          className="inline-block bg-brand text-ivory text-sm font-medium px-8 py-3 hover:bg-brand-hover transition-colors rounded-lg"
        >
          Shop now
        </Link>
      </div>
    </div>
  );
}
