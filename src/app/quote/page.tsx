"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import {
  MessageCircle,
  ArrowLeft,
  Loader2,
  AlertCircle,
} from "lucide-react";
import Link from "next/link";

type Product = {
  id: string;
  name: string;
  slug: string;
  price: number | null;
  material: string | null;
  dimensions: string | null;
  description: string | null;
  collection_type: string | null;
  main_image_url: string | null;
};

function QuoteContent() {
  const searchParams = useSearchParams();
  const productId = searchParams.get("product");

  const [product, setProduct] = useState<Product | null>(null);
  const [whatsappUrl, setWhatsappUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    let redirectTimer: ReturnType<typeof setTimeout>;

    async function fetchProduct() {
      setLoading(true);
      setError("");
      setProduct(null);
      setWhatsappUrl("");

      try {
        if (!productId) {
          throw new Error("No product selected.");
        }

        const phoneNumber =
          process.env.NEXT_PUBLIC_WHATSAPP_NUMBER;

        if (!phoneNumber || !/^\d{8,15}$/.test(phoneNumber)) {
          throw new Error(
            "WhatsApp contact is currently unavailable."
          );
        }

        const supabase = createClient();

        const { data, error: dbError } = await supabase
          .from("products")
          .select(
            `id, name, slug, price, material,
            dimensions, description,
            collection_type, main_image_url`
          )
          .eq("id", productId)
          .eq("status", "active")
          .single();

        if (dbError || !data) {
          throw new Error("Product not found.");
        }

        if (cancelled) return;

        setProduct(data);

        const productLink =
          `${window.location.origin}/products/${data.slug}`;

        const message = [
          "Hello NIRA Furniture,",
          "",
          "I am interested in the following product and would like to request a quotation.",
          "",
          "*PRODUCT DETAILS*",
          "",
          `*Product:* ${data.name}`,
          `*Collection:* ${data.collection_type || "N/A"}`,
          `*Material:* ${data.material || "N/A"}`,
          `*Dimensions:* ${data.dimensions || "N/A"}`,
        //   `*Product ID:* ${data.id}`,
          "",
          "*Product Link:*",
          productLink,
          "",
          "Kindly share your best quotation, available customisation options and delivery details.",
          "",
          "Thank you!",
        ].join("\n");

        const url =
          `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;

        setWhatsappUrl(url);

        redirectTimer = setTimeout(() => {
          if (!cancelled) {
            window.location.replace(url);
          }
        }, 1500);

      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchProduct();

    return () => {
      cancelled = true;
      clearTimeout(redirectTimer);
    };
  }, [productId]);

  return (
    <main className="min-h-[85vh] bg-[#F8F5ED] flex items-center justify-center px-5 py-16">

      <div className="w-full max-w-xl text-center">

        <p className="text-[#B88A2B] text-xs tracking-[0.35em] uppercase mb-4">
          NIRA Furniture
        </p>

        {loading ? (
          <div className="py-16">

            <Loader2 className="w-10 h-10 mx-auto animate-spin text-[#B88A2B] mb-6" />

            <h1 className="font-serif text-3xl text-[#171512]">
              Preparing your quotation
            </h1>

            <p className="text-neutral-500 mt-4">
              Please wait while we retrieve your
              selected product.
            </p>

          </div>
        ) : error ? (
          <div className="py-12">

            <AlertCircle className="w-12 h-12 mx-auto text-[#B88A2B] mb-5" />

            <h1 className="font-serif text-3xl">
              Something went wrong
            </h1>

            <p className="text-neutral-500 mt-4">
              {error}
            </p>

            <Link
              href="/products"
              className="inline-flex items-center gap-2 mt-8 text-[#B88A2B]"
            >
              <ArrowLeft size={18} />
              Explore Products
            </Link>

          </div>
        ) : product ? (
          <>

            <h1 className="font-serif text-4xl md:text-5xl text-[#171512]">
              Request a Quote
            </h1>

            <p className="text-neutral-500 mt-4">
              Personalised assistance for your
              perfect space.
            </p>

            <div className="mt-8 bg-white border border-[#E5DDCD] p-5 text-left">

              {product.main_image_url && (
                <img
                  src={product.main_image_url}
                  alt={product.name}
                  className="w-full aspect-[16/10] object-cover"
                />
              )}

              <div className="pt-5">

                <p className="uppercase text-xs tracking-widest text-[#B88A2B]">
                  Selected Product
                </p>

                <h2 className="font-serif text-2xl mt-2 text-[#171512]">
                  {product.name}
                </h2>

                {product.material && (
                  <p className="text-sm text-neutral-500 mt-2">
                    Material: {product.material}
                  </p>
                )}

                {product.dimensions && (
                  <p className="text-sm text-neutral-500 mt-1">
                    Dimensions: {product.dimensions}
                  </p>
                )}

              </div>

            </div>

            <div className="flex items-center justify-center gap-2 mt-8 text-[#128C7E]">

              <Loader2 size={17} className="animate-spin" />

              <p className="text-sm">
                Redirecting you to WhatsApp...
              </p>

            </div>

            <a
              href={whatsappUrl}
              className="flex items-center justify-center gap-3 bg-[#128C7E] hover:bg-[#075E54] text-white py-4 px-6 mt-5 transition-colors duration-300"
            >
              <MessageCircle size={21} />
              Continue to WhatsApp
            </a>

            <p className="text-xs text-neutral-500 mt-4">
              If WhatsApp doesn't open automatically,
              click the button above.
            </p>

            <Link
              href={`/products/${product.slug}`}
              className="inline-flex items-center justify-center gap-2 mt-7 text-sm text-[#B88A2B]"
            >
              <ArrowLeft size={16} />
              Back to Product
            </Link>

          </>
        ) : null}

      </div>

    </main>
  );
}

export default function QuotePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#F8F5ED]">
          <Loader2 className="animate-spin text-[#B88A2B]" size={40} />
        </div>
      }
    >
      <QuoteContent />
    </Suspense>
  );
}