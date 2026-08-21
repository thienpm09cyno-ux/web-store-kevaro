"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useState,
  type InputHTMLAttributes,
} from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  useForm,
  type UseFormRegisterReturn,
} from "react-hook-form";
import {
  CreditCard,
  LockKeyhole,
  RotateCcw,
  Truck,
  type LucideIcon,
} from "lucide-react";
import { z } from "zod";

import { Container, Section } from "@/components/layout";
import {
  Badge,
  Body,
  Button,
  PageTitle,
  Title,
} from "@/components/ui";
import { CartEmptyState } from "@/features/cart/cart-empty-state";
import { PaypalCheckoutButtons } from "@/features/checkout/components/paypal-checkout-buttons";
import { commerce } from "@/lib/commerce/client";
import { formatProductPrice } from "@/lib/commerce/mappers";
import { MedusaStoreError } from "@/lib/commerce/medusa-client";
import type {
  CommerceCart,
  CommerceShippingOption,
} from "@/lib/commerce/types";
import { useCartStore } from "@/stores/cart-store";
import { cn } from "@/lib/utils";

const checkoutSchema = z.object({
  email: z.email("Enter a valid email address."),
  first_name: z.string().trim().min(1, "Enter a first name."),
  last_name: z.string().trim().min(1, "Enter a last name."),
  phone: z
    .string()
    .trim()
    .min(7, "Enter a valid phone number."),
  address_1: z.string().trim().min(1, "Enter a street address."),
  address_2: z.string().trim(),
  city: z.string().trim().min(1, "Enter a city."),
  province: z.string().trim(),
  country_code: z.literal("us"),
  postal_code: z.string().trim().min(5, "Enter a valid postal code."),
});

type CheckoutValues = z.infer<typeof checkoutSchema>;

type CheckoutRemoteState = {
  cartId: string;
  cart: CommerceCart | null;
  shippingOptions: CommerceShippingOption[];
  detailsSaved: boolean;
  error: string | null;
};

type PaymentMethod = "paypal" | "cod";

type CheckoutTrustSignal = {
  title: string;
  description: string;
  href?: string;
  icon: LucideIcon;
};

const emptyCheckoutValues: CheckoutValues = {
  email: "",
  first_name: "",
  last_name: "",
  phone: "",
  address_1: "",
  address_2: "",
  city: "",
  province: "",
  country_code: "us",
  postal_code: "",
};

const fieldClassName =
  "h-12 w-full rounded-md border border-input bg-background px-4 text-base text-foreground transition-colors duration-standard placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-60";

function getCheckoutError(error: unknown, fallback: string) {
  if (error instanceof MedusaStoreError) {
    const status = error.status ? ` ${error.status}` : "";

    return `${fallback} Medusa${status}: ${error.message}`;
  }

  return `${fallback} Please try again.`;
}

function CheckoutField({
  id,
  label,
  error,
  registration,
  className,
  ...props
}: {
  id: string;
  label: string;
  error?: string;
  registration: UseFormRegisterReturn;
} & Omit<InputHTMLAttributes<HTMLInputElement>, "id">) {
  const errorId = `${id}-error`;

  return (
    <div className={cn("grid gap-2", className)}>
      <label htmlFor={id} className="text-sm font-medium text-foreground">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={error ? "true" : "false"}
        aria-describedby={error ? errorId : undefined}
        className={cn(fieldClassName, error && "border-error")}
        {...props}
        {...registration}
      />
      {error ? (
        <p id={errorId} className="text-sm leading-6 text-error">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function CheckoutPageContent() {
  const router = useRouter();
  const cartId = useCartStore((state) => state.cart_id);
  const isHydrated = useCartStore((state) => state.isHydrated);
  const storeItems = useCartStore((state) => state.line_items);
  const applyCart = useCartStore((state) => state.applyCart);
  const resetAfterOrder = useCartStore(
    (state) => state.resetAfterOrder,
  );
  const [remoteState, setRemoteState] = useState<CheckoutRemoteState>({
    cartId: "",
    cart: null,
    shippingOptions: [],
    detailsSaved: false,
    error: null,
  });
  const [selectedOptionId, setSelectedOptionId] = useState("");
  const [isLoadingOptions, setIsLoadingOptions] = useState(false);
  const [isSavingShipping, setIsSavingShipping] = useState(false);
  const [shippingError, setShippingError] = useState("");
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [orderError, setOrderError] = useState("");
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>("paypal");
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: emptyCheckoutValues,
  });

  useEffect(() => {
    if (!isHydrated || !cartId) {
      return;
    }

    let isActive = true;

    Promise.all([
      commerce.cart.retrieve(cartId),
      commerce.cart.listShippingOptions(cartId),
    ])
      .then(([cart, shippingOptions]) => {
        if (!isActive) {
          return;
        }

        if (!cart) {
          setRemoteState({
            cartId,
            cart: null,
            shippingOptions: [],
            detailsSaved: false,
            error: "This cart is no longer available.",
          });
          return;
        }

        const address = cart.shipping_address;
        const detailsSaved = Boolean(
          cart.email && address?.address_1 && address.city,
        );

        applyCart(cart);
        reset({
          email: cart.email ?? "",
          first_name: address?.first_name ?? "",
          last_name: address?.last_name ?? "",
          phone: address?.phone ?? "",
          address_1: address?.address_1 ?? "",
          address_2: address?.address_2 ?? "",
          city: address?.city ?? "",
          province: address?.province ?? "",
          country_code: "us",
          postal_code: address?.postal_code ?? "",
        });
        setSelectedOptionId(
          cart.shipping_methods[0]?.shipping_option_id ?? "",
        );
        setRemoteState({
          cartId,
          cart,
          shippingOptions,
          detailsSaved,
          error: null,
        });
      })
      .catch((error: unknown) => {
        if (isActive) {
          setRemoteState({
            cartId,
            cart: null,
            shippingOptions: [],
            detailsSaved: false,
            error: getCheckoutError(
              error,
              "Could not load checkout.",
            ),
          });
        }
      });

    return () => {
      isActive = false;
    };
  }, [applyCart, cartId, isHydrated, reset]);

  async function loadShippingOptions(currentCartId: string) {
    setIsLoadingOptions(true);
    setShippingError("");

    try {
      const shippingOptions =
        await commerce.cart.listShippingOptions(currentCartId);

      setRemoteState((state) => ({
        ...state,
        shippingOptions,
        detailsSaved: true,
      }));
    } catch (error) {
      setShippingError(
        getCheckoutError(
          error,
          "Could not load shipping methods.",
        ),
      );
    } finally {
      setIsLoadingOptions(false);
    }
  }

  async function onSubmit(values: CheckoutValues) {
    if (!cartId) {
      return;
    }

    setShippingError("");

    try {
      const cart = await commerce.cart.updateDetails(cartId, {
        email: values.email,
        shipping_address: {
          first_name: values.first_name,
          last_name: values.last_name,
          phone: values.phone,
          address_1: values.address_1,
          address_2: values.address_2,
          city: values.city,
          province: values.province,
          country_code: values.country_code,
          postal_code: values.postal_code,
        },
      });

      applyCart(cart);
      setRemoteState((state) => ({
        ...state,
        cart,
        detailsSaved: true,
        error: null,
      }));
      await loadShippingOptions(cart.cart_id);
    } catch (error) {
      setShippingError(
        getCheckoutError(
          error,
          "Could not save delivery details.",
        ),
      );
    }
  }

  async function saveShippingMethod() {
    if (!cartId || !selectedOptionId) {
      return;
    }

    setIsSavingShipping(true);
    setShippingError("");

    try {
      const cart = await commerce.cart.addShippingMethod(
        cartId,
        selectedOptionId,
      );

      applyCart(cart);
      setRemoteState((state) => ({ ...state, cart }));
    } catch (error) {
      setShippingError(
        getCheckoutError(
          error,
          "Could not save the shipping method.",
        ),
      );
    } finally {
      setIsSavingShipping(false);
    }
  }

  async function placeCodOrder() {
    if (!cart || cart.shipping_methods.length === 0) {
      return;
    }

    setIsPlacingOrder(true);
    setOrderError("");

    try {
      const completedOrder = await commerce.cart.placeOrder(cart);

      resetAfterOrder(completedOrder.display_id);
      router.replace(
        `/order/success/${encodeURIComponent(completedOrder.id)}`,
      );
    } catch (error) {
      setOrderError(
        getCheckoutError(error, "Could not place the order."),
      );
    } finally {
      setIsPlacingOrder(false);
    }
  }

  const handlePaypalStart = useCallback(() => {
    setIsPlacingOrder(true);
    setOrderError("");
  }, []);

  const handlePaypalSuccess = useCallback(
    (completedOrder: Awaited<ReturnType<typeof commerce.cart.placeOrder>>) => {
      resetAfterOrder(completedOrder.display_id);
      router.replace(
        `/order/success/${encodeURIComponent(completedOrder.id)}`,
      );
    },
    [resetAfterOrder, router],
  );

  const handlePaypalError = useCallback((message: string) => {
    setOrderError(message);
    setIsPlacingOrder(false);
  }, []);

  const isLoading =
    !isHydrated ||
    Boolean(cartId && remoteState.cartId !== cartId);
  const cart = remoteState.cart;

  return (
    <>
      <Section spacing="compact" className="border-b border-border pt-10 sm:pt-16">
        <Container>
          <PageTitle
            eyebrow={<Badge variant="muted">Checkout</Badge>}
            title="Delivery details."
            description="Confirm where your KEVARO order should be sent and select an available shipping method."
          />
        </Container>
      </Section>

      <Section spacing="compact">
        <Container>
          {isLoading ? (
            <CheckoutLoading />
          ) : !cartId || storeItems.length === 0 ? (
            <CartEmptyState compact />
          ) : remoteState.error || !cart ? (
            <div
              role="alert"
              className="border-y border-border py-10 text-center"
            >
              <Body className="text-base text-error">
                {remoteState.error ?? "Checkout is unavailable."}
              </Body>
            </div>
          ) : (
            <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-16 xl:gap-20">
              <div className="grid min-w-0 gap-8 sm:gap-10">
                <section
                  aria-labelledby="delivery-details-title"
                  className="border-y border-border py-7 sm:py-8"
                >
                  <Title id="delivery-details-title" as="h2">
                    Delivery Details
                  </Title>
                  <form
                    className="mt-6 grid gap-4 sm:mt-7 sm:gap-5"
                    onSubmit={handleSubmit(onSubmit)}
                    noValidate
                  >
                    <CheckoutField
                      id="checkout-email"
                      label="Email"
                      type="email"
                      autoComplete="email"
                      error={errors.email?.message}
                      registration={register("email")}
                    />
                    <div className="grid gap-5 sm:grid-cols-2">
                      <CheckoutField
                        id="checkout-first-name"
                        label="First name"
                        autoComplete="given-name"
                        error={errors.first_name?.message}
                        registration={register("first_name")}
                      />
                      <CheckoutField
                        id="checkout-last-name"
                        label="Last name"
                        autoComplete="family-name"
                        error={errors.last_name?.message}
                        registration={register("last_name")}
                      />
                    </div>
                    <CheckoutField
                      id="checkout-phone"
                      label="Phone"
                      type="tel"
                      autoComplete="tel"
                      error={errors.phone?.message}
                      registration={register("phone")}
                    />
                    <CheckoutField
                      id="checkout-address-1"
                      label="Street address"
                      autoComplete="address-line1"
                      error={errors.address_1?.message}
                      registration={register("address_1")}
                    />
                    <CheckoutField
                      id="checkout-address-2"
                      label="Apartment, suite, or unit"
                      autoComplete="address-line2"
                      registration={register("address_2")}
                    />
                    <div className="grid gap-5 sm:grid-cols-2">
                      <CheckoutField
                        id="checkout-city"
                        label="City"
                        autoComplete="address-level2"
                        error={errors.city?.message}
                        registration={register("city")}
                      />
                      <CheckoutField
                        id="checkout-province"
                        label="State"
                        autoComplete="address-level1"
                        registration={register("province")}
                      />
                    </div>
                    <div className="grid gap-5 sm:grid-cols-2">
                      <div className="grid gap-2">
                        <label
                          htmlFor="checkout-country"
                          className="text-sm font-medium text-foreground"
                        >
                          Country
                        </label>
                        <select
                          id="checkout-country"
                          autoComplete="country"
                          className={fieldClassName}
                          {...register("country_code")}
                        >
                          <option value="us">United States</option>
                        </select>
                      </div>
                      <CheckoutField
                        id="checkout-postal-code"
                        label="Postal code"
                        autoComplete="postal-code"
                        error={errors.postal_code?.message}
                        registration={register("postal_code")}
                      />
                    </div>
                    <Button
                      type="submit"
                      size="lg"
                      loading={isSubmitting}
                      loadingLabel="Saving delivery details"
                      className="w-full sm:w-auto"
                    >
                      Save and Continue
                    </Button>
                  </form>
                </section>

                <section
                  aria-labelledby="shipping-method-title"
                  className="border-b border-border pb-10"
                >
                  <Title id="shipping-method-title" as="h2">
                    Shipping Method
                  </Title>
                  <div className="mt-6">
                    {!remoteState.detailsSaved ? (
                      <Body className="text-base">
                        Save your delivery details to see shipping methods.
                      </Body>
                    ) : isLoadingOptions ? (
                      <Body
                        className="text-base"
                        aria-live="polite"
                        aria-busy="true"
                      >
                        Loading shipping methods.
                      </Body>
                    ) : remoteState.shippingOptions.length === 0 ? (
                      <div
                        role="status"
                        className="border border-border bg-surface-muted p-5"
                      >
                        <Body className="text-base leading-7">
                          No shipping methods are available for this
                          address. Shipping options must be configured in
                          Medusa before checkout can continue.
                        </Body>
                      </div>
                    ) : (
                      <div className="grid gap-4">
                        <fieldset className="grid gap-3">
                          <legend className="sr-only">
                            Available shipping methods
                          </legend>
                          {remoteState.shippingOptions.map((option) => (
                            <label
                              key={option.id}
                              className="flex cursor-pointer flex-col items-start gap-3 rounded-md border border-border p-4 transition-colors duration-standard hover:border-border-strong focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-background sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                            >
                              <span className="flex min-w-0 items-center gap-3">
                                <input
                                  type="radio"
                                  name="shipping-option"
                                  value={option.id}
                                  checked={selectedOptionId === option.id}
                                  onChange={() =>
                                    setSelectedOptionId(option.id)
                                  }
                                  className="size-4 accent-foreground"
                                />
                                <span className="min-w-0 text-sm font-medium text-foreground">
                                  {option.name}
                                </span>
                              </span>
                              <span className="text-sm font-medium text-muted-foreground sm:font-normal">
                                {option.amount === null
                                  ? "Calculated"
                                  : formatProductPrice(option.amount)}
                              </span>
                            </label>
                          ))}
                        </fieldset>
                        <Button
                          type="button"
                          variant="outline"
                          loading={isSavingShipping}
                          loadingLabel="Saving shipping method"
                          disabled={!selectedOptionId}
                          onClick={() => void saveShippingMethod()}
                          className="w-full sm:w-auto"
                        >
                          Save Shipping Method
                        </Button>
                      </div>
                    )}
                    {shippingError ? (
                      <p
                        role="alert"
                        className="mt-4 text-sm leading-6 text-error"
                      >
                        {shippingError}
                      </p>
                    ) : null}
                  </div>
                </section>

                <section
                  aria-labelledby="payment-title"
                  className="border-b border-border pb-10"
                >
                  <div className="flex flex-wrap items-center gap-3">
                    <Title id="payment-title" as="h2">
                      Payment
                    </Title>
                    <Badge variant="outline">
                      {paymentMethod === "paypal" ? "PayPal" : "COD"}
                    </Badge>
                  </div>
                  <fieldset
                    className="mt-6 grid gap-3"
                    aria-describedby="payment-method-help"
                  >
                    <legend className="sr-only">Payment method</legend>
                    {[
                      {
                        value: "paypal",
                        label: "PayPal",
                        description:
                          "Pay now with PayPal. Card and wallet details stay protected by PayPal.",
                      },
                      {
                        value: "cod",
                        label: "Cash on Delivery",
                        description:
                          "Pay in cash when your order arrives. Keep your phone reachable for delivery.",
                      },
                    ].map((method) => (
                      <label
                        key={method.value}
                        className="flex cursor-pointer items-start justify-between gap-4 rounded-md border border-border p-4 transition-colors duration-standard hover:border-border-strong focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-background"
                      >
                        <span className="flex min-w-0 items-start gap-3">
                          <input
                            type="radio"
                            name="payment-method"
                            value={method.value}
                            checked={paymentMethod === method.value}
                            onChange={() =>
                              setPaymentMethod(method.value as PaymentMethod)
                            }
                            className="size-4 accent-foreground"
                          />
                          <span className="min-w-0">
                            <span className="block text-sm font-medium text-foreground">
                              {method.label}
                            </span>
                            <span className="mt-1 block text-xs leading-5 text-muted-foreground">
                              {method.description}
                            </span>
                          </span>
                        </span>
                      </label>
                    ))}
                  </fieldset>
                  <p id="payment-method-help" className="sr-only">
                    Choose PayPal for prepaid checkout or Cash on Delivery.
                  </p>
                  <div className="mt-6">
                    {paymentMethod === "paypal" ? (
                      <PaypalCheckoutButtons
                        disabled={
                          cart.shipping_methods.length === 0 ||
                          isPlacingOrder
                        }
                        onStart={handlePaypalStart}
                        onSuccess={handlePaypalSuccess}
                        onError={handlePaypalError}
                      />
                    ) : (
                      <Button
                        type="button"
                        size="lg"
                        loading={isPlacingOrder}
                        loadingLabel="Placing order"
                        disabled={cart.shipping_methods.length === 0}
                        onClick={() => void placeCodOrder()}
                        className="w-full sm:w-auto"
                      >
                        Place Order
                      </Button>
                    )}
                  </div>
                  {cart.shipping_methods.length === 0 ? (
                    <Body className="mt-4 text-sm">
                      Save a shipping method before placing your order.
                    </Body>
                  ) : null}
                  {orderError ? (
                    <p
                      role="alert"
                      className="mt-4 text-sm leading-6 text-error"
                    >
                      {orderError}
                    </p>
                  ) : null}
                </section>
              </div>

              <CheckoutSummary cart={cart} />
            </div>
          )}
        </Container>
      </Section>
    </>
  );
}

function getCheckoutTrustSignals(cart: CommerceCart): CheckoutTrustSignal[] {
  const hasShippingMethod = cart.shipping_methods.length > 0;
  const hasFreeShipping =
    hasShippingMethod && cart.totals.shipping_total === 0;

  return [
    {
      title: "Secure checkout",
      description:
        "Encrypted checkout with protected payment authorization.",
      icon: LockKeyhole,
    },
    {
      title: "Standard shipping",
      description: hasFreeShipping
        ? "Free standard shipping is applied to this order."
        : hasShippingMethod
          ? "Shipping cost is shown before payment."
          : "Select a shipping method before placing your order.",
      icon: Truck,
    },
    {
      title: "Easy returns",
      description: "Eligible items can be returned after delivery.",
      href: "/shipping-returns",
      icon: RotateCcw,
    },
    {
      title: "PayPal or COD",
      description:
        "Pay now with PayPal or choose cash on delivery when available.",
      icon: CreditCard,
    },
  ];
}

function CheckoutTrustSignals({
  cart,
  compact = false,
}: {
  cart: CommerceCart;
  compact?: boolean;
}) {
  const items = getCheckoutTrustSignals(cart);

  return (
    <div
      aria-label="Checkout guarantees"
      className={cn(
        "border-border",
        compact
          ? "mt-6 border-t pt-5"
          : "mt-6 grid gap-3 border-t pt-6 sm:grid-cols-2",
      )}
    >
      {items.map((item) => {
        const Icon = item.icon;
        const content = (
          <>
            <Icon
              aria-hidden
              className={cn(
                "mt-0.5 size-4 shrink-0 text-foreground",
                compact && "size-3.5",
              )}
            />
            <span>
              <span
                className={cn(
                  "block font-medium text-foreground",
                  compact ? "text-xs leading-5" : "text-sm leading-5",
                )}
              >
                {item.title}
              </span>
              <span
                className={cn(
                  "mt-1 block text-muted-foreground",
                  compact ? "text-xs leading-5" : "text-xs leading-5",
                )}
              >
                {item.description}
              </span>
            </span>
          </>
        );

        if (item.href) {
          return (
            <Link
              key={item.title}
              href={item.href}
              className={cn(
                "flex gap-3 rounded-md transition-colors duration-standard hover:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                compact ? "py-3" : "border border-border p-4",
              )}
            >
              {content}
            </Link>
          );
        }

        return (
          <div
            key={item.title}
            className={cn(
              "flex gap-3 rounded-md",
              compact ? "py-3" : "border border-border p-4",
            )}
          >
            {content}
          </div>
        );
      })}
    </div>
  );
}

function CheckoutSummary({ cart }: { cart: CommerceCart }) {
  return (
    <aside
      aria-labelledby="checkout-summary-title"
      className="h-fit border-y border-border py-6 lg:sticky lg:top-32"
    >
      <h2
        id="checkout-summary-title"
        className="text-lg font-semibold leading-6 text-foreground"
      >
        Order Summary
      </h2>
      <ul className="mt-6 grid gap-5" role="list">
        {cart.line_items.map((item) => (
          <li
            key={item.id}
            className="grid grid-cols-[4rem_minmax(0,1fr)] gap-4"
          >
            <Link
              href={`/shop/${item.product_handle}`}
              className="relative aspect-[4/5] overflow-hidden rounded-md border border-border bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              aria-label={`View ${item.title}`}
            >
              <Image
                src={item.thumbnail}
                alt={item.alt}
                fill
                sizes="64px"
                className="object-cover"
              />
            </Link>
            <div className="min-w-0">
              <p className="line-clamp-2 text-sm font-medium leading-5 text-foreground">
                {item.title}
              </p>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                {[item.color?.name, item.size]
                  .filter(Boolean)
                  .join(" / ")}{" "}
                / Qty {item.quantity}
              </p>
              <p className="mt-1 text-sm font-medium text-foreground">
                {formatProductPrice(
                  item.unit_price * item.quantity,
                  item.currency_code,
                )}
              </p>
            </div>
          </li>
        ))}
      </ul>
      <dl className="mt-6 grid gap-3 border-t border-border pt-5 text-sm leading-6">
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">Subtotal</dt>
          <dd className="font-medium text-foreground">
            {formatProductPrice(cart.totals.subtotal)}
          </dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">Shipping</dt>
          <dd className="font-medium text-foreground">
            {cart.shipping_methods.length > 0
              ? formatProductPrice(cart.totals.shipping_total)
              : "Not selected"}
          </dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">Tax</dt>
          <dd className="font-medium text-foreground">
            {formatProductPrice(cart.totals.tax_total)}
          </dd>
        </div>
        <div className="mt-2 flex justify-between gap-4 border-t border-border pt-4">
          <dt className="text-base font-semibold text-foreground">Total</dt>
          <dd className="text-base font-semibold text-foreground">
            {formatProductPrice(cart.totals.total)}
          </dd>
        </div>
      </dl>
      <CheckoutTrustSignals cart={cart} compact />
      <Link
        href="/cart"
        className="mt-6 inline-flex text-sm font-medium text-foreground underline decoration-border underline-offset-4 transition-colors duration-standard hover:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        Return to Cart
      </Link>
    </aside>
  );
}

function CheckoutLoading() {
  return (
    <div
      aria-label="Loading checkout"
      aria-busy="true"
      className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-16"
    >
      <div className="grid gap-5 border-y border-border py-8">
        <div className="h-7 w-48 rounded-sm bg-surface-muted" />
        {[0, 1, 2, 3, 4].map((item) => (
          <div
            key={item}
            className="h-12 w-full rounded-md bg-surface-muted"
          />
        ))}
      </div>
      <div className="h-80 border-y border-border py-6">
        <div className="h-6 w-36 rounded-sm bg-surface-muted" />
        <div className="mt-6 h-20 w-full rounded-md bg-surface-muted" />
      </div>
    </div>
  );
}
