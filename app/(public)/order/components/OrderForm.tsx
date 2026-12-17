// app/(public)/order/components/OrderForm.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence } from "framer-motion";
import { createOrderAction } from "@/actions/orderActions";
import { ProgressSteps } from "./shared/ProgressSteps";
import { Step1ServiceSelection } from "./steps/Step1ServiceSelection";
import { Step2CustomerInfo } from "./steps/Step2CustomerInfo";
import { Step3PickupInfo } from "./steps/Step3PickupInfo";
import { Step4Payment } from "./steps/Step4Payment";
import { CartSummary } from "./cart/CartSummary";
import { MobileCartSheet } from "./cart/MobileCartSheet";
import type { PaymentDestination } from "@/lib/business-config";
import type { ProductWithNumericPrice } from "@/lib/productService";
import { useLocale } from "@/components/i18n/LocaleProvider";

interface OrderFormProps {
  products: ProductWithNumericPrice[];
  /** Payment destinations configured by the business; see lib/business-config.ts */
  paymentDestinations: PaymentDestination[];
}

function OrderForm({ products, paymentDestinations }: OrderFormProps) {
  const { t } = useLocale();
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [quantities, setQuantities] = useState<Record<number, number>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    customerName: "",
    customerPhone: "",
    customerEmail: "",
    address: "",
    pickupDate: "",
    notes: "",
    paymentMethod: "",
  });

  // ==================== HANDLERS ====================
  const updateQuantity = (productId: number, delta: number) => {
    setQuantities((prev) => {
      const current = prev[productId] || 0;
      const newQty = Math.max(0, current + delta);
      if (newQty === 0) {
        const { [productId]: _, ...rest } = prev;
        return rest;
      }
      return { ...prev, [productId]: newQty };
    });
  };

  const removeItem = (productId: number) => {
    const { [productId]: _, ...rest } = quantities;
    setQuantities(rest);
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  // ==================== VALIDATION ====================
  const canProceed = (): boolean => {
    const filled = (value: string | undefined) => Boolean(value?.trim());

    if (currentStep === 1) return Object.keys(quantities).length > 0;
    if (currentStep === 2)
      return filled(formData.customerName) && filled(formData.customerPhone);
    if (currentStep === 3) return filled(formData.address) && filled(formData.pickupDate);
    if (currentStep === 4) return Boolean(formData.paymentMethod);
    return false;
  };

  // ==================== SUBMIT ====================
  async function handleSubmit() {
    setLoading(true);
    setError("");

    try {
      const form = new FormData();
      Object.entries(formData).forEach(([key, value]) =>
        form.append(key, value),
      );
      Object.entries(quantities).forEach(([productId, quantity]) => {
        form.append("productId[]", productId);
        form.append("shoesQty[]", quantity.toString());
      });

      const result = await createOrderAction(form);

      if (result.success) {
        // URL contract: /order/success?orderNumber=<orderNumber> - the success page
        // reads the stored order, so nothing else travels in the URL.
        router.push(
          `/order/success?orderNumber=${encodeURIComponent(result.orderNumber ?? "")}`,
        );
      } else {
        setError(result.error || t("Terjadi kesalahan saat membuat pesanan"));
        setLoading(false);
      }
    } catch (err) {
      setError(t("Terjadi kesalahan yang tidak terduga. Silakan coba lagi."));
      setLoading(false);
    }
  }

  // ==================== CART DATA ====================
  const cartItems = products
    .filter((p) => quantities[p.id])
    .map((p) => ({
      id: p.id,
      name: p.name,
      price: p.price,
      quantity: quantities[p.id],
      category: p.category,
    }));

  const totalPrice = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );

  // ==================== RENDER ====================
  return (
    <div className="space-y-6 pb-24 md:pb-32 lg:pb-6">
      {/* Progress Steps */}
      <ProgressSteps currentStep={currentStep} />

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
        {/* Form Steps (Left/Main Column) */}
        <div className="lg:col-span-2">
          <AnimatePresence mode="wait">
            {currentStep === 1 && (
              <Step1ServiceSelection
                key="step1"
                products={products}
                quantities={quantities}
                onQuantityChange={updateQuantity}
                onNext={() => setCurrentStep(2)}
                canProceed={canProceed()}
              />
            )}

            {currentStep === 2 && (
              <Step2CustomerInfo
                key="step2"
                formData={formData}
                onChange={handleInputChange}
                onBack={() => setCurrentStep(1)}
                onNext={() => setCurrentStep(3)}
                canProceed={canProceed()}
              />
            )}

            {currentStep === 3 && (
              <Step3PickupInfo
                key="step3"
                formData={formData}
                onChange={handleInputChange}
                onBack={() => setCurrentStep(2)}
                onNext={() => setCurrentStep(4)}
                canProceed={canProceed()}
              />
            )}

            {currentStep === 4 && (
              <Step4Payment
                key="step4"
                paymentDestinations={paymentDestinations}
                paymentMethod={formData.paymentMethod}
                onPaymentMethodChange={(value) =>
                  setFormData((prev) => ({ ...prev, paymentMethod: value }))
                }
                onBack={() => setCurrentStep(3)}
                onSubmit={handleSubmit}
                loading={loading}
                error={error}
                canSubmit={canProceed()}
              />
            )}
          </AnimatePresence>
        </div>

        {/* Cart Summary (Right Sidebar - Desktop Only) */}
        <div className="hidden lg:block">
          <CartSummary
            items={cartItems}
            totalPrice={totalPrice}
            onRemoveItem={removeItem}
          />
        </div>
      </div>

      {/* Mobile Cart Sheet */}
      <MobileCartSheet
        items={cartItems}
        totalPrice={totalPrice}
        onRemoveItem={removeItem}
        onCheckout={() => setCurrentStep(2)}
        canCheckout={canProceed()}
        currentStep={currentStep}
      />
    </div>
  );
}

export default OrderForm;
