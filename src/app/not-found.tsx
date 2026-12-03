import Link from "next/link";
import { Leaf } from "lucide-react";
import Button from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="mx-auto flex flex-1 flex-col items-center justify-center px-4 py-24 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground">
        <Leaf size={22} />
      </span>
      <h1 className="mt-4 font-display text-3xl font-semibold">
        Nothing growing here
      </h1>
      <p className="mt-1 text-muted-foreground">
        We couldn&apos;t find that page.
      </p>
      <Link href="/" className="mt-6">
        <Button>Back to the homepage</Button>
      </Link>
    </div>
  );
}
