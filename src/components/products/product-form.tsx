
"use client";

import { useRef, useState, type FormEvent } from "react";

import type { CreateProductData } from "@/types/product";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface ProductFormProps {
  initialValues?: CreateProductData;
  title?: string;
  submitLabel?: string;
  isSubmitting?: boolean;
  requireConfirmation?: boolean;
  onSubmit: (data: CreateProductData) => Promise<void>;
  onCancel?: () => void;
}

type FieldErrors = Partial<
  Record<"sku" | "address" | "quantity", string>
>;

const ADDRESS_REGEX =
  /^(?:[A-F]|[H-I]|K)-\d{2}-\d{2}-\d$|^[GJ]-0[1-5]-[ED]$/;

// Formata automaticamente o endereço durante a digitação.
function formatAddress(value: string): string {
  const normalized = value
    .toUpperCase()
    .replace(/[\s-]/g, "");

  if (!normalized) return "";

  const sector = normalized.charAt(0);
  const remainder = normalized.slice(1);

  // Regras especiais dos setores G e J.
  if (sector === "G" || sector === "J") {
    const digits = remainder.replace(/\D/g, "").slice(0, 2);
    const ending = [...remainder]
      .reverse()
      .find((character) => character === "E" || character === "D");

    const parts = [sector, digits, ending].filter(Boolean);

    return parts.join("-");
  }

  // Demais setores: letra + 2 números + 2 números + 1 número.
  const digits = remainder.replace(/\D/g, "").slice(0, 5);

  const parts = [sector];

  if (digits.length > 0) {
    parts.push(digits.slice(0, 2));
  }

  if (digits.length > 2) {
    parts.push(digits.slice(2, 4));
  }

  if (digits.length > 4) {
    parts.push(digits.slice(4, 5));
  }

  return parts.join("-");
}

// Calcula a posição do cursor após a inclusão automática dos hífens.
function getFormattedCursorPosition(
  formattedValue: string,
  characterCount: number,
): number {
  if (characterCount === 0) return 0;

  let currentCount = 0;

  for (let index = 0; index < formattedValue.length; index++) {
    if (/[A-Z0-9]/.test(formattedValue[index])) {
      currentCount++;
    }

    if (currentCount === characterCount) {
      return index + 1;
    }
  }

  return formattedValue.length;
}

export function ProductForm({
  initialValues,
  title = "Cadastrar produto",
  submitLabel = "Cadastrar produto",
  isSubmitting = false,
  requireConfirmation = false,
  onSubmit,
  onCancel,
}: ProductFormProps) {
  const [sku, setSku] = useState(initialValues?.sku ?? "");

  const [address, setAddress] = useState(
    initialValues?.address ?? "",
  );

  const [quantity, setQuantity] = useState(
    initialValues ? String(initialValues.quantity) : "",
  );

  const addressInputRef = useRef<HTMLInputElement>(null);

  const [errors, setErrors] = useState<FieldErrors>({});

  const [submitError, setSubmitError] = useState<string | null>(
    null,
  );

  const [confirmationOpen, setConfirmationOpen] = useState(false);

  const [pendingData, setPendingData] =
    useState<CreateProductData | null>(null);

  // Converte o SKU automaticamente para maiúsculas.
  function handleSkuChange(value: string) {
    setSku(value.toUpperCase());

    setErrors((current) => ({
      ...current,
      sku: undefined,
    }));
  }

  // Formata o endereço automaticamente sem perder a posição do cursor.
  function handleAddressChange(
    event: React.ChangeEvent<HTMLInputElement>,
  ) {
    const input = event.currentTarget;
    const cursorPosition = input.selectionStart ?? input.value.length;

    const charactersBeforeCursor = input.value
      .slice(0, cursorPosition)
      .replace(/[^a-zA-Z0-9]/g, "").length;

    const formattedAddress = formatAddress(input.value);

    setAddress(formattedAddress);

    setErrors((current) => ({
      ...current,
      address: undefined,
    }));

    requestAnimationFrame(() => {
      if (!addressInputRef.current) return;

      const newCursorPosition = getFormattedCursorPosition(
        formattedAddress,
        charactersBeforeCursor,
      );

      addressInputRef.current.setSelectionRange(
        newCursorPosition,
        newCursorPosition,
      );
    });
  }

  function validateForm(): CreateProductData | null {
    const normalizedSku = sku.trim().toUpperCase();

    const normalizedAddress = formatAddress(address.trim());

    const parsedQuantity = Number(quantity);

    const newErrors: FieldErrors = {};

    if (!normalizedSku) {
      newErrors.sku = "O SKU é obrigatório.";
    } else if (!/^[A-Z0-9]+$/.test(normalizedSku)) {
      newErrors.sku =
        "O SKU deve conter somente letras e números.";
    }

    if (!normalizedAddress) {
      newErrors.address = "O endereço é obrigatório.";
    } else if (!ADDRESS_REGEX.test(normalizedAddress)) {
      newErrors.address = "Informe um endereço válido.";
    }

    if (quantity.trim() === "") {
      newErrors.quantity = "A quantidade é obrigatória.";
    } else if (!Number.isInteger(parsedQuantity)) {
      newErrors.quantity = "Informe uma quantidade inteira.";
    } else if (parsedQuantity < 0) {
      newErrors.quantity =
        "A quantidade não pode ser negativa.";
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      return null;
    }

    return {
      sku: normalizedSku,
      address: normalizedAddress,
      quantity: parsedQuantity,
    };
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError(null);

    const data = validateForm();

    if (!data) return;

    if (requireConfirmation) {
      setPendingData(data);
      setConfirmationOpen(true);
      return;
    }

    try {
      await onSubmit(data);
    } catch {
      setSubmitError(
        "Não foi possível salvar o produto. Verifique os dados e tente novamente.",
      );
    }
  }

  async function handleConfirmSubmit() {
    if (!pendingData) return;

    setSubmitError(null);

    try {
      await onSubmit(pendingData);

      setSku("");
      setAddress("");
      setQuantity("");
      setErrors({});
      setPendingData(null);
      setConfirmationOpen(false);
    } catch {
      setSubmitError(
        "Não foi possível cadastrar o produto. Verifique os dados e tente novamente.",
      );
    }
  }

  function handleConfirmationChange(open: boolean) {
    if (isSubmitting) return;

    setConfirmationOpen(open);

    if (!open) {
      setPendingData(null);
      setSubmitError(null);
    }
  }

  return (
    <>
      <section className="rounded-2xl border border-[#e3e9f2] bg-white p-5 shadow-sm">
        <div className="mb-6">
          <h2 className="text-xl font-bold text-[#10213f]">
            {title}
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Preencha as informações do produto.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="product-sku"
              className="mb-2 block text-sm font-semibold text-[#10213f]"
            >
              SKU
            </label>

            <input
              id="product-sku"
              type="text"
              value={sku}
              onChange={(event) => {
                handleSkuChange(event.target.value);
              }}
              placeholder="Ex.: ZN14143036"
              maxLength={50}
              autoComplete="off"
              aria-invalid={Boolean(errors.sku)}
              className="h-11 w-full rounded-lg border border-[#dce4ef] px-3 text-sm uppercase text-[#10213f] outline-none transition focus:border-[#0969e8] focus:ring-2 focus:ring-blue-100 aria-invalid:border-red-500"
            />

            {errors.sku && (
              <p className="mt-1 text-xs text-red-600" role="alert">
                {errors.sku}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="product-address"
              className="mb-2 block text-sm font-semibold text-[#10213f]"
            >
              Endereço
            </label>

            <input
              ref={addressInputRef}
              id="product-address"
              type="text"
              value={address}
              onChange={handleAddressChange}
              placeholder="Ex.: A-15-05-3 ou G-02-E"
              maxLength={20}
              autoComplete="off"
              aria-invalid={Boolean(errors.address)}
              className="h-11 w-full rounded-lg border border-[#dce4ef] px-3 text-sm uppercase text-[#10213f] outline-none transition focus:border-[#0969e8] focus:ring-2 focus:ring-blue-100 aria-invalid:border-red-500"
            />

            <p className="mt-1 text-xs text-slate-500">
              Digite o endereço sem os hífens. Eles serão inseridos automaticamente.
            </p>

            {errors.address && (
              <p className="mt-1 text-xs text-red-600" role="alert">
                {errors.address}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="product-quantity"
              className="mb-2 block text-sm font-semibold text-[#10213f]"
            >
              Quantidade
            </label>

            <input
              id="product-quantity"
              type="number"
              min="0"
              step="1"
              inputMode="numeric"
              value={quantity}
              onChange={(event) => {
                setQuantity(event.target.value);

                setErrors((current) => ({
                  ...current,
                  quantity: undefined,
                }));
              }}
              placeholder="Ex.: 15"
              aria-invalid={Boolean(errors.quantity)}
              className="h-11 w-full rounded-lg border border-[#dce4ef] px-3 text-sm text-[#10213f] outline-none transition focus:border-[#0969e8] focus:ring-2 focus:ring-blue-100 aria-invalid:border-red-500"
            />

            {errors.quantity && (
              <p className="mt-1 text-xs text-red-600" role="alert">
                {errors.quantity}
              </p>
            )}
          </div>

          {submitError && (
            <p
              role="alert"
              className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
            >
              {submitError}
            </p>
          )}

          <div className="flex flex-wrap justify-end gap-3 border-t border-[#e3e9f2] pt-5">
            {onCancel && (
              <button
                type="button"
                onClick={onCancel}
                disabled={isSubmitting}
                className="h-10 rounded-lg border border-[#dce4ef] px-5 text-sm font-semibold text-[#10213f] transition hover:bg-slate-50 disabled:opacity-50"
              >
                Cancelar
              </button>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="h-10 rounded-lg bg-[#0969e8] px-5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? "Salvando..." : submitLabel}
            </button>
          </div>
        </form>
      </section>

      <Dialog
        open={confirmationOpen}
        onOpenChange={handleConfirmationChange}
      >
        <DialogContent showCloseButton={false}>
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-[#10213f]">
              Confirmar cadastro
            </DialogTitle>

            <DialogDescription>
              Confira os dados do produto antes de continuar.
            </DialogDescription>
          </DialogHeader>

          {pendingData && (
            <div className="space-y-3 rounded-xl bg-slate-50 p-4">
              <div>
                <p className="text-xs font-medium text-slate-500">
                  SKU
                </p>

                <p className="font-semibold text-[#10213f]">
                  {pendingData.sku}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium text-slate-500">
                  Endereço
                </p>

                <p className="font-semibold text-[#10213f]">
                  {pendingData.address}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium text-slate-500">
                  Quantidade
                </p>

                <p className="font-semibold text-[#10213f]">
                  {pendingData.quantity}
                </p>
              </div>
            </div>
          )}

          <p className="text-sm font-semibold text-[#10213f]">
            Deseja cadastrar este produto?
          </p>

          {submitError && (
            <p
              role="alert"
              className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
            >
              {submitError}
            </p>
          )}

          <DialogFooter>
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => handleConfirmationChange(false)}
              className="h-10 rounded-lg border border-[#dce4ef] px-4 text-sm font-semibold text-[#10213f] transition hover:bg-slate-100 disabled:opacity-50"
            >
              Não
            </button>

            <button
              type="button"
              disabled={isSubmitting || !pendingData}
              onClick={handleConfirmSubmit}
              className="h-10 rounded-lg bg-[#0969e8] px-4 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting ? "Cadastrando..." : "Sim, cadastrar"}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
